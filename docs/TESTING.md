# Testing

## Automated tests

| Command                                  | What it runs                                                          |
| ---------------------------------------- | --------------------------------------------------------------------- |
| `npm test --prefix server`               | API tests over real HTTP requests, against an in-memory MongoDB       |
| `npm test --prefix client`               | Component and page tests in a simulated browser, with a fake API      |
| `npm run test:coverage --prefix server`  | The API tests with a coverage report                                  |
| `npm run test:coverage --prefix client`  | The client tests with a coverage report                               |

The first API test run downloads a MongoDB program, so it can take a few minutes.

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
- [ ] Follow-ups due today to 7 days ahead are listed, soonest first.

### Errors, keyboard and small screens

- [ ] With the API stopped, each page shows an error and "Try again" works once it is back.
- [ ] An unknown address shows the "Page not found" page.
- [ ] Every action works with the keyboard alone, and the focused item is always visible.
- [ ] In a pop-up, Tab stays inside, Escape closes it, and focus returns to the button that opened it.
- [ ] At 375 px wide, nothing is cut off and only the table scrolls sideways.

## Bugs found & fixed

Real bugs only, added by the author as they are found.

| Bug | Cause | Fix | How it was verified |
| --- | ----- | --- | ------------------- |
