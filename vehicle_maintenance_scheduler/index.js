const express = require("express");
const axios = require("axios");
const Log = require("logging-middleware/logger");

const app = express();
app.use(express.json());

// Token from postman 
const API_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJrdW1hcm1laGVyX2Fuc3VqQHNybWFwLmVkdS5pbiIsImV4cCI6MTc3NzcwNDAyMiwiaWF0IjoxNzc3NzAzMTIyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiY2FlOWVjZmUtZjQ3Mi00YzA5LTllYzAtYzgwYWFjNmYwOTFiIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYW5zdWoga3VtYXIgbWVoZXIiLCJzdWIiOiIzODgxNDFmZC1hNjQ0LTQwMWYtYWJjMS1mNDMzNzZhMjc3MWYifSwiZW1haWwiOiJrdW1hcm1laGVyX2Fuc3VqQHNybWFwLmVkdS5pbiIsIm5hbWUiOiJhbnN1aiBrdW1hciBtZWhlciIsInJvbGxObyI6ImFwMjMxMTAwMTAzNDYiLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiIzODgxNDFmZC1hNjQ0LTQwMWYtYWJjMS1mNDMzNzZhMjc3MWYiLCJjbGllbnRTZWNyZXQiOiJYRktKSHB1Z0dGQWdjU2FRIn0.X-QWifBZeA2NarN27IrLEfp8UoILi_FIZlHnocskgBo";

/**
 * 0/1 Knapsack algorithm implementation for maximum
 */
function calculateMaxImpact(vehicles, maxHours) {
  const n = vehicles.length;
  
  //dp table work 
  const dp = Array.from({ length: n + 1 }, () =>
    Array(maxHours + 1).fill(0)
  );

  for (let i = 1; i <= n; i++) {
    const { Duration, Impact } = vehicles[i - 1];

    for (let w = 0; w <= maxHours; w++) {
      if (Duration <= w) {
        dp[i][w] = Math.max(
          Impact + dp[i - 1][w - Duration],
          dp[i - 1][w]
        );
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  return dp[n][maxHours];
}

// api end poiint 
app.get("/schedule", async (req, res) => {
  try {
    await Log("backend", "info", "route", "Schedule API hit", API_TOKEN);

    // Fetch work
    const depotsResponse = await axios.get(
      "http://20.207.122.201/evaluation-service/depots",
      {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
      }
    );
    await Log("backend", "info", "service", "Successfully fetched depots data", API_TOKEN);

    // fetch available vehicles
    const vehiclesResponse = await axios.get(
      "http://20.207.122.201/evaluation-service/vehicles",
      {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
      }
    );
    await Log("backend", "info", "service", "Successfully fetched vehicles data", API_TOKEN);

    const vehiclesList = vehiclesResponse.data.vehicles;
    const availableHours = depotsResponse.data.depots[0].MechanicHours;

    await Log("backend", "debug", "service", "Initiating scheduling algorithm calculation", API_TOKEN);

    // calculate maximum possible 
    const maxImpactValue = calculateMaxImpact(vehiclesList, availableHours);

    await Log("backend", "info", "service", "Scheduling calculation completed", API_TOKEN);

    res.json({
      maxImpact: maxImpactValue
    });

  } catch (error) {
    await Log("backend", "error", "controller", `Scheduling failure: ${error.message}`, API_TOKEN);
    console.error("Error in /schedule:", error.message);
    res.status(500).json({ error: "An internal server error occurred" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Vehicle Maintenance Scheduler running on port ${PORT}`);
});