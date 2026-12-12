-- Runs only the first time the Postgres volume is created.
-- LOCAL DEVELOPMENT ONLY passwords.

-- Database for the roadmap application (Spring Boot + Flyway create the tables)
CREATE USER roadmap WITH PASSWORD 'roadmap';
CREATE DATABASE roadmap OWNER roadmap;

-- Database for Keycloak
CREATE USER keycloak WITH PASSWORD 'keycloak';
CREATE DATABASE keycloak OWNER keycloak;
