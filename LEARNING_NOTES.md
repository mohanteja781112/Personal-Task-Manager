# Personal Task Manager — Learning Notes

A step-by-step revision guide for this MERN project.

> **Tip — Inspect Exact Code Changes with Git Tags:**
>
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
- **DB-first startup:** `startServer()` runs `await connectDB()` _before_ `app.listen(PORT)`.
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

---

## Step 5: Authentication APIs with `bcrypt` & `JWT` (`step-5`)
**Files created/updated:** `server/utils/generateToken.js`, `server/controllers/authController.js`, `server/routes/authRoutes.js`, `server/server.js`, `server/.env.example`, `server/.env` (gitignored)

- **Packages installed:** `bcrypt` (password hashing) and `jsonwebtoken` (signing/verifying JWTs).
- **Routes vs. Controllers (Clean MVC separation):**
  - `routes/authRoutes.js` maps URLs (`POST /api/auth/register`, `POST /api/auth/login`) using `express.Router()`.
  - `controllers/authController.js` holds the actual business logic.
- **Why `bcrypt` (Password Hashing)?**
  - Never store plain-text passwords in a database.
  - `bcrypt.genSalt(10)` adds random data (a salt) so two users with the same password still get completely different hashes.
  - Hashing is **one-way** — during login we never "decrypt" it; instead we call `bcrypt.compare(plainPassword, user.password)`.
- **How JWT (JSON Web Token) Works:**
  - `jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })` creates a signed 3-part string (`Header.Payload.Signature`).
  - Only our server knows `JWT_SECRET`, so if anyone tampers with the payload (e.g., changing `id`), signature verification fails in Step 6.
- **Security details:**
  - Login explicitly uses `.select('+password')` since `User.js` hides `password` by default (`select: false`).
  - Login returns the same generic `401 Invalid email or password` whether the email or password is wrong so attackers can't guess registered emails.
  - HTTP status codes used: `201 Created` (register), `200 OK` (login), `400 Bad Request` (missing/short input), `401 Unauthorized` (bad credentials), `409 Conflict` (duplicate email).

---

## Step 6: Auth Middleware & Protected Task CRUD APIs (`step-6`)
**Files created/updated:** `server/middleware/authMiddleware.js`, `server/controllers/taskController.js`, `server/routes/taskRoutes.js`, `server/controllers/authController.js`, `server/routes/authRoutes.js`, `server/server.js`

- **Custom Auth Middleware (`protect`):**
  - Reads `Authorization: Bearer <token>` from `req.headers.authorization`.
  - Verifies signature & expiration with `jwt.verify(token, process.env.JWT_SECRET)`.
  - Loads the user from MongoDB, attaches them to `req.user`, and calls `next()`.
  - Rejects missing, tampered, or expired tokens with `401 Unauthorized`.
- **Protecting All Task Routes at Once:**
  - `router.use(protect)` inside `taskRoutes.js` runs the JWT check before every `/api/tasks` endpoint.
  - Also added `GET /api/auth/me` (protected with `protect`) so React can restore the user's session on page refresh.
- **REST CRUD Mapping:**
  - **C**reate → `POST /api/tasks` (`201 Created`)
  - **R**ead → `GET /api/tasks` (supports `?status=` and `?priority=`) & `GET /api/tasks/:id` (`200 OK`)
  - **U**pdate → `PUT /api/tasks/:id` (`200 OK`, with `{ new: true, runValidators: true }`)
  - **D**elete → `DELETE /api/tasks/:id` (`200 OK`)
- **Authorization / Ownership Rules (Critical Security Habits):**
  - Always set `user: req.user._id` on create — **never** trust a user ID sent in `req.body`.
  - Always query with `{ _id: id, user: req.user._id }` on read/update/delete so users can **never** view, edit, or delete another user's tasks.
  - Whitelist editable fields (`title`, `description`, `status`, `priority`, `dueDate`) so nobody can overwrite `user` ownership in `PUT`.

---

## Step 7: Scaffold React App, Routing & Auth Context (`step-7`)
**Files created:** `client/package.json`, `client/vite.config.js`, `client/index.html`, `client/.env.example`, `client/.env` (gitignored), `client/src/main.jsx`, `client/src/App.jsx`, `client/src/index.css`, `client/src/api/apiClient.js`, `client/src/context/AuthContext.jsx`, `client/src/components/Navbar.jsx`, `client/src/components/ProtectedRoute.jsx`, `client/src/pages/LoginPage.jsx`, `client/src/pages/RegisterPage.jsx`, `client/src/pages/DashboardPage.jsx`

- **Single-Page Application (SPA) with Vite + React:**
  - `client/index.html` has one `<div id="root"></div>`; `main.jsx` mounts our entire React tree inside it.
  - Vite exposes frontend env vars only when prefixed with **`VITE_`** (`import.meta.env.VITE_API_URL`).
- **Central API Helper (`apiClient.js`):**
  - Wraps `fetch()` so every API call automatically sends JSON, attaches `Authorization: Bearer <token>` from `localStorage`, and throws readable error messages from our Express backend.
