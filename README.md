# Cablo — Secured & Modular Car Rental Portal

Cablo is a modern, enterprise-grade Car Rental System built with a highly secure and modular architecture. It features a complete client checkout flow and an administrative management dashboard. 

The application is structured as a **Monorepo** split into a decoupled **React Frontend (Vite)** and an **Express.js API Backend** connected to **MongoDB Atlas**.

---

## 🛠 Tech Stack

* **Frontend**: React (Vite), Vanilla CSS, React Router DOM, React Context API (RentContext).
* **Backend**: Node.js, Express.js (MVC Architecture), Mongoose ODM, JSON Web Token (JWT).
* **Database**: MongoDB Atlas (Cloud Database).
* **Security & Auth**: Bcrypt.js (Password hashing), HTTP-Only Cookies (Session storage), Dynamic Environment-bound Admin middleware.

---

## 🔑 Key Features

### 🛡 Core Security Practices
* **State-of-the-Art Authentication**: User sessions are authenticated using JWTs stored inside **HTTP-Only Cookies** (`sameSite: 'strict'`, `httpOnly: true`). This shields session tokens from malicious client-side XSS scripting attacks.
* **Environment-Bound Admin Roles**: Instead of relying on a database field (`role`) which could be compromised in DB override attacks, admin privileges are strictly verified by comparing the authenticated token email against `process.env.SYSTEM_ADMIN_EMAIL` on the server.
* **Data Sanitization**: API responses exclude password hashes using Mongoose select projection (`-password`). All routes catch errors gracefully to prevent stack trace leaks.

### ⚡ Architectural Highlights
* **Modular Codebase**:
  * **Backend**: Built around the MVC model. Business logics reside in `controllers/` and routes maps endpoints.
  * **Frontend**: Decoupled tab panels, scheduling grids, and modification modals are extracted into dedicated components under `frontend/src/components/admin/`.
* **Automatic Database Seeding**: On initial startup, the backend automatically validates database collection states. If empty, it seeds the initial fleet and default admin profile dynamically.
* **7-Day Dispatch Schedule**: The admin panel features a scheduling matrix matching rental days across all fleet vehicles.

---

## 📁 Repository Structure

```text
car-rental-app/
├── frontend/                # React Vite Application
│   ├── src/
│   │   ├── components/      # Reusable UI & Admin panels
│   │   ├── context/         # RentContext state manager
│   │   ├── data/            # Static rulebooks & locations
│   │   ├── pages/           # Pages & Dashboards
│   │   └── config.js        # Dynamic API endpoint router
│   ├── package.json
│   └── vite.config.js
│
├── server/                  # Node/Express API Server
│   ├── controllers/         # Business logic layer
│   ├── middleware/          # Security filters & validators
│   ├── models/              # MongoDB Schemas
│   ├── routes/              # Express API endpoints
│   ├── db.js                # Mongo connector & seeder
│   └── server.js            # App bootstrap
│
├── .gitignore               # Root level VCS exclusion
└── LICENSE                  # MIT License
```

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have Node.js (v18+) and npm installed locally.

### 2. Backend Installation & Configurations
Navigate to the `server/` directory:
```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory (refer to `.env.example` for details):
```env
PORT=5000
MONGO_URI=mongodb://...   # Your MongoDB Atlas legacy URI
JWT_SECRET=your_jwt_signing_key
SYSTEM_ADMIN_EMAIL=admin@cablo.com
INITIAL_ADMIN_PASSWORD=AdminPassword123
```

Start the backend development server:
```bash
npm run dev
```

### 3. Frontend Installation & Configurations
Navigate to the `frontend/` directory:
```bash
cd ../frontend
npm install
```

Start the frontend Vite server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ☁️ Deployment Guidelines

### Server Deployment (e.g. Render)
1. Push the code repository to your GitHub account (our `.gitignore` guarantees that local `.env` and `node_modules` are excluded).
2. Set up a new **Web Service** on **Render.com**.
3. Set the **Root Directory** setting to `server`.
4. Configure the Build Command as `npm install` and Start Command as `node server.js`.
5. Under **Environment Variables**, define your custom `.env` parameters (`MONGO_URI`, `JWT_SECRET`, etc.).

### Frontend Deployment (e.g. Vercel)
1. Set up a new project on **Vercel.com** and connect your GitHub repo.
2. Select the **Root Directory** as `frontend`.
3. Set Framework Preset as `Vite`.
4. Add the environment variable:
   * **Key**: `VITE_API_URL`
   * **Value**: `<your-deployed-render-api-link>` (without trailing slash)

---

## 📡 API Endpoints

### Authentication
* `POST /api/auth/register` — Signup new account.
* `POST /api/auth/login` — Login & get token cookie.
* `POST /api/auth/logout` — Logout & clear cookie.
* `GET /api/auth/me` — Retrieve logged in user profile (Private).

### Administrative User Controls (Admin Only)
* `GET /api/auth/users` — List registered user directories.
* `PUT /api/auth/users/:id` — Edit client roles and metadata.
* `DELETE /api/auth/users/:id` — Delete account records.

### Vehicles Directory
* `GET /api/vehicles` — Query list of all cars (Public).
* `GET /api/vehicles/:id` — Retrieve detailed stats of one vehicle.
* `POST /api/vehicles` — Insert new car profile (Admin).
* `PUT /api/vehicles/:id` — Edit vehicle attributes/status (Admin).
* `DELETE /api/vehicles/:id` — Remove car from active fleet (Admin).

### Booking Contracts
* `POST /api/bookings` — Create a reservation (Private).
* `GET /api/bookings/my` — Client reservation history logs (Private).
* `DELETE /api/bookings/:id` — Cancel a booking contract (Private).
* `GET /api/bookings` — View global reservation archives (Admin).
* `PUT /api/bookings/:id` — Apply invoice adjustments and modifications (Admin).
* `POST /api/bookings/:id/pay-extension` — Process pending extension billing invoice (Private).
