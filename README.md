# express-ts-jwt-postgres-api

A REST API boilerplate built with **Express**, **TypeScript**, **JWT authentication**, **Prisma ORM** and **PostgreSQL**. Includes full CRUD, bcrypt password hashing, and CORS support.

## Stack

- Express
- TypeScript
- Prisma ORM
- Postgres Database
- JWT — JSON Web Tokens authentication
- bcrypt — password hashing
- CORS

---

## Project Structure

```
├── src/
│   ├── server.ts               ← Entry point
│   ├── db.ts                   ← Prisma client singleton
│   ├── generated/
│   │   └── prisma/             ← Auto-generated Prisma client (do not edit)
│   ├── middleware/
│   │   └── auth.ts             ← JWT authentication middleware
│   ├── routes/
│   │   ├── auth.ts             ← POST /api/auth/register & /api/auth/login
│   │   └── items.ts            ← Full CRUD — GET, POST, PUT, DELETE
│   └── types/
│       └── express.d.ts        ← AuthRequest type extending Express Request
├── prisma/
│   ├── schema.prisma           ← Database models
│   └── migrations/             ← Migration history
├── prisma.config.ts            ← Prisma configuration
├── tsconfig.json
├── .env                        ← Your local environment variables (not committed)
└── package.json
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create account, returns JWT |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/items` | ✅ | Get all items for logged-in user |
| GET | `/api/items/:id` | ✅ | Get single item |
| POST | `/api/items` | ✅ | Create item |
| PUT | `/api/items/:id` | ✅ | Update item |
| DELETE | `/api/items/:id` | ✅ | Delete item |
| GET | `/api/health` | ❌ | Health check |

Protected routes require the JWT in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Getting Started

### 1. Create a Postgres Database in pgAdmin

1. Open **pgAdmin** and connect to your PostgreSQL server
2. Right-click **Databases** → **Create** → **Database**
3. Give it a name e.g. `express_api` and click **Save**

---

### 2. Create your `.env` file

Create a `.env` file in the project root with the following — do not commit this file:

```env
PORT=3000

# Postgres connection string
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE_NAME
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/express_api"

# JWT secret — replace with a long random string
# Generate one with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=your_long_random_secret_here

# Your frontend URL — used for CORS
CORS_ORIGIN=http://localhost:5173
```

---

### 3. Install Dependencies

```bash
npm install
```

---

### 4. Set Up Prisma

Run the following commands in order:

```bash
# Step 1 — Push the schema to your database (creates the tables)
npx prisma migrate dev

# Step 2 — Generate the Prisma client
npx prisma generate
```

You should see the `users` and `items` tables appear in pgAdmin after step 1.

> **Note:** Any time you change `prisma/schema.prisma` in future, re-run both commands to keep your database and generated client in sync.

---

### 5. Start the Development Server

```bash
npm run dev
```

You should see:
```
Server started on port: 3000
```

The server watches for file changes and reloads automatically — no need for nodemon.

---

### 6. Test the API

Install the **REST Client** extension in Visual Studio Code:

1. Open VS Code → Extensions (`Cmd+Shift+X`)
2. Search for **REST Client** by Huachao Mao
3. Click **Install**

Then create a file called `test.http` in the project root and paste the following:

```http
@baseUrl = http://localhost:3000
@token = REPLACE_AFTER_LOGIN

### Register
POST {{baseUrl}}/api/auth/register
Content-Type: application/json

{
  "name": "Your Name",
  "email": "you@example.com",
  "password": "password123"
}

### Login
POST {{baseUrl}}/api/auth/login
Content-Type: application/json

{
  "email": "you@example.com",
  "password": "password123"
}

### Get all items
GET {{baseUrl}}/api/items
Authorization: Bearer {{token}}

### Get item by ID
GET {{baseUrl}}/api/items/1
Authorization: Bearer {{token}}

### Create item
POST {{baseUrl}}/api/items
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "title": "My first item",
  "description": "This is a test item"
}

### Update item
PUT {{baseUrl}}/api/items/1
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "title": "Updated title",
  "description": "Updated description"
}

### Delete item
DELETE {{baseUrl}}/api/items/1
Authorization: Bearer {{token}}

### Health check
GET {{baseUrl}}/api/health
```

**Testing workflow:**

1. Click **Send Request** above `### Register`
2. Click **Send Request** above `### Login` — copy the `token` from the response body
3. Paste the token into `@token =` at the top of the file
4. All protected requests will now use that token automatically

---

## Adding New Resources

To extend the API with a new resource (e.g. `Project`):

1. Add the model to `prisma/schema.prisma`
2. Run `npx prisma migrate dev` to update the database and regenerate the client
3. Create `src/routes/projects.ts` following the same pattern as `items.ts`
4. Register the router in `src/server.ts`:

```ts
import projectsRouter from './routes/projects.js';
app.use('/api/projects', projectsRouter);
```

The JWT, CORS, middleware and database connection all work automatically for every new route.

---