- **Global Auth State with React Context (`AuthContext.jsx`):**
  - Avoids passing `user` and `logout` props down through every layer ("prop drilling").
  - Uses `useState` + `useEffect` to automatically call `GET /api/auth/me` on page refresh so logged-in users stay logged in (and expired tokens get cleared automatically).
  - Exposes a custom hook `useAuth()`.
- **Client-Side Routing & Route Protection (`react-router-dom`):**
  - `<Routes>` maps `/`, `/login`, and `/register` without reloading the browser page.
  - `<ProtectedRoute>` wraps `<DashboardPage />`: unauthenticated visitors are automatically redirected to `/login` via `<Navigate to="/login" replace />`.

---

## Step 8: Register & Login Pages Connected to Express (`step-8`)
**Files updated:** `client/src/pages/RegisterPage.jsx`, `client/src/pages/LoginPage.jsx`, `client/src/index.css`

- **Controlled Form Inputs:**
  - Each `<input>` gets its `value` from React state (`formData.email`) and updates state on every keystroke via `onChange={handleChange}`. React is the single source of truth!
  - One shared handler (`setFormData((prev) => ({ ...prev, [name]: value }))`) updates any field using the input's `name` attribute.
- **Preventing Page Reload:**
  - `e.preventDefault()` stops the browser's default HTML form submit (which would reload the page) so React can send an async `POST` JSON request via `apiRequest(...)`.
- **Full-Stack Auth Flow End-to-End:**
  1. User submits Register/Login form → `apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(...) })`
  2. Express validates, checks `bcrypt`, returns `{ token, user }`
  3. React calls `login(data.token, data.user)` from `AuthContext` → saves token in `localStorage` and sets `user` state
  4. `navigate('/', { replace: true })` opens the protected Dashboard!
- **UX & Safety Details:**
  - Shows a disabled loading button (`"Logging in..."`) while submitting to prevent duplicate requests.
  - Displays clear error messages (`alert-error`) from both client-side checks (e.g., mismatched passwords) and backend responses (e.g., `401 Invalid email or password`, `409 email exists`).
  - Automatically redirects already-authenticated users from `/login` or `/register` back to `/`.

---

## Step 9: Task Dashboard & Full CRUD UI (`step-9`)
**Files created/updated:** `client/src/pages/DashboardPage.jsx`, `client/src/components/TaskForm.jsx`, `client/src/components/TaskList.jsx`, `client/src/components/TaskItem.jsx`, `client/src/index.css`

- **Component Hierarchy & Lifting State Up:**
  - `DashboardPage` owns the `tasks` array and `editingTask` state, and passes data + callback props down to `TaskForm` and `TaskList` → `TaskItem`.
  - When a child component triggers an action (Add, Edit, Toggle Complete, Delete), it calls the parent callback, which calls Express and updates `tasks` cleanly in one place.
- **Fetching Data on Mount (`useEffect`):**
  - `useEffect(() => { fetchTasks(); }, [])` runs once when the Dashboard opens, calling `GET /api/tasks` (with the JWT attached automatically by `apiClient.js`).
- **Immutable State Updates in React (Never mutate state arrays directly!):**
  - **Create:** `setTasks((prev) => [data.task, ...prev])`
  - **Update / Toggle:** `setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)))`
  - **Delete:** `setTasks((prev) => prev.filter((t) => t._id !== id))`
- **Derived State:**
  - `totalCount`, `completedCount`, and `pendingCount` are calculated directly from `tasks` on every render — no redundant `useState` that could get out of sync!
- **React Keys (`key={task._id}`):**
  - Helps React identify which task card was added, edited, or deleted without re-rendering the entire list.

---

## Step 10: Filtering, Responsive CSS & Final Polish (`step-10`)
**Files created/updated:** `client/src/components/TaskFilters.jsx`, `client/src/pages/DashboardPage.jsx`, `client/src/components/TaskList.jsx`, `client/src/index.css`, `README.md`

- **Client-Side Filtering with Derived State:**
  - `DashboardPage` keeps `statusFilter`, `priorityFilter`, and `searchQuery` in state, and computes `filteredTasks = tasks.filter(...)` directly during render.
  - Because `filteredTasks` is derived (not stored in separate state), toggling a task from `pending` → `completed` while viewing the **Pending** tab immediately removes it from that filtered view automatically!
- **Separate Empty States:**
  - Shows `"No tasks yet"` when the user has 0 total tasks, vs. `"No matching tasks"` with a **Reset Filters** button when filters hide existing tasks.
- **Responsive CSS Media Queries:**
  - `@media (max-width: 900px)` collapses the 2-column `.dashboard-grid` into 1 column for tablets.
  - `@media (max-width: 600px)` stacks task action buttons neatly, expands filter pills to full width, and makes summary stat cards share space evenly on phones.
  - `@media (max-width: 440px)` stacks Priority & Due Date inputs vertically.
- **Portfolio-Ready `README.md`:** Documented features, architecture, API endpoints table, setup steps, and Git step tags (`step-1` → `step-10`).
