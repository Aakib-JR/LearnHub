# LearnHub – Online Learning Management Platform

<p align="center">
  **  A Full-Stack Learning Platform Built with Next.js, PostgreSQL & MongoDB**
</p>

<p align="center">
  <a href="https://learnhub-jmv8.netlify.app/">Live Demo</a> ·
  <a href="https://github.com/Aakib-JR/LearnHub">GitHub Repository</a>
</p>

---

## 1. Project Overview

LearnHub is a full-stack online learning platform developed as part of a Software Development Internship Take-Home Assessment.

The platform allows authenticated users to create courses and publish lessons. Other users can discover courses, enroll in them, access learning materials, and track their lesson completion progress.

The application uses Next.js for the full-stack application, PostgreSQL for relational data, and MongoDB for flexible course lesson content.

The main objective was to build a working course platform with clear database responsibilities, secure authentication, and maintainable API design.

## 2. Core Features

### Authentication
- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Role-based access control.

### Course Management
- Browse and search available courses.
- Create, edit, and delete courses.
- Manage course seat availability.
- Instructor ownership and administrator permissions.

### Lesson Management
- Create and manage course lessons.
- Support for text and video lesson content.
- Store lesson content in MongoDB.
- Control lesson access through authorization and enrollment.

### Enrollment
- Enroll in available courses.
- Unenroll from courses.
- Prevent duplicate enrollments.
- Update available seats.

### Learning Progress
- Mark lessons as completed.
- Track lesson completion.
- Display course progress summaries.

### Role-Based Dashboards
- Administrator dashboard.
- Instructor dashboard.
- Student dashboard.

### Additional Features
- Responsive user interface.
- Request validation using Zod.
- PostgreSQL migration management.
- Retryable MongoDB lesson-content cleanup when a course is deleted.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack framework and routing |
| React 19 | User interface |
| TypeScript | Type safety |
| PostgreSQL | Relational data storage |
| MongoDB | Course lesson content |
| Mongoose | MongoDB object modeling |
| Bootstrap 5 | Responsive styling |
| CSS Modules | Component-specific styling |
| bcryptjs | Password hashing |
| JSON Web Token | Authentication |
| Zod | Request validation |

## 4. Database Design

LearnHub uses PostgreSQL and MongoDB together, with each database responsible for a different type of data.

### PostgreSQL

PostgreSQL stores structured relational information:

- Users and roles.
- Courses.
- Student enrollments.
- Lesson progress.
- Database migration records.
- Course-content cleanup jobs.

### MongoDB

MongoDB stores flexible course lesson content.

The `CourseContent` model contains course-related lesson documents, including:

- Course ID.
- Lesson IDs.
- Lesson titles.
- Lesson types.
- Text content.
- Optional video URLs.

### Database Relationship

The PostgreSQL course ID is used to associate a course with its corresponding MongoDB course-content document.

This approach keeps relational information in PostgreSQL while allowing lesson content to use a flexible document structure in MongoDB.

## 5. Project Structure

```text
learnhub/
│
├── migrations/
│   └── PostgreSQL SQL migrations
│
├── scripts/
│   ├── migrate.ts
│   ├── seed.ts
│   └── retry-course-content-cleanup.ts
│
├── src/
│   ├── app/
│   │   ├── about/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── courses/
│   │   │   └── dashboard/
│   │   ├── courses/
│   │   ├── dashboard/
│   │   ├── login/
│   │   └── register/
│   │
│   ├── components/
│   ├── lib/
│   │   └── validations/
│   └── models/
│       └── CourseContent.ts
│
├── .env.example
├── package.json
└── README.md
```

## 6. Prerequisites

Before running the project locally, install:

- Node.js 20.9 or later.
- npm.
- PostgreSQL.
- MongoDB.
- Git.

Docker is not required.

## 7. Local Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/Aakib-JR/LearnHub.git

cd LearnHub
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Create PostgreSQL Database

Create a database named `learnhub`.

```sql
CREATE DATABASE learnhub;
```

### Step 4: Configure MongoDB

Start your local MongoDB service or prepare a MongoDB connection URI.

The example connection uses the `learnhub` database:

```text
mongodb://127.0.0.1:27017/learnhub
```

