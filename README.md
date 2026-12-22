# Palio LMS

Palio is a learning platform for schools. Students learn through simulations, videos and practice quizzes that follow Bloom's levels. Teachers and school admins follow each student's progress.

Palio runs in two places:

- **Cloud:** one central server. The super admin manages the curriculum and the schools there. Admins, teachers and students can also log in there.
- **Local school server:** a computer inside the school. It keeps working without internet and syncs with the cloud by **Pull** and **Push**.

Both use the same code. The setting `IS_LOCAL_SERVER` in `lms-backend/.env` picks the mode.

## What's in this repository

| Folder | What it is |
|---|---|
| `lms-backend/` | NestJS + GraphQL API, PostgreSQL (TypeORM), Redis queue, backups |
| `lms-frontend-radius/` | React (Vite + MUI) website, served by nginx; also `server.js`, a small video and content server |
| `secrets/` | Files the backend reads but git does not keep (rclone config, Google key). Never commit them. |
| `docker-compose.yml` | Starts everything; it includes the compose files of both folders |
| `docs/` | Full documentation |

## Quick start (Docker)

You need Docker with Compose v2.

1. Create the settings file from one of the examples:
   ```bash
   cp lms-backend/example.env.cloud lms-backend/.env     # cloud server
   # or
   cp lms-backend/example.env.local lms-backend/.env     # school server
   ```
   Then fill in the values. At least set `JWT_SECRET` and `PLATFORM_SECRET`, and on a school server `CLOUD_SERVER_URL`. See [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md#5-configuration).
2. Build and start from the repository root:
   ```bash
   docker compose up -d --build
   ```
3. Open `http://<server-address>/` (port 80).
4. **Cloud only, the first time:** open the website and create the first super admin on the setup screen.

After a code change, run step 2 again. After changing only `.env`, run `docker compose up -d --force-recreate`.

## Containers

| Container | Role | Port |
|---|---|---|
| `palio-frontend` | nginx: website, `/api/*` → backend | 80 (public) |
| `palio-backend` | NestJS API | 3502 (this machine only) |
| `palio-video-server` | Simulation and video content server | 3001 (internal) |
| `palio-database` | PostgreSQL 16 | 5434 (this machine only, for pgAdmin) |
| `palio-redis` | Queue for the analysis jobs (cloud) | internal |

Data lives in named Docker volumes (`palio_palio_cloud_*`), so rebuilding keeps the database and uploads.

## Users

| Role | Where | Can do |
|---|---|---|
| Super admin | Cloud | Curriculum, questions, simulations, videos, schools, school admins, backups |
| School admin | Cloud and local | Teachers, students, batches, subject assignment, analytics |
| Teacher | Cloud and local | Their students, batches and analytics |
| Student | Cloud and local | Learn, take quizzes, see their progress |

## AI

The student summaries can be written by Google Gemini (Vertex AI) on the cloud. Without the Google settings, the backend writes them from a template. Scores and mastery never use AI. See [Analytics](docs/DOCUMENTATION.md#8-analytics-and-ai).

## Development without Docker

```bash
cd lms-backend && npm install && npm run dev                # API on SERVER_PORT
cd lms-frontend-radius && npm install && npm start          # website + video server
npm test                                                    # backend unit tests (in lms-backend)
```

You need PostgreSQL and Redis running, and the `VITE_*` settings in `lms-frontend-radius/.env` must point to your backend.

## More

- [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md): architecture, configuration, sync, quiz rules, analytics, backups, deployment, troubleshooting
- [lms-backend/GQL_SAMPLE_QUERIES.md](lms-backend/GQL_SAMPLE_QUERIES.md): sample GraphQL queries
