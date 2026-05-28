# Ensolvers Notes Backend

NestJS API for a notes app. It provides authentication plus CRUD endpoints for users, notes, and categories, backed by Postgres.

The ER diagram is in the following link: https://excalidraw.com/#json=HwDnFL30Au4mGzMlVmujU,D2CJ0MjSvVWOrnQiS3bQhw

## Tech stack

- NestJS 11, TypeORM
- Postgres 16
- JWT auth with httpOnly cookies

## Requirements

- Node.js 20+ (used 24.15.0 LTS)
- Yarn (used 1.22.22)
- Postgres (local or Docker)

## Environment variables

Create a `.env` file

```bash
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=ensolvers_notes
DB_SSL=false

JWT_SECRET=change-me
JWT_EXPIRES_IN=15m
```

## Database (Docker)

Install dependencies and run the postgres image on docker

```bash
yarn install
docker compose up -d
```

## Run the API

```bash
# development
yarn start

# watch mode
yarn start:dev

# production build
yarn build
yarn start:prod
```

The API runs on `http://localhost:${PORT}` with the global prefix `/api/v1`.

## API overview

Base URL: `http://localhost:${PORT}/api/v1`

Auth:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/verify` (requires auth)

Users:

- `POST /users`
- `GET /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `DELETE /users/:id`

Notes (requires auth):

- `POST /notes`
- `GET /notes/user/:userId?archived=false`
- `GET /notes/:id`
- `PATCH /notes/:id`
- `DELETE /notes/:id`

Categories (requires auth):

- `POST /categories`
- `GET /categories/user/:userId`
- `GET /categories/:id`
- `PATCH /categories/:id`
- `DELETE /categories/:id`
