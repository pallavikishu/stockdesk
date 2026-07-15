# StockDesk — Employee & Inventory Management System

A role-based system for managing employee records and inventory stock levels across departments. Built with a layered Controller → Service → Repository architecture on Spring Boot/MySQL, backed by a React dashboard for employee lookup and stock alerts.

## Features

- **Authentication** — JWT-secured (HS256) login/register; the first registered account automatically becomes `ADMIN`
- **Role-based access** — Three roles (`ADMIN`, `MANAGER`, `STAFF`) enforced at the service layer with `@PreAuthorize`:
  - Only `ADMIN` can create/edit/delete departments
  - Only `ADMIN`/`MANAGER` can add, edit, or remove employee records
  - Any authenticated user can view employees, view inventory, and adjust stock (e.g. recording received/used stock)
- **Employee directory** — Search by name, filter by department, full CRUD for authorized roles
- **Inventory management** — CRUD on stock items with SKU, quantity, reorder threshold, unit price, and department assignment
- **Low-stock alerts** — Dashboard banner and dedicated endpoint surface items at or below their reorder threshold
- **Quick stock adjustment** — +/- buttons on each inventory row for fast quantity changes without opening a form
- **Containerized** — Multi-stage Dockerfiles for both services, orchestrated with `docker-compose` alongside MySQL
- **CI/CD** — GitHub Actions builds and tests both services on every push; optional EC2 deploy workflow included

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3.2, Spring Security, Spring Data JPA |
| Auth | JWT (jjwt), BCrypt password hashing, method-level `@PreAuthorize` |
| Database | MySQL 8 |
| Frontend | React 18 (Vite), React Router, Axios |
| Infra | Docker (multi-stage builds), docker-compose, Nginx (frontend serving) |
| CI/CD | GitHub Actions |

## Architecture

```
Controller → Service (@PreAuthorize role checks) → Repository (Spring Data JPA) → MySQL
     ↑
JWT Auth Filter → Spring Security Context → CurrentUserProvider
```

- **Layered architecture**: controllers stay thin and only handle HTTP concerns; all business rules and role checks live in the service layer, so the same rules apply regardless of which endpoint calls them.
- **Role enforcement at the service layer, not just the controller** — `DepartmentService` and `EmployeeService` methods carry `@PreAuthorize` annotations directly, so authorization can't accidentally be bypassed by a new controller method that forgets to check roles.
- **First-user-becomes-admin bootstrap** — avoids needing a manual SQL seed to get an initial `ADMIN` account when standing the system up fresh.

## Project Structure

```
stockdesk/
├── backend/                  # Spring Boot API
│   ├── src/main/java/com/stockdesk/
│   │   ├── controller/        # REST endpoints (Auth, Department, Employee, Inventory)
│   │   ├── service/            # Business logic + @PreAuthorize role checks
│   │   ├── repository/         # Spring Data JPA repositories
│   │   ├── model/              # User, Department, Employee, InventoryItem entities
│   │   ├── dto/                 # Request/response payloads
│   │   ├── security/            # JWT filter, JWT util, current-user resolution
│   │   ├── config/              # Spring Security configuration
│   │   └── exception/           # Centralized error handling
│   └── Dockerfile
├── frontend/                  # React (Vite) SPA
│   ├── src/
│   │   ├── pages/               # Login, Register, Dashboard, Employees, Inventory
│   │   ├── components/          # Navbar, EmployeeModal, InventoryModal, AlertBanner
│   │   ├── context/               # AuthContext (JWT session + role helper)
│   │   └── api/                   # Axios client + endpoint wrappers
│   └── Dockerfile
├── docker-compose.yml
└── .github/workflows/          # CI + optional CD
```

## Running Locally

### Prerequisites
- Java 17+ and Maven
- Node.js 20+
- MySQL running locally (or use Docker, see below)

### Backend
```bash
cd backend
mvn spring-boot:run
```
Runs on `http://localhost:8081`. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `FRONTEND_ORIGIN` as environment variables to override the defaults in `application.properties`. Schema is auto-created/updated via `spring.jpa.hibernate.ddl-auto=update`.

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs on `http://localhost:5174`.

### Everything via Docker
```bash
docker compose up --build
```
Starts MySQL, the backend, and the frontend together. Frontend at `http://localhost:5174`, backend at `http://localhost:8081`.

## API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public — first user becomes ADMIN |
| POST | `/api/auth/login` | Public |
| GET | `/api/departments` | Any authenticated user |
| POST/PUT/DELETE | `/api/departments/**` | ADMIN only |
| GET | `/api/employees?search=&departmentId=` | Any authenticated user |
| POST/PUT/DELETE | `/api/employees/**` | ADMIN, MANAGER |
| GET | `/api/inventory?departmentId=` | Any authenticated user |
| GET | `/api/inventory/alerts` | Any authenticated user — items at/below reorder threshold |
| POST/PUT/DELETE | `/api/inventory/**` | Any authenticated user |
| PATCH | `/api/inventory/{id}/adjust` | Any authenticated user — body: `{ "delta": 1 }` or `{ "delta": -1 }` |

All endpoints except `/api/auth/**` require an `Authorization: Bearer <token>` header.

## CI/CD

`.github/workflows/ci.yml` runs on every push/PR to `main`:
1. Builds and tests the Spring Boot backend with Maven
2. Builds the React frontend with Vite
3. Builds both Docker images to confirm they package correctly

`.github/workflows/deploy.yml` is a manually-triggered template for deploying to an EC2 instance over SSH via `docker compose` — wire it to your own host by adding `EC2_HOST`, `EC2_USERNAME`, and `EC2_SSH_KEY` as repository secrets.

## Notes on Design Decisions

- **MySQL + JPA** here, deliberately different from the MongoDB choice in TaskFlow — this project practices relational schema design (foreign keys between employees/departments/inventory) and Hibernate-managed relationships.
- **Role-based access control (RBAC)** with three tiers mirrors how most real internal tools segment permissions: admins manage structure, managers manage people, everyone can operate day-to-day (viewing records, adjusting stock).
- **Stock adjustment as its own endpoint** (`PATCH /adjust`) rather than requiring a full item update — reflects a real inventory workflow where quantity changes happen far more often than editing an item's name or price.
