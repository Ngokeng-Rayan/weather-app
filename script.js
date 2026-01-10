const API_KEY = 'c51c1c87f11c46b384c0237c6546455f';
const BASE_WEATHER = 'https://api.openweathermap.org/data/2.5/weather';
const BASE_FORECAST = 'https://api.openweathermap.org/data/2.5/forecast';

let currentUnit = 'imperial';
let currentWindUnit = 'mph';
let currentPrecipUnit = 'in';
let lastCity = '';
let lastCoords = null;
let forecastData = null;
let searchHistory = [];

// Load search history from localStorage
function loadSearchHistory() {
    const saved = localStorage.getItem('weatherSearchHistory');
    if (saved) {
        searchHistory = JSON.parse(saved);
    }
}

// Save search history to localStorage
function saveSearchHistory() {
    localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
}

// Add city to search history
function addToSearchHistory(city) {
    // Remove if already exists
    searchHistory = searchHistory.filter(c => c.toLowerCase() !== city.toLowerCase());
    // Add to beginning
    searchHistory.unshift(city);
    // Keep only last 4
    searchHistory = searchHistory.slice(0, 4);
    saveSearchHistory();
}

// Show search history dropdown
function showSearchHistory() {
    const dropdown = document.getElementById('searchHistoryDropdown');

    if (searchHistory.length === 0) {
        dropdown.classList.add('hidden');
        return;
    }

    dropdown.innerHTML = '';
    searchHistory.forEach(city => {
        const item = document.createElement('div');
        item.className = 'search-history-item';
        item.textContent = city;
        item.addEventListener('click', () => {
            searchInput.value = city;
            dropdown.classList.add('hidden');
            fetchWeather(city);
        });
        dropdown.appendChild(item);
    });

    dropdown.classList.remove('hidden');
}

// Hide search history dropdown
function hideSearchHistory() {
    const dropdown = document.getElementById('searchHistoryDropdown');
    dropdown.classList.add('hidden');
}

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const unitsBtn = document.getElementById('unitsBtn');
const unitsMenu = document.getElementById('unitsMenu');
const mainContent = document.getElementById('mainContent');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const noResultsState = document.getElementById('noResultsState');
const searchProgressState = document.getElementById('searchProgressState');
const retryBtn = document.getElementById('retryBtn');
const daySelector = document.getElementById('daySelector');

// Weather icon mapping
const iconMap = {
    '01d': 'icon-sunny.webp',
    '01n': 'icon-sunny.webp',
    '02d': 'icon-partly-cloudy.webp',
    '02n': 'icon-partly-cloudy.webp',
    '03d': 'icon-overcast.webp',
    '03n': 'icon-overcast.webp',
    '04d': 'icon-overcast.webp',
    '04n': 'icon-overcast.webp',
    '09d': 'icon-drizzle.webp',
    '09n': 'icon-drizzle.webp',
    '10d': 'icon-rain.webp',
    '10n': 'icon-rain.webp',
    '11d': 'icon-storm.webp',
    '11n': 'icon-storm.webp',
    '13d': 'icon-snow.webp',
    '13n': 'icon-snow.webp',
    '50d': 'icon-fog.webp',
    '50n': 'icon-fog.webp'
};

function getWeatherIcon(iconCode) {
    return `assets/images/${iconMap[iconCode] || 'icon-sunny.webp'}`;
}