MongoDB creates the database when the application first writes data.

### Step 5: Configure Environment Variables

Create a `.env.local` file in the project root using `.env.example` as a reference.

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/learnhub

MONGODB_URI=mongodb://127.0.0.1:27017/learnhub

JWT_SECRET=replace_with_a_long_random_secret
```

Replace the placeholder values with your local database credentials and a secure JWT secret.

**Important:** Never commit `.env.local` or publish real database credentials and secrets.

### Step 6: Run Database Migrations

```bash
npm run migrate
```

The migration runner:

- Applies pending SQL migrations in filename order.
- Records completed migrations in `schema_migrations`.
- Uses transactions for migrations.
- Skips migrations already recorded as completed.

The historical role-promotion migrations `005_add_user_roles.sql` and `006_add_instructor_role.sql` are intentionally skipped. The forward migration defines the current role schema instead.

Migration `008` repairs the cleanup-job schema.

Back up an existing database before applying migrations. Migrations `007` and `008` require existing cleanup-job rows to have non-NULL `course_id` values; map older rows before applying them if necessary.

### Step 7: Optional Database Seeding

The project includes an optional seed script.

See the [Seeding](#10-seeding) section before running it.

### Step 8: Start the Application

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## 8. Environment Variables

The following environment variables are required:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |

Example configuration:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/learnhub

MONGODB_URI=mongodb://127.0.0.1:27017/learnhub

JWT_SECRET=replace_with_a_long_random_secret
```

Use a unique, unpredictable JWT secret in each environment.

Keep real credentials outside Git.

## 9. Database Migration Strategy

The application uses SQL migration files to manage PostgreSQL schema changes.

The migration runner checks the `schema_migrations` table to identify completed migrations and applies pending migrations in filename order.

This prevents already-recorded migrations from being executed again.

The migration runner does not reset the database or automatically seed application data.

Run:

```bash
npm run migrate
```

before using the application with a newly created PostgreSQL database.

## 10. Seeding

LearnHub provides an optional seed script for initial administrator provisioning, instructor provisioning, and sample course content.

Run:

```bash
npm run seed
```

### Administrator Provisioning

Configure the following variables in `.env.local` when creating an initial administrator:

```env
LEARNHUB_INITIAL_ADMIN_EMAIL=admin@example.test

LEARNHUB_INITIAL_ADMIN_PASSWORD=replace_with_a_unique_password_of_12_or_more_characters
```

The password must contain at least 12 characters.

The seed script:
- Creates an initial administrator when one does not exist.
- Preserves existing administrator credentials.
- Does not reset an existing password.
- Does not change an existing user's role.
- Stops if the requested email belongs to a non-admin account.

### Instructor Provisioning

To create a seed instructor:

```env
LEARNHUB_SEED_INSTRUCTOR_EMAIL=instructor@example.test

LEARNHUB_SEED_INSTRUCTOR_PASSWORD=replace_with_a_unique_password_of_12_or_more_characters
```

An existing instructor can also be selected by providing only the email.

When an instructor is available, the seed script creates or updates sample courses and seeded lessons.

Existing seeded lesson IDs are preserved during updates. Unrelated lessons are not deleted.

If no instructor is selected or created, sample course and lesson seeding is skipped.

Review the seed script before rerunning it against an existing database.

## 11. API Documentation

All course IDs represented by `[id]` are PostgreSQL course IDs.

Authenticated requests use the HTTP-only authentication cookie.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a student or instructor |
| POST | `/api/auth/login` | Authenticate and create a session |
| POST | `/api/auth/logout` | Clear the authentication cookie |
| GET | `/api/auth/me` | Retrieve authenticated user information |

### Course APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/courses` | List available courses |
| POST | `/api/courses` | Create a course |
| GET | `/api/courses/[id]` | Retrieve course details |
| PATCH | `/api/courses/[id]` | Update a course |
| DELETE | `/api/courses/[id]` | Delete a course |

The course listing endpoint supports the `search` query parameter.

### Lesson APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/courses/[id]/lessons` | Retrieve course lessons |
| PUT | `/api/courses/[id]/lessons` | Create or update course lessons |

