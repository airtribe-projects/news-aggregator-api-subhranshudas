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

## Environment Variables

| Variable | Description |
|---|---|
| `JWT_SECRET` | Secret used to sign JWTs. |
| `JWT_EXPIRY` | JWT expiry duration. Defaults to `24h` if unset. Accepts seconds (`60`), or a string with unit — `s` (seconds), `m` (minutes), `h` (hours), `d` (days), `w` (weeks). e.g. `30m`, `2h`, `7d`. |
| `GNEWS_API_KEY` | API key for GNews. Omitting it returns empty news gracefully. |

## Project Structure

```
├── app.js                        # Express app setup, middleware, routes
├── server.js                     # Entry point — env check + listen
├── controllers/
│   └── user.controller.js        # Route handlers
├── services/
│   └── user.service.js           # Business logic (signup, login)
├── routes/
│   └── user.route.js             # Route definitions
├── middlewares/
│   ├── auth.middleware.js        # JWT Bearer token verification
│   └── validate.middleware.js    # Higher-order Zod validation middleware
├── validators/
│   └── user.validator.js         # Zod schemas (signup, login, preferences)
├── store/
│   └── users.js                  # In-memory user store (singleton class with optional debug logging)
├── errors/
│   └── app-error.js              # AppError class for typed error handling
├── utils/
│   └── messages.js               # Centralised response/error message strings
├── test/
│   └── server.test.js            # Test suite
├── .env.example                  # Environment variable template
└── package.json
```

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

**Response `401`** — missing or invalid token.

---

## Assumptions

- **Preferences are accepted at signup** — the Step 2 requirements don't mention it, but the test calls `GET /users/preferences` before any `PUT` and asserts it matches what was sent at signup. Storing preferences during signup is required for the test to pass.
