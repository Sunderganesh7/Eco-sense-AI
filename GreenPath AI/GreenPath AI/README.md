
# GreenPath AI

> **AI-Powered Urban Forestry, Vegetation Intelligence, and Environmental Analytics Module**  
> Part of the **EcoSense AI** Environmental Intelligence Platform

GreenPath AI is a full-stack computer vision and environmental analytics application designed to analyze aerial and drone imagery for tree-top detection, tree species classification, green-cover estimation, spatial tree distribution, atmospheric quality approximation, and data-driven plantation planning.

---

## Table of Contents

1. [Overview](#overview)
2. [Problem Statement](#problem-statement)
3. [Objectives](#objectives)
4. [Key Features](#key-features)
5. [How It Works](#how-it-works)
6. [System Workflow](#system-workflow)
7. [AI and Computer Vision Implementation](#ai-and-computer-vision-implementation)
8. [Tree Detection Methodology](#tree-detection-methodology)
9. [Green Cover Analysis](#green-cover-analysis)
10. [Plantation Planning and Recommendations](#plantation-planning-and-recommendations)
11. [Technology Stack](#technology-stack)
12. [System Architecture](#system-architecture)
13. [Project Directory Structure](#project-directory-structure)
14. [Installation and Setup](#installation-and-setup)
15. [Environment Variables](#environment-variables)
16. [Running the Application](#running-the-application)
17. [API Documentation](#api-documentation)
18. [Sample Usage and Outputs](#sample-usage-and-outputs)
19. [Model Training and Dataset](#model-training-and-dataset)
20. [Limitations](#limitations)
21. [Future Enhancements](#future-enhancements)
22. [Author](#author)

---

## Overview

**GreenPath AI** serves as the urban vegetation and forestry intelligence module within **EcoSense AI**. Given an uploaded aerial/drone image (or geographic coordinates), the platform executes a multi-stage computer vision and geospatial analysis pipeline:

- Detects tree crowns using an Ultralytics YOLO object detection model (`models/best.pt`).
- Classifies tree species across 131 trained classes (`models/tree_species.pt`) enriched with botanical care metadata.
- Quantifies green-cover vs. non-green-cover percentages via HSV color-space segmentation and morphological filtering.
- Computes spatial tree density heatmaps and 3×3 grid distribution metrics (`left`, `center`, `right`, `top`, `middle`, `bottom`).
- Generates regional plantation priority recommendations and species suggestions based on zone density, estimated AQI, and heat stress heuristics.
- Estimates visual atmospheric haze and AQI using a Dark Channel Prior (DCP) approximation combined with live Open-Meteo weather/AQI readings when coordinates are provided.
- Supports Copernicus Sentinel Hub satellite NDVI comparison, BFS-based road/path overlay (`optimal_path.py`), ReportLab PDF/JSON export, and a Google Gemini-powered environmental assistant with rule-based fallback.

---

## Problem Statement

Urban planners, municipal forestry teams, and environmental researchers often lack accessible, integrated tooling to translate raw aerial or drone imagery into actionable reforestation decisions. Manual tree counting and canopy mapping are slow and error-prone, while raw satellite indices alone do not identify sparse micro-zones, species composition, or localized plantation priorities.

GreenPath AI addresses this gap by combining automated tree-crown detection, pixel-level vegetation segmentation, spatial imbalance analysis, and environmental context in a single web platform.

---

## Objectives

1. Automate tree-top detection and counting from aerial/drone imagery using YOLO object detection.
2. Provide multi-class tree species identification with botanical and care recommendations.
3. Quantify percentage green cover and non-green cover using deterministic OpenCV HSV segmentation.
4. Identify under-vegetated spatial quadrants (`top`/`middle`/`bottom` × `left`/`center`/`right`) to guide targeted tree plantation.
5. Approximate local atmospheric haze, PM2.5 dry-deposition offsets, and AQI indices from visual clarity metrics and live Open-Meteo data.
6. Deliver interactive visualizations, downloadable PDF/JSON environmental audit reports, and role-based user/admin access controls.

---

## Key Features

- **YOLO Tree-Top Detection (`yolo_tree_detection.py`)**: Detects individual tree crowns (`conf=0.25`) and renders high-contrast double-bordered bounding boxes (`outputs/yolo_tree_output.png`).
- **Tree Species Intelligence (`backend/services/tree_species_service.py`)**: Singleton-loaded 131-class YOLO model (`models/tree_species.pt`, `conf=0.10`) returning species names, confidence scores, inference latency, bounding boxes, and botanical guidance (`botanical_service.py`).
- **Green Cover Estimation (`green_cover.py`)**: Resizes imagery to `600×400`, segments green pixels in HSV space (`[35, 40, 40]` to `[85, 255, 255]`), applies morphological open/close filtering, and generates translucent green and non-green overlay images.
- **Tree Density Heatmap (`tree_heatmap.py`)**: Plots detected bounding-box centers, applies Gaussian smoothing (`sigma=25`), normalizes intensity, and overlays a `COLORMAP_JET` thermal map onto the original image.
- **Spatial Distribution & Plantation Planning (`tree_distribution.py`, `plantation_recommendation.py`, `backend/services/recommendation_service.py`)**: Counts trees across horizontal and vertical thirds to pinpoint the lowest-density region and recommends suitable urban tree species (e.g., Neem, Peepal, Gulmohar, Banyan, Bamboo).
- **Optimal Path Overlay (`optimal_path.py`)**: Uses HSV road masking and Breadth-First Search (BFS) across 8-connected neighbors to trace a path between top-most and bottom-most detected road pixels.
- **Visual AQI & Live Weather Integration (`aqi_model.py`, `backend/services/weather_api.py`)**: Combines Dark Channel Prior haze estimation, Laplacian variance clarity, contrast, and live Open-Meteo temperature/humidity/PM2.5/PM10/US AQI readings.
- **Satellite NDVI Comparison (`backend/services/sentinel_service.py`)**: Integrates with Copernicus Data Space / Sentinel Hub OAuth2 & Process API (when configured) to fetch and compare satellite imagery.
- **AI Environmental Assistant (`backend/services/chatbot_service.py`)**: Context-aware Q&A powered by Google Gemini (`google-generativeai`) with a built-in regex/rule-based environmental fallback when offline or unconfigured.
- **Automated Preprocessing Pipeline (`preprocessing_pipeline.py`)**: Generates step-by-step diagnostic outputs (`original`, `grayscale`, `GaussianBlur`, `THRESH_BINARY_INV` mask).
- **Authentication, RBAC & Audit Logging**: Supports session/JWT authentication, OTP password reset, user profiles, and admin activity/login history dashboards (`greenpath_auth_backend/`, `greenpath_auth_frontend/`).

---

## How It Works

1. **Image Ingestion**: A user uploads an aerial/drone image via the Flask dashboard (`app.py`) or FastAPI `/api/analysis/upload` endpoint (up to 64 MB in Flask).
2. **Preprocessing & Detection**: The image is processed through `preprocessing_pipeline.py` and passed to `detect_trees_yolo()` (`models/best.pt`), returning the total `tree_count` and pixel bounding boxes `boxes_list`.
3. **Green Cover & Heatmap Generation**: `green_cover_estimation()` computes `green_percent` and `non_green_percent`, while `create_tree_heatmap()` converts `boxes_list` into a Gaussian-smoothed density overlay.
4. **Spatial Distribution & Plantation Targeting**: `calculate_tree_distribution()` bins bounding-box centers into `left`/`center`/`right` and `top`/`middle`/`bottom` regions. `get_plantation_recommendation()` identifies the minimum-density horizontal and vertical zones.
5. **Environmental & AQI Assessment**: `analyze_environment()` evaluates Dark Channel Prior haze, Laplacian sharpness, and tree filtration capacity, optionally anchored to live Open-Meteo AQI data for the selected coordinates.
6. **Reporting & Visualization**: Results are rendered in the glassmorphism dashboard (Leaflet maps, Chart.js charts, pipeline stages) and can be exported as a ReportLab PDF or JSON report.

---

## System Workflow

```mermaid
flowchart TD
    A[User Uploads Aerial / Drone Image + Optional Coordinates] --> B[Preprocessing Pipeline<br/>Resize 512x512, Grayscale, Gaussian Blur]
    A --> C[YOLO Tree-Top Detection<br/>models/best.pt, conf=0.25]
    A --> D[HSV Green Cover Estimation<br/>600x400, HSV 35..85, Morph Open/Close]
    A --> E[Open-Meteo Live Weather & AQI<br/>or Sentinel Hub Satellite API]

    C --> F[Tree Count & Bounding Boxes]
    F --> G[Gaussian Density Heatmap<br/>sigma=25, COLORMAP_JET]
    F --> H[Spatial Distribution<br/>3x3 Horizontal & Vertical Bins]
    H --> I[Plantation Priority Zone &<br/>Species Recommendations]

    F --> J[Visual AQI & Haze Model<br/>Dark Channel Prior + Laplacian Clarity]
    D --> J
    E --> J

    B --> K[Interactive Dashboard, Maps, Charts & PDF Report]
    G --> K
    I --> K
    J --> K
```

---

## AI and Computer Vision Implementation

| Module | Technique / Model | Implementation File |
| :--- | :--- | :--- |
| **Tree-Top Detection** | Ultralytics YOLO (`models/best.pt`, `conf=0.25`) | `yolo_tree_detection.py` |
| **Tree Species Classification** | Ultralytics YOLO (`models/tree_species.pt`, 131 classes, `conf=0.10`) | `backend/services/tree_species_service.py` |
| **Green Cover Segmentation** | OpenCV BGR-to-HSV thresholding (`[35,40,40]`–`[85,255,255]`) + 5×5 morphological open/close | `green_cover.py` |
| **Density Heatmap** | Bounding-box center accumulation + `cv2.GaussianBlur(sigma=25)` + `COLORMAP_JET` | `tree_heatmap.py` |
| **Atmospheric Haze & Clarity** | Dark Channel Prior (`15×15` erosion on min RGB channel) + `cv2.Laplacian` variance | `aqi_model.py` |
| **Road / Path Tracing** | HSV road masking + 8-neighbor Breadth-First Search (BFS) | `optimal_path.py` |
| **Preprocessing Diagnostics** | Grayscale conversion, `5×5` Gaussian blur, `THRESH_BINARY_INV` (threshold `120`) | `preprocessing_pipeline.py` |
| **AI Assistant** | Google Gemini API (`google-generativeai`) with regex rule-based fallback | `backend/services/chatbot_service.py` |

> **PyTorch 2.6+ Compatibility Note**: `yolo_tree_detection.py` and `backend/services/tree_species_service.py` patch `torch.load` with `weights_only=False` to load custom `.pt` checkpoints safely in newer PyTorch versions.

---

## Tree Detection Methodology

1. **Model Loading**:
   - `yolo_tree_detection.py` checks for `best.pt` in the root directory and falls back to `models/best.pt`.
   - `backend/services/tree_species_service.py` caches `models/tree_species.pt` using `@functools.lru_cache(maxsize=1)` and verifies all 131 class labels at startup.
2. **Inference**:
   - Tree-top detection runs `model(image_path, conf=0.25)` and extracts integer `(x1, y1, x2, y2)` bounding-box coordinates.
   - Tree species detection runs `model.predict(source=image_path, conf=0.10, save=False)` and records inference time (`time.perf_counter()`), class name, confidence score, and raw predictions.
3. **Output Rendering**:
   - Detected tree crowns are drawn with a high-contrast double border (black outer `4px`, green inner `2px`) and saved to `outputs/yolo_tree_output.png`.

---

## Green Cover Analysis

`green_cover_estimation()` in `green_cover.py` calculates vegetation coverage deterministically:

1. Reads the image with OpenCV and resizes it to `600×400` (`240,000` total pixels).
2. Converts BGR to HSV color space (`cv2.COLOR_BGR2HSV`).
3. Applies `cv2.inRange` with `lower_green = [35, 40, 40]` and `upper_green = [85, 255, 255]`.
4. Cleans noise using morphological opening (`MORPH_OPEN`) and closing (`MORPH_CLOSE`) with a `5×5` kernel.
5. Computes exact pixel ratios:
   $$\text{Green Cover (\%)} = \frac{\text{Non-zero mask pixels}}{\text{Total pixels}} \times 100, \qquad \text{Non-Green Cover (\%)} = 100 - \text{Green Cover (\%)}$$
6. Blends translucent overlays (`0.7` original + `0.3` green/gray mask) into `<base_name>_green_cover.png` and `<base_name>_non_green_cover.png`.

---

## Plantation Planning and Recommendations

Plantation planning links **tree detection**, **green-cover analysis**, and **environmental heuristics**:

1. **Spatial Binning (`tree_distribution.py`)**: Every detected bounding box center $(c_x, c_y)$ is categorized into horizontal (`left`, `center`, `right` by image width thirds) and vertical (`top`, `middle`, `bottom` by image height thirds) counts.
2. **Lowest-Density Priority (`plantation_recommendation.py`)**: Identifies `min_horizontal` and `min_vertical` to flag the most sparse sub-region (e.g., `Top–Left`) and checks whether opposing edges fall below `avg_density` to recommend horizontal or vertical balancing.
3. **Species & Zone Matching (`backend/services/recommendation_service.py`)**: Matches zone conditions (`high_aqi`, `high_heat`, `dry_zone`, `urban_core`, `roadside`, etc.) against a curated species table (including Neem, Peepal, Gulmohar, and others) with estimated annual CO₂ absorption (`kg/year`), water need, and growth speed.

> *Note: CO₂ absorption, PM2.5 dry deposition (`0.15 kg/tree/year`), and cooling figures used in recommendations and `aqi_model.py` are heuristic estimates for planning guidance, not field-measured scientific audits.*

---

## Technology Stack

- **Languages**: Python 3.10+, JavaScript (ES6+ / JSX), HTML5, CSS3, SQL
- **Web Frameworks**:
  - **Flask `3.0.3`** (`app.py`, `wsgi.py`, `greenpath_auth_backend/app.py`) with Gunicorn / Waitress
  - **FastAPI `0.111.0`** + **Uvicorn `0.30.1`** (`backend/main.py`)
  - **React `18.3.1`** + **Vite `5.3.4`** + **Tailwind CSS `3.4.6`** + **React Router `6.26.0`** (`greenpath_auth_frontend/`)
- **Computer Vision & ML**: Ultralytics YOLO (`ultralytics==8.4.90`), PyTorch (`2.3.1+cpu`), Torchvision (`0.18.1+cpu`), OpenCV (`opencv-python-headless==4.9.0.80`), NumPy (`1.26.4`), Pillow (`10.3.0`), scikit-learn (`1.4.2`), Pandas (`2.2.2`), SciPy (`1.13.0`), Shapely (`2.0.4`), PyProj (`3.6.1`)
- **Visualization & Reporting**: Leaflet.js, Chart.js, Lucide React (`0.418.0`), ReportLab (`4.1.0`), Matplotlib (`3.8.4`)
- **Databases & Auth**: MySQL (`PyMySQL==1.1.1`), SQLite fallback (`backend/database/sqlite_db.py`), JWT (`python-jose`, `PyJWT`), `passlib[bcrypt]` / `bcrypt`
- **External APIs**: Open-Meteo (Weather & Air Quality), Copernicus Sentinel Hub (Satellite Imagery), Google Gemini (`google-generativeai==0.5.4`)
- **Deployment**: Docker (`backend/Dockerfile`), Render (Flask backend/UI), Vercel (Frontend static & video origin)

---

## System Architecture

```mermaid
flowchart LR
    subgraph Clients["Frontend Layer"]
        FUI["Flask Dashboard UI<br/>(templates/index.html + static/style.css)"]
        RUI["React Auth & Security Hub<br/>(greenpath_auth_frontend / Vercel)"]
    end

    subgraph AppServers["Application & API Layer"]
        FLASK["Flask App (app.py / wsgi.py)<br/>Port 5000"]
        FAST["FastAPI App (backend/main.py)<br/>/docs OpenAPI"]
        AUTH["Auth MVC Service<br/>(greenpath_auth_backend/app.py)"]
    end

    subgraph AI["AI / CV & Environmental Engines"]
        YOLO["YOLO Detection<br/>best.pt & tree_species.pt"]
        CV["OpenCV Pipelines<br/>Green Cover, Heatmap, DCP AQI, BFS Path"]
    end

    subgraph Data["Storage & External APIs"]
        DB["MySQL (PyMySQL) / SQLite"]
        EXT["Open-Meteo | Sentinel Hub | Google Gemini"]
    end

    FUI <--> FLASK
    RUI <--> AUTH
    FLASK --> YOLO
    FLASK --> CV
    FAST --> YOLO
    FAST --> CV
    FLASK <--> DB
    FAST <--> DB
    AUTH <--> DB
    FLASK <--> EXT
    FAST <--> EXT
```

---

## Project Directory Structure

```text
GreenPath-/
├── app.py                          # Main Flask application & dashboard routes
├── wsgi.py                         # WSGI entrypoint for Gunicorn
├── gunicorn.conf.py                # Gunicorn server configuration
├── requirements.txt                # Root Python dependencies (PyTorch CPU + backend/requirements.txt)
├── aqi_model.py                    # Dark Channel Prior haze & visual AQI estimation
├── green_cover.py                  # HSV green/non-green cover segmentation
├── optimal_path.py                 # HSV road detection + BFS path overlay
├── plantation_recommendation.py    # Spatial density-based plantation advisor
├── preprocessing_pipeline.py       # 4-stage OpenCV preprocessing pipeline
├── train_yolo.py                   # YOLO training script
├── tree_distribution.py            # 3x3 spatial bounding-box distribution counter
├── tree_heatmap.py                 # Gaussian-smoothed tree density heatmap generator
├── tree_info.py                    # Tree species metadata dictionary
├── yolo_tree_detection.py          # YOLO tree-top detection module
├── models/                         # Pretrained/trained weights (best.pt, tree_species.pt, yolo11n.pt, etc.)
├── datasets/                       # Roboflow Tree and Building Aerial dataset (train/valid/test/data.yaml)
├── static/                         # Flask static assets (style.css, logo.png, green-path.mp4)
├── templates/                      # Flask Jinja2 templates (index.html)
├── backend/                        # Modular FastAPI backend & shared services
│   ├── main.py                     # FastAPI application entrypoint
│   ├── config.py                   # Pydantic settings configuration
│   ├── requirements.txt            # Backend Python dependencies
│   ├── .env.example                # Backend environment template
│   ├── Dockerfile                  # Container build definition
│   ├── database/                   # MySQL (PyMySQL), SQLite fallback, schema.sql
│   ├── models/                     # Detection model wrappers
│   ├── routers/                    # FastAPI routers (auth, analysis, predictions, reports, chatbot, map, training)
│   └── services/                   # Business logic (species, AQI, Sentinel, Open-Meteo, Gemini, PDF reports)
├── greenpath_auth_backend/         # Standalone Flask MVC + MySQL auth/OTP/RBAC service
│   ├── app.py
│   ├── requirements.txt
│   └── .env.example
└── greenpath_auth_frontend/        # React + Vite + Tailwind auth & admin UI
    ├── index.html
    ├── package.json
    ├── vercel.json                 # Vercel routing (serves /green-path.mp4 directly; redirects other routes)
    ├── vite.config.js
    ├── public/green-path.mp4       # Web-optimized 1080p background video
    └── src/                        # Components, AuthContext, pages (auth, profile, admin)
```

---

## Installation and Setup

### Prerequisites
- Python 3.10+
- Node.js 18+ and `npm` (for `greenpath_auth_frontend`)
- MySQL Server (optional for full persistence; Flask includes SQLite fallback for local development)

### 1. Clone the Repository
```bash
git clone https://github.com/Sunderganesh7/GreenPath-.git
cd GreenPath-
```

### 2. Install Python Dependencies
For the main Flask/FastAPI application:
```bash
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
```

If running the standalone auth backend (`greenpath_auth_backend`):
```bash
pip install -r greenpath_auth_backend/requirements.txt
```

### 3. Install React Auth Frontend Dependencies (Optional)
```bash
cd greenpath_auth_frontend
npm install
cd ..
```

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` (and `greenpath_auth_backend/.env.example` to `greenpath_auth_backend/.env` if using the standalone auth service) and configure your values. Never commit `.env` files.

### Backend (`backend/.env`)
| Variable | Purpose |
| :--- | :--- |
| `SECRET_KEY` / `JWT_SECRET_KEY` | Session and JWT signing secrets |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins |
| `GEMINI_API_KEY` | Optional Google Gemini API key for `/api/ai/chat` (falls back to rule-based Q&A if omitted) |
| `YOLO_MODEL_PATH` | Path to YOLO tree detection weights (default `models/best.pt`) |
| `YOLO_CONFIDENCE` | Detection confidence threshold (default `0.25`) |
| `SENTINEL_CLIENT_ID` / `SENTINEL_CLIENT_SECRET` | Optional Copernicus Sentinel Hub OAuth2 credentials for satellite imagery comparison |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Initial admin bootstrap credentials |

### Auth Backend (`greenpath_auth_backend/.env`)
| Variable | Purpose |
| :--- | :--- |
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` | MySQL connection settings (`greenpath_ai`) |
| `JWT_SECRET_KEY`, `JWT_ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT token configuration |
| `OTP_EXPIRE_MINUTES`, `OTP_LENGTH` | Password reset OTP settings |

---

## Running the Application

### Option A: Main Flask Application (Dashboard + Analysis Engine)
```bash
python app.py
```
- Runs at `http://127.0.0.1:5000`
- Production WSGI: `gunicorn -c gunicorn.conf.py wsgi:app`

### Option B: Modular FastAPI Backend
```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
- Interactive OpenAPI documentation available at `http://127.0.0.1:8000/docs`

### Option C: Auth Hub (React Frontend + Auth Backend)
```bash
# Terminal 1 — Auth Backend
python greenpath_auth_backend/app.py

# Terminal 2 — React + Vite Frontend
cd greenpath_auth_frontend
npm run dev
```
- Vite dev server runs on `http://localhost:3000` (with `/api` and `/uploads` proxied to `http://localhost:5000`).

---

## API Documentation

### Main Flask Endpoints (`app.py`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET`, `POST` | `/`, `/overview`, `/workflow` | Main dashboard and image analysis pipeline submission |
| `GET`, `POST` | `/login`, `/register`, `/logout` | User authentication routes |
| `POST` | `/set-coordinates` | Sets geographic latitude/longitude for live Open-Meteo & map context |
| `GET` | `/analysis-progress` | Polls step-by-step analysis progress |
| `GET` | `/api-status` | Returns service/API health status |
| `POST` | `/api/detect-tree-species` | Runs 131-class YOLO species detection on an uploaded image |
| `POST` | `/api/detect-multi-overview`, `/api/detect-multi-image` | Multi-image overview and per-image detection endpoints |
| `GET` | `/api/detection-history` | Retrieves logged detection history |
| `POST` | `/api/satellite/compare` | Compares satellite imagery via Sentinel Hub |
| `GET`, `POST` | `/download-report` | Generates and downloads environmental audit reports (PDF) |
| `POST` | `/api/ai/chat` | Context-aware environmental assistant endpoint |
| `GET`, `POST`, `DELETE` | `/api/admin/users/*`, `/api/admin/logins` | Admin user management and login audit endpoints |

### Modular FastAPI Routers (`backend/routers/`)
- **Auth (`/api/auth`)**: `POST /register`, `POST /login`, `POST /refresh`, `GET /me`, `GET /users`, `DELETE /users/{user_id}`, `POST /logout`
- **Analysis (`/api/analysis`)**: `POST /upload`, `GET /{analysis_id}`, `GET /`, `POST /compare`, `GET /output/{analysis_id}/{filename}`
- **Predictions (`/api/predictions`)**: `POST /generate`, `GET /history`, `GET /dashboard-stats`
- **Reports (`/api/reports`)**: `POST /generate/{analysis_id}`, `GET /download/{report_id}`, `GET /`, `DELETE /{report_id}`
- **Chatbot (`/api/chatbot`)**: `POST /chat`, `GET /history/{session_id}`, `DELETE /history/{session_id}`
- **Map (`/api/map`)**: `POST /analyze-coordinates`, `GET /tile-info`, `GET /zones/geojson`
- **Training (`/api/training`)**: `POST /upload-dataset`, `POST /start/{job_id}`, `GET /status/{job_id}`, `GET /jobs`

---

## Sample Usage and Outputs

1. **Sign In / Demo Access**: Open `/login` and sign in with registered credentials (or use the Demo Login option in the UI if enabled).
2. **Upload an Aerial Image**: Submit a `.jpg`, `.png`, or `.tiff` aerial/drone image from the dashboard.
3. **Inspect Generated Outputs** (saved in `outputs/`):
   - `yolo_tree_output.png`: Aerial image annotated with detected tree-top bounding boxes.
   - `<name>_green_cover.png` & `<name>_non_green_cover.png`: HSV vegetation and non-vegetation overlays.
   - `<name>_pipeline_original.png`, `_gray.png`, `_preprocessed.png`, `_tree_mask.png`: Preprocessing diagnostic stages.
   - Tree density heatmap overlay, 3×3 spatial distribution breakdown, plantation priority zone card, AQI/haze score, and downloadable PDF report.

---

## Model Training and Dataset

- **Dataset (`datasets/`)**: *"Tree and Building Aerial"* (Roboflow Universe, CC BY 4.0), configured in `datasets/data.yaml` with `train/images`, `valid/images`, `test/images` and 1 class (`nc: 1`, `names: ['tree-top']`).
- **Pretrained / Custom Weights (`models/`)**: Includes `best.pt`, `tree_species.pt` (131 classes), `yolo11n.pt`, `yolo11s.pt`, and `yolov8n.pt`.
- **Training Script (`train_yolo.py`)**: Uses Ultralytics `YOLO("yolo11n.pt").train(...)` (`epochs=100`, `imgsz=640`, `amp=True`, `patience=20`). Note that `train_yolo.py` currently references a hardcoded local path (`C:\Users\Ganesh\OneDrive\Desktop\waste\data.yaml`) and must be updated to point to `datasets/data.yaml` before re-training.

---

## Limitations

- **Heuristic Environmental Metrics**: AQI estimation (`aqi_model.py`), PM2.5 filtration (`0.15 kg/tree/year`), and CO₂ absorption (`recommendation_service.py`) are deterministic/heuristic approximations from visual clarity and literature averages—not calibrated sensor or laboratory measurements.
- **Lighting & Color Sensitivity in Green Cover**: `green_cover.py` uses fixed HSV bounds (`[35, 40, 40]`–`[85, 255, 255]`), so shadows, autumn foliage, or non-standard white balance can affect segmentation accuracy.
- **Batch Processing (Not Live Video Stream Inference)**: YOLO detection and green-cover analysis run on uploaded static images; the background video is purely atmospheric UI media, not a live drone inference stream.
- **Road Pathfinding Assumptions**: `optimal_path.py` assumes bright/light-colored road surfaces (`V >= 150`, `S <= 80`) and may not detect dark asphalt or shadowed paths without threshold tuning.
- **Training Script & Env Template Drift**: `train_yolo.py` contains a hardcoded local dataset path, and `backend/.env.example` contains legacy `MONGODB_URL` / `SENTINEL_HUB_CLIENT_ID` keys whereas the active code uses MySQL (`PyMySQL`) and `SENTINEL_CLIENT_ID` / `SENTINEL_CLIENT_SECRET`.

---

## Future Enhancements

- Update `train_yolo.py` and `backend/.env.example` to align cleanly with `datasets/data.yaml` and MySQL/Sentinel configuration.
- Add multi-spectral NIR/Red-edge NDVI ingestion when Sentinel Hub bands are available to complement RGB HSV segmentation.
- Support asynchronous job queues for large batch aerial orthomosaic tiling and inference.
- Add automated unit and integration tests for detection, green-cover ratios, and API response schemas.

---

## Author

**Sunderganesh Y.**
