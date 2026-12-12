# Roadmap: one image with the Spring Boot backend, which also serves the React frontend.
#
# Build:  docker build -t roadmap .
# Run:    see README.md

# --- 1. Frontend: build the static files (dist/) ---
FROM node:22-alpine AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html tsconfig*.json vite.config.ts ./
COPY public ./public
COPY src ./src
# Keycloak settings are baked into the JavaScript at build time
ARG VITE_KEYCLOAK_URL=http://localhost:8180
ARG VITE_KEYCLOAK_REALM=sandbox
ARG VITE_KEYCLOAK_CLIENT_ID=roadmap-frontend
RUN npm run build

# --- 2. Backend: build the jar, with the frontend inside as static resources ---
FROM eclipse-temurin:21-jdk AS backend
WORKDIR /app
# Gradle and dependencies first, so they're cached when only the source changes
COPY backend/gradlew backend/build.gradle.kts backend/settings.gradle.kts ./
COPY backend/gradle ./gradle
RUN ./gradlew --no-daemon dependencies > /dev/null
COPY backend/src ./src
COPY --from=frontend /app/dist ./src/main/resources/static
RUN ./gradlew --no-daemon bootJar

# --- 3. Runtime: just the JRE and the jar ---
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --no-create-home roadmap
USER roadmap
COPY --from=backend /app/build/libs/roadmap-backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8095
ENTRYPOINT ["java", "-jar", "app.jar"]
