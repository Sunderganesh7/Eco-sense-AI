# 🌾 AgriSense AI

**GROW. PREDICT. PROSPER.**

[![Python](https://img.shields.io/badge/Python-3.12.0-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115.0-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-1.7.2-F7931E?logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![MySQL](https://img.shields.io/badge/MySQL-PyMySQL%20%2B%20SQLAlchemy-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)

AgriSense AI is an AI-powered smart agriculture platform designed to support data-driven farming decisions through intelligent crop recommendations, yield prediction, plant disease detection, and agricultural market price forecasting.

It serves as the intelligent agriculture module of the broader **EcoSense AI** environmental intelligence platform.

---

## 📑 Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Installation & Setup](#-installation--setup)
- [Environment Variables](#-environment-variables)
- [Running Frontend & Backend](#-running-frontend--backend)
- [API Documentation](#-api-documentation)
- [Machine Learning Implementation](#-machine-learning-implementation)
- [Datasets & Knowledge Bases](#-datasets--knowledge-bases)
- [Sample Input & Output](#-sample-input--output)
- [Limitations](#-limitations)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

---

## 🌱 Project Overview

Farmers often face fragmented information across soil suitability, weather variability, pest outbreaks, plant diseases, and volatile mandi prices. **AgriSense AI** brings these workflows together into a single web application powered by a **FastAPI** backend (`version 3.0.0`), serialized **scikit-learn** and **TFLite** models, real-time **Open-Meteo** weather feeds, and a **React + Vite** frontend.

The platform supports both local MySQL persistence (for farmer profiles, field plots, crop plans, recommendation history, disease scan history, community chat, and feedback) and optional cloud integrations (Google Gemini Vision, OpenWeatherMap fallback, Brevo email alerts, Azure Speech/Translator, and Supabase Google OAuth).

---

## ✨ Key Features

### Core Capabilities

| Feature | Description |
| --- | --- |
| **Crop Recommendation** | Accepts soil NPK (`nitrogen`, `phosphorus`, `potassium`), `temperature`, `humidity`, `ph`, `rainfall`, `season`, `previous_crop`, `state`, and `soil_type` to return top-ranked crops with confidence scores using a Random Forest classifier and state-aware lookup data. |
| **Crop Yield Prediction** | Estimates crop yield based on `state`, `district`, `crop`, `season`, `area`/`area_ha`, and `year` using a pre-trained regression pipeline and state/district metadata. |
| **Plant Disease Detection** | Classifies leaf images for **Corn**, **Potato**, **Rice**, and **Sugarcane** locally via `.tflite` models (`ai-edge-litert`) with JSON-backed treatment recommendations, plus optional **Google Gemini Vision** analysis for other crops when `GEMINI_API_KEY` is configured. |
| **Market Price Forecasting** | Provides historical mandi price summaries from Agmarknet data and predicts crop market prices (`POST /api/predict/price`) using a pre-trained regression pipeline. |
| **Smart Farming Insights** | Combines live weather forecasts & severe weather alerts (**Open-Meteo**), pest alerts by crop/season/state, ML-based fertilizer & organic remedy recommendations, **My Fields**, **Crop Rotation Planner**, **What-If Simulator**, **Profit Planner**, **Government Schemes**, **Community Hub**, and **Feedback**. |

### Additional Implemented Modules

- **Authentication & Profile Management:** Email/phone registration & login (bcrypt + JWT), optional Google OAuth via Supabase, and farmer profile management.
- **Weather & Background Alerts:** Keyless Open-Meteo current weather and 7-day forecasts, optional OpenWeatherMap fallback, and a 6-hour background scheduler in `api/main.py` for Brevo email weather alerts.
- **Multilingual Support:** Optional Azure Speech-to-Text (`/api/speech-to-text`) and Azure Translator (`/api/translate`) endpoints alongside frontend localization files.
- **Frontend Media & UX:** Route-specific, web-optimized 1080p MP4 background videos (`apps/web/public/videos/`) managed by a reusable lifecycle hook (`useStableVideo.js`), Recharts data visualizations, and responsive Tailwind CSS layouts.

---

## 📸 Screenshots

> Replace the placeholders below with actual captures of the running application before publishing.

| View | Screenshot Placeholder |
| --- | --- |
| **Landing & Overview** | `![AgriSense AI Landing](./docs/screenshots/landing.png)` |
| **Dashboard** | `![AgriSense AI Dashboard](./docs/screenshots/dashboard.png)` |
| **Crop Advisory** | `![Crop Recommendation](./docs/screenshots/crop-advisory.png)` |
| **Disease & Field Scanner** | `![Plant Disease Detection](./docs/screenshots/disease-scanner.png)` |
| **Market Prices & Yield Prediction** | `![Market & Yield](./docs/screenshots/market-yield.png)` |
| **Rotation Planner & What-If Simulator** | `![Planner & Simulator](./docs/screenshots/planner-simulator.png)` |

---

## 🏗 System Architecture

```mermaid
flowchart LR
    U[User / Browser] --> FE["React 19 + Vite Frontend<br/>(apps/web, Port 5176)"]
    FE -- "REST API (/api/*)" --> BE["FastAPI Backend<br/>(api/main.py, Port 8003)"]

    subgraph Core["Backend Services & ML Layer"]
        BE --> ML["ml_service.py<br/>(Crop Rec, Yield, Price .pkl)"]
        BE --> DIS["disease_service.py<br/>(TFLite Models + Gemini Vision)"]
        BE --> FERT["fertilizer_service.py<br/>(Fertilizer .pkl + Organic JSON)"]
        BE --> PEST["pest_service.py<br/>(Pest Knowledge Base JSON)"]
        BE --> MKT["market_service.py<br/>(market_summary.pkl)"]
        BE --> WTH["weather_service.py<br/>(Open-Meteo / OWM)"]
    end

    BE --> DB[("MySQL Database<br/>(SQLAlchemy + PyMySQL)")]
    BE -. "Optional" .-> EXT["External APIs<br/>(Gemini, Brevo, Azure Speech/Translator, Supabase)"]
```

---

## 🧰 Technology Stack

| Layer | Technologies (Verified from Project Dependencies) |
| --- | --- |
| **Frontend** | React `19.2`, Vite `7.3`, React Router `7.13`, Tailwind CSS `3.4`, PostCSS, Autoprefixer, Recharts `3.8`, `@supabase/supabase-js` |
| **Backend** | Python `3.12.0`, FastAPI `0.115.0`, Uvicorn `0.30.0`, Pydantic (via FastAPI), `python-multipart`, `python-dotenv`, `httpx`, `requests` |
| **Machine Learning & Vision** | `scikit-learn 1.7.2`, `xgboost>=2.0.0`, `joblib 1.4.2`, `pandas>=2.2.0`, `numpy>=2.0.0`, `ai-edge-litert>=2.0.0`, `Pillow>=10.4.0` |
| **Database & Auth** | MySQL via `pymysql>=1.1.0` & `sqlalchemy>=2.0.0`, `PyJWT>=2.8.0`, `bcrypt>=4.1.2`, `cryptography>=41.0.0`, optional `supabase>=2.13.0` |
| **External / Optional Services** | Open-Meteo (keyless weather), OpenWeatherMap (optional), Google Gemini Vision (optional, other crops), Brevo (`sib-api-v3-sdk`), Azure Speech & Translator |
| **Testing & Tooling** | `pytest>=8.0.0`, ESLint `9.39` |

---

## 📂 Project Directory Structure

```text
Agrisense AI/
├── api/                         # FastAPI backend & services
│   ├── main.py                  # App entry point, lifespan loader, CORS, alert scheduler
│   ├── routes.py                # All REST endpoints under /api prefix
│   ├── database.py              # SQLAlchemy + PyMySQL database configuration
│   ├── models.py                # ORM database models
│   ├── ml_service.py            # Crop recommendation, yield, and price inference
│   ├── disease_service.py       # TFLite leaf disease detection & Gemini Vision fallback
│   ├── fertilizer_service.py    # ML fertilizer recommendation & organic lookup
│   ├── market_service.py        # Aggregated mandi price queries & metadata
│   ├── pest_service.py          # Pest alerts & seasonal knowledge base service
│   ├── planner_service.py       # Crop rotation planning logic
│   ├── scoring_engine.py        # Scoring logic for recommendations
│   ├── weather_service.py       # Open-Meteo & optional OpenWeatherMap integration
│   ├── auth_service.py          # JWT + bcrypt auth & optional Supabase Google OAuth
│   ├── email_service.py         # Brevo email alert sender
│   ├── location_service.py      # IP/location detection
│   ├── speech_service.py        # Azure Speech-to-Text integration
│   ├── translator_service.py    # Azure Translator integration
│   ├── fields_service.py        # User fields CRUD service
│   ├── history_service.py       # Recommendation & disease scan history
│   ├── profile_service.py       # User profile management
│   └── ...                      # Retraining, TFLite conversion & test scripts
├── apps/
│   └── web/                     # React + Vite frontend
│       ├── public/
│       │   └── videos/          # Web-optimized 1080p MP4 route background videos
│       ├── src/
│       │   ├── components/      # HeroVideo, PageVideoBackground, LanguageSwitcher, etc.
│       │   ├── contexts/        # AuthContext, LanguageContext, LocationContext
│       │   ├── hooks/           # useStableVideo.js
│       │   ├── pages/           # 21 page components (Dashboard, Recommend, Market, etc.)
│       │   ├── services/        # api.js & demoFieldStore.js
│       │   ├── utils/           # portal.js (EcoSense AI main portal navigation)
│       │   └── App.jsx          # Router & layout shell
│       ├── .env.example         # Frontend env template
│       ├── package.json
│       └── vite.config.js       # Dev server port 5176 (strictPort)
├── datasets/                    # CSV & JSON datasets + preprocessed market_summary.pkl
├── latest_model/                # Pre-trained .pkl models & TFLite disease models
│   └── disease/                 # corn/potato/rice/sugarcane .tflite + .json treatments
├── model_scripts/               # Model training & market preprocessing scripts
├── tests/                       # End-to-end, demo auth & persistence test scripts
├── MDs/                         # Internal architecture & planning documents
├── .env.example                 # Backend env template
├── .python-version              # 3.12.0
├── Procfile                     # Production uvicorn startup command
├── requirements.txt             # Python dependencies
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- **Python** `3.12.0` (see `.python-version`)
- **Node.js** (LTS recommended) & **npm**
- **MySQL** server (default `localhost:3306`, database `fasalai`)

### 1. Navigate to AgriSense AI

```bash
cd "Agrisense AI"
```

### 2. Backend Setup

```bash
# Create and activate a virtual environment
python -m venv venv

# Windows (PowerShell)
.\venv\Scripts\Activate.ps1
# macOS / Linux
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd apps/web
npm install
```

### 4. Configure Environment Files

Copy the example templates and fill in your local values (never commit `.env` files):

```bash
# From Agrisense AI/
cp .env.example .env

# From Agrisense AI/apps/web/
cp .env.example .env
```

---

## 🔐 Environment Variables

### Backend (`Agrisense AI/.env`)

Based on [`.env.example`](./.env.example):

| Variable | Required | Description |
| --- | --- | --- |
| `DB_HOST` | Yes (MySQL) | MySQL host (default `localhost`) |
| `DB_PORT` | Yes (MySQL) | MySQL port (default `3306`) |
| `DB_NAME` | Yes (MySQL) | Database name (default `fasalai`) |
| `DB_USER` | Yes (MySQL) | MySQL username |
| `DB_PASSWORD` | Yes (MySQL) | MySQL password |
| `JWT_SECRET` | Yes | Secret key used for signing JWT auth tokens |
| `DEMO_PASSWORD` | Optional | Optional demo account password |
| `GEMINI_API_KEY` | Optional | Enables Gemini Vision disease detection for non-TFLite crops |
| `OPENWEATHERMAP_API_KEY` | Optional | Optional weather fallback (Open-Meteo works keyless) |
| `IPSTACK_API_KEY` | Optional | Optional IP geolocation key (keyless fallback included) |
| `BREVO_API_KEY` | Optional | Brevo API key for scheduled email weather alerts |
| `BREVO_SENDER_EMAIL` | Optional | Sender email address for Brevo alerts |
| `BREVO_SENDER_NAME` | Optional | Sender display name for Brevo alerts |
| `AZURE_SPEECH_KEY` | Optional | Azure Speech key for `/api/speech-to-text` |
| `AZURE_SPEECH_REGION` | Optional | Azure Speech region (example: `centralindia`) |
| `AZURE_TRANSLATOR_KEY` | Optional | Azure Translator key for `/api/translate` |
| `AZURE_TRANSLATOR_REGION` | Optional | Azure Translator region (example: `centralindia`) |
| `SUPABASE_URL` | Optional | Supabase project URL for optional Google OAuth |
| `SUPABASE_KEY` | Optional | Supabase service role key (server-side only) |
| `ALLOWED_ORIGINS` | Optional | Additional comma-separated CORS origins (read in `api/main.py`) |

### Frontend (`Agrisense AI/apps/web/.env`)

Based on [`apps/web/.env.example`](./apps/web/.env.example):

| Variable | Example Value | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8003` | Backend base URL |
| `VITE_API_URL` | `http://localhost:8003/api` | Backend API base URL (including `/api`) |
| `VITE_MAIN_PORTAL_URL` | `http://localhost:8000` | EcoSense AI main dashboard URL |

---

## ▶️ Running Frontend & Backend

### Option A: Run AgriSense AI Standalone

**Terminal 1 — FastAPI Backend (Port `8003`):**

```bash
cd "Agrisense AI/api"
..\venv\Scripts\python.exe -m uvicorn main:app --reload --port 8003
```

*(On macOS/Linux, use `../venv/bin/python -m uvicorn main:app --reload --port 8003`.)*

- API Base URL: `http://localhost:8003/api`
- Interactive Swagger Docs: `http://localhost:8003/docs`

**Terminal 2 — React + Vite Frontend (Port `5176`):**

```bash
cd "Agrisense AI/apps/web"
npm run dev
```

- Frontend URL: `http://localhost:5176`

### Option B: Run via EcoSense AI Root Launcher

From the parent `Eco sense AI/` directory:

```bash
npm run dev:agrisense
```

### Production Build & Deployment Command

- **Frontend build:** `cd apps/web && npm run build` (outputs to `apps/web/dist/`)
- **Backend start (`Procfile`):** `cd api && python -m uvicorn main:app --host 0.0.0.0 --port $PORT`

---

## 📡 API Documentation

All endpoints are registered on `router = APIRouter(prefix="/api")` in [`api/routes.py`](./api/routes.py).

### System & Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/states` | List available Indian states |
| `GET` | `/api/crops` | List supported crops |
| `GET` | `/api/crops/by-state/{state}` | State-specific crop list |
| `GET` | `/api/soil-types` | List supported soil types |
| `GET` | `/api/location/detect` | Detect location from IP (optional `?ip=`) |

### AI / ML Predictions & Disease Detection

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/recommend/crop` | Top-K crop recommendations from soil & climate features |
| `GET` | `/api/yield/districts` | List districts available for yield prediction |
| `POST` | `/api/predict/yield` | Predict crop yield (`Tonnes/Ha`) |
| `POST` | `/api/predict/price` | Predict mandi market price (`Rs./Quintal`) |
| `GET` | `/api/disease/crops` | List crops supported by local TFLite models |
| `POST` | `/api/disease/detect` | Upload leaf image (`multipart/form-data`) for TFLite or Gemini Vision diagnosis |
| `POST` | `/api/fertilizer/recommend` | ML-based fertilizer recommendation |
| `POST` | `/api/fertilizer/organic` | Organic remedy lookup based on NPK levels |
| `GET` | `/api/fertilizer/metadata` | Supported soils & crops for fertilizer advisor |

### Weather, Market & Pest Intelligence

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/weather/current` | Current weather conditions |
| `GET` | `/api/weather/forecast` | Multi-day weather forecast |
| `GET` | `/api/weather/{lat}/{lon}` | Forecast by coordinates |
| `GET` | `/api/weather/alerts/{lat}/{lon}` | Severe weather alerts (`days` query `1–5`) |
| `POST` | `/api/alerts/check-weather` | Trigger weather alert check |
| `GET` | `/api/alerts/my-alerts` | Fetch user's recent weather alerts |
| `GET` | `/api/market/prices` *(alias: `/api/market/mandi`)* | Query historical mandi prices |
| `GET` | `/api/market/metadata` | Market states, commodities & summary metadata |
| `GET` | `/api/market/commodities` | List available mandi commodities |
| `GET` | `/api/pests/alerts` | Seasonal/location pest alerts |
| `GET` | `/api/pests/crop/{crop_key}` | Pest knowledge base details for a crop |
| `GET` | `/api/pests/season` | Current season metadata |
| `GET` | `/api/pests/states` | States covered by pest knowledge base |

### Auth, User Workspace, Planner & Utilities

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register`, `/api/auth/login`, `/api/auth/verify`, `/api/auth/google` | Registration, JWT login, token verification, optional Supabase Google OAuth |
| `GET` / `PUT` / `DELETE` | `/api/profile` *(alias: `/api/profile/me`)* | Manage authenticated farmer profile |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/fields`, `/api/fields/{field_id}` | CRUD operations for farmer plots |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/plans`, `/api/plans/{plan_id}` | CRUD operations for saved crop plans |
| `POST` | `/api/planner/generate` | Generate a crop rotation plan |
| `GET` / `POST` / `DELETE` | `/api/planner/plans` *(aliases: `/my-plans`, `/save`)*, `/api/planner/plans/{plan_id}` | Manage rotation plans |
| `GET` / `DELETE` | `/api/recommendations/history`, `/api/disease/history` | View or delete saved recommendation and scan history |
| `GET` / `POST` | `/api/community/messages`, `GET /api/community/online` | Community hub messages & active count |
| `GET` / `POST` | `/api/feedback` | Submit or retrieve farmer feedback |
| `POST` | `/api/speech-to-text`, `/api/translate` | Optional Azure Speech & Translator endpoints |

---

## 🤖 Machine Learning Implementation

Pre-trained model artifacts are stored in `latest_model/` and loaded once during FastAPI startup (`lifespan` in `api/main.py`).

| Task | Artifact | Size | Algorithm (per `model_scripts/`) | Training Script |
| --- | --- | --- | --- | --- |
| Crop Recommendation | `latest_model/crop_recommendation_rf.pkl` | `4.84 MB` | `RandomForestClassifier` (scikit-learn) | `model_scripts/model1_crop_recommendation.py` |
| Crop Yield Prediction | `latest_model/crop_yield_xgboost.pkl` | `0.33 MB` | `GradientBoostingRegressor` (scikit-learn, XGBoost-compatible pipeline interface) | `model_scripts/model2_crop_yield.py` |
| Market Price Forecasting | `latest_model/crop_price_xgboost.pkl` | `0.35 MB` | `GradientBoostingRegressor` (scikit-learn) | `model_scripts/model2_crop_price.py` |
| Fertilizer Recommendation | `latest_model/fertilizer_recommendation_rf.pkl` | `13.77 MB` | `RandomForestClassifier` (scikit-learn) | `model_scripts/train_fertilizer_model.py` |
| Leaf Disease — Corn | `latest_model/disease/corn.tflite` + `corn.json` | `0.19 MB` | TensorFlow Lite (`ai-edge-litert`) | Pre-converted `.tflite` |
| Leaf Disease — Potato | `latest_model/disease/potato.tflite` + `potato.json` | `0.19 MB` | TensorFlow Lite (`ai-edge-litert`) | Pre-converted `.tflite` |
| Leaf Disease — Rice | `latest_model/disease/rice.tflite` + `rice.json` | `37.53 MB` | TensorFlow Lite (`ai-edge-litert`) | Pre-converted `.tflite` |
| Leaf Disease — Sugarcane | `latest_model/disease/sugarcane.tflite` + `sugar_cane.json` | `0.43 MB` | TensorFlow Lite (`ai-edge-litert`) | Pre-converted `.tflite` |
| Leaf Disease — Other Crops | External API (`GEMINI_API_KEY`) | — | Google Gemini Vision (`gemini-flash-latest` / `gemini-3.8-flash`) | Runtime API call |

> **Note:** Exact accuracy/R²/RMSE metrics are not listed here because no verified evaluation report file is checked into the repository.

---

## 📊 Datasets & Knowledge Bases

The following files exist in `datasets/` (original external download URLs are not documented in the repository):

| File | Size | Purpose |
| --- | --- | --- |
| `agmarknet_india_historical_prices_2024_2025.csv` | `85.18 MB` | Historical Agmarknet mandi price records |
| `market_summary.pkl` | `1.43 MB` | Aggregated market summary built by `model_scripts/preprocess_market_data.py` |
| `India Agriculture Crop Production.csv` | `29.56 MB` | Historical crop production dataset for yield modeling |
| `fertlizer_recommendation_dataset.csv` | `0.80 MB` | Dataset used by `model_scripts/train_fertilizer_model.py` |
| `crop_data.csv` | `0.20 MB` | Dataset used by `model_scripts/model1_crop_recommendation.py` |
| `Crop_recommendation.csv` | `0.14 MB` | Additional crop recommendation CSV |
| `india_crop_pest_knowledge_base_v1.json` | `0.07 MB` | Regional/seasonal crop pest knowledge base |
| `state_crop_recommendations.json` | `0.02 MB` | State-aware crop recommendation lookup |
| `yield_state_districts.json` | `0.01 MB` | State-to-district mapping for yield prediction |
| `organic_fertilizer_lookup_v1.json` | `<0.01 MB` | Rule-based organic remedy lookup |

---

## 🧪 Sample Input & Output

### `POST /api/recommend/crop` (Request Schema)

```json
{
  "nitrogen": 90,
  "phosphorus": 42,
  "potassium": 43,
  "temperature": 25.5,
  "humidity": 78,
  "ph": 6.5,
  "rainfall": 200,
  "season": "kharif",
  "previous_crop": "Wheat",
  "state": "Maharashtra",
  "soil_type": "Alluvial soil"
}
```

### `POST /api/predict/yield` (Request Schema)

```json
{
  "state": "Maharashtra",
  "district": "Pune",
  "crop": "Rice",
  "season": "Kharif",
  "area_ha": 2.5,
  "year": 2026
}
```

### `POST /api/predict/price` (Request Schema)

```json
{
  "state": "Maharashtra",
  "district": "Pune",
  "market": "Pune",
  "commodity": "Wheat",
  "variety": "Other",
  "grade": "FAQ",
  "month": 4,
  "year": 2026
}
```

> Actual JSON prediction responses depend on the loaded `.pkl` models and input values; inspect live responses in Swagger UI at `http://localhost:8003/docs`.

---

## ⚠️ Limitations

- **Model naming vs. estimator:** Although `crop_yield_xgboost.pkl` and `crop_price_xgboost.pkl` include `xgboost` in their filenames, the checked-in training scripts (`model_scripts/model2_crop_yield.py` and `model2_crop_price.py`) train scikit-learn `GradientBoostingRegressor` pipelines.
- **Hardcoded training paths:** `model2_crop_price.py` and `model2_crop_yield.py` contain hardcoded original training CSV paths (`C:\Users\agmarknet_india_historical_prices_2024_2025.csv` and `/mnt/user-data/uploads/India_Agriculture_Crop_Production.csv`) that must be updated before re-running those scripts locally.
- **Local TFLite crop coverage:** Offline leaf disease detection supports 4 crops (`corn`, `potato`, `rice`, `sugarcane`). Other crops require an active `GEMINI_API_KEY` and internet access.
- **Database requirement:** Persistent features (profiles, fields, history, plans, community chat, feedback) require a reachable MySQL instance configured via `DB_*` or `DATABASE_URL`.
- **Optional external integrations:** Brevo email alerts, Azure Speech/Translator, and Supabase Google OAuth remain inactive unless their respective environment variables are supplied.
- **Large media files:** Background videos in `apps/web/public/videos/` are stored as Git LFS assets (`*.mp4`).

---

## 🚀 Future Enhancements

- Replace `GradientBoostingRegressor` with tuned `xgboost.XGBRegressor` pipelines where beneficial and check in reproducible evaluation reports (accuracy, F1, R², MAE, RMSE).
- Standardize relative dataset paths across all scripts in `model_scripts/`.
- Expand offline `.tflite` disease detection coverage beyond Corn, Potato, Rice, and Sugarcane.
- Add automated CI checks covering `pytest` backend tests and frontend lint/build verification.
- Populate actual application screenshots in `docs/screenshots/`.

---

## 🤝 Contributing

1. Fork the repository and create a feature branch (`git checkout -b feature/your-feature`).
2. Keep frontend (`apps/web/`) and backend (`api/`) changes scoped and documented.
3. Never commit `.env` files, API keys, database credentials, or user data.
4. Run `npm run lint` and `npm run build` in `apps/web/`, and run backend tests via `pytest` where applicable.
5. Open a pull request describing what changed and how you verified it.

---

## 📄 License

No `LICENSE` file is currently included in this repository. All rights are reserved by **Copyright (c) 2026 Sunderganesh Y.** unless otherwise stated.

---

## 👤 Author

**Sunderganesh Y.**  
Part of the **EcoSense AI** environmental intelligence platform.
