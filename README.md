# Full-Stack System Assessment

This repository contains the backend and system design solutions for the technical assessment. The objective is to demonstrate proficiency in API integration, algorithmic problem solving, scalable system design, and the creation of reusable utility packages.

## Repository Structure

The project is structured according to the assessment requirements:

- `/logging-middleware` - A reusable Node.js package that exports a robust logging utility. It is implemented natively using standard fetch to keep it lightweight with zero external dependencies.
- `/vehicle_maintenance_scheduler` - An Express.js backend application that consumes external APIs to calculate optimal maintenance schedules. It utilizes a custom implementation of the 0/1 Knapsack algorithm to maximize the impact score within the given constraints.
- `/notification_app_be` - A backend service designed to process and fetch prioritized notification payloads from an external event stream, sorting them dynamically by category weight and recency.
- `notification_system_design.md` - A comprehensive, multi-stage system architecture document outlining API design, database schema, query optimization, and scalability considerations for a reliable notification pipeline.

## Implementation Details

### Reusable Logging Middleware
The logging module enforces strict parameter validation to ensure all telemetry data aligns precisely with the required structure (`stack`, `level`, `package`, `message`). It handles API communication gracefully, preventing main application threads from crashing upon logging failures.

### Algorithmic Optimization
The vehicle scheduling task required processing an array of vehicles against available capacity. This was solved using a Dynamic Programming approach (0/1 Knapsack algorithm), implemented from scratch in JavaScript to determine the maximum possible impact score without exceeding the constraints.

### Event Priority Sorting
The priority notification logic evaluates incoming alerts based on assigned organizational weights (e.g., Placement alerts carrying a higher weight factor than Event alerts) combined with standard timestamp ordering, ensuring critical updates appear at the top of the feed.

## Setup and Execution

To run the applications locally, ensure Node.js is installed.

1. Navigate to the desired application directory:
   ```bash
   cd vehicle_maintenance_scheduler
   # or
   cd notification_app_be
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   node index.js
   # or
   node priority.js
   ```
4. Test endpoints using an API client like Postman (`http://localhost:3000/schedule` or `http://localhost:3001/priority`).
