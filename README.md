```markdown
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

| Onboarding | Discover | Journal | Avatar |
| :---: | :---: | :---: | :---: |
| <img src="screenshots/s1.png" alt="Onboarding screen" width="180" /> | <img src="screenshots/s2.png" alt="Discover screen" width="180" /> | <img src="screenshots/s4.png" alt="Journal screen" width="180" /> | <img src="screenshots/s3.png" alt="Avatar screen" width="180" /> |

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
| Seed scripts (`seed.ts`, `seed-catalog.ts`, `seed-articles.ts`) | Done |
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

```

### Collections (10)

| Collection | What it holds |
| --- | --- |
| `users` | User accounts with embedded `profile` data and `role` (`member`, `moderator`, `admin`) |
| `activities` | Shared catalog of movements and wellness activities |
| `topics` | Shared labels categorizing discussions and resources |
| `activity_lists` | User-owned saved lists with embedded activity items |
| `journal_entries` | Private wellness records with embedded logged activities and durations |
| `discussions` | Community threads linked to a topic and author |
| `replies` | Chronological responses within a discussion thread |
| `resources` | Educational articles and wellness materials |
| `bookmarks` | User-saved bookmarks referencing resources |
| `reports` | Moderation reports targeting either a discussion or a reply |

### Main Design Decisions

