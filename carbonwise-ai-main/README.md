
# CarbonWise AI

**Track. Understand. Act.**

CarbonWise AI is a full-stack carbon footprint calculation, scenario simulation, and sustainability guidance module within the **EcoSense AI** platform. It pairs a **React + TypeScript + Vite** frontend with a **Node.js + Express + TypeScript** backend and a **Google Gemini**–powered AI Sustainability Coach.

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Carbon Footprint Calculation Methodology](#carbon-footprint-calculation-methodology)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Example Usage](#example-usage)
- [Limitations and Future Scope](#limitations-and-future-scope)
- [Author](#author)

---

## Overview

CarbonWise AI enables individuals to estimate their monthly carbon emissions across four everyday categories (**Transportation**, **Energy**, **Food**, and **Lifestyle**), compare their footprint against configured sustainability benchmarks, test reduction scenarios in real time, track eco-challenges, and chat with a context-aware AI Sustainability Coach.

The frontend uses lazy-loaded React routes, Recharts visualizations, local browser persistence (`localStorage`), and optimized 1080p MP4 background videos. The backend validates all inputs with **Zod**, computes emissions using deterministic emission-factor formulas, manages challenge progress via a JSON data store, and routes AI Coach requests to the Google Gemini API.

---

## Problem Statement

Most people have little visibility into how daily habits—commuting, electricity and AC consumption, diet, online shopping, and household waste—translate into measurable CO₂ emissions. Even when estimates exist, they are often presented as static numbers without interactive "what-if" exploration, benchmark scoring, or tailored guidance.

CarbonWise AI addresses this by providing:
1. Transparent, factor-based monthly CO₂ estimates across core lifestyle categories.
2. Visual breakdowns and a composite `0–100` Sustainability Score against reference benchmarks.
3. Interactive reduction simulation and additional calculators for plastic usage and events.
4. Actionable, context-aware recommendations through the AI Sustainability Coach.

---

## Key Features

| Route | Page | Implemented Functionality |
| --- | --- | --- |
| `/` | **Landing / Overview** | Full-screen optimized video background with module overview and navigation into CarbonWise tools. |
| `/dashboard` | **Dashboard** | Displays estimated emission breakdown, monthly trend chart, and sustainability score card from saved entries. |
| `/calculator` | **Carbon Calculator** | Multi-section input form (`TransportForm`, `EnergyForm`, `FoodForm`, `LifestyleForm`) backed by `POST /api/carbon/calculate`, with validation and results breakdown. |
| `/simulator` | **Reduction Simulator** | Interactive sliders/controls (`SimulatorControls`, `SimulationResults`) for exploring emission changes compared to a baseline input. |
| `/ai-coach` | **AI Sustainability Coach** | Chat interface (`useAiCoach` hook, Markdown rendering via `react-markdown`) sending the user's question and optional latest `carbonData` to `POST /api/coach/chat` (Google Gemini). |
| `/challenges` | **Eco Challenges** | Lists, updates progress/completion, and resets sustainability challenges via `/api/challenges` backed by `server/data/challenges.json`. |
| `/plastic-footprint` | **Plastic Footprint** | Dedicated client-side calculator for estimating plastic-related emissions (`client/src/utils/plasticCalculations.ts`). |
| `/sustainability-score` | **Sustainability Score** | Displays the weighted `0–100` score, category (`Excellent`, `Good`, `Average`, `Needs Improvement`), and benchmark comparisons. |
| `/event-planner` | **Event Planner** | Dedicated client-side calculator for estimating event carbon footprints (`client/src/utils/eventCalculations.ts`). |

---

## How It Works

1. **Input & Validation:** Users enter daily/weekly/monthly lifestyle metrics in `/calculator`. The backend validates payloads with `zod` (`carbonInputSchema` in `server/src/validators/carbonValidator.ts`).
2. **Deterministic Calculation:** `server/src/utils/calculations.ts` computes category-level and total monthly CO₂ emissions (in `kg CO₂`) using the factors in `server/src/utils/emissionFactors.ts`.
3. **Persistence:** User footprint entries are stored client-side in `localStorage` via `useLocalStorage` / `useCarbonData`; challenge states are persisted server-side in `server/data/challenges.json`.
4. **Visualization & Scoring:** The Dashboard, Sustainability Score, and Simulator pages render charts with **Recharts** and compute benchmark comparisons (`indianAvg`, `globalAvg`, `target`).
5. **AI Coaching:** When a user sends a message in `/ai-coach`, the frontend sends `{ message, carbonData }` to `POST /api/coach/chat`. The backend attaches the calculated category breakdown to the system prompt and calls the Google Gemini `generateContent` endpoint with retry handling for HTTP `429` and a 15-second request timeout.

---

## Carbon Footprint Calculation Methodology

All core formulas are implemented identically on the backend (`server/src/utils/calculations.ts` + `server/src/utils/emissionFactors.ts`).

### Emission Factors (`EMISSION_FACTORS`)

| Category | Sub-category | Factor |
| --- | --- | --- |
| **Transportation** | `car` | `0.21` |
| **Transportation** | `bike` | `0` |
| **Transportation** | `bus` | `0.089` |
| **Transportation** | `train` | `0.041` |
| **Energy** | `electricity` | `0.527` |
| **Energy** | `ac` | `0.65` |
| **Food** | `vegetarian` | `1.5` |
| **Food** | `nonVegetarian` | `3.3` |
| **Lifestyle** | `onlineShopping` | `2.5` |
| **Lifestyle** | `waste` | `1.8` |

### Monthly Category Formulas

- **Transportation:** `(carDistance × 0.21 + bikeDistance × 0 + busDistance × 0.089 + trainDistance × 0.041) × 30`
- **Energy:** `electricityUsage × 0.527 + acUsage × 0.65`
- **Food:** `(vegetarianMeals × 1.5 + nonVegetarianMeals × 3.3) × 4.33`
- **Lifestyle:** `onlineShoppingFrequency × 2.5 + wasteGeneration × 1.8 × 4.33`
- **Total Monthly Footprint:** `transportation + energy + food + lifestyle` (`kg CO₂/month`)

### Sustainability Score & Benchmarks

Reference constants in `server/src/utils/calculations.ts`:
- `INDIAN_AVG_FOOTPRINT` = `167` kg CO₂/month
- `GLOBAL_AVG_FOOTPRINT` = `250` kg CO₂/month
- `TARGET_FOOTPRINT` = `83` kg CO₂/month

Weighted score calculation (`0–100`):
- `monthlyScore = max(0, 100 - (total / 167) × 100)` (weight `0.4`)
- `globalScore  = max(0, 100 - (total / 250) × 100)` (weight `0.3`)
- `targetScore  = total <= 83 ? 100 : max(0, 100 - ((total - 83) / (250 - 83)) × 100)` (weight `0.3`)
- `score = clamp(0, 100, round(monthlyScore × 0.4 + globalScore × 0.3 + targetScore × 0.3))`

Score categories (`getScoreCategory`):
- `80–100`: **Excellent** (`#10b981`)
- `60–79`: **Good** (`#34d399`)
- `40–59`: **Average** (`#f59e0b`)
- `0–39`: **Needs Improvement** (`#ef4444`)

> **Note:** Emission factors and benchmarks are fixed constants defined in code for educational estimation and awareness. They are not live grid-intensity feeds or formally certified lifecycle assessment (LCA) datasets.

---

## Technology Stack

| Layer | Verified Technologies & Libraries |
| --- | --- |
| **Frontend** | React `18.3.1`, TypeScript `5.5.4`, Vite `5.4.2`, React Router `6.26.0`, Tailwind CSS `3.4.10`, PostCSS, Autoprefixer, Recharts `2.12.7`, `react-icons`, `react-markdown`, Zod `3.23.8` |
| **Backend** | Node.js (ESM), Express `4.19.2`, TypeScript `5.5.4`, `tsx`, `cors`, `helmet`, `express-rate-limit`, `dotenv`, Zod `3.23.8` |
| **AI Integration** | Google Gemini REST API (`generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`, default `gemini-3.5-flash-lite`) |
| **Persistence** | Client-side `localStorage` (footprint history) & server-side JSON file (`server/data/challenges.json`) |
| **Testing** | Vitest `2.0.5`, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom` |
| **Tooling** | `concurrently`, TypeScript (`tsc --noEmit`) |

---

## System Architecture

```mermaid
flowchart LR
    U[Browser / User] --> FE["React + Vite Client<br/>(client/, Port 5173)"]
    FE -- "LocalStorage" --> LS[("Browser localStorage<br/>(Footprint History)")]
    FE -- "REST API (/api/*)<br/>Vite Proxy in Dev" --> BE["Express + TypeScript Server<br/>(server/, Port 3001)"]

    BE --> VAL["Zod Validation<br/>(carbonValidator.ts)"]
    BE --> CS["carbonService.ts<br/>(calculations.ts + emissionFactors.ts)"]
    BE --> CH["challengeService.ts<br/>(server/data/challenges.json)"]
    BE --> AI["coachService.ts<br/>(Google Gemini API)"]
    AI --> GEM["generativelanguage.googleapis.com<br/>(gemini-3.5-flash-lite)"]
```

---

## Project Structure

```text
carbonwise-ai-main/
├── client/                              # React + TypeScript + Vite frontend
│   ├── public/
│   │   └── videos/                      # Optimized 1080p MP4 videos (overview & theme)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ai-coach/                # Chat UI, input, loading, error & insight cards
│   │   │   ├── calculator/              # Transport, Energy, Food, Lifestyle forms & Results
│   │   │   ├── challenges/              # ChallengeCard & ChallengeProgress
│   │   │   ├── dashboard/               # EmissionBreakdown, MonthlyTrend, ScoreCard
│   │   │   ├── layout/                  # Layout (video bg), Sidebar, Header, Navbar, Footer
│   │   │   ├── simulator/               # SimulatorControls & SimulationResults
│   │   │   └── ui/                      # Shared UI primitives & ErrorBoundary
│   │   ├── hooks/                       # useAiCoach, useCarbonData, useLocalStorage, useSimulator
│   │   ├── pages/                       # 9 lazy-loaded route pages
│   │   ├── services/api.ts              # Frontend REST API client (/api in DEV)
│   │   ├── tests/                       # Vitest unit & component tests
│   │   ├── types/index.ts               # Shared TypeScript interfaces
│   │   ├── utils/                       # Client-side calculations, formatting & scoring
│   │   └── App.tsx                      # React Router routes
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json                      # SPA rewrite config
│   └── vite.config.ts                   # Dev server port 5173 + /api proxy to localhost:3001
├── server/                              # Express + TypeScript backend
│   ├── data/
│   │   └── challenges.json              # Challenge definitions & persisted state
│   ├── src/
│   │   ├── middleware/errorHandler.ts   # 404 & global error handlers
│   │   ├── routes/                      # carbon.ts, coach.ts, challenges.ts
│   │   ├── services/                    # carbonService, challengeService, coachService
│   │   ├── tests/                       # Vitest backend unit tests
│   │   ├── types/index.ts               # Shared backend types
│   │   ├── utils/                       # calculations, emissionFactors, event & plastic utils
│   │   ├── validators/carbonValidator.ts# Zod request validation schemas
│   │   └── index.ts                     # Express app entry point (port 3001)
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── .env.example
├── package.json                         # Root workspace scripts (concurrently)
└── README.md
```

---

## Installation and Setup

### Prerequisites

- **Node.js** (with `npm`)
- A **Google Gemini API key** (required for live AI Coach responses)

### Install All Dependencies

From `carbonwise-ai-main/`:

```bash
npm run install:all
```

This runs `npm install` in `carbonwise-ai-main/`, `client/`, and `server/`.

---

## Environment Variables

Configure environment variables in `carbonwise-ai-main/.env` (loaded by `server/src/index.ts` via `dotenv.config({ path: path.join(__dirname, '../../.env') })`):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `3001` | Port for the Express backend server |
| `NODE_ENV` | No | `development` | Runtime environment |
| `CLIENT_URL` | No | — | Additional allowed CORS origin (added in `server/src/index.ts`) |
| `GEMINI_API_KEY` | Yes (for AI Coach) | — | Google Gemini API key read by `server/src/services/coachService.ts` |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Optional Gemini model override read by `server/src/services/coachService.ts` |
| `VITE_API_URL` | No (defaults to `/api` in dev) | `/api` (dev) | Frontend API base URL consumed by `client/src/services/api.ts` |

> **Configuration Note:** `server/.env.example` and the root `.env.example` still list `OPENROUTER_API_KEY` from an earlier provider setup, whereas the current `server/src/services/coachService.ts` implementation uses `GEMINI_API_KEY` (and optional `GEMINI_MODEL`). Never commit `.env` files or API keys.

---

## Running the Application

### Option A: Run Both Client and Server Together

From `carbonwise-ai-main/`:

```bash
npm run dev
```

- **Frontend (Vite):** `http://localhost:5173` (proxies `/api` to `http://localhost:3001`)
- **Backend (Express + `tsx watch`):** `http://localhost:3001`

### Option B: Run Individually

```bash
# Terminal 1 — Backend
npm run dev:server

# Terminal 2 — Frontend
npm run dev:client
```

### Option C: Run from EcoSense AI Root Launcher

From the parent `Eco sense AI/` directory:

```bash
npm run dev:carbonwise
```

### Build, Lint, and Test Commands

```bash
# Build both client and server
npm run build

# Run Vitest test suites (client + server)
npm run test

# Run individually
npm run test:client
npm run test:server

# Type-check both client and server
npm run lint
```

---

## API Documentation

All endpoints are mounted under `/api` in `server/src/index.ts` and protected by `helmet`, `cors`, a `10kb` JSON body limit, and `express-rate-limit` (`100` requests per `15` minutes per IP).

| Method | Endpoint | Request Body / Params | Response |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | `{ status: "ok", timestamp }` |
| `POST` | `/api/carbon/calculate` | `carbonInputSchema` JSON (`transportation`, `energy`, `food`, `lifestyle`) | Calculated breakdown, total, score, and recommendations |
| `GET` | `/api/carbon/factors` | — | Configured emission factors |
| `POST` | `/api/coach/chat` | `{ message: string (1–1000 chars), carbonData?: CarbonInput }` | `{ message: string, timestamp: string }` |
| `GET` | `/api/challenges` | — | `{ challenges: Challenge[] }` |
| `POST` | `/api/challenges/update` | `{ challengeId: string, completed: boolean, progress: number (0–100) }` | `{ challenge: Challenge }` |
| `POST` | `/api/challenges/reset` | — | `{ challenges: Challenge[] }` |

---

## Example Usage

### Calculate Monthly Carbon Footprint

```bash
curl -X POST http://localhost:3001/api/carbon/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "transportation": { "carDistance": 15, "bikeDistance": 0, "busDistance": 5, "trainDistance": 0 },
    "energy": { "electricityUsage": 250, "acUsage": 30 },
    "food": { "vegetarianMeals": 10, "nonVegetarianMeals": 4 },
    "lifestyle": { "onlineShoppingFrequency": 3, "wasteGeneration": 4 }
  }'
```

### Chat with the AI Sustainability Coach

```bash
curl -X POST http://localhost:3001/api/coach/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hello, introduce yourself."
  }'
```

*(When running the frontend locally, `POST http://localhost:5173/api/coach/chat` forwards automatically to port `3001` via the Vite dev proxy.)*

---

## Limitations and Future Scope

### Current Limitations
- **Fixed emission factors:** Calculations rely on static constants in `emissionFactors.ts` rather than live regional grid emission APIs or verified LCA databases.
- **No user authentication or database:** Footprint entries are saved only in browser `localStorage`; challenge state is written to a local JSON file (`server/data/challenges.json`).
- **AI Coach dependency:** Live AI responses require a valid `GEMINI_API_KEY` and internet connectivity. When the provider returns empty/invalid output, `coachService.ts` falls back to rule-based responses; HTTP errors or timeouts (15s) surface as error responses.
- **Template variable mismatch:** `.env.example` and `server/.env.example` still reference `OPENROUTER_API_KEY` instead of `GEMINI_API_KEY`.
- **Large background video assets:** Optimized `.mp4` files in `client/public/videos/` are tracked via Git LFS (`*.mp4`).

### Future Scope
- Replace `localStorage` and `challenges.json` with a relational database and optional user accounts for cross-device history and true multi-period trend analysis.
- Update `.env.example` and `server/.env.example` to document `GEMINI_API_KEY` and `GEMINI_MODEL`.
- Integrate region-specific, periodically updated emission factor datasets.
- Add end-to-end tests covering full UI-to-API workflows.

---

## Author

**Sunderganesh Y.**  
Part of the **EcoSense AI** environmental intelligence platform.
