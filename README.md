# OpsWatch — Cloud Service & Incident Tracker

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application for engineering and DevOps teams to track microservice health, manage production incidents from triage to resolution, and audit deployments across environments (`development`, `staging`, `production`).

---

## Problem Statement

Modern cloud teams deploy multiple microservices across several environments. Without a centralized tracker, it is difficult to correlate failing deployments with active incidents or get a quick snapshot of overall service health and uptime. **OpsWatch** solves this by linking **Services**, **Incidents**, and **Deployments** in a single operational dashboard.

---

## Features & User Workflows

1. **Operations Dashboard**
   - Live API & MongoDB health indicator (`/api/health`).
   - Summary KPIs: total registered services, health breakdown (`healthy` / `degraded` / `down`), average uptime percentage, active high/critical incidents, and resolved incident count.
   - Quick overview of recent incidents and recent deployments.

2. **Services Registry**
   - Register new microservices with owner/team, environment, health status, uptime %, repository URL, and description.
   - Filter by environment/status and search by service name or owner.
   - Edit service status/uptime or delete a service (automatically cascades cleanup of linked incidents and deployments).

3. **Incident Management**
   - Report incidents linked to a specific service with severity (`low`, `medium`, `high`, `critical`).
   - Filter by status (`open`, `investigating`, `resolved`), severity, or service.
   - Transition incident status and record resolution notes (automatically timestamps `resolvedAt` on resolution).

4. **Deployment Tracker**
   - Log deployments with version tags, commit hashes, deployer name, environment, and status (`success`, `failed`, `rolling_back`).
   - Filter deployment history by service, environment, or status.

---

## Technologies Used

- **Frontend**: React 18, Vite, Lucide React (`lucide-react`), CSS3
- **Backend**: Node.js (ESM), Express.js, `express-validator`, `helmet`, `cors`, `morgan`
- **Database**: MongoDB with Mongoose ODM
- **Testing**: Node.js built-in test runner (`node --test`) + Supertest

---

## Application Architecture

```text
agitated-bardeen/
├── backend/
│   ├── src/
│   │   ├── config/db.js              # Mongoose connection helper
│   │   ├── controllers/              # Route handlers (dashboard, services, incidents, deployments)
│   │   ├── middleware/               # Validation & centralized error handling
│   │   ├── models/                   # Mongoose schemas (Service, Incident, Deployment)
│   │   ├── routes/                   # Express routers mounted under /api
│   │   ├── validators/               # express-validator request rules
│   │   ├── app.js                    # Express app factory
│   │   ├── server.js                 # HTTP server entrypoint
│   │   └── seed.js                   # Sample data seeder
│   ├── tests/api.test.js             # Integration tests (Supertest + MongoDB)
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/client.js             # Fetch wrapper & API error normalization
    │   ├── components/               # DashboardView, ServicesView, IncidentsView, DeploymentsView, Modal, StatusBadge
    │   ├── App.jsx                   # Top navigation, health polling, state coordination
    │   ├── index.css                 # Responsive dark DevOps UI styles
    │   └── main.jsx
    ├── .env.example
    ├── vite.config.js                # Dev server + /api proxy to localhost:5000
    └── package.json
```

### Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API & MongoDB readiness check |
| `GET` | `/api/dashboard/summary` | Aggregated service, incident, and deployment metrics |
| `GET/POST` | `/api/services` | List/filter services or register a new service |
| `GET/PATCH/DELETE` | `/api/services/:id` | Fetch, update, or cascade-delete a service |
| `GET/POST` | `/api/incidents` | List/filter incidents or report a new incident |
| `PATCH/DELETE` | `/api/incidents/:id` | Update status/resolution notes or delete an incident |
| `GET/POST` | `/api/deployments` | List/filter deployments or log a new deployment |
| `DELETE` | `/api/deployments/:id` | Delete a deployment record |

---

## Setup & Installation

### Prerequisites
- **Node.js** v18+ (tested with Node v24)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** connection string

### 1. Clone the repository
```bash
git clone https://github.com/najismitanaik-cyber/opswatch-mern.git
cd opswatch-mern
```

### 2. Configure & install the Backend
```bash
cd backend
cp .env.example .env
# Edit .env and set MONGODB_URI if using MongoDB Atlas
npm install
```

### 3. Configure & install the Frontend
```bash
cd ../frontend
cp .env.example .env
npm install
```

---

## Running the Application

1. **Seed sample data (optional, recommended for first run):**
   ```bash
   cd backend
   npm run seed
   ```

2. **Start the Backend API (port 5000):**
   ```bash
   cd backend
   npm run dev
   ```

