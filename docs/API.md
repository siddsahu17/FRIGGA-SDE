# API reference

Base URL in development: `http://localhost:5001/api`

## Conventions

**Login:** endpoints marked "Login required" need the header `Authorization: Bearer <token>`, using the token from register or login.

**Success:** `{ "success": true, "data": … }`

**Error:** `details` has one entry per invalid field, and is empty otherwise.

```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": [{ "field": "company", "message": "Company is required" }]
  }
}
```

**Errors any endpoint can return**

| Status | When                                                                     |
| ------ | ------------------------------------------------------------------------ |
| 400    | The body is not valid JSON                                               |
| 401    | Login required, and the token is missing, invalid or expired             |
| 404    | No such route                                                            |
| 413    | The body is larger than 10 kB                                            |
| 500    | Unexpected error. The message is always "Something went wrong"           |

The curl examples use a shell variable for the token: `TOKEN=<token from login>`.

## Health

### `GET /health`

Reports whether the API can reach its database.

- **200:** `{ "success": true, "data": { "status": "ok", "database": "connected" } }`
- **503:** message "Database unavailable", with the detail `{ "field": "database", "message": "disconnected" }`

```bash
curl http://localhost:5001/api/health
```

## Auth

### `POST /auth/register`

Creates an account and logs in.

| Field      | Rules                                                              |
| ---------- | ------------------------------------------------------------------ |
| `name`     | Required, 2–50 characters                                          |
| `email`    | Required, valid, unique. Saved in lower case                       |
| `password` | Required, at least 8 characters and at most 72 bytes (UTF-8)       |

```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Rao","email":"asha@example.com","password":"Password123"}'
```

**201**

```json
{
  "success": true,
  "data": {
    "user": {
      "name": "Asha Rao",
      "email": "asha@example.com",
      "createdAt": "2026-12-21T05:00:00.000Z",
      "updatedAt": "2026-12-21T05:00:00.000Z",
      "id": "6b28aea5346ec94435b96411"
    },
    "token": "eyJhbGciOi…"
  }
}
```

**Errors:** 400 invalid fields, 409 email already in use.

### `POST /auth/login`

Body: `email` and `password`, both required.

```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"asha@example.com","password":"Password123"}'
```

**200:** the same shape as register.

**Errors:** 400 invalid fields, 401 "Incorrect email or password".

### `GET /auth/me`

Login required. Returns the logged-in user.

```bash
curl http://localhost:5001/api/auth/me -H "Authorization: Bearer $TOKEN"
```

**200:** `{ "success": true, "data": { "user": { … } } }`

**Errors:** 401, also when the account no longer exists.

## Applications

Login required for all of them. Another user's application gives the same 404 as one that does not exist.

### Fields

| Field          | Rules                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `company`      | Required, 1–100 characters                                                                         |
| `role`         | Required, 1–100 characters                                                                         |
| `status`       | `wishlist`, `applied` (default), `oa`, `interview`, `offer` or `rejected`                          |
| `location`     | Optional, at most 100 characters                                                                   |
| `jobLink`      | Optional, must start with `http://` or `https://`                                                  |
| `appliedDate`  | Optional, `YYYY-MM-DD`                                                                             |
| `followUpDate` | Optional, `YYYY-MM-DD`                                                                             |
| `notes`        | Optional, at most 2000 characters                                                                  |

Optional fields, except `status`, accept `null` for "empty". Unknown fields are ignored. Dates come back as midnight UTC, such as `2026-12-25T00:00:00.000Z`.

### `GET /applications`

Returns one page of applications.

| Query    | Rules                                                      |
| -------- | ---------------------------------------------------------- |
| `status` | One of the statuses                                        |
| `search` | Matches part of the company or role, ignoring case         |
| `sort`   | `newest` (default), `oldest` or `followUp` (undated last)  |
| `page`   | From 1, default 1                                          |
| `limit`  | 1–50, default 10                                           |

```bash
curl "http://localhost:5001/api/applications?status=applied&sort=followUp&limit=5" \
  -H "Authorization: Bearer $TOKEN"
```

**200**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "user": "6b28aea5346ec94435b96411",
        "company": "Microsoft",
        "role": "SWE Intern",
        "status": "applied",
        "location": "Hyderabad",
        "jobLink": "https://example.com/jobs/microsoft",
        "appliedDate": "2026-12-18T00:00:00.000Z",
        "followUpDate": "2026-12-25T00:00:00.000Z",
        "notes": "Applied through the careers page",
        "createdAt": "2026-12-18T00:00:00.000Z",
        "updatedAt": "2026-12-21T04:44:21.937Z",
        "id": "6b28aea5346ec94435b96415"
      }
    ],
    "pagination": { "page": 1, "limit": 5, "total": 1, "totalPages": 1 }
  }
}
```

**Errors:** 400 invalid query, 401.

### `POST /applications`

Creates an application from the fields above.

```bash
curl -X POST http://localhost:5001/api/applications \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"company":"Frigga","role":"Software Developer Intern","followUpDate":"2026-12-28"}'
```

**201:** `{ "success": true, "data": { "application": { … } } }`

**Errors:** 400 invalid fields, 401.

### `GET /applications/stats`

The dashboard numbers. Every status is included, even at 0. `upcomingFollowUps` lists at most 5 applications with a follow-up from today to 7 days ahead (UTC), soonest first.

```bash
curl http://localhost:5001/api/applications/stats -H "Authorization: Bearer $TOKEN"
```

**200**

```json
{
  "success": true,
  "data": {
    "total": 15,
    "byStatus": {
      "wishlist": 3,
      "applied": 5,
      "oa": 2,
      "interview": 2,
      "offer": 1,
      "rejected": 2
    },
    "upcomingFollowUps": []
  }
}
```

**Errors:** 401.

### `GET /applications/:id`

```bash
curl http://localhost:5001/api/applications/<id> -H "Authorization: Bearer $TOKEN"
```

**200:** `{ "success": true, "data": { "application": { … } } }`

**Errors:** 400 "Invalid id", 401, 404 "Application not found".

### `PATCH /applications/:id`

Changes only the fields that are sent. Send `null` to clear an optional field.

```bash
curl -X PATCH http://localhost:5001/api/applications/<id> \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"status":"interview","followUpDate":null}'
```

**200:** the updated application, in the same shape as above.

**Errors:** 400 invalid fields or id, 401, 404.

### `DELETE /applications/:id`

```bash
curl -X DELETE http://localhost:5001/api/applications/<id> -H "Authorization: Bearer $TOKEN"
```

**204:** no body.

**Errors:** 400 "Invalid id", 401, 404.
