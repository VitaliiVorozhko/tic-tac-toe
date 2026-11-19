# Tic Tac Toe

Web application for playing Tic Tac Toe: user accounts, game sessions on the server, games history with
move-by-move replay and a profile with statistics.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Ant Design 6, React Router, TanStack Query, react-i18next, Feature-Sliced Design
- **Backend:** .NET 10 Web API, Entity Framework Core 10 (Npgsql), xUnit
- **Database:** PostgreSQL 17 (Docker)
- **Auth:** JWT (Bearer), passwords hashed with ASP.NET Core `PasswordHasher` (PBKDF2)

## Features

- **Auth:** register, login, logout. Logout revokes the token on the server.
- **Game sessions:** the logged-in user picks a side: **X**, **O** or **Random** (decided by the server).
  X always moves first. Two modes:
  - **Two players** (hotseat): the second player at the same screen plays the other side; the side only
    decides whose result is counted for the user.
  - **Vs bot:** the server plays the other side and answers in the same request as the player's move.
    If the bot plays X, it makes the opening move when the game is created.
    Difficulty: **Easy** (random free cell), **Medium** (wins when it can, otherwise blocks, otherwise random),
    **Hard** (minimax, never loses).

  All game rules and the bot run on the server; the client only shows the state returned by the API.
- **Games history:** finished games as cards with a thumbnail of the final board, grouped by day, with result
  and mode filters (applied on the server) and "Show more" paging; any game can be replayed move by move.
- **Profile:** username, display name (editable), statistics: games played, wins, losses, draws, win rate,
  in total and separately for two-player and bot games.
- **Languages:** English and Ukrainian, switched in the header. The first language comes from the browser;
  an explicit choice is remembered. Ant Design texts and date formats follow the language, and API errors are
  shown as translated messages chosen by HTTP status. Texts live in `frontend/src/shared/i18n/locales`;
  the Ukrainian file is typed against the English one, so a missing key fails the build.

## Quick start

Prerequisites:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Docker Compose v2)
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) 20.19+ or 22.12+

Run each step in its own terminal, from the repository root.

**1. Database**

```bash
docker compose up -d
```

Wait until `docker compose ps` shows the container as `healthy`.

