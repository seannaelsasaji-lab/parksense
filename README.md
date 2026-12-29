# ParkSense — Smart Parking Availability System

A beginner-friendly, containerised full-stack web application that displays parking spaces (**P1–P6**), shows whether each space is **Available** or **Occupied**, and lets users toggle a slot's status with data persisted in MongoDB.

Built as an end-to-end **DevOps project** demonstrating source control, Docker containerisation, automated CI/CD with GitHub Actions, and cloud deployment on AWS EC2.

---

## Key Features

- Clean, responsive dashboard (**laptop, tablet, and phone** friendly)
- Summary cards showing **Total**, **Available**, and **Occupied** spaces
- Interactive **P1–P6** parking-space cards (green for available, red for occupied)
- One-click toggle that updates MongoDB via the backend API and refreshes the UI
- Persistent MongoDB storage using a named Docker volume (survives container restarts)
- Automatic initial seeding of P1–P6 only when the database collection is empty
- Backend health endpoint (`/api/health`) and Docker Compose healthcheck
- Automated **GitHub Actions CI/CD** pipeline that builds, creates Docker images, and deploys to AWS EC2 on every push to `main`

---

## Technologies Used

- **Frontend:** React 18 (JavaScript), Vite, Nginx (reverse proxy & static hosting)
- **Backend:** Node.js 20, Express, Mongoose (**CommonJS** — `require` / `module.exports`, no TypeScript)
- **Database:** MongoDB 7 (persisted with named Docker volume `mongo_data`)
- **Containerisation:** Docker & Docker Compose
- **CI/CD:** GitHub Actions (`.github/workflows/ci-cd.yml`)
- **Version Control:** Git & GitHub
- **Cloud & OS:** AWS EC2 (Ubuntu Server 24.04 LTS), AWS VPC, EC2 Security Group

---

## Project Structure

```text
parksense/
├── .github/
│   └── workflows/
│       └── ci-cd.yml        # GitHub Actions build, Docker image & EC2 deploy workflow
├── client/
│   ├── src/
│   │   ├── App.css          # Responsive green/red dashboard styling
│   │   ├── App.jsx          # Main React dashboard component
│   │   └── main.jsx         # React entry point
│   ├── .dockerignore
│   ├── Dockerfile           # Multi-stage React build + Nginx runtime image
│   ├── index.html
│   ├── nginx.conf           # Serves SPA and proxies /api/ to backend container
│   ├── package.json
│   └── vite.config.js       # Local dev server & /api proxy config
├── server/
│   ├── models/
│   │   └── ParkingSlot.js   # Mongoose schema for parking slots (CommonJS)
│   ├── routes/
│   │   └── parkingRoutes.js # GET /api/parking and PATCH /api/parking/:id/toggle
│   ├── .dockerignore
│   ├── Dockerfile           # Node.js backend image
│   ├── package.json
│   └── server.js            # Express app, DB connection, seeding, /api/health
├── .env.example             # Safe template for environment variables
├── .gitignore               # Excludes node_modules/, .env, dist/, logs
├── docker-compose.yml       # Orchestrates mongo, server, and client services
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns server and MongoDB connection health |
| `GET` | `/api/parking` | Returns all parking slots sorted by label (`P1`–`P6`) |
| `PATCH` | `/api/parking/:id/toggle` | Switches a slot between `available` and `occupied` |

---

## Environment Variables

Copy `.env.example` to a local `.env` file (ignored by Git):

```env
MONGO_URI=mongodb://mongo:27017/parksense
PORT=5000
```

- **Local & EC2 (Docker Compose):** `mongo` is the internal Docker Compose service hostname (not `localhost`).
- **Optional:** Set `CLIENT_PORT=3000` in `.env` if port `80` is already in use on your local machine.
- **Security:** Never commit `.env`, SSH private keys (`.pem`), passwords, or AWS access keys to GitHub.

---

## Run Locally with Docker Compose

1. Clone the repository and enter the folder:
   ```bash
   git clone https://github.com/seannaelsasaji-lab/parksense.git
   cd parksense
   ```
2. Create your local `.env` file:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
3. Build and start the containers:
   ```bash
   docker compose build
   docker compose up -d
   ```
4. Open in your browser:
   - Dashboard: `http://localhost`
   - Health check: `http://localhost/api/health`

### Useful Docker Commands

```bash
docker compose build          # Build client and server images
docker compose up -d          # Start all services in the background
docker compose ps             # View container status and health
docker compose logs           # View logs for all services
docker compose logs -f server # Follow backend logs live
docker images                 # List Docker images
docker ps                     # List running containers
docker volume ls              # List Docker volumes (includes mongo_data)
docker compose down           # Stop/remove containers while KEEPING mongo_data
```

> **Note:** `docker compose down` keeps the named volume (`mongo_data`) so your parking data persists. Avoid `docker compose down -v` unless you intentionally want to delete the database data.

---

## CI/CD Pipeline (GitHub Actions)

The workflow file at `.github/workflows/ci-cd.yml` runs automatically on every push to `main` (or manually via `workflow_dispatch`):

1. **Build & Create Docker Images (`build`):**
   - Installs backend dependencies and runs `node --check` syntax validation (CommonJS).
   - Installs frontend dependencies and runs `npm run build` (React/Vite).
   - Builds Docker images for both `server` and `client`.
2. **Deploy to AWS EC2 (`deploy`):**
   - Connects to the EC2 instance via SSH using GitHub Repository Secrets:
     - `EC2_HOST` — EC2 public IPv4 address
     - `EC2_USER` — SSH username (`ubuntu`)
     - `EC2_SSH_KEY` — private `.pem` key contents (stored strictly in GitHub Secrets)
   - Pulls the latest `main` branch, rebuilds and restarts containers with `docker compose up -d --build`, prunes dangling images, and prints `docker compose ps`.

---

## AWS EC2 Deployment Summary

- **Instance:** Ubuntu Server 24.04 LTS (`t2.micro`/`t3.micro`) inside a VPC with auto-assigned public IPv4
- **Security Group:**
  - **SSH (`22/tcp`):** restricted to your IP (temporarily opened during GitHub Actions runner deployment demos if using dynamic GitHub-hosted IPs)
  - **HTTP (`80/tcp`):** open (`0.0.0.0/0`) for the ParkSense web app
  - **MongoDB (`27017/tcp`) & Backend (`5000/tcp`):** **not exposed publicly** — only accessible internally inside the Docker network
- **Runtime:** Docker Engine & Docker Compose plugin installed on EC2; production `.env` lives only on the EC2 instance (not in GitHub).
- **AWS IAM:** IAM controls permissions for AWS resources. No AWS access keys are created, stored in code, or placed inside Docker images.
