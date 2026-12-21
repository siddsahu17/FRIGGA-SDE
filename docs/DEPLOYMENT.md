# Deployment

The database runs on MongoDB Atlas, the API on Render and the client on Vercel. Button and menu names on these sites may change over time.

The two apps need each other's address, so the order is: database, API, client, then back to the API once.

## 1. Database: MongoDB Atlas

1. Create a free cluster and a database user with a strong password.
2. Under **Network Access**, allow the API to connect. Render lists its outbound IP addresses in the service's **Connect** menu, so add those once the service exists. Allowing `0.0.0.0/0` also works, but then only the password protects the database.
3. Copy the connection string and add the database name after the host: `mongodb+srv://<username>:<password>@<cluster-host>/applytrack`. Special characters in the password must be URL-encoded, such as `%40` for `@`.

## 2. API: Render

1. Create a new **Web Service** from the GitHub repository.
2. Use these settings:

   | Setting           | Value         |
   | ----------------- | ------------- |
   | Root Directory    | `server`      |
   | Build Command     | `npm ci`      |
   | Start Command     | `npm start`   |
   | Health Check Path | `/api/health` |

3. Add the environment variables:

   | Variable         | Value                                                                       |
   | ---------------- | --------------------------------------------------------------------------- |
   | `NODE_ENV`       | `production`                                                                |
   | `MONGODB_URI`    | The Atlas connection string from step 1                                     |
   | `JWT_SECRET`     | A **new** secret, not the one from development                              |
   | `JWT_EXPIRES_IN` | `1d`                                                                        |
   | `CLIENT_URL`     | `http://localhost:5173` for now; replaced in step 4                         |

   Do not set `PORT`: Render provides it.

4. Deploy, then open `https://<your-api>.onrender.com/api/health`. It should show `"database": "connected"`.

If you allow only Render's IP addresses in Atlas, the first deploy fails with "Could not connect to MongoDB", because you can only look those addresses up once the service exists. Add them in Atlas, then deploy again.

If the deploy still fails, read the log first. The API names any missing variable, and says so when it cannot reach MongoDB.

## 3. Client: Vercel

1. Import the same GitHub repository.
2. Set **Root Directory** to `client`. Vercel should detect Vite by itself.
3. Add the variable `VITE_API_URL` with the value `https://<your-api>.onrender.com/api`.
4. Deploy, and copy the address of the production site.

Vite puts `VITE_API_URL` into the files while building, so changing it later needs a new deployment.

`client/vercel.json` sends every address to `index.html`. Without it, refreshing `/applications` would give a 404, because that page only exists inside the React app.

## 4. Connect the two (CORS)

On Render, set `CLIENT_URL` to the production address of the client and let the API redeploy. It must match exactly what the browser sends:

- Right: `https://applytrack.vercel.app`
- Wrong: `https://applytrack.vercel.app/` (slash at the end)
- Wrong: `http://applytrack.vercel.app` (not https)

Vercel's preview deployments have other addresses, so they cannot use the API. That is expected.

## 5. Check it

1. Register a new user on the live site, add an application and see it on the dashboard.
2. Refresh the page on `/applications`.
3. Optional demo data: with the production `MONGODB_URI` in your local `server/.env`, run `npm run seed --prefix server`. The demo password is public in this repository, so anyone can log in to that account.

## Troubleshooting

| Problem                                        | Likely cause                                                             |
| ---------------------------------------------- | ------------------------------------------------------------------------ |
| "Cannot reach the server" on every page        | `CLIENT_URL` or `VITE_API_URL` is wrong. See the browser's console       |
| The first request takes a long time            | Render's free plan stops an idle service and starts it again on demand   |
| "Could not connect to MongoDB" in Render's log | Atlas network access, or a wrong password in `MONGODB_URI`               |
| 404 after refreshing a page                    | Vercel's Root Directory is not `client`, so `vercel.json` was not found  |
