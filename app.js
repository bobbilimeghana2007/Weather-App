document.addEventListener('DOMContentLoaded', () => {
    // Mode toggles & Background Syncing
    const pickWarm = document.getElementById('pick-warm');
    const pickRain = document.getElementById('pick-rain');
    const pickSnow = document.getElementById('pick-snow');

    let currentOverride = localStorage.getItem('climate_mode_override') || 'warm';

    function setupToggles() {
        if (pickWarm) pickWarm.addEventListener('click', () => { updateAestheticMode('warm'); syncActiveToggleState('warm'); });
        if (pickRain) pickRain.addEventListener('click', () => { updateAestheticMode('rainy'); syncActiveToggleState('rainy'); });
        if (pickSnow) pickSnow.addEventListener('click', () => { updateAestheticMode('snowy'); syncActiveToggleState('snowy'); });
        syncActiveToggleState(currentOverride);
    }

    function syncActiveToggleState(mode) {
        document.querySelectorAll('.picker-btn').forEach(btn => btn.style.background = 'transparent');
        const activeBtn = document.getElementById(`pick-${mode === 'warm' ? 'warm' : mode === 'rainy' ? 'rain' : 'snow'}`);
        if (activeBtn) activeBtn.style.background = 'var(--accent)';
    }

    // --- Core Dynamic Meteorological Elements ---
    const searchInput = document.getElementById('city-search');
    const searchBtn = document.getElementById('search-btn');
    const gpsBtn = document.getElementById('gps-btn');

    const cityName = document.getElementById('city-name');
    const countryBadge = document.getElementById('country-badge');
    const weatherEmoji = document.getElementById('weather-emoji');
    const tempDisplay = document.getElementById('temp-display');
    const weatherDesc = document.getElementById('weather-desc');
    const detailHumidity = document.getElementById('detail-humidity');
    const detailWind = document.getElementById('detail-wind');
    const detailFeels = document.getElementById('detail-feels');
    const forecastContainer = document.getElementById('forecast-container');

    // WMO (World Meteorological Organization) Code Translator Matrix
    function decodeWMOCode(code) {
        if (code === 0) return { desc: "Clear sky", icon: "☀️", climate: "warm" };
        if ([1, 2, 3].includes(code)) return { desc: "Partly cloudy", icon: "⛅", climate: "warm" };
        if ([45, 48].includes(code)) return { desc: "Foggy conditions", icon: "🌫️", climate: "snowy" };
        if ([51, 53, 55, 56, 57].includes(code)) return { desc: "Light drizzle", icon: "🌧️", climate: "rainy" };
        if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { desc: "Steady rain showers", icon: "🌧️", climate: "rainy" };
        if ([71, 73, 75, 77, 85, 86].includes(code)) return { desc: "Snowfall", icon: "❄️", climate: "snowy" };
        if ([95, 96, 99].includes(code)) return { desc: "Severe thunderstorms", icon: "⛈️", climate: "rainy" };
        return { desc: "Overcast skies", icon: "☁️", climate: "warm" };
    }

    // Phase 1: Convert City Name to Lat/Lon Coordinates (Geocoding API)
    async function searchByCityName(city) {
        if (!city.trim()) return;
        cityName.innerText = "Locating...";
        
        try {
            const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
            const geoResponse = await fetch(geoUrl);
            const geoData = await geoResponse.json();

            if (!geoData.results || geoData.results.length === 0) {
                throw new Error("Target destination not found");
            }

            const location = geoData.results[0];
            fetchWeatherData(location.latitude, location.longitude, location.name, location.country || "");
        } catch (error) {
            handleSearchError();
        }
    }

    // Phase 2: Fetch Live Meteorological Measurements (Weather API)
    async function fetchWeatherData(lat, lon, resolvedName, country) {
        try {
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
            const response = await fetch(weatherUrl);
            const weatherData = await response.json();

            renderCurrentWeather(resolvedName, country, weatherData.current);
            renderForecast(weatherData.daily);
        } catch (error) {
            handleSearchError();
        }
    }

    // Phase 3: Paint Active Dashboard Cards
    function renderCurrentWeather(city, country, current) {
        cityName.innerText = city.toUpperCase();
        countryBadge.innerText = country || "Coordinates Checked";
        countryBadge.style.display = "inline-block";

        const mappedClimate = decodeWMOCode(current.weather_code);
        tempDisplay.innerText = `${Math.round(current.temperature_2m)}°C`;
        weatherDesc.innerText = mappedClimate.desc;
        weatherEmoji.innerText = mappedClimate.icon;

        detailHumidity.innerText = `${current.relative_humidity_2m}%`;
        detailWind.innerText = `${Math.round(current.wind_speed_10m)} km/h`;
        detailFeels.innerText = `${Math.round(current.apparent_temperature)}°C`;

        // Instantly align falling background particles with live weather profile
        updateAestheticMode(mappedClimate.climate);
        syncActiveToggleState(mappedClimate.climate);
    }

    // Phase 4: Render 3-Day Forecast Panels Dynamically
    function renderForecast(daily) {
        if (!forecastContainer) return;
        forecastContainer.innerHTML = '';

        // Display upcoming 3 days
        for (let i = 1; i <= 3; i++) {
            const date = new Date(daily.time[i]);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const meta = decodeWMOCode(daily.weather_code[i]);
            const tempMax = Math.round(daily.temperature_2m_max[i]);
            const tempMin = Math.round(daily.temperature_2m_min[i]);

            const card = document.createElement('div');
            card.className = "info-box";
            card.style.padding = "0.8rem 0.4rem";
            card.innerHTML = `
                <div class="info-title" style="font-size: 0.7rem; font-weight:700;">${dayName}</div>
                <div style="font-size: 1.8rem; margin: 0.3rem 0;">${meta.icon}</div>
                <div style="font-size: 0.85rem; font-weight: bold;">${tempMax}° / ${tempMin}°</div>
            `;
            forecastContainer.appendChild(card);
        }
    }

    // --- Interactive GPS Broker Module ---
    function locateUser() {
        if (!navigator.geolocation) {
            alert("Geolocation services are not supported by your web browser.");
            return;
        }

        cityName.innerText = "Acquiring GPS...";
        countryBadge.style.display = "none";

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                fetchWeatherData(lat, lon, "Your Location", "Live GPS Fix");
            },
            () => {
                cityName.innerText = "Access Denied";
                weatherDesc.innerText = "Enable location access settings in your browser.";
            }
        );
    }

    function handleSearchError() {
        cityName.innerText = "Not Found 🔍";
        tempDisplay.innerText = "--";
        weatherDesc.innerText = "Check location spelling or connection.";
        countryBadge.style.display = "none";
    }

    // Register active search event bindings
    if (searchBtn) {
        searchBtn.addEventListener('click', () => searchByCityName(searchInput.value));
        searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') searchByCityName(searchInput.value); });
    }
    if (gpsBtn) {
        gpsBtn.addEventListener('click', locateUser);
    }

    setupToggles();

    // Default initialization city
    searchByCityName("Visakhapatnam");
});