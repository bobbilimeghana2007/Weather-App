# Dynamic Atmospheric Hub & Navigation System 🌤️📍

A state-of-the-art, multi-page weather dashboard and navigation assistant built using a premium **Glassmorphism** aesthetic. Powered by open-source meteorological APIs, this application delivers real-time weather analytics, geolocation-driven updates, a 3-day dynamic forecast, and custom HTML5 Canvas particle systems that react instantly to changing climates.

---

## 🌟 Key Features

*   **Real-Time API Integration**: Connects dynamically with the **Open-Meteo API** and **Geocoding API** to fetch up-to-the-minute atmospheric conditions for any city globally with zero setup keys required.
*   **One-Touch GPS Geolocation**: Built-in hardware integration utilizing the browser's Geolocation API to auto-detect the user's live position and load immediate local climate telemetry.
*   **Dynamic Background Particle Engine**: A custom HTML5 Canvas engine (`weather-particles.js`) that renders beautiful falling ambient particles corresponding to the current weather condition (warm sunshine, slanting rain, or drifting snowflakes).
*   **Manual Weather Mode Overrides**: Easy-access navigation toggles allow users to manually cycle between themes (**Sunny ☀️**, **Rainy 🌧️**, and **Snowy ❄️**) to instantly override and test layout aesthetics.
*   **3-Day Outlook Pipeline**: Displays a forecast card layout containing temperature highs, lows, and descriptive climate icons based on upcoming weekly trends.
*   **Interactive Route Mapping**: A dedicated navigation dashboard where users can query travel destinations, simulate route tracks, check distances, and receive weather-safety transit advisories.

---

## 🛠️ Built With (Tech Stack)

*   **HTML5**: Custom structured layouts, navigation links, and dynamic Canvas nodes.
*   **CSS3**: Backdrop blur effects, translucent borders, fluid keyframe animations, and custom CSS variables configured to smoothly transition between theme overrides.
*   **Vanilla JavaScript (ES6+)**: Handles complex asynchronous `async/await` fetch requests, Geolocation APIs, local storage caching, and canvas physics loops.
*   **External APIs**: 
    *   [Open-Meteo Weather Forecast API](https://open-meteo.com/)
    *   [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

---

## 📂 Project Structure

```text
WeatherApp/
│
├── index.html                  # Page 1: Weather Search & Forecast Dashboard
├── radar.html                  # Page 2: Environmental Metrics & AQI Radar
├── location.html               # Page 3: Navigation Tracker & Route Solver
│
├── css/
│    └── style.css              # Consolidated Glassmorphic Theme Rules
│
└── js/
     ├── app.js                 # Primary API Fetcher & Manual Toggle Bridge
     └── weather-particles.js   # Canvas Atmospheric Particle Loop