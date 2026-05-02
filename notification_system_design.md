# Notification System Design

Here is my breakdown for designing the notification system across the 6 stages.

## Stage 1: API Design

We need some basic endpoints to handle sending messages and letting users pick their preferences. I kept it simple with a standard REST API.

**1. Send Notification**
This is the main endpoint to trigger an alert.
- **Endpoint:** `POST /api/v1/notifications/send`
- **Body:**
  ```json
  {
    "user_id": "99182",
    "type": "PROMOTIONAL",
    "channel": "EMAIL",
    "template_id": "promo_50_off",
    "variables": {
      "name": "Student",
      "discount": "50%"
    }
  }
  ```

**2. Update Preferences**
Users should be able to opt-out if they want.
- **Endpoint:** `PUT /api/v1/users/{user_id}/preferences`
- **Body:**
  ```json
  {
    "email": true,
    "sms": false,
    "push": true
  }
  ```

---

## Stage 2: Database Design

I'd use a relational database like Postgres because tracking notifications needs to be reliable and consistent. Redis can be used alongside it to cache templates so we don't have to query the DB every single time.

**Tables:**
1. `Users`: Stores basic info (`user_id`, `email`, `phone_number`).
2. `User_Preferences`: Links to the user to store what channels they want active.
3. `Notification_Logs`: Tracks the status of every message (`PENDING`, `SENT`, `FAILED`) and when it was sent.

---

## Stage 3: Query Optimization

### The Given Query
```sql
SELECT * FROM notifications
WHERE student_id = 1042 AND isRead = false
ORDER BY createdAt DESC;
```

### The Issue
Because there is no index, running this query will force the DB to scan the entire table. As the table grows to millions of rows, this will cause massive slowdowns.

### The Fix
I would add a composite index on the columns we are actually filtering and sorting.
```sql
CREATE INDEX idx_student_read_created
ON notifications(student_id, isRead, createdAt DESC);
```

I didn't index every single column because indexes take up memory and slow down write operations. We only index what we need. This simple change drops the query time from O(n) to O(log n).

### Query for Placement Notifications (Last 7 Days)
```sql
SELECT * FROM notifications
WHERE notificationType = 'Placement'
AND createdAt >= NOW() - INTERVAL 7 DAY;
```

---

## Stage 4: Performance Improvement

### Problem
If thousands of students load their dashboard at once to check notifications, the database will get overloaded.

### Solutions I'd Implement
1. **Redis Caching:** Cache the top 20 unread notifications for a user. This stops 90% of the read requests from ever hitting the main database.
2. **Pagination/Lazy Loading:** Don't load all history at once. Load the first 10, and fetch more only if the user scrolls down.
3. **WebSockets:** Instead of the frontend constantly asking the server "are there new notifications?", we can keep a WebSocket open and just push the message directly to them when it arrives.

The tradeoff here is that WebSockets use more server memory, and caching sometimes risks showing slightly delayed data if it isn't invalidated properly.

---

## Stage 5: Reliable Notification System

### Flaws in the given pseudocode
The original code runs sequentially. If it tries to send 10,000 emails in a loop, it will take forever. Worse, if the email provider crashes halfway through, there's no way to retry the failed ones without sending duplicates to the people who already got it.

### Better Approach
We should process everything asynchronously using a message queue like RabbitMQ or Kafka.

```python
def notify_all(student_ids, message):
    # Quickly push everything to a queue so the API doesn't hang
    for id in student_ids:
        push_to_queue(id, message)

def worker():
    # Background workers pull from the queue at their own pace
    while True:
        job = get_job()
        try:
            send_email(job)
            save_to_db(job)
        except Exception:
            # If it fails, put it back in the queue to try again later
            retry(job)
```

---

## Stage 6: Priority Notifications Code

Here is the logic I used to fetch and prioritize the top 10 notifications based on their type and how recent they are.

```javascript
function getTopNotifications(notifications) {
  return notifications
    .sort((a, b) => {
      // Give higher weights to important categories
      let weightA = a.Type === "Placement" ? 3 : 1;
      let weightB = b.Type === "Placement" ? 3 : 1;

      // Add the timestamp so recent notifications break the tie
      let scoreA = weightA + new Date(a.Timestamp).getTime();
      let scoreB = weightB + new Date(b.Timestamp).getTime();

      // Sort highest score first
      return scoreB - scoreA;
    })
    .slice(0, 10);
}
```

**Why this works:**
I assigned a weight multiplier to the notification types (Placement is the highest). By adding the raw timestamp to this weight, it ensures that a brand new Placement notification will always beat an old one, and Placement notifications generally bubble up above standard events.
