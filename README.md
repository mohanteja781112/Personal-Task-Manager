# TaskFlow — Personal Task Manager (MERN Stack)

A full-stack personal task management web application built step-by-step from scratch using the **MERN stack** (**M**ongoDB, **E**xpress, **R**eact, **N**ode.js) with JWT authentication and `bcrypt` password hashing.

## Features

### Frontend (React + Vite)
- **Authentication UI:** Register and Login pages with client/server validation and persistent sessions.
- **Task Dashboard:** Real-time Total / Pending / Completed summary cards.
- **Full Task CRUD:** Add new tasks (title, description, priority, due date), edit inline via the form, toggle completed status, and delete tasks.
- **Filtering & Search:** Filter instantly by **status** (`All`, `Pending`, `Completed`), **priority** (`High`, `Medium`, `Low`), and keyword search.
- **Responsive Design:** Clean desktop, tablet, and mobile layouts using CSS Flexbox, Grid, and media queries.

### Backend (Node.js + Express + MongoDB Atlas)
- **Secure Auth APIs:** `bcrypt` salted password hashing and signed **JWT** authentication.
- **Protected Task CRUD APIs:** Custom `protect` middleware verifies Bearer tokens on every task endpoint.
- **Strict Ownership Enforcement:** Users can only view, edit, or delete **their own** tasks.

---

## Tech Stack
- **Frontend:** React.js (Vite), React Router, HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcrypt`
- **Database:** MongoDB Atlas with Mongoose
- **Tools:** Git, GitHub, Postman

---

## Project Structure

```text
1_Personal Task Manager/
├── server/                 # Express REST API + Mongoose models
│   ├── config/db.js        # MongoDB Atlas connection
│   ├── models/             # User.js & Task.js schemas
│   ├── middleware/         # JWT protect middleware
│   ├── controllers/        # Auth & Task business logic
│   ├── routes/             # /api/auth & /api/tasks routers
│   └── server.js           # Express app entry point
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # Reusable fetch wrapper (attaches JWT)
│       ├── context/        # AuthContext (global auth state)
│       ├── components/     # Navbar, ProtectedRoute, TaskForm, TaskFilters, TaskList, TaskItem
│       └── pages/          # LoginPage, RegisterPage, DashboardPage
└── LEARNING_NOTES.md       # Step-by-step revision study guide
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MongoDB health status |
| `POST` | `/api/auth/register` | Public | Register a new user & return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Private | Get currently logged-in user |
| `GET` | `/api/tasks` | Private | Get logged-in user's tasks (`?status=&priority=`) |
| `POST` | `/api/tasks` | Private | Create a new task |
| `GET` | `/api/tasks/:id` | Private | Get a single owned task |
| `PUT` | `/api/tasks/:id` | Private | Update an owned task (including toggle complete) |
| `DELETE` | `/api/tasks/:id` | Private | Delete an owned task |

---

## Local Setup & Running

### 1. Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Fill in your MONGO_URI and JWT_SECRET inside server/.env
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open **`http://localhost:5173`** in your browser!

---

## Step-by-Step Learning Tags
Each milestone is tagged in Git (`step-1` through `step-10`) and summarized in [LEARNING_NOTES.md](./LEARNING_NOTES.md). Run `git show step-6` or `git diff step-8 step-9` anytime to inspect exact changes per step.
