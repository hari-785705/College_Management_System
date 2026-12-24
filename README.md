# Smart College Management System

A full-stack college management website: public pages (Home, About, Courses, Contact), a secure admin portal
(Dashboard, Students, Courses, Attendance, Departments, Faculty, Announcements, Reports, Settings) and a REST API.

**Stack:** React 18 + Vite, Bootstrap 5, Framer Motion, React Icons, Recharts, React Hot Toast · Node.js, Express, JWT, bcrypt (bcryptjs) · MongoDB + Mongoose

## 1. Prerequisites
- Node.js 18 or newer (`node -v`)
- MongoDB, either local (https://www.mongodb.com/try/download/community) or a free MongoDB Atlas cluster

## 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```
Edit `backend/.env`:

| Variable | Meaning |
|---|---|
| `MONGO_URI` | Local: `mongodb://127.0.0.1:27017/college_management`. Atlas: the `mongodb+srv://...` string from the Atlas "Connect" dialog (add your IP in Network Access and replace `<password>`). |
| `JWT_SECRET` | Long random string. Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_INVITE_CODE` | Secret invitation code required to register an admin (see Security). |
| `CLIENT_URL` | Frontend origin for CORS (default `http://localhost:5173`). |
| `SEED_ADMIN_*` | Credentials of the super admin created by the seed script. |

Load the sample data (8 departments, 8 courses, 12 faculty, 48 students, 7 days of attendance, announcements and a super admin):
```bash
npm run seed
```
> The seed script **deletes existing data** in these collections. Run it only on a fresh/dev database.

Start the API:
```bash
npm run dev      # auto-restart (nodemon)   |   npm start  for plain node
```
API runs at http://localhost:5000 (health check: http://localhost:5000/api/health).

## 3. Frontend setup
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. In development Vite proxies `/api` to `http://localhost:5000`, so no extra config is needed.
For production: `npm run build`, serve `frontend/dist`, and set `VITE_API_URL` (see `frontend/.env.example`) at build time.

## 4. Logging in
After seeding: **admin@college.edu / Admin@12345** (or whatever you set in `.env`). Change the password under *Settings*.

## 5. Security model
- **Passwords** are hashed with bcrypt (cost 12); API responses never include them.
- **JWT** bearer tokens protect every admin route; expired/invalid tokens log the user out.
- **Admin registration is invitation-only.** Public visitors cannot become admins: the registration API rejects any request that does not include the secret `ADMIN_INVITE_CODE` (and is disabled if the variable is empty). The first account registered becomes `superadmin`; later ones are `admin`.
- **Role-based authorization:** only a `superadmin` can list or remove administrators.
- Input validation (express-validator + Mongoose schemas), Helmet headers, CORS allow-list, rate limiting on login/register/contact.
- Duplicate emails/IDs are rejected (unique indexes), departments with linked records cannot be deleted.
- Public (no login) read access is limited to courses, departments, faculty, active announcements and landing-page statistics. Students and attendance require login.

## 6. API overview (all prefixed with `/api`)
| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register` · `POST /auth/login` · `GET /auth/me` · `PUT /auth/password` · `GET/DELETE /auth/admins` (superadmin) |
| Students 🔒 | `GET/POST /students` · `GET/PUT/DELETE /students/:id` (`?search=&department=&year=&semester=`) |
| Courses | `GET /courses` (public), `POST/PUT/DELETE` 🔒 |
| Departments, Faculty, Announcements | `GET` public, `POST/PUT/DELETE` 🔒 |
| Attendance 🔒 | `POST /attendance` (create/update a sheet) · `GET /attendance` · `GET /attendance/session` · `GET /attendance/report` · `DELETE /attendance/:id` |
| Dashboard | `GET /dashboard/public` · `GET /dashboard/stats` 🔒 |
| Contact | `POST /contact` (validated and logged on the server; plug in an email service if you need delivery) |

## 7. Folder structure
```
college-management-system/
├── backend/
│   ├── config/        db.js, seed.js
│   ├── models/        Admin, Student, Course, Department, Faculty, Attendance, Announcement
│   ├── controllers/   auth, student, course, department, faculty, attendance, announcement, dashboard, contact (+ crudFactory)
│   ├── routes/
│   ├── middleware/    auth (protect/authorize), validate, error, asyncHandler
│   ├── utils/
│   ├── server.js
│   └── .env.example
├── frontend/
│   └── src/
│       ├── components/   Navbar, Footer, Modal, ConfirmDialog, DynamicForm, CrudManager, layouts, attendance/*
│       ├── pages/        Home, About, Courses, Students, Attendance, AdminRegister, Login, Contact, admin/*
│       ├── services/     api.js (axios + endpoint helpers)
│       ├── context/      AuthContext.jsx
│       ├── hooks/, assets/, styles/
│       ├── App.jsx
│       └── main.jsx
└── README.md
```

## 8. Troubleshooting
- **"Cannot reach the server"** – start the backend and check `MONGO_URI`.
- **"JWT_SECRET is not set"** – you forgot to create `backend/.env`.
- **Admin registration says "Invalid invitation code"** – use the value of `ADMIN_INVITE_CODE` from `backend/.env`.
- **Images** – student photos are stored as base64 (max 1 MB each). For large deployments move to object storage.
- Hero/avatars load from Unsplash and ui-avatars.com, so they need an internet connection.
