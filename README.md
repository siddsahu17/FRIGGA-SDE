# ApplyTrack

A job application tracker for students, built with the MERN stack.

**Problem:** Students applying to many internships lose track of where they applied, what stage each application is at, and when to follow up. Spreadsheets get messy and don't give a quick overview.

**Solution:** ApplyTrack will let a user log every application, move it through stages, search and filter them, and see their pipeline and upcoming follow-ups on a dashboard.

> **Status:** in development. The project setup and the API health check are in place; the features are not built yet.

## Features

_To be written as features are completed._

## Tech stack

| Technology           | Why                                                              |
| -------------------- | ---------------------------------------------------------------- |
| MongoDB + Mongoose   | Flexible documents, with schemas and validation in the app       |
| Express 5 on Node.js | Small, well-known API framework that handles async errors itself |
| React + Vite         | Component-based UI with a fast development server                |
| Zod                  | Checks environment variables at startup                          |
| ESLint + Prettier    | Consistent, checked code style                                   |

## Architecture

_To be written: request-flow diagram and folder overview._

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

Then set `MONGODB_URI` in `server/.env` to your Atlas connection string. In Atlas, also add your current IP address to the network access list.

| File          | Variable       | Required | Description                                                    |
| ------------- | -------------- | -------- | -------------------------------------------------------------- |
| `server/.env` | `NODE_ENV`     | No       | `development` (default), `test` or `production`                |
| `server/.env` | `PORT`         | No       | API port, default `5001`                                       |
| `server/.env` | `MONGODB_URI`  | Yes      | MongoDB connection string                                      |
| `server/.env` | `CLIENT_URL`   | Yes      | Address of the React app, the only origin CORS allows          |
| `server/.env` | `JWT_SECRET` | Yes | Signs login tokens; at least 32 characters |
| `server/.env` | `JWT_EXPIRES_IN` | No | How long a login lasts, default `1d` |
| `client/.env` | `VITE_API_URL` | Yes      | Base URL of the API (not used until the client calls the API)  |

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

Check that the API is up at <http://localhost:5001/api/health>.

Check code style in either package with `npm run lint` and `npm run format:check`.

## Screenshots and demo

_To be added: screenshots and a live demo link._

## AI development experience with Code0

_To be written by the author, describing actual Code0 usage._

## Code0 tasks

_To be filled in by the author with 3–5 real tasks._

## Testing

_To be written once the automated tests exist._

## API

| Method | Path          | Description                    | Success | Failure                          |
| ------ | ------------- | ------------------------------ | ------- | -------------------------------- |
| GET    | `/api/health` | API and database health status | 200     | 503 when the database is offline |

## Known limitations and future work

_To be written._

## Author

Siddhant Sahu
