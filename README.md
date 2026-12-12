# Roadmap

Shared team roadmaps: a React frontend, a Spring Boot backend, Postgres for storage and Keycloak for login.

## Requirements

- Docker (with Docker Compose)
- Java 21
- Node.js 20.19+ or 22.12+

## Run locally

1. Start Postgres and Keycloak:

   ```sh
   docker compose up -d
   ```

2. Start the backend (port 8095, creates the database tables on first start):

   ```sh
   cd backend
   ./gradlew bootRun
   ```

3. Start the frontend (in another terminal):

   ```sh
   npm install
   npm run dev
   ```

4. Open http://localhost:5173 and log in with **admin / admin**.

## Ports

| Service  | URL                                                     |
| -------- | ------------------------------------------------------- |
| Frontend | http://localhost:5173                                   |
| Backend  | http://localhost:8095 (the frontend proxies `/api`)     |
| Keycloak | http://localhost:8180 (admin console: admin / admin)    |
| Postgres | localhost:5432                                          |

## Configuration

Defaults match `docker-compose.yml`. For another environment, set:

- Backend: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `SERVER_PORT`, `KEYCLOAK_ISSUER_URI`
- Frontend (e.g. in `.env`): `VITE_KEYCLOAK_URL`, `VITE_KEYCLOAK_REALM`, `VITE_KEYCLOAK_CLIENT_ID`

## Reset

`docker compose down -v` deletes all data; the Keycloak realm is imported again on the next start.
