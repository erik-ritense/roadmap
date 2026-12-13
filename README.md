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

## Docker

One image holds the backend, which also serves the frontend, all on port 8095:

```sh
docker build -t roadmap .
docker run -p 8095:8095 \
  -e DB_URL=jdbc:postgresql://host.docker.internal:5432/roadmap \
  -e KEYCLOAK_ISSUER_URI=http://localhost:8180/realms/sandbox \
  -e SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWK_SET_URI=http://host.docker.internal:8180/realms/sandbox/protocol/openid-connect/certs \
  roadmap
```

Then open http://localhost:8095. Stop `./gradlew bootRun` first, as it uses the same port.

`KEYCLOAK_ISSUER_URI` must be Keycloak's address as the browser sees it (it has to match the tokens).
Inside the container `localhost` is the container itself, so the signing keys are fetched via
`host.docker.internal` instead. When the browser and the container reach Keycloak at the same
address (as in a cloud setup), the `JWK_SET_URI` line isn't needed.

The GitHub Actions workflow `.github/workflows/docker.yml` builds this image on every push and
pull request, and pushes it to `ghcr.io/<owner>/<repo>` for `main` (tags `latest`, `main`, `sha-…`)
and for version tags like `v1.2.3` (tags `1.2.3`, `1.2`).

## Ports

| Service  | URL                                                     |
| -------- | ------------------------------------------------------- |
| Frontend | http://localhost:5173                                   |
| Backend  | http://localhost:8095 (the frontend proxies `/api`)     |
| Keycloak | http://localhost:8180 (admin console: admin / admin)    |
| Postgres | localhost:5432                                          |

## Configuration

Defaults match `docker-compose.yml`. For another environment, set:

`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `SERVER_PORT`, `KEYCLOAK_ISSUER_URI`, `KEYCLOAK_CLIENT_ID`.

The frontend gets its Keycloak settings from the backend (`GET /api/config`), so it needs no configuration.

## Reset

`docker compose down -v` deletes all data; the Keycloak realm is imported again on the next start.