**2. Backend** (http://localhost:5080)

```bash
dotnet run --project backend/src/TicTacToe.Api
```

In the Development environment the API applies EF Core migrations on startup, so the database schema is
created automatically on the first run.

**3. Frontend** (http://localhost:5173)

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173, create an account and start a game.

## Configuration

Docker Compose reads optional overrides from `.env` (see `.env.example`):

| Variable            | Default                  |
|---------------------|--------------------------|
| `POSTGRES_DB`       | `tictactoe`              |
| `POSTGRES_USER`     | `tictactoe`              |
| `POSTGRES_PASSWORD` | `tictactoe_dev_password` |
| `POSTGRES_PORT`     | `5432`                   |

Backend development settings live in `backend/src/TicTacToe.Api/appsettings.Development.json`
and can be overridden with environment variables:

| Setting                     | Environment variable         | Description                             |
|-----------------------------|------------------------------|-----------------------------------------|
| `ConnectionStrings:Default` | `ConnectionStrings__Default` | PostgreSQL connection string            |
| `Jwt:Key`                   | `Jwt__Key`                   | JWT signing key, at least 32 characters |

The values in `appsettings.Development.json` are for local development only. Outside Development `Jwt:Key`
must come from the environment: the API validates its settings on startup and refuses to start without it.

## Tests and checks

```bash
cd backend
dotnet test          # unit tests for the game rules
```

```bash
cd frontend
npm run build        # type check + production build
npm run lint         # oxlint, including Feature-Sliced Design import rules
```

## Repository structure

```
backend/
  src/TicTacToe.Api/
    Domain/      entities and game rules, no dependencies on HTTP or the database
    Data/        DbContext, EF Core configurations, migrations
    Features/    Auth, Games, History, Profile: controller + service + contracts per feature
    Common/      error handling (ProblemDetails), JWT setup, shared types
  tests/TicTacToe.Api.Tests/    unit tests (xUnit)
frontend/
  src/
    app/         providers, router, route guards
    pages/       login, register, game, game-replay, history, profile, not-found
    widgets/     app-layout (header with navigation)
    features/    login, register, logout, create-game, make-move, edit-profile
    entities/    session, user, game: types, API calls, query keys, board UI
    shared/      API client, token storage, config, helpers
docker-compose.yml
```

Frontend layers follow Feature-Sliced Design: a layer imports only from layers below it
(`app → pages → widgets → features → entities → shared`) and only through a slice's public API (`index.ts`).
`npm run lint` enforces these rules (`frontend/.oxlintrc.json`).

## Design notes

- **Game logic on the server.** `GameSession.MakeMove` checks every rule (game finished, cell range, occupied
  cell, whose turn) and updates the status; `GameRules` detects wins and draws. Both are plain C# without database
  or HTTP dependencies and are covered by unit tests.
- **Concurrent moves.** A unique index on `(GameSessionId, Order)` lets only one of two simultaneous moves be saved;
  the other request gets `409 Conflict`.
- **Logout with JWT.** Each token has a `jti`; logout stores it in `RevokedTokens` until the token expires, and
  token validation rejects revoked ids.
- **Statistics** are counted for the owner's side (X): X won is a win, O won is a loss.
- **Errors** are returned as [ProblemDetails](https://www.rfc-editor.org/rfc/rfc9457) JSON:
  `400` validation, `401` unauthenticated, `404` not found (including other users' games), `409` invalid move.
- **Frontend data flow.** TanStack Query caches server state; the board shows exactly what the server returned
  (no optimistic updates). In development Vite proxies `/api` to the backend, so no CORS configuration is needed.

## API

All endpoints except `register` and `login` require `Authorization: Bearer <accessToken>`.
In Development the OpenAPI document is available at http://localhost:5080/openapi/v1.json.

| Method | Path                              | Description                                          |
|--------|-----------------------------------|------------------------------------------------------|
| POST   | `/api/auth/register`              | Create an account, returns an access token           |
| POST   | `/api/auth/login`                 | Returns an access token                              |
| POST   | `/api/auth/logout`                | Revokes the current access token                     |
| GET    | `/api/auth/me`                    | Current user                                         |
| POST   | `/api/games`                      | Start a new game                                     |
| GET    | `/api/games/{id}`                 | Game state with all moves                            |
| POST   | `/api/games/{id}/moves`           | Make a move: `{ "position": 0..8 }`                  |
| GET    | `/api/history?page=1&pageSize=10` | Finished games of the current user, newest first     |
| GET    | `/api/profile`                    | Profile with statistics                              |
| PUT    | `/api/profile`                    | Update the profile: `{ "displayName": "..." }`       |

Board cells are numbered `0..8` row by row, starting from the top-left corner.

## Troubleshooting

- **Port 5432 is already in use** (e.g. a local PostgreSQL): set `POSTGRES_PORT=5433` in `.env`, then start the
  backend with `ConnectionStrings__Default="Host=localhost;Port=5433;Database=tictactoe;Username=tictactoe;Password=tictactoe_dev_password"`.
- **The backend fails on startup with a connection error:** the database is not ready yet; wait until
  `docker compose ps` shows `healthy` and start the backend again.
- **A `fail` log about `__EFMigrationsHistory` on the very first start** is expected: EF Core queries the
  migrations table before creating it in an empty database, then applies all migrations.
- **The frontend shows "Cannot reach the server" / 502 in the console:** the backend is not running or is still
  building.
- **Applying migrations manually** (e.g. outside Development):

  ```bash
  cd backend
  dotnet tool restore
  dotnet ef database update --project src/TicTacToe.Api
  ```

## Stopping

```bash
docker compose down        # stop the database, keep the data
docker compose down -v     # stop the database and delete all data
```
