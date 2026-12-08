# Qelp

Full-stack personalized wellness platform and MongoDB data management system built with TypeScript, Node.js, Express, Mongoose, and React Native / Expo.

CS-GY 6083 | Shivam Singh | Team size: 1

## What is Qelp

Qelp helps people explore forms of movement, keep personal wellness records, find educational resources, and take part in topic-based discussions. Users can:

- browse wellness activities such as strength training, stretching, yoga, and walking,
- build and manage personal activity lists,
- write and view private journal entries with mood and activity durations,
- discover, search, and read educational articles and resources,
- join topic-based discussions, post replies, and manage their own threads,
- update profile details, avatar, and theme/pride ring settings.

The goal of the project is to demonstrate MongoDB database design and backend/frontend integration—covering document modeling, embedding versus referencing, indexing, query optimization, schema validation, ownership checks, and reference integrity.

## Screenshots

![Onboarding screen](screenshots/s1.png)
![Discover screen](screenshots/s2.png)
![Journal screen](screenshots/s4.png)
![Avatar screen](screenshots/s3.png)


## Architecture

The repository contains two applications:

- **`backend/`**: TypeScript, Node.js, and Express REST API backed by MongoDB and Mongoose across 10 collections, featuring JWT authentication, role-based access (`member`, `moderator`, `admin`), ownership checks, reference validation, cascade cleanup, seed scripts, and a `curl` verification suite.
- **`frontend/`**: React Native / Expo mobile application built in TypeScript using a strict five-layer flow:
  1. **Screens (`src/screens/`)**: Render UI and handle user actions without calling `fetch` directly.
  2. **Hooks (`src/hooks/queries.ts`)**: Manage server state, caching, and automatic cache invalidation with TanStack Query.
  3. **API Modules (`src/api/*.ts`)**: Build typed endpoint requests per domain (`auth`, `catalog`, `lists`, `journal`, `profile`, `community`, `articles`).
  4. **HTTP Client (`src/api/client.ts`)**: Attaches `Authorization: Bearer <token>` and normalizes errors into `ApiError`.
  5. **Backend JSON**: Express routes, middleware, and controllers return structured JSON responses.

`AuthContext` (`src/auth/AuthContext.tsx`) manages token persistence in secure storage and session state, while `src/navigation/` coordinates signed-out onboarding (`Welcome`, `Login`, `Register`) and signed-in navigation (`Discover`, `Lists`, `Journal`, `Community`, `Profile`, plus detail screens and modals).

## Status

| Part | State |
|---|---|
| ER diagram | Done |
| Mongoose models for all 10 entities, with validation and indexes | Done |
| Data model documentation | Done |
| Express server with health check & error handling | Done |
| Authentication (`register`, `login`, `/me`, JWT middleware) | Done |
| CRUD routes with ownership, reference & cascade checks | Done |
| Seed scripts (`seed.ts`, `seed-catalog.ts`) | Done |
| API verification suite (`scripts/api-test.sh`) | Done |
| React Native / Expo frontend screens & TanStack Query layer | Done |
| Bulk dataset & `explain()` query performance benchmarks | In Progress |
| Moderation reports & admin actions | Optional / Planned |

## Tech Stack

- **Backend:** Node.js, Express 4, TypeScript
- **Database:** MongoDB with Mongoose 8
- **Authentication:** `bcrypt` and JSON Web Tokens (`JWT`)
- **Frontend:** React Native, Expo, TypeScript, TanStack Query
- **Testing & Tooling:** `curl` integration script (`api-test.sh`), Postman, Git, GitHub

## Data Model at a Glance

`user` is the center of the data model because all private records belong to a user.

```text
user ──┬── has one ───────── profile            (embedded in the user)
       ├── owns many ─────── activity lists     (each embeds activity items)
       ├── writes many ───── journal entries    (each embeds logged activities)
       ├── starts many ───── discussions ── belong to a topic
       │                          └── have many replies
       ├── bookmarks ─────── resources          (tagged with topics, support activities)
       └── files ─────────── reports            (about a discussion or a reply)