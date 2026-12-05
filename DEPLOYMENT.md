# Vercel deployment

Hirenza uses two Vercel projects from this repository: one for the Vite frontend and one for the Express API.

## Backend project

Create a Vercel project with the repository's root directory set to `Backend`. Vercel detects the Express app in `index.js`; it exports the app for serverless requests and only opens a local listener outside Vercel. Use Node.js 22.x.

Configure these environment variables for Production (and Preview if you use preview deployments):

| Variable | Required | Value |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `SECRET_KEY` | Yes | Long, unique random secret |
| `FRONTEND_URL` | Yes | Exact frontend origin, without a trailing slash. Multiple origins may be comma-separated. |
| `SMTP_HOST` | For email verification | SMTP host |
| `SMTP_PORT` | For email verification | SMTP port |
| `SMTP_SECURE` | For email verification | `true` for implicit TLS, otherwise `false` |
| `SMTP_USER` | For email verification | SMTP account |
| `SMTP_PASSWORD` | For email verification | SMTP credential or provider app password |
| `SMTP_FROM` | Optional | Sender address; defaults to `SMTP_USER` |
| `CLOUDINARY_CLOUD_NAME` | For image/resume uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For image/resume uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For image/resume uploads | Cloudinary API secret |

`PORT` is only used for local development; Vercel supplies the serverless runtime. Add the Vercel deployment's outbound access to MongoDB Atlas network access. Prefer static/secure egress where available rather than opening the database to all IPs.

## Frontend project

Create a second Vercel project from the same repository with root directory `Frontend`. Use the Vite framework preset, build command `npm run build`, and output directory `dist`. The included `vercel.json` provides SPA deep-link rewrites.

Set this build-time environment variable:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | Backend deployment origin, for example `https://hirenza-api.vercel.app` (no trailing slash and no `/api/v1`) |

Vite embeds `VITE_*` values into browser assets. Never put database credentials, SMTP credentials, Cloudinary secrets, or `SECRET_KEY` in frontend variables.

## Domains, cookies, and origins

Set `FRONTEND_URL` to the frontend's exact deployed origin. For multiple allowed frontend origins, separate them with commas. The API checks browser origins on write requests and uses secure cross-site cookies in production.

For the most reliable cookie behavior, use custom domains on the same site, such as `hirenza.example` for the frontend and `api.hirenza.example` for the API. Browser privacy settings may block cookies between two unrelated `*.vercel.app` sites.

Generate a secret locally with Node.js 22:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

After setting or changing environment variables, redeploy the relevant Vercel project. Keep `Backend/.env` local and untracked; use `Backend/.env.example` as the local template.

## Local development

1. Copy `Backend/.env.example` to `Backend/.env` and fill in the required local values.
2. Start the API with `npm run dev` from `Backend`.
3. Start the frontend with `npm run dev` from `Frontend`. Leave `VITE_API_URL` unset locally so Vite's `/api` proxy targets `http://127.0.0.1:2000`.
4. Verify the frontend with `npm run build` from `Frontend`.
