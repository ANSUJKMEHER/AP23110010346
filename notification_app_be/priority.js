const express = require('express');
const app = express();
const PORT = 3001;

const API_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJrdW1hcm1laGVyX2Fuc3VqQHNybWFwLmVkdS5pbiIsImV4cCI6MTc3NzcwNDAyMiwiaWF0IjoxNzc3NzAzMTIyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiY2FlOWVjZmUtZjQ3Mi00YzA5LTllYzAtYzgwYWFjNmYwOTFiIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYW5zdWoga3VtYXIgbWVoZXIiLCJzdWIiOiIzODgxNDFmZC1hNjQ0LTQwMWYtYWJjMS1mNDMzNzZhMjc3MWYifSwiZW1haWwiOiJrdW1hcm1laGVyX2Fuc3VqQHNybWFwLmVkdS5pbiIsIm5hbWUiOiJhbnN1aiBrdW1hciBtZWhlciIsInJvbGxObyI6ImFwMjMxMTAwMTAzNDYiLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiIzODgxNDFmZC1hNjQ0LTQwMWYtYWJjMS1mNDMzNzZhMjc3MWYiLCJjbGllbnRTZWNyZXQiOiJYRktKSHB1Z0dGQWdjU2FRIn0.X-QWifBZeA2NarN27IrLEfp8UoILi_FIZlHnocskgBo";
const EXTERNAL_API_URL = "http://20.207.122.201/evaluation-service/notifications";

/**
 * calculates a priority score based on notification type and recency
 */
function calculateScore(notification) {
  let typeWeight = 1;

  if (notification.Type === "Placement") {
    typeWeight = 3;
  } else if (notification.Type === "Result") {
    typeWeight = 2;
  }

  const timestamp = new Date(notification.Timestamp).getTime();
  
  // combine weight with timestamp to ensure recent items of same weight rank higher
  return (typeWeight * 1000000000000) + timestamp;
}

app.get('/priority', async (req, res) => {
  try {
    const response = await fetch(EXTERNAL_API_URL, {
      headers: {
        Authorization: `Bearer ${API_TOKEN}`
      }
    });

    if (!response.ok) {
      throw new Error(`External API responded with status ${response.status}`);
    }

    const responseData = await response.json();

    if (!responseData.notifications) {
      throw new Error("Invalid response format from notifications service");
    }

    // sort notifications in descending order of priority score
    const sortedNotifications = responseData.notifications.sort((a, b) => {
      return calculateScore(b) - calculateScore(a);
    });

    // extract top 10 highest priority notification
    const topPriorities = sortedNotifications.slice(0, 10);

    res.json({ top10: topPriorities });

  } catch (error) {
    console.error("Error fetching priority notifications:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});