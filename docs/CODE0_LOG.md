# Code0 log

Four development activities done with the Code0 VS Code extension.

**How this log was made:** Claude Code compiled it from Code0's saved plans and notes, the task files in [.code0/tasks/](../.code0/tasks/) and the Git history. After Code0 finished, the project was checked and refined with Claude Code, a separate AI tool. Each entry says which checks came from there.

## Activity 1 — Project setup and health check

- **Phase / area:** Phase 0, repository, server and client setup
- **What I asked Code0:** Set up one repository with an Express API and a React client, validated environment variables, a MongoDB connection and an `/api/health` route, then stop before the next phase.
- **What Code0 produced:** A written plan to approve first, then the setup in commits `50b9954`, `f73da6c` and `dae45a2` ([task file](../.code0/tasks/6b289b781b66acaa64cfb825.md)).
- **How it helped:** The plan put decisions such as the port, the database and the health check's behaviour in one place before any code was written.
- **What I verified independently:** The API connects to MongoDB Atlas. After deployment, the live `/api/health` returned 200 with `"database": "connected"`.
- **What I changed and why:**
  - The first direction was a FastAPI backend. I corrected it to Express, because the assignment requires MERN.
  - Atlas became the default database and Docker an optional alternative.
  - Later, `server.js` was changed to listen on `0.0.0.0`, after a Render deployment failed to detect the port (`bb2389c`, made with Claude Code).
- **Final outcome:** Both packages install, pass lint and run. The setup is still the base of the deployed app.
- **Learning:** Check a plan against the assignment before approving it. A wrong technology choice is cheap to fix in a plan and expensive to fix in code.

## Activity 2 — Backend API

- **Phase / area:** Phases 1–5, error handling, login, applications, statistics and API tests
- **What I asked Code0:** Build the rest of the API as one grouped plan, instead of stopping after every phase.
- **What Code0 produced:** The Express routes, controllers, services and models, a seed script and 46 tests, in commit `30a0d56` ([task file](../.code0/tasks/6b28a8831b66acaa64cfbbc8.md)).
- **How it helped:** It pointed out gaps in the requirements and asked for approval. For example, "between now and 7 days ahead" would have left out follow-ups due today, because dates are saved as midnight. The range now starts at the beginning of today.
- **What I verified independently:**
  - All 46 tests were run again with Claude Code, with 96.5% line coverage. They include one user trying to read, change and delete another user's application.
  - GitHub Actions ran the same tests on a clean machine and passed.
  - On the live API, the demo login works and a request without a login gets a 401.
- **What I changed and why:** The first test run on a slow connection failed, because downloading the test database took longer than the 5-minute limit. The limit was raised to 15 minutes (`b0c4289`, made with Claude Code).
- **Final outcome:** The API is live on Render, connected to MongoDB Atlas.
- **Learning:** Passing tests depend on the environment too. The code was correct, but a first run on a new machine still failed.

## Activity 3 — React client

- **Phase / area:** Phases 6–9, login pages, applications list, dashboard and client tests
- **What I asked Code0:** Build the complete client on top of the finished API, with tests and a manual test checklist.
- **What Code0 produced:** The pages, components, hooks and tests, in commit `7338d5c` ([task file](../.code0/tasks/6b28ab159fdaa47ee653a15d.md)).
- **How it helped:** The plan proposed the browser's own `<dialog>` element for pop-ups, which handles focus and Escape without another library. It also said clearly that Code0 could not judge how the pages look.
- **What I verified independently:**
  - I ran the app locally to look at the interface, and used the deployed version.
  - Claude Code ran 25 checks in Chrome against the real API and a temporary database. They covered login, adding, editing, deleting, search, sorting, pages, errors and a 375 px wide screen.
- **What I changed and why** (`b1ecb1a`, made with Claude Code):
  - The design looked too basic, so I asked for a cool colour palette and more interaction. Dashboard cards now open the filtered list.
  - On a phone, the letters of the "Delete" button were stacked. Fixing the table's word wrapping solved it. See the bug log in [TESTING.md](TESTING.md).
- **Final outcome:** The client is live on Vercel and works with the live API. It has 23 passing tests.
- **Learning:** Component tests do not show layout problems. The stacked button was only found in a real browser at phone width.

## Activity 4 — Review fixes, documentation and CI

- **Phase / area:** Phase 10, final review, documents and GitHub Actions
- **What I asked Code0:** Write the README, architecture, API, testing and deployment documents, add automated checks on GitHub, and do a final review.
- **What Code0 produced:** The documents, the CI workflow and several client fixes, in commit `46cc6b4` ([task file](../.code0/tasks/6b28ab151b66acaa64cfbca4.md)).
- **How it helped:** The fixes covered cases that are easy to miss. A half-typed date is no longer saved as "no date", logging out in one tab logs out the others, and a failed save shows its error inside the pop-up.
- **What I verified independently:**
  - The GitHub Actions workflow passed for both packages after pushing.
  - The Chrome checks from Activity 3 confirmed the date, second-tab and pop-up error fixes.
  - I followed the planned Atlas, Render and Vercel setup to put the app online.
- **What I changed and why:** Screenshots and the live link were added, because they needed the finished, deployed app. Two deployment problems were solved on the way: Atlas was blocking Render's IP addresses, and a trailing `/` in `CLIENT_URL` made the browser block API responses.
- **Final outcome:** Every push to `main` is checked automatically, and the app is deployed.
- **Learning:** An app that works locally can still fail in production because of settings. Network access, ports and allowed origins need their own checks.
