const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");

const weatherCard = document.getElementById("weatherCard");
const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if(city === ""){
        showError("Please enter a city name.");
        return;
    }

    getWeather(city);
});

cityInput.addEventListener("keypress", e => {
    if(e.key === "Enter"){
        searchBtn.click();
    }
});

async function getWeather(city){

    try{

        loading.classList.remove("hidden");
        weatherCard.classList.add("hidden");
        errorDiv.classList.add("hidden");

        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );

        if(!geoResponse.ok){
            throw new Error("Failed to fetch location.");
        }

        const geoData = await geoResponse.json();

        if(!geoData.results){
            throw new Error("City not found.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
        );

        if(!weatherResponse.ok){
            throw new Error("Weather data unavailable.");
        }

        const weatherData = await weatherResponse.json();

        displayWeather(location, weatherData);

    }
    catch(error){
        showError(error.message);
    }
    finally{
        loading.classList.add("hidden");
    }
}

function displayWeather(location, weatherData){

    cityName.textContent =
        `${location.name}, ${location.country}`;

    temperature.textContent =
        weatherData.current.temperature_2m;

    humidity.textContent =
        weatherData.current.relative_humidity_2m + "%";

    windSpeed.textContent =
        weatherData.current.wind_speed_10m + " km/h";

    const code = weatherData.current.weather_code;

    const weatherInfo = getWeatherCondition(code);

    condition.textContent = weatherInfo.text;
    weatherIcon.textContent = weatherInfo.icon;

    weatherCard.classList.remove("hidden");
}

function getWeatherCondition(code){

    if(code === 0){
        return {text:"Clear Sky", icon:"☀️"};
    }

    if([1,2,3].includes(code)){
        return {text:"Partly Cloudy", icon:"⛅"};
    }

    if([45,48].includes(code)){
        return {text:"Foggy", icon:"🌫️"};
    }

    if([51,53,55,61,63,65,80,81,82].includes(code)){
        return {text:"Rainy", icon:"🌧️"};
    }

    if([71,73,75,77,85,86].includes(code)){
        return {text:"Snow", icon:"❄️"};
    }

    if([95,96,99].includes(code)){
        return {text:"Thunderstorm", icon:"⛈️"};
    }

    return {text:"Unknown", icon:"🌍"};
}

function showError(message){

    errorDiv.textContent = message;

    errorDiv.classList.remove("hidden");
}