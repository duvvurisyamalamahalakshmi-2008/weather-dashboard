var searchBtn = document.querySelector("button");


var form = document.getElementById("form");
var cityInput = document.getElementById("city");
var status = document.getElementById("status");
var currentWeather = document.getElementById("current-weather");
var forecast = document.getElementById("forecast");


form.addEventListener("submit", function(e) {

    e.preventDefault();

    var cityName = cityInput.value.trim();

    if (cityName === "") {
        status.textContent = "Please enter a city name.";
        return;
    }

    status.textContent = "Searching for " + cityName + "...";

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    findCity(cityName)
        .then(function(city) {

            return getWeather(city.latitude, city.longitude)
            .then(function(weather) {
                return {
                    city: city,
                    weather: weather
                };
            });

        })
        .then(function(result) {

            displayCurrentWeather(result.city, result.weather);

            displayForecast(result.weather);

            localStorage.setItem("lastCity", result.city.name);

            status.textContent = "Weather data received successfully!";

        })
        .catch(function(error) {

            status.textContent = error.message;

        })
        .finally(function() {

            searchBtn.disabled = false;
            searchBtn.textContent = "Search";

        });
});


async function findCity(cityName) {

    var url = "https://geocoding-api.open-meteo.com/v1/search?name="
        + encodeURIComponent(cityName)
        + "&count=1";

    var response = await fetch(url);

    if (!response.ok) {
        throw new Error("City search service is unavailable.");
    }

    var data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found! Please try another city.");
    }

    var city = data.results[0];

    return city;
}


async function getWeather(latitude, longitude) {

    var url = "https://api.open-meteo.com/v1/forecast?latitude="
        + latitude
        + "&longitude="
        + longitude
        + "&current=temperature_2m,weather_code"
        + "&daily=temperature_2m_max,temperature_2m_min"
        + "&forecast_days=5"
        + "&timezone=auto";

    var response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather information.");
    }

    var data = await response.json();

    console.log(data);

    return data;
}

function displayCurrentWeather(city,weather){
    currentWeather.innerHTML="";
    var cityName=document.createElement("h2");
    cityName.textContent=city.name+ ", "+city.country;

    var temperature= document.createElement("p");
    temperature.textContent=weather.current.temperature_2m + "°C";
    
    var condition =document.createElement("p");
    condition.textContent=weatherCodes[weather.current.weather_code]||"Unknown Weather";

    currentWeather.appendChild(cityName);
    currentWeather.appendChild(temperature);
    currentWeather.appendChild(condition);
}
function displayForecast(weather) {

    forecast.innerHTML = "";

    for (var i = 0; i < weather.daily.time.length; i++) {

        var card = document.createElement("div");
        card.className = "forecast-card";

        var date = document.createElement("h3");
        var formattedDate = new Date(weather.daily.time[i] + "T12:00:00");

        date.textContent = formattedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short"
        });

        var maximum = document.createElement("p");
        maximum.textContent =
            "Max: " + weather.daily.temperature_2m_max[i] + "°C";

        var minimum = document.createElement("p");
        minimum.textContent =
            "Min: " + weather.daily.temperature_2m_min[i] + "°C";

        card.appendChild(date);
        card.appendChild(maximum);
        card.appendChild(minimum);

        forecast.appendChild(card);
    }
}
var weatherCodes = {
    0: "Clear Sky ☀️",
    1: "Mainly Clear 🌤️",
    2: "Partly Cloudy ⛅",
    3: "Overcast ☁️",
    45: "Fog 🌫️",
    48: "Rime Fog 🌫️",
    51: "Light Drizzle 🌦️",
    53: "Moderate Drizzle 🌦️",
    55: "Dense Drizzle 🌧️",
    61: "Slight Rain 🌧️",
    63: "Moderate Rain 🌧️",
    65: "Heavy Rain 🌧️",
    71: "Slight Snow ❄️",
    73: "Moderate Snow ❄️",
    75: "Heavy Snow ❄️",
    80: "Rain Showers 🌦️",
    81: "Moderate Rain Showers 🌧️",
    82: "Heavy Rain Showers 🌧️",
    95: "Thunderstorm ⛈️"
};


var lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    form.dispatchEvent(new Event("submit"));
}