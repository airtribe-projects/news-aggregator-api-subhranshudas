[![Open in Visual Studio Code](https://classroom.github.com/assets/open-in-vscode-2e0aaae1b6195c2367325f4f02e2d04e9abb55f0b24a779b69b11b9e10269abc.svg)](https://classroom.github.com/online_ide?assignment_repo_id=24010669&assignment_repo_type=AssignmentRepo)

# News Aggregator API

A REST API that aggregates news based on user preferences.

## Setup

```bash
git clone https://github.com/airtribe-projects/news-aggregator-api-subhranshudas.git
cd news-aggregator-api-subhranshudas
npm install
cp .env.example .env
```

Fill in the values in `.env` (see Environment Variables below).

## Environment Variables

| Variable | Description |
|---|---|
| `JWT_SECRET` | Secret used to sign JWTs. |
| `JWT_EXPIRY` | JWT expiry duration. Accepts seconds (`60`), or a string with unit — `s` (seconds), `m` (minutes), `h` (hours), `d` (days), `w` (weeks). e.g. `30m`, `2h`, `7d`. |
| `NEWS_API_URL` | News provider search endpoint URL. |
| `NEWS_API_KEY` | API key for the news provider. |
| `NEWS_PROVIDER` | News provider to use. Must match a key in `providers/index.js`. See supported values below. |
| `NEWS_CACHE_TTL_MS` | News cache TTL in milliseconds. e.g. `2700000` (45 min). |
| `NEWS_REFRESH_INTERVAL_MS` | Background cache refresh interval in milliseconds. Should be less than `NEWS_CACHE_TTL_MS`. e.g. `2400000` (40 min). |

### Supported News Providers

| `NEWS_PROVIDER` value | Provider | API docs | Free tier |
|---|---|---|---|
| `gnews` | GNews | [gnews.io](https://gnews.io/docs/v4) | 100 requests/day |

To add a new provider, create a file in `providers/` that exports `fetchArticles(preference) → Article[]` and register it in `providers/index.js`.

## Running

```bash
# production
npm run start

# development (auto-restarts on file changes)
npm run dev
```

## Running Tests

```bash
npm test
```

## Tech Stack

| Package | Purpose |
|---|---|
| `express` | HTTP server and routing |
| `jsonwebtoken` | JWT signing and verification |
| `bcryptjs` | Password hashing |
| `nodemon` | Auto-restart server during development |
| `dotenv` | Loads environment variables from `.env` |
| `zod` | Request body validation via schemas |
| `uuid` | Generate unique article IDs (`provider_uuid` format) |

## Project Structure

```
├── app.js                        # Express app setup, middleware, routes
├── server.js                     # Entry point — env check + listen
├── controllers/
│   ├── user.controller.js        # Route handlers for auth and preferences
│   └── news.controller.js        # Route handlers for news, read/favorite, search
├── services/
│   ├── user.service.js           # Business logic (signup, login)
│   └── news.service.js           # Orchestrates news fetching, caching, provider calls
├── routes/
│   ├── user.route.js             # /users/* route definitions
│   └── news.route.js             # /news/* route definitions
├── middlewares/
│   ├── auth.middleware.js        # JWT Bearer token verification
│   └── validate.middleware.js    # Higher-order Zod validation middleware
├── validators/
│   └── user.validator.js         # Zod schemas (signup, login, preferences)
├── providers/
│   ├── index.js                  # Provider registry — resolves active provider via NEWS_PROVIDER env var
│   └── gnews.js                  # GNews implementation (fetchArticles + mapArticle)
├── store/
│   ├── users.js                  # In-memory user store (singleton class with optional debug logging)
│   └── news-cache.js             # In-memory TTL cache for news articles
├── jobs/
│   └── newsrefresh.job.js        # Background job — periodically pre-warms news cache for all users
├── errors/
│   └── app-error.js              # AppError class for typed error handling
├── utils/
│   └── messages.js               # Centralised response/error message strings
├── test/
│   └── server.test.js            # Test suite
├── .env.example                  # Environment variable template
└── package.json
```

## Troubleshooting

- **`GET /news` returns `{ news: [] }`** — you've likely hit the GNews free tier limit of 100 requests/day. Each `npm test` run consumes 3 requests (one per preference). Create a new free API key at [gnews.io](https://gnews.io) and update `NEWS_API_KEY` in your `.env` file.

## Assumptions
- **Test suite is not mocked** — the provided `test/server.test.js` makes real API calls to GNews and has not been modified. We have tried to not touch the `server.test.js` file at all, since its kind of contract for submission. Ideally external API calls would be mocked in tests for determinism, speed, and to avoid consuming rate limits.
- **In-memory data store** — a `Map`-backed singleton is used instead of a database to keep scope simple and avoid breaking the test suite. In production, `UserStore` would be swapped for PostgreSQL or MongoDB (durable, relational/document storage for user data, preferences, read/favorite articles), and `NewsCache` would be replaced with Redis (native TTL support, in-memory performance, persistent across server restarts — purpose-built for caching external API responses).
- **Lazy cache eviction** — `NewsCache` uses lazy expiration; stale entries are only evicted when accessed via `get()`. Entries for inactive users stay in memory until next access. Redis handles this automatically via background key expiry sweeps.
- **Route paths differ from the brief** — the assignment specifies `POST /register`, `POST /login`, `GET /preferences`, and `PUT /preferences`, but the provided test suite uses `POST /users/signup`, `POST /users/login`, `GET /users/preferences`, and `PUT /users/preferences`. The test contract takes precedence.
- **Signup returns `200`, not `201`** — the test asserts `200` on successful registration. A `201 Created` would be more semantically correct but would break the tests.
- **Preferences are accepted at signup** — the brief does not mention it, but the test calls `GET /users/preferences` before any `PUT` and asserts it matches what was sent at signup. Storing preferences at signup is required for the test to pass.
- **`GET /news` never returns `5xx`** — on any provider failure or unexpected error the endpoint falls back to `200 { news: [] }`. This is required by the test suite.
- **Article identity is a provider-prefixed UUID** — each article gets a unique `id` (`gnews_<uuid>`) generated at fetch time in `mapArticle`. The client receives this `id` in `GET /news` responses and uses it as the path param in `POST /news/:id/read` and `POST /news/:id/favorite`. The full article object is sent in the request body and stored directly in `UserStore` — no cache lookup needed, no cache invalidation risk.


## Design Decisions
- **Route prefix `/users`** — all auth and preference routes are grouped under `/users` to match the test contract and keep routes namespaced cleanly.
- **`bcryptjs` over native `bcrypt`** — avoids `node-gyp` native compilation issues in CI environments.
- **Global `fetch` (Node 18+) instead of `axios`** — the brief suggests `axios`, but Node's built-in `fetch` covers the same use case with no extra dependency.
- **Provider pattern** — `news.service.js` is provider-agnostic. The active provider is resolved via `NEWS_PROVIDER` env var. Each provider implements `fetchArticles(preference) → Article[]`, making it easy to swap or add providers.
- **Parallel GNews calls** — `Promise.all` fires one request per preference concurrently; results are flattened into a single array.
- **`AppError` pattern** — services throw `new AppError(message, statusCode)`; controllers catch and distinguish known errors from unexpected ones.
- **No env fallbacks** — all required vars are validated at startup (`server.js`); the process exits with a clear message if any are missing rather than silently using a default.
- **Zod validation via higher-order middleware** — a single `validate(schema)` wrapper is reused across all routes, keeping route files clean.
- **Periodic background cache refresh** — isolated in `jobs/newsrefresh.job.js`, started inside `server.js`'s `listen` callback. Uses a dedicated `NEWS_REFRESH_INTERVAL_MS` env var set intentionally less than `NEWS_CACHE_TTL_MS` (e.g. 4min vs 5min) — ensuring the job always fires into an expired cache, pre-warming it before the next user request, while the TTL window absorbs job fires that land on a still-valid cache (no-ops), minimising unnecessary API calls. Values are set conservatively (`TTL=45min, REFRESH=40min`) to respect the free tier GNews rate limit of 100 requests/day — each refresh makes one API call per user preference.
- **Kebab-case filenames** throughout the project.

## APIs

All protected routes require an `Authorization: Bearer <token>` header.

---

### POST `/users/signup`

Register a new user.

**Request body**
```json
{
  "name": "Clark Kent",
  "email": "clark@superman.com",
  "password": "Krypt()n8",
  "preferences": ["movies", "comics"]
}
```

`name`, `email`, and `password` are required — omitting any returns `400`. `preferences` is optional (defaults to `[]`) but can be seeded at signup.

**Response `200`**
```json
{ "message": "User registered successfully" }
```

**Response `409`** — email already registered.

**Examples**
```bash
# Happy path
curl -s -i -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Clark Kent","email":"clark@superman.com","password":"Krypt()n8","preferences":["movies","comics"]}'

# Missing email → 400
curl -s -i -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Clark Kent","password":"Krypt()n8"}'

# Missing name → 400
curl -s -i -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"clark@superman.com","password":"Krypt()n8"}'

# Missing password → 400
curl -s -i -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Clark Kent","email":"clark@superman.com"}'

# No preferences (optional) → 200
curl -s -i -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Clark Kent","email":"clark2@superman.com","password":"Krypt()n8"}'

# Invalid email format → 400
curl -s -i -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Clark Kent","email":"notanemail","password":"Krypt()n8"}'

# Empty body → 400
curl -s -i -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{}'

# Duplicate email → 409 (run happy path first)
curl -s -i -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Clark Kent","email":"clark@superman.com","password":"Krypt()n8"}'
```

---

### POST `/users/login`

Authenticate and receive a JWT.

**Request body**
```json
{
  "email": "clark@superman.com",
  "password": "Krypt()n8"
}
```

**Response `200`**
```json
{ "token": "<jwt>" }
```

**Response `401`** — wrong password or unknown email.

**Examples**
```bash
# Happy path
curl -s -i -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"clark@superman.com","password":"Krypt()n8"}'

# Wrong password → 401
curl -s -i -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"clark@superman.com","password":"wrongpassword"}'

# Unknown email → 401
curl -s -i -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"unknown@example.com","password":"Krypt()n8"}'

# Missing email → 400
curl -s -i -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"password":"Krypt()n8"}'

# Missing password → 400
curl -s -i -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"clark@superman.com"}'

# Empty body → 400
curl -s -i -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

### GET `/users/preferences`

Get the authenticated user's news preferences.

**Headers**
```
Authorization: Bearer <token>
```

**Response `200`**
```json
{ "preferences": ["movies", "comics"] }
```

**Response `401`** — missing or invalid token.

**Examples**
```bash
# Happy path → 200
curl -s -i http://localhost:3000/users/preferences \
  -H "Authorization: Bearer <token>"

# No token → 401
curl -s -i http://localhost:3000/users/preferences
```

---

### PUT `/users/preferences`

Replace the authenticated user's news preferences.

**Headers**
```
Authorization: Bearer <token>
```

**Request body**
```json
{ "preferences": ["movies", "comics", "games"] }
```

**Response `200`**
```json
{ "message": "Preferences updated successfully" }
```

**Response `401`** — missing or invalid token.

**Examples**
```bash
# Happy path → 200
curl -s -i -X PUT http://localhost:3000/users/preferences \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"preferences":["movies","comics","games"]}'

# Verify change with GET → 200 + ["movies", "comics", "games"]
curl -s -i http://localhost:3000/users/preferences \
  -H "Authorization: Bearer <token>"

# No token → 401
curl -s -i -X PUT http://localhost:3000/users/preferences \
  -H "Content-Type: application/json" \
  -d '{"preferences":["movies"]}'

# Invalid token → 401
curl -s -i -X PUT http://localhost:3000/users/preferences \
  -H "Authorization: Bearer invalidtoken" \
  -H "Content-Type: application/json" \
  -d '{"preferences":["movies"]}'

# Missing preferences field → 400
curl -s -i -X PUT http://localhost:3000/users/preferences \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

### GET `/news`

Fetch news articles based on the authenticated user's preferences.

**Headers**
```
Authorization: Bearer <token>
```

**Response `200`**
```json
{ "news": [ ... ] }
```

Returns an empty array if no API key is configured or GNews is unavailable — never returns `5xx`.

Each article in the response has the following shape:
```json
{
  "id": "gnews_550e8400-e29b-41d4-a716-446655440000",
  "title": "DC Comics announces new Superman series",
  "description": "DC Comics has revealed...",
  "url": "https://comicsbeat.com/superman-2025",
  "image": "https://comicsbeat.com/superman-cover.jpg",
  "publishedAt": "2024-06-06T10:30:00Z",
  "source": {
    "name": "Comics Beat",
    "url": "https://comicsbeat.com"
  }
}
```

**Response `401`** — missing or invalid token.

**Examples**
```bash
# Happy path → 200 + { news: [...] }
curl -s -i http://localhost:3000/news \
  -H "Authorization: Bearer <token>"

# No token → 401
curl -s -i http://localhost:3000/news

# Invalid token → 401
curl -s -i http://localhost:3000/news \
  -H "Authorization: Bearer invalidtoken"
```

---

### POST `/news/:id/read`

Mark a news article as read. Use the `id` field from a `GET /news` response.

**Headers**
```
Authorization: Bearer <token>
```

**Request body**
```json
{
  "article": {
    "id": "gnews_550e8400-e29b-41d4-a716-446655440000",
    "title": "DC Comics announces new Superman series",
    "description": "DC Comics has revealed...",
    "url": "https://comicsbeat.com/superman-2025",
    "image": "https://comicsbeat.com/superman-cover.jpg",
    "publishedAt": "2024-06-06T10:30:00Z",
    "source": {
      "name": "Comics Beat",
      "url": "https://comicsbeat.com"
    }
  }
}
```

**Response `200`**
```json
{ "message": "Article marked as read" }
```

**Response `400`** — invalid or missing article body.

**Response `401`** — missing or invalid token.

**Examples**
```bash
# Happy path → 200
curl -s -i -X POST http://localhost:3000/news/gnews_550e8400-e29b-41d4-a716-446655440000/read \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"article":{"id":"gnews_550e8400-e29b-41d4-a716-446655440000","title":"DC Comics announces new Superman series","description":"DC Comics has revealed...","url":"https://comicsbeat.com/superman-2025","image":"https://comicsbeat.com/superman-cover.jpg","publishedAt":"2024-06-06T10:30:00Z","source":{"name":"Comics Beat","url":"https://comicsbeat.com"}}}'

# Marking same article twice → 200 (no-op, not an error)
# Missing article body → 400
curl -s -i -X POST http://localhost:3000/news/gnews_550e8400-e29b-41d4-a716-446655440000/read \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'

# No token → 401
curl -s -i -X POST http://localhost:3000/news/gnews_550e8400-e29b-41d4-a716-446655440000/read
```

---

### GET `/news/read`

Retrieve all articles the authenticated user has marked as read.

**Headers**
```
Authorization: Bearer <token>
```

**Response `200`**
```json
{ "articles": [ ... ] }
```

**Response `401`** — missing or invalid token.

**Examples**
```bash
# Happy path → 200 + { articles: [...] }
curl -s -i http://localhost:3000/news/read \
  -H "Authorization: Bearer <token>"

# No token → 401
curl -s -i http://localhost:3000/news/read
```

---

### POST `/news/:id/favorite`

Mark a news article as a favorite. Use the `id` field from a `GET /news` response. Request body and responses are identical to `POST /news/:id/read`.

**Examples**
```bash
# Happy path → 200
curl -s -i -X POST http://localhost:3000/news/gnews_550e8400-e29b-41d4-a716-446655440000/favorite \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"article":{"id":"gnews_550e8400-e29b-41d4-a716-446655440000","title":"DC Comics announces new Superman series","description":"DC Comics has revealed...","url":"https://comicsbeat.com/superman-2025","image":"https://comicsbeat.com/superman-cover.jpg","publishedAt":"2024-06-06T10:30:00Z","source":{"name":"Comics Beat","url":"https://comicsbeat.com"}}}'

# No token → 401
curl -s -i -X POST http://localhost:3000/news/gnews_550e8400-e29b-41d4-a716-446655440000/favorite
```

---

### GET `/news/favorites`

Retrieve all articles the authenticated user has marked as favorite.

**Headers**
```
Authorization: Bearer <token>
```

**Response `200`**
```json
{ "articles": [ ... ] }
```

**Response `401`** — missing or invalid token.

**Examples**
```bash
# Happy path → 200 + { articles: [...] }
curl -s -i http://localhost:3000/news/favorites \
  -H "Authorization: Bearer <token>"

# No token → 401
curl -s -i http://localhost:3000/news/favorites
```

---

### GET `/news/search/:keyword`

Search for news articles by keyword, independent of user preferences.

**Headers**
```
Authorization: Bearer <token>
```

**Response `200`**
```json
{ "news": [ ... ] }
```

Returns an empty array on provider failure — never returns `5xx`.

**Response `401`** — missing or invalid token.

**Examples**
```bash
# Single keyword → 200 + { news: [...] }
curl -s -i http://localhost:3000/news/search/superman \
  -H "Authorization: Bearer <token>"

# Multi-word keyword (URL encoded)
curl -s -i http://localhost:3000/news/search/superman%20comics \
  -H "Authorization: Bearer <token>"

# No token → 401
curl -s -i http://localhost:3000/news/search/superman
```
