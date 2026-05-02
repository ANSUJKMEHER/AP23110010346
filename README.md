# Backend Assessment

Here is my submission for the backend assessment. The repo contains three main projects:

1. `logging-middleware`: A local npm package I built using standard fetch to log API activity to the test server without external dependencies.
2. `vehicle_maintenance_scheduler`: An Express server that uses a 0/1 Knapsack algorithm from scratch to figure out the best maintenance schedule based on mechanic hours and vehicle impact.
3. `notification_app_be`: A script that fetches a feed of notifications and prioritizes them based on category weight and how recent they are.

I also included `notification_system_design.md` which breaks down my system design choices for the notification pipeline (DB tables, caching, queues, etc).

## How to run it
1. `cd` into either `vehicle_maintenance_scheduler` or `notification_app_be`
2. Run `npm install`
3. Run `node index.js` (for the scheduler) or `node priority.js` (for notifications)
4. Hit the endpoints locally using Postman on `localhost:3000` or `localhost:3001`