### Enrollment APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/courses/[id]/enroll` | Check current enrollment |
| POST | `/api/courses/[id]/enroll` | Enroll in a course |
| DELETE | `/api/courses/[id]/enroll` | Unenroll from a course |

### Progress APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/courses/[id]/progress` | Retrieve course progress |
| POST | `/api/courses/[id]/progress` | Mark a lesson as completed |

### Dashboard API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Retrieve role-specific dashboard data |

### Database Diagnostic APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/db-test` | Check PostgreSQL connectivity |
| GET | `/api/mongo-test` | Check MongoDB connectivity |

Database diagnostic endpoints should be protected or disabled as appropriate in public production deployments.

## 12. Authentication and Authorization

LearnHub implements JWT-based authentication and role-based access control.

### Authentication

- Passwords are hashed using bcryptjs.
- Plain-text passwords are not stored.
- JWT tokens are stored in HTTP-only cookies.
- Client-side JavaScript cannot directly access the authentication cookie.
- API input is validated using Zod schemas.

### User Roles

| Role | Responsibilities |
|---|---|
| Administrator | Manage courses across the platform |
| Instructor | Create and manage owned courses and lessons |
| Student | Discover courses, enroll, access lessons, and track progress |

Public registration supports student (`user`) and instructor accounts.

Administrator provisioning is performed through the explicit seed process.

## 13. Technical Decisions and Trade-offs

### Why Next.js?

Next.js App Router provides application routing, server-side functionality, and API route handlers within one framework.

This allowed the frontend and backend functionality to be organized in a single application.

### Why PostgreSQL?

PostgreSQL was selected for structured data and relational operations.

Users, courses, enrollments, and lesson progress have clear relationships, making a relational database suitable for these records.

### Why MongoDB?

Lesson content can contain different types of information, such as text content and video URLs.

MongoDB provides a flexible document structure for storing course content and embedded lessons.

### Why Two Databases?

The project uses each database for a distinct responsibility rather than duplicating all data in both databases.

PostgreSQL manages relational records, while MongoDB manages lesson documents.

One trade-off is that operations involving both databases require additional coordination. For example, course deletion and lesson-content cleanup need a retryable cleanup mechanism.

### Why Database Migrations?

SQL migrations provide a controlled way to evolve the database schema without manually recreating tables for every change.

The migration tracking table helps prevent completed migrations from running again.

### Why HTTP-only Cookies?

HTTP-only cookies prevent client-side JavaScript from directly reading the authentication token, reducing exposure to token theft through JavaScript-based attacks.

## 14. Scope and Limitations

The implementation focuses on the core course-platform workflows required for the assessment:

- Authentication and authorization.
- Course creation and management.
- Lesson creation and access.
- Student enrollment.
- Lesson completion tracking.
- Role-specific dashboards.
- PostgreSQL and MongoDB integration.

The following features are outside the current implementation scope:

- Email verification.
- Password reset workflow.
- Payment integration.
- Course ratings and reviews.
- Automated email notifications.
- Dedicated automated test suite.

These can be considered future enhancements rather than requirements for the current core workflow.

## 15. Testing and Validation

The following commands can be used to validate the application.

### TypeScript Validation

```bash
npx tsc --noEmit --incremental false
```

### Lint

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

The project does not currently define a dedicated automated test script.

## 16. Deployment

The application is deployed using Netlify.

The production environment uses:

- Neon PostgreSQL for relational data.
- MongoDB Atlas for lesson content.
- Environment variables configured in the deployment platform.

The production environment requires:

```env
DATABASE_URL=your_neon_postgresql_connection_string

MONGODB_URI=your_mongodb_atlas_connection_string

JWT_SECRET=your_production_jwt_secret
```

Production credentials must be configured securely through the deployment platform and must not be committed to GitHub.

## 17. Future Improvements

Possible future enhancements include:

- Automated unit and integration tests.
- Email verification.
- Password reset functionality.
- Course ratings and reviews.
- Advanced course filtering.
- Student and instructor notifications.
- Improved analytics and reporting.

## 18. AI Disclosure

AI tools were used as development assistance for learning, debugging, code suggestions, and documentation.

The implementation was reviewed during development.

## 19. Author

**Aakib JR ❤**
