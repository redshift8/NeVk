# NeVK — Social Network

A responsive full-stack social networking application built with React and Spring Boot. Users can create profiles, share posts and photos, interact with comments and likes, and connect through friend requests.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, Axios |
| Backend | Java 21, Spring Boot, Spring Security |
| Data | PostgreSQL, Spring Data JPA, Flyway |
| Authentication | JWT |
| Local deployment | Docker Compose, Nginx |

## Architecture

```mermaid
flowchart LR
    Browser --> Frontend["React UI (Vite / Nginx)"]
    Frontend --> API["Spring Boot REST API"]
    API --> Database[(PostgreSQL)]
    API --> Photos["Uploaded photos"]
```

## Features

- Register and sign in; protected API routes use JWT authentication.
- Create and edit profiles with a bio, city, birthday, and profile photo.
- Publish text and image posts; like posts and add comments.
- Search for people and send, accept, decline, or withdraw friend requests.
- Persist application data in PostgreSQL and apply schema changes with Flyway.
- Upload JPG, PNG, and WebP images (up to 5 MB).

## Run with Docker

Install Docker Desktop (or Docker Engine with Compose), then run from the project directory:

```sh
docker compose up --build
```

Open [http://localhost:5173](http://localhost:5173). Compose starts the frontend, API, and PostgreSQL database. Flyway initializes the schema automatically; database records and uploaded photos are kept in Docker volumes.

Stop the services with `Ctrl+C`, then run:

```sh
docker compose down
```

To also delete the local database and uploaded photos, run `docker compose down -v`.

The credentials in `compose.yaml` and the default JWT value are for local development only. Do not use them for a public deployment.

## Run locally

For development without Docker, install Java 21, Maven, Node.js, and PostgreSQL. Create a local database named `ne_vk`, then set the database connection values in the backend terminal. For example, in PowerShell:

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/ne_vk"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "your-local-postgres-password"
mvn spring-boot:run
```

In a second terminal, start the frontend:

```sh
npm install
npm run dev
```

Vite prints the local frontend URL when the development server is ready. Set `JWT_SECRET` to a private, sufficiently long value outside local development.

## Tests and build

Run the backend tests and build the frontend for production:

```sh
mvn test
npm run build
```

## API and project layout

REST endpoints are grouped under `/api/auth`, `/api/users`, `/api/posts`, and `/api/friends`. Flyway migrations are in `src/main/resources/db/migration`; backend tests are in `src/test/java`.
