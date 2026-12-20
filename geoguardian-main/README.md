
# GeoGuardian

**Satellite-Based Environmental Monitoring & Vegetation Change Intelligence**

GeoGuardian is the geospatial intelligence and environmental monitoring module of the **EcoSense AI** platform. It combines Copernicus Sentinel-2 Level-2A satellite imagery, NDVI (Normalized Difference Vegetation Index) spectral analysis, pixel-level image change detection, automated scheduled monitoring, time-lapse generation, PDF reporting, and optional Gemini-powered environmental summaries inside a full-stack React and Express application.

---

## Table of Contents

1. [Overview](#overview)
2. [Problem Statement](#problem-statement)
3. [Key Features](#key-features)
4. [How It Works](#how-it-works)
5. [Calculation & Detection Methodology](#calculation--detection-methodology)
6. [Technology Stack](#technology-stack)
7. [System Architecture](#system-architecture)
8. [Project Structure](#project-structure)
9. [Installation and Setup](#installation-and-setup)
10. [Environment Variables](#environment-variables)
11. [Running the Application](#running-the-application)
12. [API Documentation](#api-documentation)
13. [Example Usage](#example-usage)
14. [Limitations and Future Scope](#limitations-and-future-scope)
15. [Author](#author)

---

## Overview

GeoGuardian enables researchers, analysts, and environmental teams to inspect land-cover and vegetation changes for any geographic bounding box (`[minLon, minLat, maxLon, maxLat]`) over time. It supports two runtime modes:

- **Production Mode (`DEMO_MODE=false`)** — Connects to MySQL (`mysql2`) for persistent storage of users, preferences, satellite image BLOBs, analysis records, and monitored regions, and queries the **Copernicus Data Space Ecosystem (Sentinel-2 L2A)** APIs using OAuth client credentials.
- **Demo Mode (`DEMO_MODE=true`)** — Starts the Express API server without requiring MySQL or Sentinel Hub credentials, reporting service availability via `/api/health` while allowing the frontend to operate with browser `localStorage` persistence (`demoStorage.js`).

---

## Problem Statement

Tracking vegetation loss, land-use shifts, and environmental change manually across large geographic areas is slow, inconsistent, and difficult to communicate to non-technical stakeholders. GeoGuardian addresses this by providing a unified web workflow that:

- Searches and retrieves cloud-filtered **Sentinel-2 L2A** scenes for a user-selected map region and date range.
- Computes reproducible **NDVI** statistics and color-mapped visualizations with Scene Classification Layer (SCL) cloud masking.
- Compares before/after satellite observations to quantify change percentages and highlight affected pixels.
- Automates periodic checks with email alerts and generates structured PDF reports and optional AI-written analytical summaries.

---

## Key Features

- **Interactive Map Region Selection**: Select geographic bounding boxes and convert coordinates directly in the browser using Leaflet (`react-leaflet`) and `MapSelector` / `CoordinatesConverter`.
- **Sentinel-2 Scene Discovery**: Search available `sentinel-2-l2a` scenes via the Copernicus Catalog API with cloud-cover filtering, keeping the lowest cloud-cover acquisition per date.
- **NDVI Spectral Analysis & Colormap Generation**: Fetches spectral bands `B04` (Red, 665 nm), `B08` (NIR, 842 nm), `SCL`, and `dataMask` via the Sentinel Hub Process API and renders classified NDVI PNG maps with mean/min/max statistics and valid pixel percentages.
- **Before/After Change Detection**: Performs pixel-level RGB Euclidean distance comparison between normalized satellite images using `sharp`, producing change percentage, severity classification, and a PNG difference visualization.
- **Time-Lapse Generation**: Builds multi-frame NDVI time-lapse sequences across a date range (up to 20 frames) with date overlays and stores frames linked by a `parent_id`.
- **Automated Region Monitoring & Email Alerts**: Uses `node-cron` to run scheduled checks (`daily`, `weekly`, `monthly`) for enabled regions, recording NDVI deltas and sending alert emails via `nodemailer` when configured severity thresholds are met.
- **PDF Assessment Reports**: Generates downloadable A4 environmental monitoring reports (`pdfkit`) containing executive summaries, satellite metadata, NDVI tables, spatial change metrics, embedded figures, and scientific limitations.
- **AI Environmental Reports (Optional)**: Calls Google Gemini (`gemini-2.5-flash`) via `/api/analysis/ai-report` to produce structured JSON summaries including key findings, possible causes, recommended actions, risk level, and urgency.
- **Authentication & Analysis History**: JWT-based registration/login (`bcryptjs` + `jsonwebtoken`), saved user preferences, and full CRUD management for historical analyses.
- **Optimized Video Experience**: Frontend background and hero video playback managed via the `useStableVideo` hook with compressed MP4 assets (`frontend/public/videos/`).

---

## How It Works

1. **Select Area & Timeframe**: Users pick a region bounding box on the interactive map (or enter coordinates) and specify observation dates.
2. **Fetch Satellite Data**: The backend authenticates with Copernicus Data Space OAuth (`client_credentials`), queries the Catalog API for low-cloud Sentinel-2 L2A scenes, and requests RGB or spectral bands (`B04`, `B08`, `SCL`, `dataMask`) from the Process API.
3. **Process Imagery**: Using `sharp`, raw pixel buffers are decoded to compute NDVI statistics, classify vegetation bands into RGBA colormaps, or calculate pixel-by-pixel Euclidean differences for before/after comparisons.
4. **Persist & Visualize**: Images are stored as `MEDIUMBLOB` records in MySQL (`satellite_images`) with metadata in `analyses` / `monitored_regions`, and returned to the React frontend for interactive inspection, Chart.js graphs, and time-lapse playback.
5. **Monitor & Report**: Scheduled `node-cron` jobs re-check monitored regions and dispatch email alerts via Gmail SMTP (`nodemailer`) if configured. Users can export A4 PDF reports or request Gemini-generated analytical briefs.

---

## Calculation & Detection Methodology

### 1. NDVI Calculation (Sentinel-2 L2A)

Implemented in `backend/services/geoguardianService.js` using a Sentinel Hub Evalscript v3 over `sentinel-2-l2a` (10 m spatial resolution):

$$\text{NDVI} = \frac{B08 - B04}{B08 + B04}$$

- **Bands**: `B04` (Red, 665 nm) and `B08` (Near-Infrared, 842 nm).
- **Scaling**: Encoded as `ndviScaled = (ndvi + 1) / 2` in the returned PNG red channel, then decoded back and strictly clamped to `[-1.0, 1.0]`.
- **Cloud Masking (SCL)**: Pixels where `dataMask === 0` or where the Scene Classification Layer equals:
  - `3` — Cloud shadow
  - `8` — Cloud medium probability
  - `9` — Cloud high probability
  - `10` — Thin cirrus  
  are marked invalid and excluded from mean/min/max statistics.

#### NDVI Colormap Classification

| NDVI Range | Surface Class | RGB Color |
|---|---|---|
| `< 0.0` | Water / Non-vegetated surfaces | `(54, 117, 201)` (Blue) |
| `0.0` to `< 0.2` | Barren land, rocks, sand, concrete | `(217, 179, 128)` (Sand/Brown) |
| `0.2` to `< 0.5` | Sparse or low vegetation (shrubs, grassland) | `(197, 219, 92)` (Yellow-Green) |
| `0.5` to `< 0.8` | Moderate to dense vegetation | `(46, 166, 74)` (Green) |
| `>= 0.8` | Very dense vegetation | `(14, 99, 37)` (Dark Forest Green) |
| Invalid / Cloud | Cloud or no-data mask | `(230, 230, 230, 180)` (Translucent Gray) |

### 2. Pixel-Level Change Detection

Implemented in `backend/services/changeDetectionService.js`:

- Both images are normalized to `min(beforeWidth, afterWidth) × min(beforeHeight, afterHeight)` with `sharp`.
- For each RGB pixel, Euclidean color distance is computed:

$$d = \sqrt{(R_2 - R_1)^2 + (G_2 - G_1)^2 + (B_2 - B_1)^2}$$

- A pixel is counted as changed when `d > 50`.
- `changePercentage = (changedPixels / totalPixels) * 100`.
- **Severity & Change-Type Thresholds**:
  - `> 20%` → `high` (`significant_change` above `15%`)
  - `> 10%` → `medium` (`moderate_change` above `8%`)
  - `<= 10%` → `low` (`minor_change` at or below `8%`)

> **Note**: Pixel-level RGB change detection is a heuristic indicator of visual/spectral difference and does not independently classify deforestation, flooding, or construction causes.

### 3. Automated Monitoring NDVI Thresholds

Implemented in `backend/services/schedulerService.js`:

- `ndviChange = afterMeanNdvi - beforeMeanNdvi`
- `<= -0.10` → `high` severity
- `<= -0.04` → `medium` severity
- `> -0.04` → `low` severity
- Scheduled cron frequencies:
  - Daily: `0 2 * * *` (02:00)
  - Weekly: `0 2 * * 0` (Sunday 02:00)
  - Monthly: `0 2 1 * *` (1st of month 02:00)

### 4. Estimated Affected Area

In `backend/services/geminiService.js`, Sentinel-2's 10 m resolution corresponds to `100 m²` per pixel:

$$\text{Affected Area (km}^2\text{)} = \frac{\text{changedPixels} \times 100}{1{,}000{,}000}$$

---

## Technology Stack

### Frontend (`geoguardian-main/frontend`)
- **Framework**: React `19.1.1` (Create React App / `react-scripts` `5.0.1`)
- **Routing**: `react-router-dom` `6.30.1`
- **Maps**: `leaflet` `1.9.4`, `react-leaflet` `5.0.0`
- **Charts**: `chart.js` `4.5.1`, `react-chartjs-2` `5.3.0`
- **UI & Styling**: Tailwind CSS `3.4.18`, `@headlessui/react` `2.2.9`, `lucide-react` `0.548.0`
- **HTTP Client**: `axios` `1.12.2`

### Backend (`geoguardian-main/backend`)
- **Runtime**: Node.js `>=18.0.0` (ES Modules)
- **Framework**: Express `5.1.0`
- **Database**: MySQL via `mysql2` `3.14.4`
- **Image Processing**: `sharp` `0.34.4`
- **PDF Generation**: `pdfkit` `0.19.1`
- **Scheduling**: `node-cron` `4.2.1`
- **Email Alerts**: `nodemailer` `7.0.10`
- **Authentication**: `jsonwebtoken` `9.0.2`, `bcryptjs` `3.0.2`
- **HTTP Client & Config**: `axios` `1.11.0`, `dotenv` `17.2.2`, `cors` `2.8.5`
- **Dev Tooling**: `nodemon` `3.1.10`, `concurrently` `8.2.2` (root)

### External Services
- **Copernicus Data Space Ecosystem**: OAuth 2.0, Sentinel-2 L2A Catalog API, and Process API
- **Google Gemini API** (optional): `gemini-2.5-flash` for structured environmental intelligence reports
- **Gmail SMTP** (optional): Automated alert emails via `nodemailer`

---

## System Architecture

```mermaid
flowchart LR
    U[User Browser] --> FE[React Frontend<br/>Leaflet + Chart.js + Tailwind]
    FE -->|REST / JWT| API[Express 5 Backend<br/>Port 5000]

    API --> AUTH[Auth & Preferences<br/>JWT + bcryptjs]
    API --> GEO[GeoGuardian Service<br/>NDVI & Colormap]
    API --> CD[Change Detection Service<br/>sharp RGB diff]
    API --> TL[Time-Lapse Service<br/>Multi-frame PNG]
    API --> PDF[PDF Report Service<br/>pdfkit]
    API --> AI[Gemini Service<br/>gemini-2.5-flash]
    API --> SCH[Scheduler Service<br/>node-cron + nodemailer]

    GEO --> COP[Copernicus Sentinel Hub<br/>Catalog & Process APIs]
    TL --> GEO
    SCH --> GEO
    AI --> GEM[Google Gemini API]
    SCH --> MAIL[Gmail SMTP]

    API --> DB[(MySQL Database<br/>users, preferences,<br/>satellite_images,<br/>analyses, monitored_regions)]
    FE -. DEMO_MODE=true .-> LS[(Browser localStorage)]
```

---

## Project Structure

```text
geoguardian-main/
├── package.json                       # Root workspace scripts (dev, build, start)
├── backend/
│   ├── .env.example                   # Environment variable template
│   ├── index.js                       # Express app entry point, CORS, routes, startup
│   ├── package.json
│   ├── config/
│   │   ├── db.js                      # MySQL connection pool & status helper
│   │   └── storage.js                 # Satellite image BLOB save/retrieve helpers
│   ├── database/
│   │   └── schema.sql                 # MySQL schema (5 tables)
│   ├── middleware/
│   │   └── authMiddleware.js          # JWT verification middleware
│   ├── routes/
│   │   ├── analysis.js                # /api/analysis CRUD + /ai-report
│   │   ├── auth.js                    # /api/auth register & login
│   │   ├── changeDetection.js         # /api/change-detection compare, diff, test-email
│   │   ├── geoguardian.js             # /api/geoguardian scenes, ndvi, compare, report, pdf
│   │   ├── monitoring.js              # /api/monitoring regions CRUD & manual check
│   │   ├── nasa.js                    # /api/nasa satellite image fetch/retrieve
│   │   ├── preferences.js             # /api/preferences CRUD
│   │   ├── protected.js               # /api/protected profile
│   │   └── timelapse.js               # /api/timelapse generate & frame retrieval
│   ├── controllers/                   # Route handler logic
│   └── services/
│       ├── changeDetectionService.js  # Pixel-level RGB change detection & diff image
│       ├── emailService.js            # Nodemailer alert delivery
│       ├── geminiService.js           # Gemini 2.5 Flash JSON report generation
│       ├── geoguardianService.js      # Copernicus catalog search, NDVI & colormap
│       ├── reportPdfService.js        # PDFKit A4 report builder
│       ├── schedulerService.js        # node-cron daily/weekly/monthly monitoring
│       ├── sentinelService.js         # Sentinel Hub OAuth & true-color image fetch
│       └── timelapseService.js        # Date range & time-lapse frame compositor
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    ├── vercel.json
    ├── public/
    │   └── videos/                    # Optimized MP4 background/hero assets
    └── src/
        ├── App.js                     # Routes & persistent theme video layout
        ├── config.js                  # REACT_APP_API_URL configuration
        ├── context/
        │   └── AnalysisContext.jsx
        ├── hooks/
        │   └── useStableVideo.js      # Stable video playback lifecycle hook
        ├── components/                # Sidebar, MapSelector, AnalysisCharts, AIReportCard, etc.
        ├── pages/
        │   ├── Home.jsx               # Landing page (/)
        │   ├── Dashboard.jsx          # Overview (/dashboard)
        │   ├── GeoGuardian.jsx        # NDVI & satellite analysis (/geoguardian)
        │   ├── AnalysisHistory.jsx    # Saved analyses (/analysis-history)
        │   ├── CompareImages.jsx      # Before/after comparison (/compare)
        │   ├── TimeLapse.jsx          # Time-lapse viewer (/timelapse)
        │   ├── Monitoring.jsx         # Automated region monitoring (/monitoring)
        │   ├── Login.jsx
        │   └── Register.jsx
        └── utils/                     # demoStorage.js, analysisDataset.js, portal.js
```

---

## Installation and Setup

### Prerequisites
- **Node.js** `>= 18.0.0` and **npm** `>= 8.0.0`
- **MySQL** (optional if running with `DEMO_MODE=true`; required for `DEMO_MODE=false`)
- **Copernicus Data Space Ecosystem** OAuth client credentials (optional in `DEMO_MODE=true`)

### 1. Install Dependencies

From the `geoguardian-main` directory:

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Database (Production Mode Only)

If running with `DEMO_MODE=false`, execute the schema script against your MySQL instance:

```bash
mysql -u root -p < backend/database/schema.sql
```

This creates the `geoguardian` database with five tables: `users`, `preferences`, `satellite_images`, `analyses`, and `monitored_regions`.

### 3. Configure Environment Variables

Copy the template and update values as needed:

```bash
cp backend/.env.example backend/.env
```

---

## Environment Variables

### Backend (`backend/.env`)

Based on `backend/.env.example`:

| Variable | Required | Default | Description |
|---|---|---|---|
| `DEMO_MODE` | No | `true` | Enables demo mode without MySQL or Sentinel Hub credentials |
| `PORT` | No | `5000` | Express server listening port |
| `NODE_ENV` | No | `development` | Node runtime environment |
| `DB_HOST` | When `DEMO_MODE=false` | `127.0.0.1` | MySQL host |
| `DB_PORT` | No | `3306` | MySQL port |
| `DB_NAME` | When `DEMO_MODE=false` | `geoguardian` | MySQL database name |
| `DB_USER` | When `DEMO_MODE=false` | `root` | MySQL username |
| `DB_PASSWORD` | When `DEMO_MODE=false` | — | MySQL password |
| `DB_CONNECTION_LIMIT` | No | `10` | MySQL connection pool size |
| `SENTINEL_CLIENT_ID` | When `DEMO_MODE=false` | — | Copernicus Data Space OAuth client ID |
| `SENTINEL_CLIENT_SECRET` | When `DEMO_MODE=false` | — | Copernicus Data Space OAuth client secret |
| `GEMINI_API_KEY` | Optional | — | Required only for `/api/analysis/ai-report` |
| `EMAIL_USER` | Optional | — | Gmail address for monitoring alert emails |
| `EMAIL_PASSWORD` | Optional | — | Gmail App Password for `nodemailer` |
| `JWT_SECRET` | Recommended | — | Secret key used to sign/verify JWT tokens |

### Frontend (`frontend/.env`)

| Variable | Default (dev) | Description |
|---|---|---|
| `REACT_APP_API_URL` | `http://localhost:5000` | Base URL for backend API requests (see `frontend/src/config.js`). Ensure this matches your backend `PORT` if running locally on a custom port. |

> Never commit `.env` files or real credentials to version control.

---

## Running the Application

From `geoguardian-main`:

```bash
# Run backend (nodemon) and frontend (react-scripts) concurrently
npm run dev
```

Or run each service separately:

```bash
# Backend only (default: http://localhost:5000)
npm run backend

# Frontend only (default: http://localhost:3000)
npm run frontend

# Production frontend build
npm run build
```

When `frontend/build` exists, the Express backend also serves the compiled React static files directly and falls back to `frontend/build/index.html` for client-side routes.

---

## API Documentation

### Health Check
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns server status, mode (`demo` / `production`), DB status, and Sentinel Hub status |

### Authentication & Protected Profile
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive a JWT |
| `GET` | `/api/protected/profile` | JWT | Retrieve authenticated user profile |

### User Preferences
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/preferences` | JWT | Save a preferred region and change threshold |
| `GET` | `/api/preferences` | JWT | List saved user preferences |
| `DELETE` | `/api/preferences/:id` | JWT | Delete a preference |

### GeoGuardian NDVI & Reports
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/geoguardian/scenes` | Public | Search Sentinel-2 L2A scenes for a bbox and date range |
| `POST` | `/api/geoguardian/ndvi` | Public | Compute NDVI statistics and colormap image for a date & bbox |
| `POST` | `/api/geoguardian/compare` | Public | Compare NDVI between two dates for a bbox |
| `POST` | `/api/geoguardian/report` | Public | Generate structured environmental report data |
| `POST` | `/api/geoguardian/report/pdf` | Public | Download an A4 PDF assessment report |
| `GET` | `/api/geoguardian/image/:id` | Public | Retrieve stored satellite/NDVI image by ID |

### Satellite Imagery & Change Detection
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/nasa/image` | JWT | Fetch and store a satellite image for a date & bbox |
| `GET` | `/api/nasa/image/:id` | Public | Retrieve a stored satellite image by ID |
| `POST` | `/api/change-detection` | JWT | Compare two images and compute change metrics + diff image |
| `GET` | `/api/change-detection/diff/:id` | Public | Retrieve generated difference PNG by ID |
| `POST` | `/api/change-detection/test-email` | JWT | Send a test alert email |

### Analysis History & AI Reports
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/analysis` | JWT / Auth | Save a completed analysis record |
| `GET` | `/api/analysis` | JWT / Auth | List user analyses |
| `GET` | `/api/analysis/:id` | JWT / Auth | Retrieve a single analysis by ID |
| `PUT` | `/api/analysis/:id` | JWT / Auth | Update an analysis |
| `DELETE` | `/api/analysis/:id` | JWT / Auth | Delete an analysis |
| `POST` | `/api/analysis/ai-report` | Public/Auth | Generate Gemini JSON environmental intelligence report |

### Time-Lapse
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/timelapse/generate` | JWT | Generate multi-frame NDVI time-lapse across a date range |
| `GET` | `/api/timelapse/:parentId/frames` | Public | List frames belonging to a time-lapse sequence |
| `GET` | `/api/timelapse/frame/:frameId` | Public | Retrieve an individual time-lapse PNG frame |

### Automated Monitoring
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/monitoring/regions` | Auth | Create a monitored region with schedule & alert settings |
| `GET` | `/api/monitoring/regions` | Auth | List monitored regions |
| `GET` | `/api/monitoring/regions/:id` | Auth | Retrieve a single monitored region |
| `PUT` | `/api/monitoring/regions/:id` | Auth | Update a monitored region |
| `DELETE` | `/api/monitoring/regions/:id` | Auth | Delete a monitored region |
| `POST` | `/api/monitoring/regions/:id/check` | Auth | Trigger an immediate manual NDVI monitoring check |

---

## Example Usage

### Check Backend Health
```bash
curl http://localhost:5000/api/health
```

### Generate an AI Environmental Summary (requires `GEMINI_API_KEY`)
```bash
curl -X POST http://localhost:5000/api/analysis/ai-report \
  -H "Content-Type: application/json" \
  -d '{
    "changeRate": 12.4,
    "severity": "MEDIUM",
    "changeType": "moderate_change",
    "changedPixels": 32500,
    "totalPixels": 262144,
    "region": "Sample Forest Zone",
    "dateRange": "2025-01-01 to 2025-06-01"
  }'
```

### Search Sentinel-2 Scenes (requires Sentinel Hub credentials)
```bash
curl "http://localhost:5000/api/geoguardian/scenes?bbox=77.5,12.9,77.7,13.1&startDate=2025-01-01&endDate=2025-03-01"
```

---

## Limitations and Future Scope

### Current Limitations
- **Spectral Interpretation Only**: NDVI and RGB pixel-difference heuristics detect spectral or visual changes but cannot independently prove causation (e.g., distinguishing logging from seasonal drought or harvest).
- **Cloud & Atmospheric Effects**: Heavy cloud cover, thin cirrus residuals in the SCL mask, and atmospheric variability can limit usable acquisitions in some dates/regions.
- **Storage Size**: Storing image frames as `MEDIUMBLOB` inside MySQL simplifies deployment but increases database size under heavy time-lapse usage.
- **Demo Mode Constraints**: In `DEMO_MODE=true`, backend MySQL persistence, scheduled cron monitoring, and live Sentinel Hub imagery queries are disabled.
- **Automated Tests**: The backend currently has no configured automated test suite (`backend/package.json` exits with `"no test specified"`).

### Future Scope
- Integrate ML-based land-cover classification to distinguish deforestation, urbanization, flooding, and agricultural cycles.
- Add additional spectral indices (e.g., NDWI for water bodies, NBR for burn severity).
- Offload generated image frames and time-lapse PNGs to object storage instead of MySQL BLOBs.
- Add automated unit and integration tests for NDVI processing, change detection, and API routes.
- Support custom GeoJSON polygons in addition to rectangular bounding boxes.

---

## Author

**Sunderganesh Y.**  
Part of the **EcoSense AI** environmental intelligence platform.
