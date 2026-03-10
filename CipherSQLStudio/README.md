# CipherSQLStudio

A browser-based, interactive SQL learning platform where users practice writing SQL queries against live PostgreSQL databases, get instant results, and request AI-generated hints — without ever seeing the full answer.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Data Flow](#data-flow)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Setup Instructions](#setup-instructions)
6. [API Reference](#api-reference)
7. [SCSS System](#scss-system)
8. [Security Model](#security-model)
9. [LLM Hint System](#llm-hint-system)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (React)                           │
│                                                                  │
│  AssignmentsPage           AttemptPage                          │
│  ┌──────────────┐  ┌──────────────────────────────────────┐    │
│  │AssignmentCard│  │QuestionPanel  │  SqlEditor (Monaco)  │    │
│  │DifficultyBdg │  │SampleData     │  ResultsPanel        │    │
│  └──────────────┘  │Viewer         │  HintPanel           │    │
│                    └──────────────────────────────────────┘    │
└───────────────────────┬─────────────────────────────────────────┘
                        │ HTTP / JSON  (axios)
                        │
┌───────────────────────▼─────────────────────────────────────────┐
│                   Express.js API  (:5000)                        │
│                                                                  │
│  GET  /api/assignments         ─► assignment.controller         │
│  GET  /api/assignments/:slug   ─► assignment.controller         │
│  POST /api/query/execute       ─► query.controller              │
│  POST /api/query/schema        ─► query.controller              │
│  POST /api/hint                ─► hint.controller               │
└──────────┬───────────────────────────────────┬──────────────────┘
           │                                    │
    ┌──────▼──────┐                     ┌───────▼────────┐
    │  PostgreSQL  │                     │    MongoDB      │
    │  (live data) │                     │  (assignments   │
    │  :5432       │                     │   metadata)     │
    └─────────────┘                     └────────┬────────┘
                                                  │
                                         ┌────────▼────────┐
                                         │  LLM API         │
                                         │  OpenAI / Gemini │
                                         └─────────────────┘
```

---

## Data Flow

### Listing page
1. React mounts `AssignmentsPage`
2. `useFetchAssignments` hook calls `GET /api/assignments`
3. Backend queries **MongoDB** for published assignments (no hints exposed)
4. Response populates the assignment grid

### Attempt page
1. User navigates to `/assignments/:slug`
2. `useFetchAssignment` fetches metadata from MongoDB
3. `SampleDataViewer` optionally calls `POST /api/query/schema` to load live rows from **PostgreSQL**
4. User writes SQL in the **Monaco Editor**
5. Clicks **Run Query** → `POST /api/query/execute`
6. Backend:
   - Sanitizes the SQL (keyword blocklist + pattern check)
   - Opens a **READ ONLY** transaction in PostgreSQL
   - Returns `{ columns, rows, rowCount }` or a user-facing error
7. `ResultsPanel` renders the table or error message
8. User clicks **Get a Hint** → `POST /api/hint`
9. Backend loads the assignment's internal hints from MongoDB
10. Builds an engineered prompt and calls the **LLM API**
11. Returns a single conceptual hint (never the full answer)

---

## Project Structure

```
CipherSQLStudio/
│
├── package.json                  ← root scripts (install, dev, seed)
│
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js             ← entry point
│       ├── app.js                ← Express setup, middleware, routes
│       ├── database/
│       │   ├── mongo.js          ← Mongoose connection
│       │   └── postgres.js       ← pg Pool
│       ├── models/
│       │   └── Assignment.js     ← MongoDB schema
│       ├── routes/
│       │   ├── assignment.routes.js
│       │   ├── query.routes.js
│       │   └── hint.routes.js
│       ├── controllers/
│       │   ├── assignment.controller.js
│       │   ├── query.controller.js
│       │   └── hint.controller.js
│       ├── services/
│       │   ├── query.service.js  ← sanitize + execute SQL
│       │   └── hint.service.js   ← LLM prompt engineering
│       ├── middleware/
│       │   └── errorHandler.js
│       └── utils/
│           ├── seed.js           ← MongoDB seeder
│           └── setup.sql         ← PostgreSQL sample schema
│
└── frontend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── index.js
        ├── App.js
        ├── services/
        │   ├── api.js            ← axios instance
        │   └── assignmentService.js
        ├── hooks/
        │   └── useAssignment.js
        ├── components/
        │   ├── Navbar/
        │   ├── AssignmentCard/
        │   ├── DifficultyBadge/
        │   ├── Loader/
        │   ├── QuestionPanel/
        │   ├── SampleDataViewer/
        │   ├── SqlEditor/        ← Monaco Editor integration
        │   ├── ResultsPanel/
        │   └── HintPanel/        ← LLM hint UI
        ├── pages/
        │   ├── AssignmentsPage/
        │   └── AttemptPage/
        └── styles/               ← SCSS 7-1 inspired structure
            ├── main.scss
            ├── abstracts/        _variables, _breakpoints, _mixins, _index
            ├── base/             _reset, _typography
            ├── layout/           _navbar
            ├── components/       _assignment-card, _difficulty-badge,
            │                     _sql-editor, _results-panel,
            │                     _hint-panel, _sample-data-viewer, _loader
            └── pages/            _assignments, _attempt
```

---

## Prerequisites

| Tool | Minimum Version |
|------|----------------|
| Node.js | 18.x |
| npm | 9.x |
| PostgreSQL | 14.x |
| MongoDB | 6.x |

---

## Setup Instructions

### 1. Clone / open the project

```bash
cd "CipherSQLStudio"
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment variables

**Backend**
```bash
cd backend
copy .env.example .env    # Windows
# or: cp .env.example .env  (macOS/Linux)
```
Edit `.env` and fill in:
- `PG_PASSWORD` – your PostgreSQL password
- `MONGO_URI` – your MongoDB connection string
- `GEMINI_API_KEY` **or** `OPENAI_API_KEY`
- Set `LLM_PROVIDER=gemini` or `LLM_PROVIDER=openai`

**Frontend**
```bash
cd frontend
copy .env.example .env
```
The default `REACT_APP_API_BASE_URL=http://localhost:5000/api` works for local dev.

### 4. Seed PostgreSQL sample data

Make sure PostgreSQL is running and the database exists:
```sql
CREATE DATABASE sql_assignments;
```
Then run the setup script:
```bash
psql -U postgres -d sql_assignments -f backend/src/utils/setup.sql
```

### 5. Seed MongoDB assignments

```bash
npm run seed
```

### 6. Start the servers

**Terminal 1 – Backend**
```bash
npm run dev:backend
# Listening on http://localhost:5000
```

**Terminal 2 – Frontend**
```bash
npm run dev:frontend
# Listening on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## API Reference

### `GET /api/assignments`
Returns all published assignments (no hints).

**Response**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "title": "Select All Employees",
      "slug": "select-all-employees",
      "description": "...",
      "difficulty": "easy",
      "category": "Basics",
      "tables": [{ "tableName": "employees", "columns": [...] }],
      "order": 1
    }
  ]
}
```

### `GET /api/assignments/:slug`
Returns a single assignment by slug.

---

### `POST /api/query/execute`
Executes a SQL SELECT query.

**Request body**
```json
{ "sql": "SELECT * FROM employees", "assignmentSlug": "select-all-employees" }
```

**Success response**
```json
{
  "success": true,
  "data": {
    "columns": ["id", "name", "salary"],
    "rows": [{ "id": 1, "name": "Alice Johnson", "salary": "95000.00" }],
    "rowCount": 10,
    "totalRowCount": 10,
    "truncated": false
  }
}
```

**Error response** (SQL error – returned as HTTP 200)
```json
{ "success": false, "error": "column \"foo\" does not exist", "detail": null }
```

---

### `POST /api/query/schema`
Returns column definitions + first 10 rows for a table.

**Request body**
```json
{ "tableName": "employees" }
```

---

### `POST /api/hint`
Requests an LLM-generated hint.

**Request body**
```json
{
  "question": "Find the highest paid employee.",
  "userQuery": "SELECT name FROM employees",
  "assignmentSlug": "highest-paid-employee"
}
```

**Response**
```json
{ "success": true, "hint": "Think about how to sort rows by a numeric column and limit the results." }
```

---

## SCSS System

The stylesheet follows a **mobile-first, BEM + 7-1-inspired** architecture:

| Folder | Purpose |
|--------|---------|
| `abstracts/` | Variables, breakpoint mixins, utility mixins — zero CSS output |
| `base/` | CSS reset, global typography |
| `layout/` | Structural components (Navbar) |
| `components/` | Reusable UI blocks (cards, editor, panels) |
| `pages/` | Page-specific overrides |

**Responsive breakpoints** (mobile-first `min-width`):

| Name | Value |
|------|-------|
| `xs` | 320px |
| `sm` | 641px |
| `md` | 1024px |
| `lg` | 1281px |

Usage:
```scss
@use '../abstracts' as *;

.my-component {
  font-size: $font-size-sm;          // variable

  @include respond-to('sm') {        // breakpoint mixin
    font-size: $font-size-base;
  }

  &__title {                         // BEM element
    @include truncate;               // utility mixin
  }
}
```

---

## Security Model

All SQL execution is protected by a multi-layer approach in `query.service.js`:

1. **Keyword blocklist** – `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `CREATE`, `GRANT`, `TRUNCATE`, etc. are all forbidden.
2. **Pattern detection** – Multiple statement injection (`;`), inline comments (`--`), and block comments (`/* */`) are blocked.
3. **SELECT-only enforcement** – Any query not starting with `SELECT` is rejected before touching the database.
4. **Read-only transaction** – Even if a bypass were found, all queries run inside `BEGIN READ ONLY` which prevents any writes at the database level.
5. **Statement timeout** – Every query is capped at `QUERY_TIMEOUT_MS` (default 5 s) via the pg pool config.
6. **Row cap** – Results are truncated to `MAX_QUERY_ROWS` (default 500).
7. **Rate limiting** – `express-rate-limit` limits all `/api/` routes.
8. **Input validation** – `express-validator` validates all request bodies before controllers execute.

---

## LLM Hint System

The hint system is designed around **prompt engineering** that structurally prevents the LLM from returning a full SQL answer.

### System prompt constraints (in `hint.service.js`)
- Rule 1: **NEVER provide a complete SQL query or solution**
- Rule 2: **Never write out more than a single SQL clause or fragment**
- Rule 3: Return **ONE concise hint (2–4 sentences maximum)**
- Rule 4: Focus on **concept / approach**, not exact syntax
- Rule 5: If the query is close, point out what needs adjusting **without fixing it**

### Context provided to the LLM
- Assignment difficulty level
- Involved table names
- The internal hints array stored in MongoDB (enriches the LLM's understanding without being revealed verbatim)
- The student's current query attempt

### Provider switching
Set `LLM_PROVIDER=gemini` or `LLM_PROVIDER=openai` in `.env`.  
Both providers use identical prompt templates — only the API client changes.
