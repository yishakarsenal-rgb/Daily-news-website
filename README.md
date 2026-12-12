# The Daily Meridian

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-0f172a)
![Deploy](https://img.shields.io/badge/Deploy-Vercel%20Ready-000000?logo=vercel&logoColor=white)

A full-stack, **daily-updating news & developer trends portal** featuring **Main (Top Stories)**, **Sports**, **Tech** (partitioned into **Hacking & Cybersecurity**, **New AI Models**, **Software & Cloud**, and **Hardware & Startups**), **Health**, and **Daily Trending Top 25 GitHub Repositories** — built with zero external npm dependencies.

---

## Sections Covered

| Section | Coverage |
| :--- | :--- |
| **Main** | 15 front-page stories, chronological Daily Wire, and cross-category spotlights |
| **Sports** | 15 stories covering global football, athletics, basketball, and tournaments |
| **Tech** | 60 stories partitioned into **Hacking & Cybersecurity (15)**, **New AI Models (15)**, **Software & Cloud (15)**, and **Hardware & Startups (15)** |
| **Health** | 15 stories on public health, clinical breakthroughs, nutrition, and wellness |
| **GitHub Top 25** | Daily trending Top 25 repositories with language filters, stars, forks, and daily star gains |

---

## Key Features

- **Automatic Daily Updates**:
  - Refreshes RSS/Atom feeds and GitHub Daily Trending Top 25 whenever the calendar day (`Africa/Addis_Ababa`) rolls over.
  - Runs an in-process 6-hour scheduler locally (`server.js`) and a daily Vercel Cron Job (`vercel.json` at `0 3 * * *` UTC) in production.
  - Includes a **Sync Today** button (`POST /api/refresh`) and a standalone CLI script (`npm run update`).
  - Merges live feeds with a curated fallback edition if offline or rate-limited.
- **Editorial Reader Experience**:
  - Broadsheet typography, Light/Dark themes, live headline ticker, instant search across articles and GitHub repos, article reader modal, feed health diagnostics, and `localStorage` story bookmarks.

---

## Quick Start (Local)

```powershell
# Start the server and daily auto-updater
npm run dev
```

Open `http://localhost:3000` in your browser.

### Useful Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local HTTP server (`http://localhost:3000`) with daily auto-refresh |
| `npm run update` | Run a standalone daily refresh via CLI (great for Task Scheduler / cron) |
| `npm test` | Run all automated unit and integration tests (`node --test`) |

---

## Deploy to GitHub & Vercel

This repository is pre-configured for **Vercel** (`vercel.json` + `api/` serverless functions + `public/` static frontend + `/tmp` serverless cache).

1. **Push to GitHub**:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit: The Daily Meridian"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Deploy on Vercel**:
   - Import the GitHub repository at [vercel.com/new](https://vercel.com/new) and click **Deploy**.
   - No build step or external database is required.
   - `vercel.json` automatically schedules `/api/refresh` once per day at `0 3 * * *` UTC (6:00 AM Addis Ababa).

---

## Project Structure

```text
├── api/                  # Vercel serverless endpoints (/api/news, /api/refresh, /api/health)
├── public/               # Editorial frontend (index.html, styles.css, app.js, favicon.svg)
├── scripts/              # Standalone CLI daily updater (update-news.js)
├── src/                  # Core RSS parser, GitHub Trending fetcher, NewsService, seed data
├── tests/                # Automated Node.js test suite
├── server.js             # Local Node.js HTTP server & scheduler
└── vercel.json           # Vercel daily cron configuration
```

## Environment Variables (Optional)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | Local HTTP server port |
| `NEWS_TIMEZONE` | `Africa/Addis_Ababa` | Timezone used for daily edition rollover |
| `REFRESH_INTERVAL_MS` | `21600000` (6h) | Background refresh interval in milliseconds |
| `FETCH_TIMEOUT_MS` | `8000` | Network timeout per feed/API request |
