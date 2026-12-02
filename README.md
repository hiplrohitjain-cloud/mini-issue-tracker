# Mini Issue Tracker Application

A full-stack task and issue tracking application built with **React (Vite)** on the frontend and **Node.js**, **Express**, **PostgreSQL**, and **Prisma** on the backend.

## Project Structure

```text
mini-issue-tracker/
├── Backend/                    # Express + Prisma REST API & Swagger Docs
└── Frontend/
    └── mini-issue-tracker/     # React + Vite client application
```

---

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **PostgreSQL** running locally or remotely

---

## Backend Setup & Execution

### 1. Navigate to the Backend folder and install dependencies

```bash
cd Backend
npm install
```

### 2. Configure environment variables

Create a `.env` file inside `Backend/` (you can use `Backend/.env.example` as a reference) and fill in your values:

```env
NODE_ENV=development
PORT=5000

# Frontend URLs (used for CORS and email links)
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173

# PostgreSQL connection string
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/mini-tracker-app?schema=public"

# JWT settings (JWT_ACCESS_SECRET must be at least 32 characters)
JWT_ACCESS_SECRET=replace_with_a_strong_secret_at_least_32_chars
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Password hashing
BCRYPT_SALT_ROUNDS=12

# Rate limiting (optional, defaults shown)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=200
AUTH_RATE_LIMIT_WINDOW_MS=900000
AUTH_RATE_LIMIT_MAX_REQUESTS=10
PASSWORD_RESET_RATE_LIMIT_WINDOW_MS=900000
PASSWORD_RESET_RATE_LIMIT_MAX_REQUESTS=5

# Email / SMTP (optional in development)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
EMAIL_FROM="Mini Issue Tracker <your_email@gmail.com>"
```

### 3. Generate Prisma Client and sync the database schema

Make sure PostgreSQL is running and the database exists, then run:

```bash
npm run prisma:generate
npm run db:push
```

Optional — open Prisma Studio to inspect database tables:

```bash
npm run prisma:studio
```

### 4. Start the Backend server

- **Development (with Nodemon auto-reload):**
  ```bash
  npm run dev
  ```
- **Production:**
  ```bash
  npm start
  ```

The API will run at `http://localhost:5000`. Verify it with:

```text
GET http://localhost:5000/api/health
```

Interactive Swagger API documentation is available at:

```text
http://localhost:5000/api-docs
```

Raw OpenAPI 3.0 JSON spec:

```text
http://localhost:5000/api-docs.json
```

Uploaded profile images are stored in `Backend/uploads/profile-images/` and served statically under `/uploads/profile-images/<filename>`.

---

## Backend API Overview

### Health
- `GET /api/health` — Check API status

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a user (`multipart/form-data` or JSON: `name`, `email`, `password`, `phone`, optional `profileImage`)
- `POST /api/auth/login` — Log in and receive an access token (`refreshToken` set as cookie)
- `POST /api/auth/logout` — Log out and revoke refresh token
- `POST /api/auth/refresh-token` — Issue a new access token
- `GET /api/auth/verify-email?token=...` — Verify user email
- `POST /api/auth/resend-verification` — Resend verification email
- `POST /api/auth/forgot-password` — Request a password reset email
- `POST /api/auth/reset-password` — Reset password using `{ token, password }`

### Users (`/api/users` — requires `Authorization: Bearer <accessToken>`)
- `GET /api/users/me` — Fetch current user profile
- `PATCH /api/users/me` — Update `name`, `phone`, and/or `profileImage` (`multipart/form-data` via Multer)
- `PATCH /api/users/me/change-password` — Change password (`currentPassword`, `newPassword`, `confirmPassword`)
- `DELETE /api/users/me/profile-image` — Remove current profile image

### Tasks (`/api/tasks` — requires `Authorization: Bearer <accessToken>`)
- `POST /api/tasks` — Create a task
- `GET /api/tasks` — List tasks (supports `search`, `status`, `priority`, `sortBy`, `order`, `page`, `limit`)
- `GET /api/tasks/:id` — Get a single task by UUID
- `PATCH /api/tasks/:id` — Update a task
- `DELETE /api/tasks/:id` — Delete a task

### Dashboard (`/api/dashboard` — requires `Authorization: Bearer <accessToken>`)
- `GET /api/dashboard/stats` — Get task counts (`total`, `completed`, `pending`, `inProgress`, `overdue`)

---

## Frontend Setup & Execution

### 1. Navigate to the Frontend app folder and install dependencies

```bash
cd Frontend/mini-issue-tracker
npm install
```

### 2. Configure environment variables

Create a `.env` file inside `Frontend/mini-issue-tracker/`:

```env
VITE_API_URL=http://localhost:5000/api
```

Make sure `CLIENT_URL` and `FRONTEND_URL` in `Backend/.env` match the frontend dev server URL (`http://localhost:5173`).

### 3. Available Frontend scripts

- **Start development server (Vite):**
  ```bash
  npm run dev
  ```
  Opens at `http://localhost:5173`.
- **Run linter (`oxlint`):**
  ```bash
  npm run lint
  ```
- **Build for production:**
  ```bash
  npm run build
  ```
- **Preview production build:**
  ```bash
  npm run preview
  ```

### Frontend Features & Routes

- **Public Routes** (authenticated users are redirected to `/dashboard`):
  - `/login` — Email/password login with resend-verification support for unverified accounts
  - `/register` — Account registration with `name`, `email`, `phone`, `password`, and optional `profileImage` upload preview
  - `/forgot-password` — Request a password reset email
  - `/reset-password?token=...` — Set a new password using the reset token
- **Email Verification Route:**
  - `/verify-email?token=...` — Automatically verifies email tokens and allows resending verification links
- **Protected Routes** (requires active authenticated session with automatic JWT refresh):
  - `/dashboard` — Task statistics (`Total`, `Completed`, `Pending`, `In Progress`, `Overdue`) and completion progress bar
  - `/tasks` — Drag-and-drop Kanban board (`Todo`, `In Progress`, `Done`) with search, status/priority filters, sorting, create/edit modal, and task details modal
  - `/profile` — Update `name`, `phone`, upload/replace/remove `profileImage`, and change password (`currentPassword`, `newPassword`, `confirmPassword`)
