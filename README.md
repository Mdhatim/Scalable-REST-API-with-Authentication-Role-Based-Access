<<<<<<< HEAD
# Primetride – Scalable REST API with Auth & Role-Based Access

REST API with user registration/login (JWT), role-based access (user vs admin), and CRUD for **Tasks**. Includes a simple React frontend for testing.

## Tech Stack

- **Backend:** Node.js, Express, TypeScript, Prisma, PostgreSQL
- **Auth:** JWT, bcrypt password hashing
- **Docs:** Swagger UI, Postman collection
- **Frontend:** React (Vite) for testing the API

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL (or use Docker)

### 1. Backend

```bash
cd backend
cp .env.example .env   # edit DATABASE_URL if needed
npm install
npx prisma generate
npx prisma db push     # or: npm run db:migrate
npm run db:seed        # optional: creates admin@example.com / admin123
npm run dev
```

API: `http://localhost:4000`  
Swagger: `http://localhost:4000/api-docs`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173`

### 3. Docker (optional)

```bash
docker-compose up -d postgres   # DB only
# Then run backend/frontend locally with DATABASE_URL pointing to localhost:5432

# Or run API in Docker too:
docker-compose up -d
```

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | No | Register user |
| POST | `/api/v1/auth/login` | No | Login, returns JWT |
| GET | `/api/v1/auth/me` | Yes | Current user |
| GET | `/api/v1/tasks` | Yes | List tasks (admin: all, user: own) |
| POST | `/api/v1/tasks` | Yes | Create task |
| GET | `/api/v1/tasks/:id` | Yes | Get task |
| PATCH | `/api/v1/tasks/:id` | Yes | Update task |
| DELETE | `/api/v1/tasks/:id` | Yes | Delete task |

Use `Authorization: Bearer <token>` for protected routes.

## Database Schema

- **User:** id, email, password (hashed), name, role (USER | ADMIN), timestamps
- **Task:** id, title, description, completed, userId, timestamps

See `backend/prisma/schema.prisma`.

## API Documentation

- **Swagger:** Open `http://localhost:4000/api-docs` when the backend is running.
- **Postman:** Import `backend/postman_collection.json`. Set `baseUrl` to `http://localhost:4000/api/v1` and `token` after login.

## Security & Scalability

- **Security:** Helmet, CORS, rate limiting, JWT in Authorization header, bcrypt hashing, express-validator for input validation/sanitization.
- **Scalability:** See [SCALABILITY.md](./SCALABILITY.md) for notes on horizontal scaling, caching (Redis), and structure for new modules.

## Project Structure (Backend)

```
backend/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── config/
│   ├── controllers/
│   ├── lib/
│   ├── middleware/
│   ├── routes/v1/
│   ├── validators/
│   ├── app.ts
│   ├── index.ts
│   └── swagger.ts
├── Dockerfile
├── postman_collection.json
└── package.json
```

## License

MIT
=======
# Scalable-REST-API-with-Authentication-Role-Based-Access
>>>>>>> 49d7b0da1a2cad171e98f3d5d45504ec533b7c35
