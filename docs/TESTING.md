# Testing

## Automated tests

| Command                                  | What it runs                                                          |
| ---------------------------------------- | --------------------------------------------------------------------- |
| `npm test --prefix server`               | API tests over real HTTP requests, against an in-memory MongoDB       |
| `npm test --prefix client`               | Component and page tests in a simulated browser, with a fake API      |
| `npm run test:coverage --prefix server`  | The API tests with a coverage report                                  |
| `npm run test:coverage --prefix client`  | The client tests with a coverage report                               |

The first API test run downloads a MongoDB program (about 900 MB on Windows), so it can take several minutes. It is allowed 15 minutes. Later runs take a few seconds.

### Results on 21 December 2026

| Package | Tests     | Lines | Branches | Functions |
| ------- | --------- | ----- | -------- | --------- |
| API     | 46 passed | 96.5% | 88.2%    | 97.7%     |
| Client  | 23 passed | 89.5% | 75.7%    | 83.2%     |

### What the tests cover

- **API:** registering and logging in, tokens (missing, expired, forged, deleted account), input rules, creating, reading, changing and deleting applications, access by another user, search with special characters, every sort order, pages, statistics, and each kind of error response.
- **Client:** form validation and what forms send, API messages shown next to fields, restoring and ending a session, filters and the search delay, retrying after an error, editing, deleting with confirmation, and the dashboard for new and existing users.

### What they do not cover

- The registration page, the 404 page and the chart itself. The checklist below covers them by hand.
- The client and the API running together. Client tests use a fake API.
- Layout, colours and real keyboard focus, which the simulated browser cannot show.

## Manual QA checklist

Start both apps, then work through this in a browser. Tick a box only after seeing it work.

### Register, log in and log out

- [ ] Registering with empty or invalid fields shows a message under each field.
- [ ] A new user is logged in at once and sees the "Add your first application" prompt.
- [ ] Registering the same email again shows "This email is already in use".
- [ ] Logging in with a wrong password shows "Incorrect email or password" and stays on the page.
- [ ] Refreshing the page keeps the user logged in.
- [ ] Opening `/login` while logged in goes to the dashboard.
- [ ] After logging out, opening `/applications` goes to the login page.

### Applications

- [ ] Adding an application with every field filled shows it in the list with the right values.
- [ ] Adding one with only company and role works.
- [ ] Changing the status from Applied to Interview updates the badge.
- [ ] Clearing a follow-up date and saving removes it from the list.
- [ ] A follow-up date in the past is shown in red with "(overdue)".
- [ ] Filtering by status shows only that status.
- [ ] Searching by company, by role and for `C++` finds the right applications.
- [ ] Each sort order changes the list as expected.
- [ ] With more than 10 applications, Previous and Next work and are disabled at the ends.
- [ ] Deleting asks first. Cancel keeps the application; Delete removes it.

### Dashboard

- [ ] The total and the count for each status match the applications list.
- [ ] The chart shows the same numbers as the cards.
- [ ] Clicking a card opens the applications list filtered by that status; Total shows all.
- [ ] Follow-ups due today to 7 days ahead are listed, soonest first, 5 at most.

### Errors, keyboard and small screens

- [ ] With the API stopped, each page shows an error and "Try again" works once it is back.
- [ ] An unknown address shows the "Page not found" page.
- [ ] Every action works with the keyboard alone, and the focused item is always visible.
- [ ] In a pop-up, Tab stays inside. Escape or Cancel closes it, and focus returns to the button that opened it.
- [ ] With the API stopped, saving or deleting shows the error inside the pop-up.
- [ ] Clearing only the day of a follow-up date and saving shows an error instead of removing the date.
- [ ] Logging out in one browser tab also logs out the other.
- [ ] At 375 px wide, nothing is cut off and only the table scrolls sideways.

## Bugs found & fixed

Real bugs only, added as they are found.

| Bug | Cause | Fix | How it was verified |
| --- | ----- | --- | ------------------- |
| On a phone, words in the applications table split in the middle and the letters of "Delete" were stacked | `overflow-wrap: anywhere` let the columns shrink to almost nothing | Use `break-word`, so columns keep whole words and the table scrolls sideways | Measured the Delete button in Chrome at 375 px: 45 × 144 px before, 81 × 39 px after. A 100-letter company name still wraps |
| All API tests failed on a first run with a slow connection | The MongoDB download took longer than the 5-minute limit in `vitest.config.js` | Raise the limit to 15 minutes | All 46 tests pass once the program is downloaded. The longer limit itself was not tested with a slow download |
