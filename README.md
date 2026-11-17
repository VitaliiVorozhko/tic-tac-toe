# Tic Tac Toe

Web application for playing Tic Tac Toe with user accounts, game sessions and game history.

## Tech stack

- **Frontend:** React, TypeScript, Vite, Ant Design, React Router, TanStack Query, Feature-Sliced Design
- **Backend:** .NET 10 Web API, Entity Framework Core (Npgsql)
- **Database:** PostgreSQL (Docker)
- **Auth:** JWT

## Features

- Auth: register, login, logout
- User profile: view and edit, statistics (wins / losses / draws)
- Game sessions: create a game, make moves; all game rules are validated on the server
- Games history: list of finished games with result and date

## Repository structure

```
backend/             .NET solution
  src/TicTacToe.Api/   Web API
    Domain/            entities and game rules (no dependencies on HTTP or the database)
    Data/              DbContext, EF configurations, migrations
    Features/          Auth, Games, History, Profile: controller + service + contracts per feature
    Common/            error handling, JWT, shared types
  tests/TicTacToe.Api.Tests/   unit tests for game rules
frontend/            React application
docker-compose.yml   PostgreSQL for local development
.env.example         Example environment variables for docker-compose
```

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Docker Compose v2)
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (LTS)

## Getting started

### 1. Database

```bash
# optional: override default credentials / port
cp .env.example .env

docker compose up -d
```

Check that the database is healthy:

```bash
docker compose ps
```

The `STATUS` column should show `healthy`.

Default connection parameters:

| Parameter | Value                    |
|-----------|--------------------------|
| Host      | `localhost`              |
| Port      | `5432`                   |
| Database  | `tictactoe`              |
| User      | `tictactoe`              |
| Password  | `tictactoe_dev_password` |

### 2. Backend

```bash
cd backend
dotnet tool restore                                            # installs dotnet-ef from the local tool manifest
dotnet ef database update --project src/TicTacToe.Api          # creates / updates the database schema
dotnet run --project src/TicTacToe.Api
```

The API listens on `http://localhost:5080`.

Development settings are in `backend/src/TicTacToe.Api/appsettings.Development.json`:

| Setting                     | Environment variable          | Description                                   |
|-----------------------------|-------------------------------|-----------------------------------------------|
| `ConnectionStrings:Default` | `ConnectionStrings__Default`  | PostgreSQL connection string                  |
| `Jwt:Key`                   | `Jwt__Key`                    | JWT signing key, at least 32 characters       |

The values in `appsettings.Development.json` are for local development only. In any other environment
`Jwt:Key` must be provided via an environment variable; the API refuses to start without it.

#### API endpoints

All endpoints except `register` and `login` require the header `Authorization: Bearer <accessToken>`.

| Method | Path                 | Description                                         |
|--------|----------------------|-----------------------------------------------------|
| POST   | `/api/auth/register` | Create an account and get an access token           |
| POST   | `/api/auth/login`    | Get an access token                                 |
| POST   | `/api/auth/logout`   | Revoke the current access token                     |
| GET    | `/api/auth/me`       | Current user                                        |
| POST   | `/api/games`                | Start a new game                                          |
| GET    | `/api/games/{id}`           | Game state with all moves (also used to replay a finished game) |
| POST   | `/api/games/{id}/moves`     | Make a move: `{ "position": 0..8 }`                       |
| GET    | `/api/history?page=1&pageSize=10` | Finished games of the current user, newest first    |
| GET    | `/api/profile`              | Profile with statistics (wins / losses / draws)           |
| PUT    | `/api/profile`              | Update profile: `{ "displayName": "..." }`                |

Errors are returned as [ProblemDetails](https://www.rfc-editor.org/rfc/rfc9457) JSON.

#### Game rules

- Board cells are numbered `0..8` row by row, starting from the top-left corner.
- The logged-in user plays **X** and moves first; in hotseat mode **O** is the second player at the same screen.
  Profile statistics are counted for X: X won is a win, O won is a loss.
- All rules are enforced by the server: whose turn it is, occupied cells, finished games, win and draw detection.
  An invalid move returns `409 Conflict`.

### Tests

```bash
cd backend
dotnet test
```

### 3. Frontend

Requires the backend to be running (step 2).

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. In development Vite proxies `/api/*` to the backend at `http://localhost:5080`,
so no CORS setup is needed.

Other commands:

```bash
npm run build   # type check + production build into frontend/dist
npm run lint    # oxlint, including Feature-Sliced Design import rules
```

#### Frontend structure (Feature-Sliced Design)

```
src/
  app/        providers, router, route guards, global styles
  pages/      one slice per route: login, register, game, game-replay, history, profile, not-found
  widgets/    app-layout (header with navigation)
  features/   user actions (login, logout, make a move, ...)
  entities/   session, user, game: types, API calls, query keys
  shared/     api client, token storage, config (routes, env)
```

A layer may import only from layers below it, and only through a slice's public API (`index.ts`).
These rules are checked by `npm run lint` (see `frontend/.oxlintrc.json`).

## Stopping

```bash
docker compose down        # stop containers, keep data
docker compose down -v     # stop containers and delete database data
```