// Format date
function formatDate(timestamp, timezone = 0) {
    const date = new Date((timestamp + timezone) * 1000);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[date.getUTCDay()]}, ${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

function formatTime(timestamp) {
    const date = new Date(timestamp * 1000);
    const hours = date.getHours();
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours} ${period}`;
}

function getDayName(timestamp, short = true) {
    const days = short ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] :
        ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date(timestamp * 1000).getDay()];
}

// Show/hide states
function showState(state) {
    const loadingStateEl = document.getElementById('loadingState');
    const errorStateEl = document.getElementById('errorState');
    const noResultsStateEl = document.getElementById('noResultsState');
    const searchProgressStateEl = document.getElementById('searchProgressState');
    const mainContentEl = document.getElementById('mainContent');

    // Hide all states first
    loadingStateEl.style.display = 'none';
    errorStateEl.classList.add('hidden');
    noResultsStateEl.classList.add('hidden');
    searchProgressStateEl.classList.add('hidden');

    if (state === 'loading') {
        loadingStateEl.style.display = 'flex';
        mainContentEl.style.display = 'none';
    } else if (state === 'search-progress') {
        // Show search progress tooltip, keep content visible
        searchProgressStateEl.classList.remove('hidden');
    } else if (state === 'error') {
        errorStateEl.classList.remove('hidden');
        mainContentEl.style.display = 'none';
    } else if (state === 'no-results') {
        // Show no results message
        noResultsStateEl.classList.remove('hidden');
    } else if (state === 'content') {
        mainContentEl.style.display = 'flex';
        // Show the weather grid
        const weatherGrid = document.querySelector('.weather-grid');
        if (weatherGrid) weatherGrid.style.display = 'grid';
    }
}

// Format temperature
function formatTemp(temp) {
    return `${Math.round(temp)}°`;
}

// Format wind speed
function formatWind(speed) {
    if (currentUnit === 'metric') {
        const kmh = Math.round(speed * 3.6);
        return currentWindUnit === 'kmh' ? `${kmh} km/h` : `${Math.round(speed * 2.237)} mph`;
    } else {
        return currentWindUnit === 'mph' ? `${Math.round(speed)} mph` : `${Math.round(speed * 1.609)} km/h`;
    }
}

// Format precipitation
function formatPrecip(mm) {
    if (currentPrecipUnit === 'mm') {
        return `${mm.toFixed(1)} mm`;
    } else {
        return `${(mm / 25.4).toFixed(2)} in`;
    }
}

// Fetch weather by coordinates
async function fetchWeatherByCoords(lat, lon) {
    try {
        showState('loading');
        lastCoords = { lat, lon };

        const weatherRes = await fetch(`${BASE_WEATHER}?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`);

        if (!weatherRes.ok) {
            throw new Error('Failed to fetch weather');
        }

        const weather = await weatherRes.json();
        const forecastRes = await fetch(`${BASE_FORECAST}?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`);
        const forecast = forecastRes.ok ? await forecastRes.json() : null;

        forecastData = forecast;
        lastCity = weather.name;
        updateUI(weather, forecast);
        showState('content');

    } catch (error) {
        console.error('Error:', error);
        document.getElementById('errorMessage').textContent = error.message;
        showState('error');
    }
}

// Fetch weather by city name
async function fetchWeather(city) {
    try {
        showState('search-progress');

        const weatherRes = await fetch(`${BASE_WEATHER}?q=${encodeURIComponent(city)}&units=${currentUnit}&appid=${API_KEY}`);

        if (!weatherRes.ok) {
            if (weatherRes.status === 404) {
                showState('no-results');
                return;
            }
            throw new Error('Failed to fetch weather');
        }

        const weather = await weatherRes.json();
        const forecastRes = await fetch(`${BASE_FORECAST}?q=${encodeURIComponent(city)}&units=${currentUnit}&appid=${API_KEY}`);
        const forecast = forecastRes.ok ? await forecastRes.json() : null;

        forecastData = forecast;
        lastCity = city;
        lastCoords = { lat: weather.coord.lat, lon: weather.coord.lon };

        // Add to search history
        addToSearchHistory(city);

        updateUI(weather, forecast);
        showState('content');

    } catch (error) {
        console.error('Error:', error);
        document.getElementById('errorMessage').textContent = error.message;
        showState('error');
    }
}

// Update UI with weather data
function updateUI(weather, forecast) {
    document.getElementById('locationName').textContent = `${weather.name}, ${weather.sys.country}`;
    document.getElementById('currentDate').textContent = formatDate(weather.dt, weather.timezone);
    document.getElementById('mainIcon').src = getWeatherIcon(weather.weather[0].icon);
    document.getElementById('mainTemp').textContent = formatTemp(weather.main.temp);
    document.getElementById('feelsLike').textContent = formatTemp(weather.main.feels_like);
    document.getElementById('humidity').textContent = `${weather.main.humidity}%`;
    document.getElementById('wind').textContent = formatWind(weather.wind.speed);

    // Precipitation
    const precip = weather.rain?.['1h'] || weather.snow?.['1h'] || 0;
    document.getElementById('precipitation').textContent = formatPrecip(precip);

    // Update hourly forecast
    if (forecast) {
        updateHourlyForecast(forecast, 0);
        updateDailyForecast(forecast);
        updateDaySelector(forecast);
    }
}

// Update hourly forecast - show all hours starting from current hour
function updateHourlyForecast(forecast, dayOffset = 0) {
    const hourlyList = document.getElementById('hourlyList');
    hourlyList.innerHTML = '';

    // Get all items for the selected day (API gives 3-hour intervals, 8 per day)
    const startIndex = dayOffset * 8;
    const items = forecast.list.slice(startIndex, Math.min(startIndex + 8, forecast.list.length));

    items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'hourly-item';
        div.innerHTML = `
            <div class="hourly-time">
                <img src="${getWeatherIcon(item.weather[0].icon)}" alt="" class="hourly-icon-small">
                <span>${formatTime(item.dt)}</span>
            </div>
            <div class="hourly-temp">${formatTemp(item.main.temp)}</div>
        `;
        hourlyList.appendChild(div);
    });
}

// Update daily forecast - starting from today
function updateDailyForecast(forecast) {
    const dailyGrid = document.getElementById('dailyGrid');
    dailyGrid.innerHTML = '';

    const dailyData = {};
    const today = new Date().toDateString();

    forecast.list.forEach(item => {
        const day = new Date(item.dt * 1000).toDateString();
        if (!dailyData[day]) {
            dailyData[day] = { temps: [], weather: item.weather[0], dt: item.dt };
        }
        dailyData[day].temps.push(item.main.temp);
    });

    // Get all days in order
    const allDays = Object.values(dailyData);

    console.log('Total days available:', allDays.length);
    console.log('Days:', allDays.map(d => getDayName(d.dt)));

    // Show all available days
    allDays.forEach(day => {
        const maxTemp = Math.max(...day.temps);
        const minTemp = Math.min(...day.temps);

        const div = document.createElement('div');
        div.className = 'daily-item';
        div.innerHTML = `
            <div class="daily-day">${getDayName(day.dt)}</div>
            <img src="${getWeatherIcon(day.weather.icon)}" alt="" class="daily-icon">
            <div class="daily-temps">
                <span class="temp-high">${Math.round(maxTemp)}°</span>
                <span class="temp-low">${Math.round(minTemp)}°</span>
            </div>
        `;
        dailyGrid.appendChild(div);
    });
}

// Update day selector - all days available in forecast
function updateDaySelector(forecast) {
    daySelector.innerHTML = '';

    const days = [];
    const seenDays = new Set();

    // Get unique days in chronological order
    forecast.list.forEach(item => {
        const dayKey = new Date(item.dt * 1000).toDateString();
        if (!seenDays.has(dayKey)) {
            seenDays.add(dayKey);
            days.push({ dt: item.dt, index: days.length });
        }
    });

    console.log('Day selector days:', days.map(d => getDayName(d.dt, false)));

    // Add all unique days to selector
    days.forEach((day) => {
        const option = document.createElement('option');
        option.value = day.index;
        option.textContent = getDayName(day.dt, false);
        daySelector.appendChild(option);
    });
}

// Units menu toggle
unitsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    unitsMenu.classList.toggle('active');
});

// Show units menu on hover
unitsBtn.addEventListener('mouseenter', () => {
    unitsMenu.classList.add('active');
});

// Keep menu open when hovering over it
unitsMenu.addEventListener('mouseenter', () => {
    unitsMenu.classList.add('active');
});

// Hide menu when mouse leaves both button and menu
unitsBtn.addEventListener('mouseleave', (e) => {
    // Small delay to allow moving to menu
    setTimeout(() => {
        if (!unitsMenu.matches(':hover') && !unitsBtn.matches(':hover')) {
            unitsMenu.classList.remove('active');
        }
    }, 100);
});

unitsMenu.addEventListener('mouseleave', () => {
    unitsMenu.classList.remove('active');
});

document.addEventListener('click', (e) => {
    if (!unitsBtn.contains(e.target) && !unitsMenu.contains(e.target)) {
        unitsMenu.classList.remove('active');
    }
});

// Units selection - all changes refetch data immediately
document.querySelectorAll('.units-option').forEach(option => {
    option.addEventListener('click', () => {
        const type = option.getAttribute('data-type');
        const value = option.getAttribute('data-value');

        if (type === 'temp') {
            currentUnit = value;
            document.querySelectorAll('[data-type="temp"] .checkmark').forEach(c => c.style.display = 'none');
            option.querySelector('.checkmark').style.display = 'inline';

            // Refetch weather with new units
            if (lastCoords) {
                fetchWeatherByCoords(lastCoords.lat, lastCoords.lon);
            } else if (lastCity) {
                fetchWeather(lastCity);
            }
        } else if (type === 'wind') {
            currentWindUnit = value;
            document.querySelectorAll('[data-type="wind"] .checkmark').forEach(c => c.style.display = 'none');
            option.querySelector('.checkmark').style.display = 'inline';

            // Refetch to update wind display
            if (lastCoords) {
                fetchWeatherByCoords(lastCoords.lat, lastCoords.lon);
            } else if (lastCity) {
                fetchWeather(lastCity);
            }
        } else if (type === 'precip') {
            currentPrecipUnit = value;
            document.querySelectorAll('[data-type="precip"] .checkmark').forEach(c => c.style.display = 'none');
            option.querySelector('.checkmark').style.display = 'inline';

            // Refetch to update precipitation display
            if (lastCoords) {
                fetchWeatherByCoords(lastCoords.lat, lastCoords.lon);
            } else if (lastCity) {
                fetchWeather(lastCity);
            }
        }
    });
});

// Day selector change
daySelector.addEventListener('change', (e) => {
    if (forecastData) {
        updateHourlyForecast(forecastData, parseInt(e.target.value));
    }
});

// Search functionality
searchBtn.addEventListener('click', () => {
    const city = searchInput.value.trim();
    if (city) {
        hideSearchHistory();
        fetchWeather(city);
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = searchInput.value.trim();
        if (city) {
            hideSearchHistory();
            fetchWeather(city);
        }
    }
});

// Show search history on focus
searchInput.addEventListener('focus', () => {
    showSearchHistory();
});

// Hide search history when clicking outside
document.addEventListener('click', (e) => {
    const searchWrapper = document.querySelector('.search-bar-wrapper');
    if (searchWrapper && !searchWrapper.contains(e.target)) {
        hideSearchHistory();
    }
});

// Retry button
retryBtn.addEventListener('click', () => {
    if (lastCoords) {
        fetchWeatherByCoords(lastCoords.lat, lastCoords.lon);
    } else if (lastCity) {
        fetchWeather(lastCity);
    } else {
        initializeApp();
    }
});

// Initialize app with geolocation
function initializeApp() {
    if (navigator.geolocation) {
        showState('loading');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.log('Geolocation error:', error);
                fetchWeather('Berlin');
            }
        );
    } else {
        fetchWeather('Berlin');
    }
}

// Start the app
loadSearchHistory();
initializeApp();
