const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const message = document.getElementById("message");
const weatherContent = document.getElementById("weather-content");
const emptyState = document.getElementById("empty-state");

const cityName = document.getElementById("city-name");
const countryName = document.getElementById("country-name");
const dateTime = document.getElementById("date-time");
const temperature = document.getElementById("temperature");
const weatherIcon = document.getElementById("weather-icon");
const weatherDescription = document.getElementById("weather-description");
const feelsLike = document.getElementById("feels-like");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const minTemp = document.getElementById("min-temp");
const maxTemp = document.getElementById("max-temp");

function getWeatherInfo(code, isDay) {
    const weatherConditions = {
        0: ["Clear Sky", isDay ? "☀️" : "🌙"],
        1: ["Mainly Clear", isDay ? "🌤️" : "🌙"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Depositing Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Dense Drizzle", "🌧️"],
        56: ["Freezing Drizzle", "🌧️"],
        57: ["Dense Freezing Drizzle", "🌧️"],
        61: ["Slight Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        66: ["Freezing Rain", "🌧️"],
        67: ["Heavy Freezing Rain", "🌧️"],
        71: ["Slight Snow", "🌨️"],
        73: ["Moderate Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        77: ["Snow Grains", "❄️"],
        80: ["Slight Rain Showers", "🌦️"],
        81: ["Moderate Rain Showers", "🌧️"],
        82: ["Violent Rain Showers", "⛈️"],
        85: ["Slight Snow Showers", "🌨️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm with Hail", "⛈️"]
    };

    return weatherConditions[code] || ["Unknown Weather", "🌍"];
}

async function getWeather(city) {
    try {
        searchBtn.disabled = true;
        searchBtn.textContent = "Searching...";
        message.textContent = "Fetching weather information...";
        weatherContent.hidden = true;
        emptyState.hidden = true;

        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to connect to the location service.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city name.");
        }

        const location = geoData.results[0];

        const weatherURL = new URL("https://api.open-meteo.com/v1/forecast");

        weatherURL.search = new URLSearchParams({
            latitude: location.latitude,
            longitude: location.longitude,
            current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
            daily: "temperature_2m_max,temperature_2m_min",
            timezone: "auto",
            forecast_days: "1"
        });

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();

        displayWeather(location, weatherData);

        message.textContent = "";

    } catch (error) {
        message.textContent = error.message;
        weatherContent.hidden = true;
        emptyState.hidden = false;

    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}

function displayWeather(location, data) {
    const current = data.current;
    const daily = data.daily;

    const weather = getWeatherInfo(
        current.weather_code,
        current.is_day === 1
    );

    cityName.textContent = location.name;

    countryName.textContent = [
        location.admin1,
        location.country
    ].filter(Boolean).join(", ");

    dateTime.textContent = `${current.time.replace("T", " ")} (${data.timezone})`;

    temperature.textContent = `${Math.round(current.temperature_2m)}°C`;

    weatherIcon.textContent = weather[1];

    weatherDescription.textContent = weather[0];

    feelsLike.textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent = `${current.relative_humidity_2m}%`;

    windSpeed.textContent = `${current.wind_speed_10m} km/h`;

    minTemp.textContent = `${Math.round(daily.temperature_2m_min[0])}°C`;

    maxTemp.textContent = `${Math.round(daily.temperature_2m_max[0])}°C`;

    weatherContent.hidden = false;
    emptyState.hidden = true;
}

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        return;
    }

    getWeather(city);
});