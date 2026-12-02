# EasyPark Web Application

Frontend of EasyPark, a real-time parking management platform for drivers and parking operators. It is built with Vue 3, Vite, Pinia, Vue Router, Vue I18n, Axios and PrimeVue, and is organized by bounded context following Domain-Driven Design.

The application is **API-only**: every operation runs against the real EasyPark backend. There is no mock server or simulated data.

## Bounded contexts

| Folder | Bounded context | Responsibility |
|---|---|---|
| `src/iam` | Identity and Access Management | Sign in, sign up, sign out, change password, route guard and bearer token interceptor |
| `src/profiles` | Profiles and Vehicles | My profile view, personal data and vehicle registration |
| `src/parking-management` | Parking Management | Parking facilities and spots managed by operators |
| `src/reservations` | Reservations | Parking search, reservation creation, cancellation and history |
| `src/access-control` | Access Control | Entry/exit movements, parking stays and space reassignment |
| `src/monitoring-alerts` | Monitoring and Alerts | Alerts and alert rules |
| `src/notifications` | Notifications | Notification inbox and templates |
| `src/analytics-reporting` | Analytics and Reporting | Dashboards, occupancy metrics and reports |
| `src/shared` | Shared kernel | HTTP client, layout, language switcher and common views |

Each bounded context is split into `domain/model`, `application`, `infrastructure` and `presentation`.

## Requirements

- Node.js 20 or later
- npm 10 or later

## Configuration

The backend base URL and every endpoint path are read from environment files:

- `.env.development` — used by `npm run dev`
- `.env.production` — used by `npm run build`

The base URL is `VITE_EASYPARK_API_URL`. By default both files point to the hosted backend:

```
VITE_EASYPARK_API_URL="https://easypark-backend-qheu.onrender.com/api/v1"
```

To run against a backend on your machine, change that value (for example `http://localhost:8080/api/v1`) in `.env.development`.

## Run locally

```bash
npm install
npm run dev
```

The app starts on `http://localhost:5173` and talks directly to the backend configured in `VITE_EASYPARK_API_URL`.

> The hosted backend runs on Render's free tier and may cold-start. The first request after a period of inactivity can take up to a minute while the service wakes up.

## Build and preview

```bash
npm run build      # outputs the production bundle to dist/
npm run preview     # serves the built bundle locally
```

## Test accounts

| Role | E-mail | Password |
|---|---|---|
| Driver | camila.soto@gmail.com | Easypark123 |
| Administrator | diego.ramos@easypark.pe | Easypark123 |

## Deployment

The application is deployed to Firebase Hosting (project `easypark-5ffb2`).

```bash
npm run build
firebase deploy --only hosting
```

`firebase.json` serves the `dist/` folder and rewrites all routes to `index.html` for the SPA router.
