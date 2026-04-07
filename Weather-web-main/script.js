// API
const API_CONFIG = {
  OPEN_METEO_BASE_URL: "https://api.open-meteo.com/v1/forecast",
  API_KEY: "gen-lang-client-0576720861" 
};

// City coordinates
const cityCoordinates = {
  "new delhi": { lat: 28.6139, lon: 77.2090, name: "New Delhi" },
  delhi: { lat: 28.6139, lon: 77.2090, name: "New Delhi" },
  mumbai: { lat: 19.0760, lon: 72.8777, name: "Mumbai" },
  london: { lat: 51.5074, lon: -0.1278, name: "Punjab" },
  "new york": { lat: 40.7128, lon: -74.0060, name: "Bangalore" },
  ny: { lat: 40.7128, lon: -74.0060, name: "Bangalore" },
  haryana: { lat: 29.0588, lon: 76.0856, name: "Haryana" },
  gurugram: { lat: 28.4595, lon: 77.0266, name: "Gurugram" },
  bangalore: { lat: 12.9716, lon: 77.5946, name: "Bangalore" },
  punjab: { lat: 31.1471, lon: 75.3412, name: "Punjab" }
};

// Weather condition mapping
const weatherIcons = {
  0: { description: "Clear sky", icon: "clear" },
  1: { description: "Mainly clear", icon: "clear" },
  2: { description: "Partly cloudy", icon: "partly-cloudy" },
  3: { description: "Overcast", icon: "cloudy" },
  45: { description: "Fog", icon: "fog" },
  48: { description: "Depositing rime fog", icon: "fog" },
  51: { description: "Light drizzle", icon: "drizzle" },
  53: { description: "Moderate drizzle", icon: "drizzle" },
  55: { description: "Dense drizzle", icon: "drizzle" },
  56: { description: "Light freezing drizzle", icon: "drizzle" },
  57: { description: "Dense freezing drizzle", icon: "drizzle" },
  61: { description: "Slight rain", icon: "rain" },
  63: { description: "Moderate rain", icon: "rain" },
  65: { description: "Heavy rain", icon: "rain" },
  66: { description: "Light freezing rain", icon: "rain" },
  67: { description: "Heavy freezing rain", icon: "rain" },
  71: { description: "Slight snow fall", icon: "snow" },
  73: { description: "Moderate snow fall", icon: "snow" },
  75: { description: "Heavy snow fall", icon: "snow" },
  77: { description: "Snow grains", icon: "snow" },
  80: { description: "Slight rain showers", icon: "rain" },
  81: { description: "Moderate rain showers", icon: "rain" },
  82: { description: "Violent rain showers", icon: "rain" },
  85: { description: "Slight snow showers", icon: "snow" },
  86: { description: "Heavy snow showers", icon: "snow" },
  95: { description: "Thunderstorm", icon: "thunderstorm" },
  96: { description: "Thunderstorm with slight hail", icon: "thunderstorm" },
  99: { description: "Thunderstorm with heavy hail", icon: "thunderstorm" }
};

// Helper functions
function getWeatherIcon(conditionCode) {
  const condition = weatherIcons[conditionCode] || { description: "Unknown", icon: "clear" };
  return condition.icon;
}

function getWeatherDescription(conditionCode) {
  const condition = weatherIcons[conditionCode] || { description: "Unknown", icon: "clear" };
  return condition.description;
}

function celsiusToFahrenheit(celsius) {
  return (celsius * 9/5) + 32;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
}

// Core fetch function - builds API URL safely, calls fetch(), parses JSON, extracts useful fields
async function fetchWeatherData(lat, lon) {
  try {
    // Build API URL safely with URLSearchParams for proper encoding
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl',
      hourly: 'temperature_2m,weather_code',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      timezone: 'auto'
    });
    
    // Add API key if it exists (though Open-Meteo doesn't require it)
    if (API_CONFIG.API_KEY) {
      params.append('api_key', API_CONFIG.API_KEY);
    }
    
    const url = `${API_CONFIG.OPEN_METEO_BASE_URL}?${params.toString()}`;
    
    // Call fetch()
    const response = await fetch(url);
    
    // Check if response is ok
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Parse JSON
    const data = await response.json();
    
    // Extract useful fields
    const weatherData = {
      current: {
        temperature: data.current?.temperature_2m || null,
        humidity: data.current?.relative_humidity_2m || null,
        feels_like: data.current?.apparent_temperature || null,
        weather_code: data.current?.weather_code || null,
        wind_speed: data.current?.wind_speed_10m || null,
        pressure: data.current?.pressure_msl || null
      },
      hourly: {
        time: data.hourly?.time || [],
        temperature: data.hourly?.temperature_2m || [],
        weather_code: data.hourly?.weather_code || []
      },
      daily: {
        time: data.daily?.time || [],
        max_temperature: data.daily?.temperature_2m_max || [],
        min_temperature: data.daily?.temperature_2m_min || [],
        weather_code: data.daily?.weather_code || []
      }
    };
    
    return weatherData;
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return null;
  }
}

