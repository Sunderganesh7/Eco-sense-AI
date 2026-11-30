// frontend/src/config.js
// Create this file to manage API URLs

const rawApiUrl = (
  process.env.REACT_APP_API_URL?.trim() ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:5000"
    : "https://eco-sense-ai-3.onrender.com")
).replace(/\/+$/, "");

const config = {
  API_URL: rawApiUrl,
};

export default config;

// Usage in your components:
// import config from './config';
// axios.get(`${config.API_URL}/api/nasa/image`)