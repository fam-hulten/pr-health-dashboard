# PR Health Dashboard

A simple dashboard to monitor open PRs, their age, CI status, and reviews.

![Dashboard Preview](https://img.shields.io/badge/status-working-green)

## Features

- 📊 **PR Overview** - See all open PRs at a glance
- ⏱️ **Age Tracking** - Know how long PRs have been open
- ✅ **CI Status** - Check pass/fail status from GitHub Actions
- 👀 **Review Status** - Track approvals and change requests
- 🏷️ **Labels** - See PR labels
- 🔄 **Auto-refresh** - Updates every minute

## Setup

### 1. Get a GitHub Token

Create a Personal Access Token at https://github.com/settings/tokens

Required scopes:
- `repo` (full control of private repositories)

### 2. Configure

```bash
cp .env.example .env
# Edit .env and add your GITHUB_TOKEN
```

### 3. Run with Docker

```bash
docker compose up -d
```

Dashboard available at http://localhost:3000

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `GITHUB_TOKEN` | (required) | GitHub Personal Access Token |
| `GITHUB_ORG` | yellow-house-studio | GitHub organization |
| `GITHUB_REPO` | studywise-api | Repository to monitor |
| `PORT` | 3000 | Server port |

## Without Docker

```bash
cd server
npm install
GITHUB_TOKEN=your_token npm start
```

## Projects Using This

- **studywise-api** - Yellow House Studio's main API
