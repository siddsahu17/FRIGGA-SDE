# ApplyTrack

[![CI](https://github.com/siddsahu17/FRIGGA-SDE/actions/workflows/ci.yml/badge.svg)](https://github.com/siddsahu17/FRIGGA-SDE/actions/workflows/ci.yml)

A job application tracker for students, built with the MERN stack (MongoDB, Express, React, Node.js).

**Problem:** Students applying to many internships lose track of where they applied, what stage each application is at, and when to follow up. Spreadsheets get messy and don't give a quick overview.

**Solution:** ApplyTrack lets a user log every application, move it through stages, search and filter the list, and see the whole pipeline and upcoming follow-ups on one dashboard.

## Features

- Register, log in and stay logged in after a refresh
- Add, edit and delete applications, with company, role, status, location, dates, job link and notes
- Search by company or role, filter by status, and sort by newest, oldest or follow-up date
- Dashboard with a count per status, a bar chart, and the next 5 follow-ups due within 7 days
- Click a dashboard card to open the list filtered by that status
- Overdue follow-ups are highlighted
- Each user can only see and change their own applications

**Core workflow:** register → add an application → update its status as it progresses → check the dashboard for what needs a follow-up.

## Tech stack

| Technology                                     | Why                                                                   |
| ---------------------------------------------- | --------------------------------------------------------------------- |
| MongoDB + Mongoose                             | Flexible documents, with schemas and indexes defined in the app       |
| Express 5 on Node.js                           | Small, well-known framework that passes async errors to one handler   |
| Zod                                            | Validates requests and environment variables with readable messages   |
| bcryptjs + jsonwebtoken                        | Password hashing, and logins without storing sessions on the server   |
| helmet, cors, morgan, dotenv                   | Safe headers, one allowed origin, request logs, settings from `.env`  |
| React + Vite                                   | Component-based UI with a fast development server                     |
| React Router                                   | Pages and protected routes                                            |
| Axios                                          | One place to add the token and handle errors                          |
| Recharts, react-hot-toast                      | The dashboard chart and short notifications                           |
| Vitest, Supertest, mongodb-memory-server       | API tests over real HTTP requests and a throwaway database            |
| React Testing Library                          | Tests the UI the way a user sees it                                   |
| ESLint, Prettier, GitHub Actions               | Style and tests checked on pushes and pull requests to `main`         |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[React pages] --> AX[Axios client]
  end
  subgraph API[Express API]
    R[Routes] --> M[Middleware<br/>auth, validate] --> C[Controllers] --> S[Services] --> MO[Mongoose models]
  end
  AX -->|HTTP + JSON| R
  MO --> DB[(MongoDB)]
  M & C & S -.->|errors| E[errorHandler]
  E -.->|standard error format| AX
```

```text
server/
  src/config/       environment variables, database connection
  src/routes/       which URL runs which code
  src/middleware/   login check, validation, error handling
  src/controllers/  read the request, call a service, send the response
  src/services/     business logic and database access
  src/models/       Mongoose schemas and indexes
  src/validators/   Zod input rules
  scripts/seed.js   demo data
  tests/
client/
  src/api/          Axios client and one function per endpoint
  src/context/      the logged-in user
  src/hooks/        data loading and form behaviour
  src/components/   reusable pieces of UI
  src/pages/        one component per page
  tests/
docs/               architecture, API, testing, deployment, Code0 log
```

More detail and the design decisions: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Setup and installation

### Prerequisites

- Node.js 22.22 or newer
- A MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or a local one (see below)

### 1. Install dependencies

```bash
git clone https://github.com/siddsahu17/FRIGGA-SDE.git
cd FRIGGA-SDE
npm install --prefix server
npm install --prefix client
```

### 2. Create the environment files

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Then, in `server/.env`:

- Set `MONGODB_URI` to your Atlas connection string. In Atlas, also add your current IP address to the network access list.
- Set `JWT_SECRET` to a value you generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

| File          | Variable         | Required | Description                                           |
| ------------- | ---------------- | -------- | ----------------------------------------------------- |
| `server/.env` | `NODE_ENV`       | No       | `development` (default), `test` or `production`       |
| `server/.env` | `PORT`           | No       | API port, default `5001`                              |
| `server/.env` | `MONGODB_URI`    | Yes      | MongoDB connection string                             |
| `server/.env` | `CLIENT_URL`     | Yes      | Address of the React app, the only origin CORS allows |
| `server/.env` | `JWT_SECRET`     | Yes      | Signs login tokens; at least 32 characters            |
| `server/.env` | `JWT_EXPIRES_IN` | No       | How long a login lasts, default `1d`                  |
| `client/.env` | `VITE_API_URL`   | Yes      | Base URL of the API                                   |

The API stops at startup and names any variable that is missing or invalid.

### Optional: run MongoDB locally with Docker

If you prefer not to use Atlas and have Docker installed, start a local MongoDB:

```bash
docker compose up -d
```

Then, in `server/.env`, comment out the Atlas `MONGODB_URI` and uncomment the local one.

## Running the app

Run each command in its own terminal:

```bash
npm run dev --prefix server   # API at http://localhost:5001/api
npm run dev --prefix client   # React app at http://localhost:5173
```

**Demo data:** `npm run seed --prefix server` creates a demo user with 15 applications in the database from `server/.env`. Running it again replaces only that user's data. Log in with `demo@applytrack.dev` and `Demo@1234`.

**Checks**, for either package (`server` or `client`):

```bash
npm test --prefix server
npm run lint --prefix server
npm run format:check --prefix server
```

**Deployment:** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) covers Atlas, Render and Vercel.

## Screenshots and demo

**Live demo:** <https://client-rho-peach-33.vercel.app> (the first request can take about a minute while the free API server wakes up)

The screenshots show the demo data from the seed script.

**Dashboard**

![Dashboard with a count per status, a bar chart and upcoming follow-ups](docs/screenshots/dashboard.png)

**Applications**

![Applications list with search, filters and an overdue follow-up in red](docs/screenshots/applications.png)

**Edit form**

![Pop-up form for editing an application](docs/screenshots/edit-form.png)

**Login**

![Login page](docs/screenshots/login.png)

## AI development experience with Code0

Code0 built the first full version of ApplyTrack from a detailed prompt, through four approved plans: setup, API, client, and documentation with CI.

- **How it helped:** Each plan listed its decisions, risks and checks before any code was written. That made it possible to correct the direction early, such as choosing Express instead of FastAPI because the assignment requires MERN.
- **What was verified independently:** The tests were run again outside Code0 and on GitHub Actions. The main workflows were checked in Chrome against the real API, and the deployed app was tested.
- **What needed changing:** The visual design, a phone layout bug, a test time limit and a hosting setting.

Claude Code, a separate AI tool, was used afterwards for those checks, the later changes, deployment help and compiling the Code0 log.

## Code0 tasks

| Task | Phase or area | Outcome |
| ---- | ------------- | ------- |
| Project setup and health check | Phase 0 | Both packages run; the API connects to MongoDB Atlas |
| Backend API | Phases 1–5 | Login, applications and statistics, with 46 passing tests |
| React client | Phases 6–9 | All pages, with 23 passing tests after later changes |
| Review fixes, documentation and CI | Phase 10 | Documents written; every push to `main` is checked |

What was asked, verified and changed for each one: [docs/CODE0_LOG.md](docs/CODE0_LOG.md).

## Testing

- **API:** 46 tests, 97% line coverage. They cover login, validation, ownership, search, sorting, pagination, statistics and the error format.
- **Client:** 23 tests, 89% line coverage. They cover forms, sessions, filters and the two main pages.
- **By hand:** a checklist for every workflow, including keyboard use and small screens.

How to run them, what is not covered, and the bug log: [docs/TESTING.md](docs/TESTING.md).

## API

All paths start with `/api`. Everything under `/applications`, and `/auth/me`, needs an `Authorization: Bearer <token>` header.

| Method | Path                  | Description                                   | Success |
| ------ | --------------------- | --------------------------------------------- | ------- |
| GET    | `/health`             | API and database status (503 if disconnected) | 200     |
| POST   | `/auth/register`      | Create an account and log in                  | 201     |
| POST   | `/auth/login`         | Log in                                        | 200     |
| GET    | `/auth/me`            | The logged-in user                            | 200     |
| GET    | `/applications`       | List with filters, search, sort and pages     | 200     |
| POST   | `/applications`       | Create                                        | 201     |
| GET    | `/applications/stats` | Dashboard numbers and upcoming follow-ups     | 200     |
| GET    | `/applications/:id`   | Read one                                      | 200     |
| PATCH  | `/applications/:id`   | Change some fields                            | 200     |
| DELETE | `/applications/:id`   | Delete                                        | 204     |

Request bodies, example responses and errors: [docs/API.md](docs/API.md).

## Known limitations and future work

**Limitations**

- The login token is kept in localStorage, so a malicious script on the page could read it. An HttpOnly cookie would be safer, but needs protection against cross-site requests.
- Logging out removes the token from the browser, but the token itself stays valid until it expires (1 day by default).
- Login attempts are not rate limited.
- The API decides what "today" is in UTC, while the browser uses local time. For a few hours around midnight, a follow-up can be listed as upcoming and marked overdue at once.
- Keyboard focus is lost after deleting an application or adding the first one, because the button that opened the pop-up no longer exists.
- Search checks every one of the user's applications. That is fine for hundreds, but not for very large lists.
- The client is one bundle of about 750 kB (227 kB compressed), mostly the chart library.

**Future work:** email reminders, file uploads for CVs, social login, refresh tokens, live updates between tabs, loading the dashboard code on demand, and TypeScript.

## Author

Siddhant Sahu
