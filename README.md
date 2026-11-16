# Tic Tac Toe

Web application for playing Tic Tac Toe with user accounts, game sessions and game history.

## Tech stack

- **Frontend:** React, TypeScript, Vite, Ant Design, Feature-Sliced Design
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
  src/TicTacToe.Api/   Web API: Domain (entities), Data (DbContext, EF configurations, migrations)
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

The connection string is in `backend/src/TicTacToe.Api/appsettings.Development.json`
(`ConnectionStrings:Default`). It can be overridden with the environment variable `ConnectionStrings__Default`.

### 3. Frontend

_TBD_

## Stopping

```bash
docker compose down        # stop containers, keep data
docker compose down -v     # stop containers and delete database data
```
