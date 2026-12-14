# Construction Technect – Project Dashboard (Starter)

Stack: React (Vite) + Node/Express + REST API.

> Shared for interview evaluation only. All rights reserved. Not licensed for reuse, copying or redistribution (see LICENSE).

## Run
```
cd backend  && npm install && npm start      # http://localhost:5000
cd frontend && npm install && npm run dev    # http://localhost:5173
```

## Status
- [x] Project structure, UI layout
- [x] GET /projects, table rendering
- [ ] POST /projects, PATCH /projects/:id
- [ ] Form handling + validation, dynamic summary cards

## PostgreSQL plan
1. Table `projects(id SERIAL PK, name, client, location, budget NUMERIC, status VARCHAR CHECK IN (...), created_at)`.
2. Use the `pg` package with a connection Pool (DATABASE_URL in `.env`), or Prisma/TypeORM in NestJS.
3. Replace the array with queries: `SELECT`, `INSERT ... RETURNING *`, `UPDATE ... WHERE id=$1 RETURNING *`.
4. Use parameterized queries (no SQL injection) and migrations for schema changes.
