const API_KEY = "682bf8990318e8d9714a43c8488925f4";

document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("getWeatherBtn");
    const input = document.getElementById("cityInput");

    button.addEventListener("click", getWeather);
    input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") getWeather();
    });

    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }
});

function getWeather() {
    const city = document.getElementById("cityInput").value.trim();
    const resultDiv = document.getElementById("weatherResult");

    if (!city) {
        resultDiv.innerHTML = '<p class="error">⚠️ Please enter a city name</p>';
        return;
    }

    resultDiv.innerHTML = '<p>🔍 Searching...</p>';

    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`)
        .then(res => res.json())
        .then(data => {
            if (data.cod !== 200) {
                resultDiv.innerHTML = '<p class="error">❌ City not found</p>';
                return;
            }

            const weatherType = data.weather[0].main;
            const weatherDesc = data.weather[0].description;
            const temp = Math.round(data.main.temp);
            const feelsLike = Math.round(data.main.feels_like);
            const humidity = data.main.humidity;

            resultDiv.innerHTML = `
                <p>📍 ${data.name}, ${data.sys.country}</p>
                <p>🌡️ Temperature: ${temp}°C (Feels like ${feelsLike}°C)</p>
                <p>☁️ Weather: ${weatherDesc.charAt(0).toUpperCase() + weatherDesc.slice(1)}</p>
                <p>💧 Humidity: ${humidity}%</p>
            `;

            // Only notification if raining
            if (["Rain", "Drizzle", "Thunderstorm"].includes(weatherType)) {
                rainAlert();
            }
        })
        .catch(error => {
            console.error("API error:", error);
            resultDiv.innerHTML = `<p class="error">❌ Error fetching weather data: ${error.message}</p>`;
        });
}

function rainAlert() {
    const sound = document.getElementById("rainSound");
    const playPromise = sound.play();
    if (playPromise !== undefined) {
        playPromise.catch(err => console.log("Audio blocked on mobile:", err));
    }

    showCustomNotification("🌧️ Rain Alert!", "It's raining outside, take an umbrella ☔");

    if (Notification.permission === "granted") {
        new Notification("🌧️ Rain Alert!", {
            body: "It's raining outside, take an umbrella ☔",
            icon: "https://cdn-icons-png.flaticon.com/512/1146/1146869.png",
        });
    }
}

function showCustomNotification(title, message) {
    const container = document.getElementById("notificationContainer");
    const notification = document.createElement("div");
    notification.className = "custom-notification";

    notification.innerHTML = `
        <div class="notification-icon">🌧️</div>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `;

    container.appendChild(notification);

    setTimeout(() => {
        notification.classList.add("slide-out");
        setTimeout(() => notification.remove(), 500);
    }, 5000);
}
