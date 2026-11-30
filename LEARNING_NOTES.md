# Personal Task Manager — Learning Notes

A step-by-step revision guide for this MERN project.

> **Tip — Inspect Exact Code Changes with Git Tags:**
> - `git tag` — list all step tags
> - `git show step-3` — view every line added/edited in Step 3
> - `git diff step-2 step-3` — compare two steps side-by-side

---

## Step 1: Project Setup & Git Initialization (`step-1`)
**Files created:** `.gitignore`, `README.md`, `server/`, `client/`

- Separated backend (`server/`) and frontend (`client/`) so each has its own `package.json` and dependencies.
- Added `.gitignore` to keep `node_modules/`, `.env` (secrets), and production builds out of GitHub.
- Initialized Git on branch `main` (`git init -b main`) and made the initial commit.
- **Note:** Git only tracks files, not empty directories.

---

## Step 2: Basic Express Server (`step-2`)
**Files created:** `server/package.json`, `server/.env.example`, `server/.env` (gitignored), `server/server.js`

- **Packages installed:**
  - `express` — web framework for REST API routes.
  - `cors` — allows our React frontend (different port) to call the Express API.
  - `dotenv` — loads key-value pairs from `.env` into `process.env`.
  - `nodemon` (devDependency) — auto-restarts the server on file save (`npm run dev`).
- **Middleware vs. Route Handlers:**
  - `app.use(cors())` and `app.use(express.json())` are **middlewares** — checkpoints that run on every request before your route and call `next()`.
  - `app.get('/api/health', ...)` is a **route handler** — runs only for that HTTP method + path and ends the request with `res.json(...)`.
- **Error Handling:**
  - If the server crashes / isn't running, clients get `ECONNREFUSED` (check terminal logs).
  - If an error occurs inside Express (invalid JSON in `express.json()`, synchronous `throw`, or rejected `async` Promise in Express 5), Express automatically jumps to the 4-parameter global error handler `(err, req, res, next)`.
  - Unmatched URLs hit the 404 catch-all handler at the bottom of the routes.

---

## Step 3: Connect MongoDB Atlas with Mongoose (`step-3`)
**Files created/updated:** `server/config/db.js`, `server/server.js`, `server/.env.example`, `server/.env`

- **Packages installed:** `mongoose` (ODM that gives MongoDB schemas, validation, and clean JS queries).
- **Modular DB config (`server/config/db.js`):**
  - Uses `async / await` with `mongoose.connect(process.env.MONGO_URI)`.
  - Calls `process.exit(1)` if connecting fails so the server never runs silently broken.
- **Safe `.env` path:** Used `dotenv.config({ path: path.join(__dirname, '.env') })` so `server/.env` loads regardless of which directory Node is run from.
- **DB-first startup:** `startServer()` runs `await connectDB()` *before* `app.listen(PORT)`.
- **Live health check (`GET /api/health`):** Checks `mongoose.connection.readyState === 1` and returns `200 OK` (`connected`) or `503` (`disconnected`).

---

## Step 4: User and Task Mongoose Schemas (`step-4`)
**Files created:** `server/models/User.js`, `server/models/Task.js`

- **Schema vs. Model:**
  - A **Schema** defines the blueprint (field types, defaults, validation rules).
  - A **Model** (`mongoose.model('Task', taskSchema)`) wraps the schema so we can run DB operations (`Task.create`, `Task.find`, `Task.findByIdAndDelete`, etc.) on the `tasks` collection.
- **User schema highlights:**
  - `unique: true` + `lowercase: true` on `email` prevents duplicate accounts (`User@Mail.com` and `user@mail.com` become the same).
  - `select: false` on `password` prevents the password hash from accidentally leaking in API responses (we opt-in during login with `.select('+password')`).
- **Task schema & Relationships:**
  - `user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }` creates a **one-to-many relationship** (1 User → many Tasks) and lets us enforce that users only access their own tasks.
  - `enum` restricts `status` to `['pending', 'completed']` and `priority` to `['low', 'medium', 'high']`.
  - `{ timestamps: true }` automatically manages `createdAt` and `updatedAt`.
