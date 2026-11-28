# Student Management System

CIS 3339 Homework 1. A full-stack app for managing students, courses, and enrollments.

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, Vite
- **Backend:** Node.js, Express 5 REST API
- **Database:** MongoDB Community Edition (local), through Mongoose

The original assignment instructions are in [ASSIGNMENT.md](ASSIGNMENT.md).

## Required software

| Software | Version |
| --- | --- |
| Node.js (includes npm) | 20.19 or newer 20.x, or 22.12 or newer |
| MongoDB Community Edition | Running locally on the default port, 27017 (tested with 8.0) |
| Web browser | A current version of Chrome, Edge, Firefox, or Safari |

## Environment variables

The `.env` file in the project root is committed to the repository. It contains only local settings and no secrets, so there is nothing to create or edit.

| Variable | Value | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cis3339_homework1` | Connection string for the local database |
| `PORT` | `3000` | Port for the Express server (3000 is also the default) |

## Start MongoDB Community Edition

MongoDB must be running before you start the app. Use the option that matches your installation.

**Windows, installed as a service** (the installer default). It usually starts by itself. If it is stopped, run this in a terminal opened as Administrator:

```powershell
net start MongoDB
```

**Windows, without a service.** Create a data folder, then run `mongod` and leave that window open. Change `8.0` to match your installed version.

```powershell
New-Item -ItemType Directory -Force C:\data\db
& "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --dbpath C:\data\db
```

**macOS (Homebrew):**

```bash
brew services start mongodb-community
```

**Linux (systemd):**

```bash
sudo systemctl start mongod
```

**No database setup is needed.** The database may be empty or not exist at all. On startup the app creates its collections and indexes automatically. There are no setup, migration, seed, or import commands.

## Install, build, and start

Run all three commands from the project root (the folder that contains this README).

1. Install the dependencies for both the frontend and the backend (npm workspaces):

   ```bash
   npm install
   ```

2. Create the production build of the Vue app in `frontend/dist/`:

   ```bash
   npm run build
   ```

3. Start the server:

   ```bash
   npm start
   ```

## Open the app

**http://localhost:3000**

Express serves both the built Vue app and the API from this address. Refreshing a page such as `http://localhost:3000/courses` works. Press `Ctrl+C` in the terminal to stop the server.

## Development mode (optional)

For automatic reloading while editing, run each command in its own terminal, then open `http://localhost:5173`. Vite forwards `/api` requests to the Express server.

```bash
npm run dev:server
```

```bash
npm run dev:client
```

## Features

| Page | What you can do |
| --- | --- |
| Students (`/students`) | Add, search by name (partial and not case-sensitive), show all, and delete students |
| Courses (`/courses`) | Add, list, and delete courses |
| Enrollments (`/enrollments`) | Enroll a student in a course, and list the students in a course |

- Forms show a message next to each invalid field. Loading, success, error, and empty states are shown on every page.
- Deleting asks for confirmation first.
- The layout adapts to desktop and mobile widths. Tables turn into stacked cards on small screens.
- Controls have labels, work with the keyboard, and announce messages to screen readers.

### Validation rules

| Field | Rule |
| --- | --- |
| Student ID | Required, digits only (up to 20), must be unique |
| Name | Required, up to 100 characters |
| Phone | Required, 7 to 15 digits; spaces, dashes, dots, parentheses, and a leading `+` are allowed |
| ZIP code | Required, `77004` or `77004-1234` |
| Course ID | Required, up to 20 characters, must be unique. Stored in capitals with single spaces, so `cis  3339` and `CIS 3339` are the same course |
| Course name | Required, up to 150 characters |

The browser checks these for quick feedback, and the server enforces them again.

## REST API

All endpoints accept and return JSON.

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/students` | List all students | 200 | 503 |
| GET | `/api/students?name=text` | Search students by name | 200 (empty array if none match) | 400, 503 |
| POST | `/api/students` | Add a student: `{ studentId, name, phone, zip }` | 201 | 400, 409, 503 |
| DELETE | `/api/students/:studentId` | Delete a student and their enrollments | 200 | 404, 503 |
| GET | `/api/courses` | List all courses | 200 | 503 |
| POST | `/api/courses` | Add a course: `{ courseId, name }` | 201 | 400, 409, 503 |
| DELETE | `/api/courses/:courseId` | Delete a course and its enrollments | 200 | 404, 503 |
| GET | `/api/courses/:courseId/students` | List the students in a course | 200 | 404, 503 |
| POST | `/api/enrollments` | Enroll a student: `{ studentId, courseId }` | 201 | 400, 404, 409, 503 |

Status codes: **400** invalid input, **404** record not found, **409** duplicate, **503** database unavailable. Unexpected server errors return **500**. Errors look like `{ "error": "message", "fields": { "fieldName": "message" } }`, where `fields` appears only for field problems.

## Data model and integrity

| Collection | Fields | Unique index |
| --- | --- | --- |
| `students` | `studentId`, `name`, `phone`, `zip` | `studentId` |
| `courses` | `courseId`, `name` | `courseId` |
| `enrollments` | `student` and `course` (references to the two collections above) | `student` + `course` together |

Each collection also stores `createdAt` and `updatedAt` timestamps.

- The server checks that both the student and the course exist before it creates an enrollment.
- Deleting a student or a course also deletes the related enrollments.
- Unique indexes make MongoDB itself reject duplicates, even if two requests arrive at the same moment.

To look at the stored data, use MongoDB Compass, or `mongosh`:

```bash
mongosh cis3339_homework1 --eval "db.students.find()"
```

## Project structure

```
.env                  Local MongoDB settings (committed on purpose)
package.json          Root scripts: install, build, start
backend/
  server.js           Loads .env, connects to MongoDB, starts Express
  src/
    app.js            API routes and serving the production build
    db.js             MongoDB connection and automatic collection/index creation
    models/           Mongoose schemas: Student, Course, Enrollment
    routes/           REST endpoints
    middleware/       Database availability check and error handling
    utils/            Input reading, cascading delete, HTTP errors
frontend/
  index.html          Vite entry page
  src/
    main.js, App.vue  Application startup and layout
    router/           Vue Router routes
    stores/           Pinia stores: students, courses, enrollments
    api/              HTTP requests to the backend
    views/            One component per page
    components/       Reusable layout, UI, student, course, and enrollment components
    composables/      Shared Composition API logic
    utils/            Form validation and table columns
    assets/           Global styles
images/               Reference screenshots from the assignment
```

## Troubleshooting

| Problem | What to do |
| --- | --- |
| `Could not connect to MongoDB` | Start MongoDB (see above) and check `MONGODB_URI` in `.env`. Then run `npm start` again. |
| `Port 3000 is already in use` | Stop the other program, or change `PORT` in `.env` and open that port instead. |
| "The frontend has not been built yet" | Run `npm run build`, then reload the page. |
| The page says the database is unavailable | MongoDB stopped while the app was running. Start it again; the app reconnects automatically. |
| You dropped the database while the app was running | Restart the app with `npm start` so it recreates the indexes. |
