# Architecture

ApplyTrack is two separate apps in one repository: a React client and an Express API. They only talk over HTTP and JSON.

## API layers

Each layer has one job and only calls the layer below it.

| Layer       | Job                                                             | Does not know about |
| ----------- | --------------------------------------------------------------- | ------------------- |
| Routes      | Match a URL to its middleware and controller                    | Business rules      |
| Middleware  | Check the login (`auth`) and the input (`validate`)             | The database        |
| Controllers | Read the request, call one service, choose the status code      | Queries             |
| Services    | Business logic, ownership and database access                   | Requests, responses |
| Models      | Document structure, defaults and indexes                        | HTTP                |

`app.js` builds the app and `server.js` starts it. Tests import `app.js`, so they never open a port or connect to a real database.

## Life of a request

Example: `PATCH /api/applications/:id`

1. `helmet`, `cors`, `express.json` (10 kB limit) and `morgan` run for every request.
2. `auth` checks the token and sets `req.user.id`.
3. `validate` checks the body with Zod, drops unknown fields and stores the result in `req.validated`. It does not overwrite `req.query`, because Express 5 makes that read-only.
4. The controller passes the user id, the application id and the changes to the service.
5. The service updates the document that matches **both** the application id and the user id.
6. The controller sends `{ "success": true, "data": { "application": … } }`.

## Error handling

Any layer can throw. Express 5 also catches rejected promises from async handlers, so controllers need no `try/catch`. Everything ends up in `middleware/errorHandler.js`, the only place that formats errors.

```mermaid
flowchart TD
  T[Error thrown anywhere] --> H{errorHandler}
  H -->|ApiError| A[Its own status and message]
  H -->|Mongoose CastError| B[400 Invalid id]
  H -->|MongoDB duplicate key| C[409 with the field name]
  H -->|Malformed JSON or other 4xx from Express| D[That 4xx status]
  H -->|Anything else| E[Log it, send a generic 500]
```

An unexpected error is logged on the server in full, but the client only sees "Something went wrong", in every environment.

In the browser, the Axios client turns each failure into an `Error` with a readable message. Forms show field messages next to the inputs, and pages show the message with a "Try again" button.

## Login

```mermaid
sequenceDiagram
  actor U as User
  participant C as React client
  participant A as API
  participant D as MongoDB
  U->>C: Email and password
  C->>A: POST /auth/login
  A->>D: Find the user by email
  D-->>A: User with password hash
  A->>A: Compare with bcrypt, sign a JWT
  A-->>C: User and token
  C->>C: Save the token in localStorage
  C->>A: GET /applications with the token
  A->>A: Verify the signature and expiry
  A->>D: Find applications of this user
  D-->>A: Documents
  A-->>C: One page of applications
  Note over C,A: A 401 on a request that sent a token<br/>logs the user out
```

- Passwords are hashed with bcrypt (cost 10), are left out of queries by default, and are removed from every response.
- A wrong email and a wrong password give the same message, so the login form does not reveal who has an account.
- After a refresh, the client calls `/auth/me` to turn the saved token back into a user.

## Data model

```mermaid
erDiagram
  USER ||--o{ APPLICATION : owns
  USER {
    ObjectId _id
    string name
    string email "unique"
    string password "bcrypt hash"
    date createdAt
    date updatedAt
  }
  APPLICATION {
    ObjectId _id
    ObjectId user "owner"
    string company
    string role
    string status "one of six"
    string location "optional"
    string jobLink "optional"
    date appliedDate "optional"
    date followUpDate "optional"
    string notes "optional"
    date createdAt
    date updatedAt
  }
```

The statuses are `wishlist`, `applied`, `oa` (online assessment), `interview`, `offer` and `rejected`. They are defined once in the API's `utils/constants.js`, with a copy in the client's.

### Indexes

| Index                         | Why                                                                          |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `users.email` (unique)        | Finds the user at login, and guarantees one account per email                |
| `{ user: 1, status: 1 }`      | Filtering by status, and counting per status for the dashboard               |
| `{ user: 1, createdAt: -1 }`  | Listing a user's applications by newest or oldest                            |

Both application indexes start with `user`, because every query is limited to one user. That is why there is no separate index on `user`.

### Dates

Applied and follow-up dates are calendar days, not moments in time. The API accepts `YYYY-MM-DD` and stores midnight UTC. The client only uses the date part, so a day never shifts because of a time zone. The upcoming follow-ups start at the beginning of today, or follow-ups due today would be missed.

## Design decisions

| Decision                                  | Why                                                             | Trade-off                                                              |
| ----------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------- |
| JavaScript, not TypeScript                | Less setup for a small project; Zod checks data while it runs   | No type checking before the code runs                                  |
| JWT, not server sessions                  | No session storage, and it works across two domains             | A token cannot be cancelled before it expires                          |
| Token in localStorage                     | Simple, and survives a refresh                                  | Readable by a malicious script; an HttpOnly cookie would be safer      |
| React context, not Redux                  | Only the logged-in user is shared across pages                  | Would need rethinking if much more state were shared                   |
| Small data hooks, no data library         | Two are enough here, and easy to explain                        | No caching: each visit to a page loads its data again                  |
| 404 for another user's application        | A 403 would confirm that it exists                              | Slightly less precise for debugging                                    |
| Ownership checked in services             | One place, and it cannot be skipped by adding a new route       | Every service function needs the user id                               |
| Rely on the unique index for emails       | Two requests at once could both pass a "does it exist?" check   | The database error has to be translated into a 409                     |
| `<dialog>` for pop-ups                    | The browser handles focus and Escape                            | Not fully supported by the simulated browser used in tests             |
| 503 from `/health` without a database     | Hosting platforms read the status code, not the body            | A short database outage can make the platform restart the API          |
| Follow-up sort uses an aggregation        | MongoDB lists missing dates first; they belong last             | This sort cannot use an index                                          |