3. **Start the React Frontend (port 5173):**
   ```bash
   cd frontend
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

4. **Run Backend Integration Tests:**
   ```bash
   cd backend
   npm test
   ```
   *(Requires MongoDB running; uses `MONGODB_TEST_URI` or `mongodb://127.0.0.1:27017/opswatch_test`.)*

---

## Screenshots & Demonstration

- **Dashboard View**
  ![Dashboard View](./screenshots/dashboard.png)
- **Services Registry**
  ![Services Registry](./screenshots/services.png)
- **Incidents Workflow**
  ![Incidents Workflow](./screenshots/incident.png)
- **Deployments Log**
  ![Deployments Log](./screenshots/deployment.png)

---

## AI Development Experience (Code0 VS Code Extension)

During development, I used the **CodeZero (Code0) VS Code Extension** (`frigga.code0`) to assist with codebase understanding, frontend/API validation review, error handling analysis, and integration test expansion. Below are the 5 specific activities completed with Code0:

1. **Activity 1 — Data Relationships & Cascade Deletion Understanding**
   - **How Code0 helped**: Analyzed `backend/src/models/` (`Service`, `Incident`, `Deployment`) and `deleteService` in `backend/src/controllers/serviceController.js`, explaining the unidirectional `ObjectId` references and how `Promise.all` with `Incident.deleteMany` and `Deployment.deleteMany` prevents orphan records (while noting the trade-off of not using a multi-document transaction).
   - **What I independently verified**: Inspected `backend/src/controllers/serviceController.js` (lines 47–67) and confirmed the cascade delete counts are also asserted in `backend/tests/api.test.js`.
   - **Final outcome**: Verified clean parent-child cleanup when deleting a service from the UI or API.

2. **Activity 2 — Frontend Validation & 400/409 Error Handling Review**
   - **How Code0 helped**: Reviewed `frontend/src/components/ServicesView.jsx` and `frontend/src/api/client.js`, confirming that `400` validation arrays and `409` duplicate errors are extracted into `formError` and displayed in the modal alert, while suggesting field-level highlights and custom confirmation dialogs as future UX improvements.
   - **What I independently verified**: Tested submitting invalid/duplicate service payloads in the browser UI (`http://localhost:5173`) and confirmed the error banner renders cleanly without crashing.
   - **Final outcome**: Confirmed consistent error propagation from Express middleware to the React UI.

3. **Activity 3 — Centralized Mongoose Error Mapping & `resolvedAt` Lifecycle**
   - **How Code0 helped**: Audited `backend/src/middleware/errorHandler.js` and `backend/src/controllers/incidentController.js`, mapping how `ValidationError` (`400`), `CastError` (`400`), and duplicate key `11000` (`409`) are normalized, and how `resolvedAt` is automatically stamped or cleared on incident status changes.
   - **What I independently verified**: Checked lines 19–33 of `errorHandler.js` and lines 42–47 of `incidentController.js`, and tested resolving/reopening an incident in the UI.
   - **Final outcome**: Verified that resolution timestamps are derived server-side from status transitions.

4. **Activity 4 — Integration Test Expansion (`api.test.js`)**
   - **How Code0 helped**: Reviewed `backend/tests/api.test.js` and identified a missing lifecycle test for `resolvedAt` across `open` → `investigating` → `resolved` → `open` transitions, providing a complete Supertest case.
   - **What I independently verified**: Added the suggested `tracks resolvedAt through incident status transitions` test to `backend/tests/api.test.js` and ran `npm test` against MongoDB Atlas.
   - **Final outcome**: All 6/6 API integration tests pass.

5. **Activity 5 — Dashboard Aggregation & Parallel Query Review**
   - **How Code0 helped**: Explained how `getDashboardSummary` in `backend/src/controllers/dashboardController.js` uses `Promise.all` to run 6 independent queries concurrently alongside MongoDB `$group` / `$avg` aggregation pipelines and fallback defaults.
   - **What I independently verified**: Inspected `dashboardController.js` and verified the live `/api/dashboard/summary` response in the Dashboard tab.
   - **Final outcome**: Confirmed fast, single-round-trip dashboard loading with safe defaults when collections are empty.

---

## Known Limitations

- **No Authentication / RBAC**: Currently designed as a single-team internal operations board without user login or role-based permissions.
- **Manual Uptime & Health Status**: Service uptime percentages and health statuses are updated manually rather than via automated background health-check pingers.
- **No Pagination**: List endpoints return all matching records sorted by timestamp, which is suitable for small-to-medium teams but would need cursor/page pagination at large scale.
