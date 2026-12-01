# Doctor Tracker REST API

Standalone production-ready backend REST API for the **Doctor Tracker** technical assignment, built with **Node.js**, **Express.js**, **TypeScript**, and **MongoDB Atlas (Mongoose)**.

---

## Tech Stack

- **Runtime & Framework**: Node.js 20+, Express.js, TypeScript (strict mode)
- **Database**: MongoDB Atlas + Mongoose ODM (indexed schemas & aggregation pipelines)
- **Authentication**: JWT (`HS256`) + `bcryptjs` password hashing + token revocation on logout
- **Validation & Sanitization**: Zod schemas + recursive operator/prototype key sanitization
- **Security**: Helmet HTTP headers, strict `CLIENT_URL` CORS allowlist, express-rate-limit, centralized error handling

---

## Project Structure

```text
backend/
├── src/
│   ├── config/          # Zod-validated env loader & Mongoose DB connection
│   ├── controllers/     # Thin HTTP handlers formatting standard responses
│   ├── middleware/      # Auth, Zod validation, input sanitization, rate limits, error handler
│   ├── models/          # Admin, Doctor, Patient, RevokedToken Mongoose models
│   ├── routes/          # Express routers for auth, doctors, patients, dashboard, health
│   ├── scripts/         # Idempotent CLI seed script
│   ├── services/        # Business logic & MongoDB aggregation pipelines
│   ├── types/           # Shared TypeScript interfaces
│   ├── utils/           # ApiError, ApiResponse, asyncHandler, pagination, sanitize
│   ├── validators/      # Zod schemas for request body, query, and route params
│   ├── app.ts           # Express application setup
│   └── server.ts        # Database bootstrap, HTTP listener, graceful shutdown
├── tests/
│   └── api.test.ts      # Integration tests (Vitest + Supertest + mongodb-memory-server)
├── .env.example
├── .gitignore
├── package.json
├── postman_collection.json
└── tsconfig.json
```

---

## Standard API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Request successful",
  "data": {},
  "pagination": {
    "total": 24,
    "page": 1,
    "limit": 10,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```
*(Note: `pagination` is included on paginated list endpoints.)*

### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

---

## API Endpoints

### Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns API uptime & MongoDB connection state |

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/setup` | Public (1st run only) | Creates initial admin account when zero admins exist |
| `POST` | `/api/auth/login` | Public | Authenticates admin and returns JWT access token |
| `GET` | `/api/auth/me` | Bearer JWT | Returns current authenticated admin profile |
| `POST` | `/api/auth/logout` | Bearer JWT | Revokes the active JWT until its expiration |

### Doctors (`/api/doctors`)
| Method | Endpoint | Auth | Query / Body Support |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/doctors` | Bearer JWT | `search` (name/specialization/hospital), `specialization`, `hospital`, `dateFrom`, `dateTo`, `page`, `limit` |
| `GET` | `/api/doctors/:id` | Bearer JWT | Returns single doctor with live `patientCount` |
| `POST` | `/api/doctors` | Bearer JWT | Validates `name`, `specialization`, `hospital`, `phone`, `email` |
| `PUT` | `/api/doctors/:id` | Bearer JWT | Partial/full update with duplicate email protection |
| `DELETE` | `/api/doctors/:id` | Bearer JWT | Deletes doctor and unassigns linked patients cleanly |

### Patients (`/api/patients`)
| Method | Endpoint | Auth | Query / Body Support |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/patients` | Bearer JWT | `search`, `doctorId`, `condition`, `status`, `dateFrom`, `dateTo`, `page`, `limit` |
| `GET` | `/api/patients/:id` | Bearer JWT | Returns populated patient + assigned doctor details |
| `POST` | `/api/patients` | Bearer JWT | Validates `doctorId` exists in MongoDB before assigning |
| `PUT` | `/api/patients/:id` | Bearer JWT | Re-validates `doctorId` if changed |
| `DELETE` | `/api/patients/:id` | Bearer JWT | Deletes patient record |

### Dashboard Analytics (`/api/dashboard`)
*(All analytics are computed dynamically using MongoDB queries and aggregation pipelines.)*

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Bearer JWT | Total doctors, active doctors, total patients, new patients, critical/discharged counts, average patients per doctor |
| `GET` | `/api/dashboard/patients-per-doctor` | Bearer JWT | Patient count grouped per doctor via `$lookup` |
| `GET` | `/api/dashboard/monthly-statistics` | Bearer JWT | Monthly patient breakdown (`$year`/`$month` aggregation) |
| `GET` | `/api/dashboard/recent-activity` | Bearer JWT | Latest doctors, patients, and unified activity timeline |

---

## Local Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your MongoDB Atlas URI and strong secrets:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/doctor-tracker?retryWrites=true&w=majority
   JWT_SECRET=<replace-with-random-64-char-hex-secret>
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:3000
   ADMIN_NAME=Clinical Admin
   ADMIN_EMAIL=admin@clinic.example.org
   ADMIN_PASSWORD=<strong-admin-password>
   ```

3. **Optionally seed sample data**
   ```bash
   npm run seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   API runs at `http://localhost:5000/api`.

5. **Run TypeScript build & integration tests**
   ```bash
   npm run build
   npm test
   ```

---

## Postman Collection

Import `postman_collection.json` directly into Postman. Running `Initial Admin Setup` or `Admin Login` automatically stores the returned JWT in the collection's `{{token}}` variable, and `Create Doctor` / `Create Patient` automatically store `{{doctorId}}` and `{{patientId}}`.

---

## Deployment Guide (GitHub + Render + MongoDB Atlas)

1. **MongoDB Atlas**
   - Create a free M0 cluster on MongoDB Atlas.
   - Create a database user with read/write privileges and copy the SRV connection string.
   - Allow Render outbound IP access (`0.0.0.0/0` or Render static egress IPs) in Atlas Network Access.

2. **Push to GitHub**
   - Commit the `backend/` folder (`.env` is ignored via `.gitignore`).

3. **Deploy on Render**
   - Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repository.
   - Set **Root Directory** to `backend`.
   - Set **Build Command** to `npm install && npm run build`.
   - Set **Start Command** to `npm start`.
   - Add Environment Variables in Render Dashboard:
     - `NODE_ENV=production`
     - `MONGODB_URI=<your-atlas-connection-string>`
     - `JWT_SECRET=<generate-cryptographically-random-secret>`
     - `CLIENT_URL=<your-deployed-frontend-origin>`
   - Set Health Check Path to `/api/health`.
