# MediSlot — Clinic Appointment Booking System

MediSlot is a full-stack clinic appointment booking platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**. Patients can register, browse available doctors with live fee calculation, book in-person or video slots without double-booking, filter their appointments, and cancel bookings. Doctors can toggle availability and advance appointments through the clinical workflow.

---

## Tech Stack

- **Frontend:** React 18 (Vite), React Router DOM v6, Axios
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `node-cache`, `cors`, `dotenv`
- **Database:** MongoDB

---

## MongoDB Setup

1. Start MongoDB locally (`mongod` / MongoDB Community Server) or create a free MongoDB Atlas cluster.
2. Copy the connection string:
   - Local: `mongodb://127.0.0.1:27017/medislot`
   - Atlas: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/medislot`
3. Open **MongoDB Compass** and connect using the same URI to inspect the `User`, `Doctor`, and `Appointment` collections.

---

## Backend Setup & Run Steps

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Update `backend/.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_strong_jwt_secret
```

Seed the database (creates 4 doctors—one unavailable—plus 1 doctor user and 1 patient user, and prints credentials):

```powershell
npm run seed
```

Start the backend server:

```powershell
# Production
npm start

# Development (auto-restart on file changes)
npm run dev
```

---

## Frontend Setup & Run Steps

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Verify `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the Vite dev server or build for production:

```powershell
# Development
npm run dev

# Production build (shows separate DoctorPanel chunk)
npm run build
```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue 1h JWT (`{ id, role }`) |
| `GET` | `/api/v1/auth/me` | Authenticated | Get current logged-in user profile |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (`NodeCache` 60s TTL, `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Validate & book slot, compute fee on server, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Authenticated | List logged-in user's appointments (`date: -1`, populated doctor) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status (`booked → checked-in → in-consultation → completed`) |

---

## Performance & Architecture Report Templates

> Fill in the `<...>` placeholders below using your measured build and Postman timings.

### 1. Bundle Size Table (Lazy Loading `DoctorPanel`)

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
|---|---|---|
| Before lazy loading (eager import) | `<XXX.XX> kB` | `N/A` |
| After lazy loading (`React.lazy` + `Suspense`) | `<237.70> kB` | `<0.52> kB` |

---

### 2. Cache Performance Table (`GET /api/v1/doctors`)

| Run # | Cache Status (`X-Cache`) | Response Time (ms) |
|---|---|---|
| 1 | `MISS` | `<__> ms` |
| 2 | `MISS` | `<__> ms` |
| 3 | `MISS` | `<__> ms` |
| **Average (MISS)** | — | **`<__> ms`** |
| 1 | `HIT` | `<__> ms` |
| 2 | `HIT` | `<__> ms` |
| 3 | `HIT` | `<__> ms` |
| **Average (HIT)** | — | **`<__> ms`** |

**Interpretation:** `<Write one sentence comparing the average HIT time vs. MISS time—e.g., serving the doctor list from in-memory NodeCache eliminates the MongoDB round-trip and reduces response latency by ~X ms.>`

---

### 3. Richardson Maturity Model Level

The MediSlot API reaches **Level 2** of the Richardson Maturity Model.  
It models distinct domain resources (`/auth`, `/doctors`, `/appointments`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) along with semantically accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

### 4. Scaling Analysis (3 Backend Instances Behind a Load Balancer)

In a multi-instance deployment, storing state in process memory breaks **stateless service design**: `node-cache` becomes per-instance so invalidating `doctors:all` on Instance A leaves stale data on Instances B and C—replace it with a shared **Redis** cache. Similarly, an in-process `EventEmitter` cannot share events across instances and loses queued reminders if a process crashes—replace it with a durable message queue (**BullMQ** or **RabbitMQ**). Finally, an application-level `findOne` slot-clash check has a race condition when two patients book the same slot on different instances simultaneously—enforce a **unique partial index** on `(doctorId, date, timeSlot)` where `status !== 'cancelled'` at the MongoDB level. Keeping all cache, queue, and concurrency state in external shared infrastructure makes every API instance truly stateless and horizontally scalable.

---

### 5. Database Error Mapping Example (Duplicate Email → `409`)

When a client attempts to register with an email that already exists, the backend maps the duplicate condition (and MongoDB error code `11000` in `errorHandler.js`) to a clean `409 Conflict` JSON response without exposing raw Mongoose errors or stack traces:

```json
{
  "success": false,
  "message": "Email already registered"
}
```
