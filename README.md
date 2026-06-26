# Attendance Management System (AMS)

Full-stack attendance management system built from the provided MySQL schema.

- **Backend:** Laravel 12 REST API with Sanctum token auth
- **Frontend:** React 18 + Vite admin dashboard
- **Database:** MySQL 8

## Features

- Token-based authentication (Laravel Sanctum) with role-based access
- Dashboard with attendance metrics and a 7-day trend chart
- CRUD for Employees, Attendance, Leaves, Late times, Overtimes, Schedules and Fingerprint devices
- Quick check-in / check-out
- Assign employees to work schedules
- Seeded admin user and realistic sample data

## Prerequisites

- PHP 8.2+ and Composer
- Node.js 18+
- MySQL 8 (a quick option is Docker)

## Database

Create a `ams` database in MySQL. With Docker:

```bash
docker run -d --name ams-mysql -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=ams mysql:8
```

## Backend

```bash
cd backend
cp .env.example .env          # adjust DB credentials if needed
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=0.0.0.0 --port=8000
```

API is served at `http://localhost:8000/api`.

### Default admin login

| Email          | Password   |
| -------------- | ---------- |
| admin@ams.com  | password   |

## Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` and proxies `/api` to the backend
(`http://localhost:8000` by default, override with `VITE_API_TARGET`).

## API overview

| Method | Endpoint                      | Description                |
| ------ | ----------------------------- | -------------------------- |
| POST   | `/api/login`                  | Authenticate, returns token|
| GET    | `/api/me`                     | Current user               |
| POST   | `/api/logout`                 | Revoke token               |
| GET    | `/api/dashboard`              | Metrics + trend data       |
| —      | `/api/employees`              | Employee CRUD              |
| —      | `/api/attendances`            | Attendance records         |
| POST   | `/api/attendances/check`      | Toggle check-in/out        |
| —      | `/api/leaves`                 | Leave records              |
| —      | `/api/latetimes`              | Late-time records          |
| —      | `/api/overtimes`              | Overtime records           |
| —      | `/api/schedules`              | Schedule CRUD              |
| POST   | `/api/schedules/{id}/assign`  | Assign employees           |
| —      | `/api/finger-devices`         | Fingerprint devices        |

All endpoints except `/api/login` require a `Bearer` token.
