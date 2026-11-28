# Attendance Management System

A full-stack attendance management system with role-based access control,
secure JWT authentication, and a CI/CD pipeline.

## Architecture

```
Browser → Nginx (port 80) → React SPA
                          → /api/* → Express Backend → SQLite DB
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend  | React + Vite + Tailwind CSS |
| Backend   | Node.js + Express |
| Database  | SQLite (better-sqlite3) |
| Auth      | JWT in httpOnly cookies |
| Container | Docker + Docker Compose |
| CI/CD     | GitHub Actions |
| Registry  | GitHub Container Registry (GHCR) |

## Security Features

- Passwords hashed with bcrypt (cost factor 12)
- JWT stored in httpOnly, SameSite=strict cookies
- Rate limiting on login (10 req / 15 min)
- Role enforced server-side — employees cannot self-promote to admin
- Admin created via seed script only
- Input validation on all endpoints (express-validator)
- Non-root user inside Docker containers
- Trivy image scanning in CI pipeline
- CORS restricted to frontend origin

## Running Locally (Docker Compose)

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/attendance-system.git
cd attendance-system

# 2. Create .env
cp .env.example .env
# Edit .env — set a strong JWT_SECRET

# 3. Start the app
docker-compose up --build

# 4. Seed the admin account (first time only)
docker-compose exec backend node src/db/seed.js

# 5. Open http://localhost
```

## CI/CD Pipeline

```
Push → Lint → Test → Security (npm audit) → Build → Trivy Scan → Push to GHCR
```

Pull requests run steps 1–5. Pushing to `main` additionally pushes images to GHCR.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | None | Register employee |
| POST | /api/auth/login | None | Login |
| POST | /api/auth/logout | User | Logout |
| GET | /api/auth/me | User | Current user |
| POST | /api/attendance/checkin | User | Check in |
| POST | /api/attendance/checkout | User | Check out |
| GET | /api/attendance/today | User | Today's status |
| GET | /api/attendance/my | User | Own records |
| GET | /api/attendance/all | Admin | All records |
| GET | /api/attendance/users | Admin | All users |