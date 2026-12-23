# Blog API — Week 9: Node.js & Backend Development

A complete RESTful **Blog API** built with **Node.js** and **Express.js**, structured to match the Week 9 GitHub submission requirements. It includes **JWT authentication**, **full CRUD for posts and nested comments**, request **validation**, **logging**, centralized **error handling**, **Swagger UI** docs, and a **Postman collection**.

---

## 1. Project Overview

### Goals & Objectives
- Build a clean RESTful backend API using Express.js routing, controllers, and middleware.
- Secure protected endpoints with stateless **JWT** authentication and **bcrypt** password hashing.
- Enforce resource ownership authorization (`403 Forbidden` for non-authors).
- Provide complete API documentation via **Swagger UI** (`/api-docs`) and **Postman** (`postman-collection.json`).

---

## 2. Theory Concepts

- **Node.js & Event-Driven Architecture**: Server-side JavaScript running on V8 with a non-blocking, event-driven I/O loop suitable for concurrent HTTP APIs.
- **RESTful APIs & HTTP Methods**: `GET` (read), `POST` (create), `PUT` (update), `DELETE` (remove).
- **HTTP Status Codes**: `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error`.
- **Middleware Pipeline**: `cors()` → `express.json()` → `requestLogger` → Route validation / `authenticate` → Controller → `notFoundHandler` / `errorHandler`.
- **Environment Configuration**: Managed with `dotenv` using `.env` (template provided in `.env.example`).

---

## 3. GitHub File Structure

```text
.
├── server.js                         # Express app, Swagger docs (/api-docs), routes, startup
├── package.json                      # Scripts and dependencies
├── .env.example                      # Environment variable template
├── README.md                         # Project documentation
├── postman-collection.json           # Postman v2.1 collection with tests
└── src/
    ├── controllers/
    │   └── postController.js         # Post & comment CRUD controllers + in-memory store
    ├── routes/
    │   └── postRoutes.js             # Post/comment routes + request validation middleware
    └── middleware/
        ├── auth.js                   # JWT auth guard, validators, and /api/auth router
        └── errorHandler.js           # AppError, requestLogger, 404 & global error handler
```

---

## 4. Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# (Windows PowerShell: Copy-Item .env.example .env)
# Update JWT_SECRET in .env with a strong secret

# 3. Start the server
npm start       # production
npm run dev     # development (node --watch server.js)
```

Once running:
- **API Root**: `http://localhost:3000/`
- **Health Check**: `http://localhost:3000/api/health`
- **Swagger UI Docs**: `http://localhost:3000/api-docs`

---

## 5. API Documentation

Protected endpoints require:
```http
Authorization: Bearer <your_jwt_token>
```

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | No | Server health status and uptime |
| `POST` | `/api/auth/register` | No | Register a new user and return JWT |
| `POST` | `/api/auth/login` | No | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Yes | Get authenticated user profile |
| `GET` | `/api/posts` | No | List posts (`?search=`, `?tag=`, `?page=`, `?limit=`) |
| `GET` | `/api/posts/:id` | No | Get a single post with its comments |
| `POST` | `/api/posts` | Yes | Create a blog post (`title`, `content`, optional `tags`) |
| `PUT` | `/api/posts/:id` | Yes (Author) | Update a blog post |
| `DELETE` | `/api/posts/:id` | Yes (Author) | Delete a post and cascade-delete its comments |
| `GET` | `/api/posts/:postId/comments` | No | List comments for a post |
| `POST` | `/api/posts/:postId/comments` | Yes | Add a comment (`content`) |
| `PUT` | `/api/posts/:postId/comments/:commentId` | Yes (Author) | Update a comment |
| `DELETE` | `/api/posts/:postId/comments/:commentId` | Yes (Author) | Delete a comment |

### Example Request (`POST /api/posts`)
```json
{
  "title": "Building REST APIs with Express",
  "content": "A complete guide to routes, controllers, and middleware.",
  "tags": ["nodejs", "express"]
}
```

### Example cURL Commands
```bash
# Health check
curl http://localhost:3000/api/health

# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Dev","email":"alex@example.com","password":"secret123"}'

# Search posts by tag
curl "http://localhost:3000/api/posts?tag=nodejs&search=express"
```

---

## 6. Technical Details

- **Authentication**: Passwords hashed with `bcryptjs` (`10` salt rounds). Tokens signed with `jsonwebtoken` using `JWT_SECRET` and `JWT_EXPIRES_IN`.
- **Authorization**: Only the author (`resource.authorId === req.user.id`) may `PUT` or `DELETE` a post or comment; other users receive `403 Forbidden`.
- **In-Memory Data Store**: Uses sequential integer IDs (`nextUserId`, `nextPostId`, `nextCommentId`) to prevent ID collisions during rapid requests. Replace with MongoDB/PostgreSQL for persistent production storage.
- **Validation & Error Handling**: Validates email format, password length, post title/content/tags, non-empty comments, and positive integer ID params. Handles malformed JSON (`400`) and JWT errors (`401`) centrally, hiding stack traces when `NODE_ENV !== 'development'`.

---

## 7. Testing Evidence

Import `postman-collection.json` into **Postman** to run all 14 requests across 4 folders (`System`, `Auth`, `Posts`, `Comments`). Built-in test scripts automatically store `token`, `postId`, and `commentId` between requests and assert HTTP status codes and response structures.

Interactive testing is also available in **Swagger UI** at `http://localhost:3000/api-docs`.

---

## 8. Deployment (Railway / Render)

1. Push these 9 files to a GitHub repository.
2. Connect the repository on [Render](https://render.com) or [Railway](https://railway.app).
3. Configure **Build Command**: `npm install` and **Start Command**: `npm start`.
4. Set environment variables: `NODE_ENV=production`, `JWT_SECRET=<strong-random-secret>`, `JWT_EXPIRES_IN=1d`, `CORS_ORIGIN=*`.
5. Verify via `/api/health` and `/api-docs`.
6. ![Uploading Screenshot 2026-12-23 145822.png…]()
7. ![Uploading image.png…]()
8. ![Uploading image.png…]()
9. ![Uploading image.png…]()