* **Embed vs. reference:** Bounded data owned by a single parent and always fetched together is embedded (`profile` inside `users`, list items inside `activity_lists`, logged activities inside `journal_entries`). Unbounded or shared data lives in its own collection and is referenced by `ObjectId` (`journal_entries`, `replies`, `activities`, `topics`).
* **Weak entities:** `profile`, `activity_list`, `journal_entry`, and `reply` cannot exist without a parent owner. Each is enforced via a compound unique index combining the parent `_id` and a discriminator (`list_name`, `entry_no`, `reply_no`).
* **Keys & integrity:** Primary keys use MongoDB `_id`; foreign keys use `ObjectId` references. Application controllers validate referenced IDs before writes and clean up dependent documents on delete (such as deleting a discussion's replies when a discussion is deleted).
* **Rules a field option cannot express:** A report targets exactly one of a discussion or a reply. An activity appears at most once per list. `entry_no` and `reply_no` are assigned automatically.
* **Privacy:** Journal entries are private to their owner; profiles and activity lists support visibility controls.

Full schema reasoning is documented in [backend/docs/models.md](https://www.google.com/search?q=backend/docs/models.md) and [backend/docs/Qelp_ER_Diagram_v2.pdf](https://www.google.com/search?q=backend/docs/Qelp_ER_Diagram_v2.pdf).

## Indexes

Each index exists to enforce a key, speed up representative queries, or support text search.

| Representative Query | Index |
| --- | --- |
| Fetch a user's activity lists | `{ user_id, list_name }` (unique) on `activity_lists` |
| Filter activities by category, difficulty, or equipment | `{ category, difficulty_level }` and `{ equipment }` on `activities` |
| Fetch a user's journal entries in a date range | `{ user_id, entry_date: -1 }` on `journal_entries` |
| Fetch discussions by topic, newest first | `{ topic_id, created_at: -1 }` on `discussions` |
| Fetch replies in a discussion in order | `{ discussion_id, reply_no }` (unique) on `replies` |
| Search educational resources / articles | Text index on `resources` |

## Getting Started

### Prerequisites

* Node.js 20 or newer
* MongoDB (local instance or MongoDB Atlas cluster)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env

```

Configure `.env` (never commit `.env`; on macOS avoid port `5000` as AirPlay Receiver uses it):

```env
MONGODB_URI=mongodb://127.0.0.1:27017/qelp
JWT_SECRET=change-me
PORT=4000

```

Start the API server:

```bash
npm run dev

```

Confirm `MongoDB connected` and `Qelp API listening on :4000`, then verify `http://localhost:4000/health` returns `{"status":"ok"}`.

### 2. Database Seeding

Populate demo users, topics, activities, lists, journal entries, discussions, replies, resources, bookmarks, and reports (password for demo accounts is `password123`):

```bash
cd backend
npx tsx scripts/seed.ts

```

> **Warning:** `scripts/seed.ts` drops the target database before inserting demo data. Only run against a dedicated development or test database. To wipe the database without re-seeding:
> ```bash
> npx tsx scripts/seed.ts --clear
> 
> ```
> 
> 

To insert shared catalog data (topics, activities, and articles) safely without dropping existing collections:

```bash
npx tsx scripts/seed-catalog.ts
npx tsx scripts/seed-articles.ts

```

### 3. API Verification Suite

With the backend running, execute the `curl` test script covering status codes, validation, and ownership rules:

```bash
cd backend
bash scripts/api-test.sh

```

### 4. Frontend Setup

```bash
cd frontend
npm install
npx expo start

```

## Project Structure

```text
qelp/
├── README.md
├── screenshots/
│   ├── s1.png
│   ├── s2.png
│   ├── s3.png
│   └── s4.png
├── backend/
│   ├── app.ts                  Express app & middleware wiring
│   ├── server.ts               Database connection & HTTP listener
│   ├── package.json
│   ├── tsconfig.json
│   ├── config/
│   │   └── db.ts               MongoDB connection setup
│   ├── models/                 Mongoose schemas & indexes (10 collections)
│   ├── routes/                 Express route definitions & auth guards
│   ├── controllers/            Validation, reference checks, ownership & CRUD logic
│   ├── middleware/             JWT authentication & centralized error handler
│   ├── utils/                  asyncHandler, HttpError, parseId, currentUser
│   ├── scripts/                seed.ts, seed-catalog.ts, seed-articles.ts, api-test.sh
│   └── docs/
│       ├── Qelp_ER_Diagram_v2.pdf
│       └── models.md
└── frontend/
    ├── App.tsx                 Fonts, splash screen, QueryClientProvider, AuthProvider
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── theme.ts            Colors, typography, and spacing tokens
        ├── api/                client.ts + typed domain modules (auth, catalog, lists, journal, profile, community, articles)
        ├── hooks/
        │   └── queries.ts      TanStack Query hooks and cache invalidations
        ├── auth/
        │   └── AuthContext.tsx Token storage, session hydration, signIn / signOut
        ├── navigation/         RootNavigator, Tabs, and navigation route types
        ├── screens/            Onboarding, Discover, Lists, Journal, Community, Profile, and detail/modal screens
        └── components/         Reusable UI components (Button, Field, Card, Chip, Avatar, AvatarPicker, PrideLine)

```

## Testing & Evaluation Plan

* **Functional & API tests:** Automated `curl` checks (`scripts/api-test.sh`) verifying HTTP status codes, payload validation, JWT auth, and ownership boundaries across endpoints.
* **Data integrity:** Enforcement of required fields, enum values, unique compound indexes, reference existence checks, and manual cascade deletes on parent removal.
* **Query performance (`explain()`):** Compare `explain("executionStats")` before and after index creation on representative queries (execution time, documents examined, keys examined, and `COLLSCAN` vs. `IXSCAN`).

## Known Design Trade-offs

* **Application-level foreign keys:** Because MongoDB does not enforce cross-collection foreign keys natively, controllers verify referenced document IDs before writes.
* **Manual cascade deletes:** Deleting a user or discussion explicitly removes dependent documents (such as thread replies) in the controller layer.
* **Array uniqueness:** Duplicate activities within a single `activity_list` are prevented by schema/controller validation rather than a multikey unique index.
* **Sequential discriminators:** `entry_no` and `reply_no` are assigned sequentially per parent and guarded by unique compound indexes against concurrent write collisions.

## Author

Shivam Singh

```

```
