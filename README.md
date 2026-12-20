# Assignment 1 - Tasks API (pure Node.js)

- **Full name:** Kalybek Zhumbekov
- **Group:** SE-2533
- **Last digit of student ID:** 0
- **Variant:** 0 - Tasks, `/api/tasks`, filter by `status`

A small JSON REST API built with only Node.js built-in modules (no Express, no dependencies). Data is stored in `data/tasks.json`.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install     # no runtime dependencies to install
npm start       # node src/server.js
npm run dev     # node --watch src/server.js (auto-restart)
```

The server listens on `process.env.PORT`, or on port `3000` if it is not set.

## Task fields

| Field | Rules |
|-------|-------|
| `title` | required, string, 1-100 chars |
| `description` | optional string |
| `status` | required, `todo` / `in-progress` / `done` |
| `dueDate` | required, valid date `YYYY-MM-DD` |

The server sets `id` (`crypto.randomUUID()`), `createdAt` and `updatedAt`; values sent by the client for them are ignored.

## Endpoints

| Method | Path | Action | Success | Errors |
|--------|------|--------|---------|--------|
| GET | `/` | API info | 200 | - |
| GET | `/api/tasks` | List tasks, optional `?status=` filter | 200 | - |
| GET | `/api/tasks/:id` | Get one task | 200 | 404 |
| POST | `/api/tasks` | Create a task | 201 + `Location` | 400 |
| PUT | `/api/tasks/:id` | Replace a task | 200 | 400, 404 |
| PATCH | `/api/tasks/:id` | Update sent fields only | 200 | 400, 404 |
| DELETE | `/api/tasks/:id` | Delete a task | 204 | 404 |

Unknown paths return 404; a known path with an unsupported method returns 405 with an `Allow` header.

### curl examples

```bash
# API info
curl http://localhost:3000/

# List all tasks / filter by status
curl http://localhost:3000/api/tasks
curl "http://localhost:3000/api/tasks?status=todo"

# Get one task
curl http://localhost:3000/api/tasks/<id>

# Create
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Prepare slides","status":"todo","dueDate":"2027-01-25"}'

# Replace (all required fields)
curl -X PUT http://localhost:3000/api/tasks/<id> \
  -H "Content-Type: application/json" \
  -d '{"title":"Prepare slides","status":"in-progress","dueDate":"2027-01-26"}'

# Partial update
curl -X PATCH http://localhost:3000/api/tasks/<id> \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'

# Delete
curl -X DELETE http://localhost:3000/api/tasks/<id>
```

## Response format

- One record: `{ "data": { ... } }`
- A list: `{ "count": 2, "data": [ ... ] }`
- An error: `{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }` (`details` only for validation errors)

## Project structure

```
src/server.js     server, request logger, top-level error handling
src/router.js     matches method + path to a handler
src/handlers.js   one function per endpoint
src/storage.js    readAll() / writeAll() with fs/promises
src/validate.js   validation rules for tasks
src/utils.js      sendJson(), sendError(), parseBody()
data/tasks.json   stored data (sample records included)
postman/          Postman Collection v2.1
```

## Testing

Import `postman/assignment1.postman_collection.json` into Postman. It has the 7 endpoint requests and 4 error cases (invalid JSON, validation error, 404, 405).

## AI usage statement

I used AI tools (such as ChatGPT/Claude) during this assignment for:

- debugging errors in my code;
- asking for advice and explanations of Node.js concepts;
- sometimes generating some parts of the code.

I reviewed, tested and understand all the code I submitted, and I can explain it during the defense.