// Function to update UI with weather data
function updateWeatherUI(cityKey, data) {
  if (!data) return;
  
  const current = data.current;
  const daily = data.daily;
  const hourly = data.hourly;
  
  const cityPanel = document.querySelector(`.city-panel.${cityKey}`);
  if (cityPanel) {
    const tempMain = cityPanel.querySelector('.temp-main');
    if (tempMain) {
      const tempCelsius = Math.round(current.temperature);
      const tempFahrenheit = Math.round(celsiusToFahrenheit(current.temperature));
      tempMain.innerHTML = `<span class="celsius">${tempCelsius}<span style="font-size: 18px">°C</span></span><span class="fahren">${tempFahrenheit}<span style="font-size: 18px">°F</span></span>`;
    }
    
    const tempSub = cityPanel.querySelector('.temp-sub');
    if (tempSub) {
      const dateStr = formatDate(new Date());
      const weatherDesc = getWeatherDescription(current.weather_code);
      tempSub.textContent = `${dateStr} • ${weatherDesc}`;
    }
    
    const humidityValue = cityPanel.querySelector('.mini-list .mini:nth-child(1) div');
    if (humidityValue) {
      humidityValue.textContent = `${Math.round(current.humidity)}%`;
    }
    
    const windValue = cityPanel.querySelector('.mini-list .mini:nth-child(2) div');
    if (windValue) {
      windValue.textContent = `${Math.round(current.wind_speed)} km/h`;
    }
    
    const pressureValue = cityPanel.querySelector('.mini-list .mini:nth-child(3) div');
    if (pressureValue) {
      pressureValue.textContent = `${Math.round(current.pressure)} hPa`;
    }
    
    const hourlyContainer = cityPanel.querySelector('.hourly');
    if (hourlyContainer) {
      hourlyContainer.innerHTML = '';
      
      const nowHour = document.createElement('div');
      nowHour.className = 'hour';
      nowHour.innerHTML = `
        <h4>Now</h4>
        <div class="htemp">
          <span class="celsius">${Math.round(current.temperature)}°C</span>
          <span class="fahren">${Math.round(celsiusToFahrenheit(current.temperature))}°F</span>
        </div>
        <div style="font-size: 12px; color: var(--muted)">${getWeatherDescription(current.weather_code)}</div>
      `;
      hourlyContainer.appendChild(nowHour);
      
      for (let i = 1; i <= 4; i++) {
        if (i < hourly.time.length) {
          const hourTime = new Date(hourly.time[i]);
          const hourElement = document.createElement('div');
          hourElement.className = 'hour';
          
          const hourStr = hourTime.toLocaleTimeString([], { hour: 'numeric', hour12: true });
          
          hourElement.innerHTML = `
            <h4>${hourStr}</h4>
            <div class="htemp">
              <span class="celsius">${Math.round(hourly.temperature[i])}°C</span>
              <span class="fahren">${Math.round(celsiusToFahrenheit(hourly.temperature[i]))}°F</span>
            </div>
            <div style="font-size: 12px; color: var(--muted)">${getWeatherDescription(hourly.weather_code[i])}</div>
          `;
          hourlyContainer.appendChild(hourElement);
        }
      }
    }
    
    const dailyContainer = cityPanel.querySelector('.week');
    if (dailyContainer) {
      dailyContainer.innerHTML = '';
      
      for (let i = 1; i <= 6 && i < daily.time.length; i++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'day';
        
        const dayDate = new Date(daily.time[i]);
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayName = days[dayDate.getDay()];
        
        dayElement.innerHTML = `
          <h5>${dayName}</h5>
          <div class="dtemp">
            <span class="celsius">${Math.round(daily.max_temperature[i])}°C</span>
            <span class="fahren">${Math.round(celsiusToFahrenheit(daily.max_temperature[i]))}°F</span>
          </div>
          <div style="font-size: 12px; color: var(--muted); margin-top: 6px">${getWeatherDescription(daily.weather_code[i])}</div>
        `;
        dailyContainer.appendChild(dayElement);
      }
    }
  }
}

// Load weather data for a specific city
async function loadWeatherData(cityKey) {
  const cityInfo = cityCoordinates[cityKey];
  if (!cityInfo) return;
  
  const cityPanel = document.querySelector(`.city-panel.${cityKey}`);
  if (cityPanel) {
    const tempMain = cityPanel.querySelector('.temp-main');
    if (tempMain) {
      tempMain.textContent = '...';
    }
  }
  
  const data = await fetchWeatherData(cityInfo.lat, cityInfo.lon);
  updateWeatherUI(cityKey, data);
}

// Simple search functionality
function searchCity() {
  const searchInput = document.getElementById("searchInput");
  const cityName = searchInput.value.trim().toLowerCase();

  if (cityName) {
    if (cityCoordinates[cityName]) {
      const cityKey = Object.keys(cityCoordinates).find(key => key === cityName);
      document.getElementById(`city-${cityKey.split('-')[0]}`).checked = true;
      loadWeatherData(cityName);
    } else {
      alert(
        "City not found in our database. Try: New Delhi, Mumbai, London, New York, Haryana, or Gurugram"
      );
    }

    searchInput.value = "";
  }
}

document
  .getElementById("searchInput")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      searchCity();
    }
  });

// Initialize weather data when page loads
window.addEventListener('DOMContentLoaded', async () => {
  for (const cityKey in cityCoordinates) {
    await loadWeatherData(cityKey);
  }
});// Documentation update
