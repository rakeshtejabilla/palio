# Palio LMS — Documentation

For developers and the people who install and run Palio. For a short overview, see the [README](../README.md).

## Contents

1. [Overview](#1-overview)
2. [Architecture](#2-architecture)
3. [Cloud mode and local mode](#3-cloud-mode-and-local-mode)
4. [Code layout](#4-code-layout)
5. [Configuration](#5-configuration)
6. [Roles and permissions](#6-roles-and-permissions)
7. [Learning content and the quiz](#7-learning-content-and-the-quiz)
8. [Analytics and AI](#8-analytics-and-ai)
9. [Sync between a school and the cloud](#9-sync-between-a-school-and-the-cloud)
10. [Files: simulations, videos, PDFs](#10-files-simulations-videos-pdfs)
11. [Backups](#11-backups)
12. [Deployment](#12-deployment)
13. [Development](#13-development)
14. [Troubleshooting](#14-troubleshooting)
15. [Known limits](#15-known-limits)

---

## 1. Overview

Palio teaches school subjects through **simulations, videos and practice quizzes**. The curriculum has four levels:

```
School → Class → Subject → Topic → Sub-topic → Deep topic
```

Each deep topic can have a simulation, a video and practice questions. Each question is tagged with one of the six Bloom's levels: Remember, Understand, Apply, Analyze, Evaluate, Create. A subject can also have a PDF.

Students are grouped into **batches** (a class of one academic year). Admins assign subjects to batches, and teachers are linked to the batches they teach.

## 2. Architecture

```
Browser ──► nginx (palio-frontend, :80)
              ├── /            React website (static files)
              ├── /api/*  ───► NestJS backend (palio-backend, :3502)   "/api" is removed
              │                  ├── /graphql      GraphQL API (most features)
              │                  ├── /files...     REST: list and open simulations and videos
              │                  ├── /cloud/files  REST: super admin uploads
              │                  └── /uploads/...  stored files
              └── /content, /videos, /upload ...  ──► video server (server.js, :3001)

NestJS ──► PostgreSQL 16 (palio-database)
       └─► Redis (palio-redis): queue of analysis jobs, cloud only
       └─► Google Vertex AI (optional, cloud only)
       └─► Google Drive through rclone (optional backups, cloud only)
```

| Part | Technology |
|---|---|
| Backend | NestJS 10, Apollo GraphQL, TypeORM, Passport JWT, Bull (Redis), `@nestjs/schedule` |
| Frontend | React, Vite, MUI, Redux, MUI X Charts |
| Database | PostgreSQL 16. Tables are created and updated by TypeORM (`synchronize`), not migrations. |
| Web server | nginx (in the frontend image) |

## 3. Cloud mode and local mode

`IS_LOCAL_SERVER` in `lms-backend/.env` decides which modules the backend loads (`src/app.module.ts`):

| | Cloud (`false`) | Local school server (`true`) |
|---|---|---|
| Database | cloud DB (`PG_CLOUD_DB_*`) | local DB (`PG_LOCAL_*`) |
| Modules | `src/cloud/*` | `src/local/*` |
| Who logs in | Super admin, and admins, teachers, students of every school | That school's admins, teachers, students |
| Internet | Required | Optional; only needed to sync |
| AI and backups | Yes | No |

The backend also checks for internet when it starts. Cloud features marked `@NetworkAccess(ONLINE)` only load when it is online (`src/common/guards/network.guard.ts`).

**One mode per machine.** The database is created with the credentials of the first mode it starts in, so do not switch an existing machine to the other mode.

**School setting "Local" vs "Cloud".** Each school has a mode on the cloud.
- **Local school:** the school server is the main copy. On the cloud website, that school's admins and teachers can view data but not change it (`assertCloudMode` in the backend, `viewOnly` from `useSchoolStatus` in the frontend).
- **Cloud school:** everything is edited on the cloud.

`JWT_SECRET` must be the same on the cloud and on every school server, so that each side accepts the other's tokens.

## 4. Code layout

### Backend (`lms-backend/src`)

| Folder | Contents |
|---|---|
| `main.ts`, `app.module.ts` | Start-up, mode and internet check, which modules load |
| `config/` | Database connections (`cloud`, `local`) |
| `database/entities/cloud`, `.../local` | Tables. Both sides have users, roles, schools, batches, enrolments, the curriculum, `practice_questions`, `user_question_stats`, `user_deep_topic_summary`. The cloud also has school allocations and `llm_analysis_jobs`. The local side also has `sync_jobs` and `sync_metadata`. |
| `cloud/auth` | Cloud login, JWT strategy, `JwtAuthGuard`, `RolesGuard`, platform-secret guard |
| `cloud/user`, `cloud/school` | Super admin setup, schools, school admins |
| `cloud/curriculum` | Curriculum, questions, super admin file uploads |
| `cloud/portal` | Admin, teacher and student features on the cloud: users, batches, quiz, files, analysis status |
| `cloud/batch`, `cloud/students` | Batches, promotion, students |
| `cloud/sync` | API the school servers use for Pull and Push |
| `cloud/llm`, `cloud/queue` | Analysis jobs, Gemini (see [section 8](#8-analytics-and-ai)) |
| `cloud/analytics` | Analytics queries |
| `cloud/backup` | Daily backup and automatic restore |
| `local/*` | The same features for the school server, plus `syncJobs` (Pull/Push) and `fileUpload` |
| `common/` | Shared code: network guard, connection check, access control, `cloud-api.service.ts` (school → cloud calls), quiz level rules (`utils/quiz-level.util.ts`) |

### Frontend (`lms-frontend-radius/src`)

| Folder | Contents |
|---|---|
| `routes/Routes.jsx` | All pages. `/admin/*`, `/teacher/*`, `/student/*` for school users; `/cloud/*` for the super admin. |
| `Pages/cloudPages` | Super admin: dashboard, academic content, users, schools, analytics, bulk export |
| `Pages/palio`, `component/dashBoard` | Admin and teacher curriculum management (`PalioDashBoard.jsx`, `PalioTeacherDashBoard.jsx`) and the student dashboard |
| `Pages/batches` | Batch management, CSV import of users |
| `Pages/quizPage` | `RadiusQuizPage.jsx`, the practice quiz |
| `Pages/radiusSimulationModulesPage` | `LearningPage.jsx`: simulations and videos for students |
| `Pages/localAnalytics`, `component/cloudComponents` | Analytics screens |
| `service/` | GraphQL queries and API calls |
| `utils/uploadUrl.js` | Builds the full address of an uploaded file |
| `server.js` | Small Express server for uploaded simulation content and videos (the `palio-video-server` container) |

## 5. Configuration

All backend settings are in **`lms-backend/.env`**. There is no `.env` at the root. Start from one of the examples: `example.env.cloud`, `example.env.local`, `example.env.development` or `example.env.production`.

Never commit `.env` or the `secrets/` folder, and never share their values.

| Setting | Used on | Meaning |
|---|---|---|
| `IS_LOCAL_SERVER` | both | `false` = cloud, `true` = school server |
| `NODE_ENV`, `SERVER_PORT` | both | Docker sets `production` and `3502` |
| `PG_CLOUD_DB_*` | cloud | Cloud database host, port, user, password, name, schema, SSL |
| `PG_LOCAL_*` | school | Local database |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | cloud | Queue |
| `JWT_SECRET` | both | Signs logins. **Must be the same everywhere.** |
| `JWT_EXPIRATION` | both | How long a login lasts, for example `12h` |
| `PLATFORM_SECRET` | both | Protects platform-only actions, such as creating more super admins |
| `UPLOADS_DIRECTORY` | both | Where files are stored (`/app/uploads` in Docker) |
| `CLOUD_SERVER_URL` | school | Cloud GraphQL address, used for Pull, Push, downloads and the first restore |
| `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_REGION`, `GOOGLE_AUTH_KEY_FILE` | cloud | Turn on Gemini. Leave empty to turn it off. |
| `BACKUP_ENABLED`, `BACKUP_CRON`, `BACKUP_RETENTION_DAYS`, `BACKUP_TEMP_DIR` | cloud | Backups |
| `AUTO_RESTORE_ON_EMPTY` | cloud | Restore the latest backup when the database is empty |
| `RCLONE_BIN`, `RCLONE_REMOTE`, `RCLONE_CONFIG_PATH`, `PG_BIN_DIR` | cloud | Backup tools and the Google Drive target |

In Docker, `docker-compose.yml` sets the hosts, ports and paths itself (`postgres`, `redis`, `/app/uploads`). `.env` only needs credentials and behaviour.

**Frontend settings** (`VITE_*`) are fixed at build time. In Docker they are set in `lms-frontend-radius/docker-compose.yml` to relative paths (`/api/graphql`, `/api`), so the same image works on any address. For development without Docker, set them in `lms-frontend-radius/.env`.

## 6. Roles and permissions

| Role | Main permissions |
|---|---|
| **Super admin** (cloud) | Curriculum and questions, including multi-select delete; uploads simulations, videos and PDFs; creates schools and school admins; allocates classes and subjects to schools; sees all analytics; backups |
| **School admin** | Teachers and students of their school, including multi-select delete; batches (create, edit, delete, promote); assigns and unassigns subjects to batches; views simulations, videos and PDFs; analytics; Pull and Push |
| **Teacher** | Students in the batches they teach; views content; analytics of their students |
| **Student** | Learning page (simulations, videos, PDF), practice quiz, own progress |

How this is enforced:
- `JwtAuthGuard` checks the login.
- `RolesGuard` with `@Roles(...)` checks the role. It works for GraphQL and REST requests.
- Services check that the data belongs to the user's school, and for teachers, to their batches.

Users log in with a **login ID**. Deleting a user is a soft delete, and super admins cannot be deleted. Deleting a batch keeps its students.

## 7. Learning content and the quiz

The level rules are in `lms-backend/src/common/utils/quiz-level.util.ts`. The cloud and the school server use the same file.

- A student starts a deep topic at Bloom's level 1 (Remember).
- **3 correct answers in a row → pass:** the student moves up a level.
- **3 wrong answers in a row → fail:**
  - The first fail after a pass keeps the level. The next one drops it.
  - A pass after a fail only gets back the level that was lost.
  - A fail when the last saved level is 1 sends the student to the **learning page** (simulation and video). On a new topic this takes 6 wrong answers in a row.
- **Mastery** needs all 6 levels passed, so at least 18 correct answers.
- Each answer is saved with its own result. When the student leaves the quiz early, the answers given so far are still saved (`leftEarly`).

## 8. Analytics and AI

### How the numbers are made

1. Each answer is saved in `user_question_stats` with its Bloom's level and whether it was correct.
2. On a school server, the answers reach the cloud when someone clicks **Push**, or by auto-sync (see [section 9](#9-sync-between-a-school-and-the-cloud)). On the cloud, answers are saved on the cloud directly.
3. The cloud creates an **analysis job** (`cloud/llm/llm-queue-trigger.service.ts`) and records it in `llm_analysis_jobs`. Redis and Bull run it in the background (`cloud/queue/processors/user-stats-analysis.processor.ts`).
4. For each student and deep topic, plain code (`cloud/llm/gemini.service.ts`, no AI) works out:
   - correct, wrong and total answers for each Bloom's level,
   - the percentage correct for each level,
   - **overall mastery**: the average percentage of the levels the student tried.
5. The results are saved in `user_deep_topic_summary`. A Pull brings them to the school server. The analytics pages read them.

### Where AI is used

AI is used **only for the 2-line summary** a teacher reads, for example "The student shows partial understanding of …".

- **AI on:** Gemini 2.5 Flash, through Google Vertex AI, writes the summary from the student's results. It is asked to use simple language and leave out numbers.
- **AI off, or the call fails:** a template writes it. Mastery of 75% or more gives "strong understanding", 40% or more "partial understanding", and anything lower "struggling". The concept names are then added.

Scores, mastery and the quiz levels **never use AI**. They are the same whether AI is on or off. School servers never call AI.

### Turning the AI on

1. In Google Cloud: create a project, enable the Vertex AI API, and create a service account with the role **Vertex AI User**. Download its JSON key. Google charges for this.
2. Put the key in `secrets/`. The backend container sees that folder as `/etc/secrets`.
3. In the cloud's `lms-backend/.env`:
   ```
   GOOGLE_CLOUD_PROJECT=<project id>
   GOOGLE_CLOUD_REGION=us-east1
   GOOGLE_AUTH_KEY_FILE=/etc/secrets/<key file>.json
   ```
4. Run `docker compose up -d --force-recreate`. The backend log should say `Vertex AI initialized`. If it says `GOOGLE_CLOUD_PROJECT is not configured`, the AI is off.

## 9. Sync between a school and the cloud

The school server talks to the cloud through `CLOUD_SERVER_URL` (`common/services/cloud-api.service.ts`). The cloud side is `cloud/sync`.

| Action | Direction | What moves |
|---|---|---|
| **Pull** | cloud → school | School, curriculum, simulations and videos, users, batches, enrolments, analysis summaries |
| **Push** | school → cloud | New or changed users, batches, enrolments, answers (`user_question_stats`). Starts the analysis on the cloud. |

- What can be synced: `USERS`, `SCHOOLS`, `BATCHES`, `USER_CLASS_ENROLLMENTS`, `USER_BATCH_ENROLLMENTS`, `USER_QUESTION_STATS`, `USER_DEEP_TOPIC_SUMMARY`, `CURRICULUM` (`local/syncJobs/enums/sync-entity.enum.ts`).
- Each kind of data has its own strategy in `local/syncJobs/strategies`.
- Only rows waiting to be sent are pushed. Users are pulled incrementally.
- **Auto-sync** (`local/syncJobs/cloud-request-poller.service.ts`):
  - When there is internet, the school server checks the cloud every 20 seconds and runs any Pull or Push that was clicked on the cloud website.
  - It sends new local data by itself every 2 minutes.
  - If the cloud refused some records, it waits 15 minutes before trying them again.
- **First start of a school server:** with an empty local database, it restores the school's data from the cloud.
- The Pull and Push buttons stay on the screen as a manual option.

## 10. Files: simulations, videos, PDFs

- Only the **super admin** uploads, using `POST /cloud/files/...`. Simulations are HTML or ZIP files; videos are MP4, WebM and similar formats.
- Files are stored in `UPLOADS_DIRECTORY`: `simulations/`, `videos/`, `subject-pdfs/`. In Docker this is the volume `palio_palio_cloud_uploads`.
- The deep topic stores the file address in `simulation_url`. The subject stores its PDF address in `pdf_url`.
- Admins, teachers and students **view** the files:
  - `GET /files?sub_topic_id=&deep_topic_id=&action_type=simulation|video` lists them.
  - `GET /files/view?...&filename=` opens one.
  - `/uploads/...` serves them directly.
- School servers download the files with Pull, so they work offline.
- Uploads up to 1 GB are allowed (`client_max_body_size` in `nginx.conf`).

## 11. Backups

Cloud only (`cloud/backup/backup.service.ts`):

- Every day at `BACKUP_CRON` (default 2 AM), the backend:
  1. runs `pg_dump` of the cloud database,
  2. zips the database dump and the uploads folder,
  3. copies the zip to Google Drive with **rclone** (`RCLONE_REMOTE`, config at `secrets/rclone.conf`).
- Only the newest `BACKUP_RETENTION_DAYS` backups (default 7) are kept on Drive and in the temporary folder. Older ones are deleted. With one backup a day, this means that many days.
- With `AUTO_RESTORE_ON_EMPTY=true`, a new server with an empty database restores the latest backup when it starts.
- Backups only run with `BACKUP_ENABLED=true`.

Test a restore on a spare machine before you rely on it.

## 12. Deployment

### Cloud server (for example AWS EC2, Ubuntu)

1. Install Docker and the Compose plugin. Open port 80, and port 22 for SSH.
2. Copy the repository to the server: `git clone`, then check out the branch.
3. Create `lms-backend/.env` from `example.env.cloud` with `IS_LOCAL_SERVER=false`. Put `rclone.conf` and the Google key in `secrets/` if you use them.
4. Run `docker compose up -d --build` from the repository root.
5. Open `http://<server-ip>/` and create the first super admin.

### School server

1. Install Docker on the school computer.
2. Create `lms-backend/.env` from `example.env.local`:
   - `IS_LOCAL_SERVER=true`
   - `CLOUD_SERVER_URL` set to the cloud's GraphQL address, for example `http://<cloud-ip>/api/graphql`
   - the **same** `JWT_SECRET` as the cloud
3. Run `docker compose up -d --build`. School users open `http://<school-pc-ip>/` on the school network.

### Updating

```bash
git pull
docker compose up -d --build
```

The database, uploads and videos are kept in volumes. Never run `docker compose down -v`: it deletes them.

## 13. Development

```bash
# backend
cd lms-backend
npm install
npm run dev        # watch mode
npm test           # unit tests (jest)
npm run lint

# frontend
cd lms-frontend-radius
npm install
npm start          # Vite dev server + server.js
npm run build
```

- Run PostgreSQL and Redis yourself, or with Docker. The database is published on `127.0.0.1:5434` for pgAdmin.
- GraphQL examples are in `lms-backend/GQL_SAMPLE_QUERIES.md` and `lms-backend/example_queries/`.
- Tables come from the entity files (TypeORM `synchronize`). Changing an entity changes the database, so be careful.

## 14. Troubleshooting

| Problem | Check |
|---|---|
| Website loads but every action fails, or "502 Bad Gateway" | `docker ps`. Is `palio-backend` running? Read its log: `docker logs --tail 100 palio-backend` |
| Backend restarts again and again | Its log: usually a wrong database password or Redis password in `.env` |
| "Could not load the files" for simulations or videos | `docker logs palio-backend` for errors on `/files`; check that the file exists in the uploads volume |
| Pull or Push fails on a school server | `CLOUD_SERVER_URL` is correct and reachable; `JWT_SECRET` is the same as the cloud's; there is internet |
| Analytics show no summary | Push was done, the job finished (`llm_analysis_jobs.status`), and then a Pull |
| AI summary is the template text | AI is off: see [Turning the AI on](#turning-the-ai-on) |
| Changes to `.env` not used | `docker compose up -d --force-recreate` |
| Code changes not visible | `docker compose up -d --build`, then refresh the browser |
| Upload too large | Above 1 GB, raise `client_max_body_size` in `lms-frontend-radius/nginx.conf` |

## 15. Known limits

- Questions or users deleted on the cloud are not removed from a school server by Pull.
- Deleting a user on a school server does not delete it on the cloud.
- Analytics saved before the per-answer scoring fix are not recounted.
- There are no database migrations. The schema follows the entity files.
