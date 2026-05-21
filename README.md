# SME Job Portal

SME Job Portal is an API-first job listing and application portal for small and medium enterprises. Employers can register, post jobs, review applicants, update application statuses, and receive email notifications, while job seekers can browse jobs, upload PDF resumes, apply for jobs, and track their applications.

## Tech Stack

- Frontend: React.js with Vite
- Backend: Node.js and Express.js
- ORM: Prisma
- Database: MongoDB
- Authentication: JWT
- API Documentation: Swagger
- HTTP Client: Axios
- Validation: express-validator
- File Upload: Multer local storage
- Email Notifications: Nodemailer with Gmail SMTP

## Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB connection string
- Gmail app password for email notifications

## Setup Steps

1. Clone the repo.
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```
4. Copy `backend/.env.example` to `backend/.env` and fill in your values.
5. Push the Prisma schema to MongoDB:
   ```bash
   cd backend
   npx prisma db push
   ```
6. Seed the database:
   ```bash
   npx prisma db seed
   ```
7. Start the backend:
   ```bash
   npm run dev
   ```
8. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

## API Documentation

Swagger documentation is available at:

```text
http://localhost:5000/api/docs
```

## Test Accounts

| Role | Name | Email | Password |
| --- | --- | --- | --- |
| Employer | TechStar Nigeria | techstar@test.com | password123 |
| Employer | QuickHire SME | quickhire@test.com | password123 |
| Job Seeker | Chidi Okafor | chidi@test.com | password123 |
| Job Seeker | Amaka Eze | amaka@test.com | password123 |

## Folder Structure

```text
job_portal_project/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── uploads/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── swagger/
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```
