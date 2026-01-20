const locationInput = document.querySelector("#search");
const searchBtn = document.querySelector(".search-btn");
const stateName = document.querySelector(".state-name");
const countryName = document.querySelector(".country-name");
const locationDate = document.querySelector(".date")
const temperature = document.querySelector(".temperature");
const temp = document.querySelector(".temp-feeslike")
const humidity = document.querySelector(".humidity");
const windSpeed = document.querySelector(".wind");
const precipitation = document.querySelector(".precip");




const weatherData = [];
const hourlyData = [];

async function getLocation(query){
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=en&format=json`);
    console.log(res);
    const data = await res.json();
    console.log(data);
    const result = data.results[0];
    return {
        state: result.name || "",
        country: result.country || "",
        lat: result.latitude,
        lon: result.longitude
    }
}

async function getWeather(location) {
    const {state, country, lat, lon} = await getLocation(location);
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,is_day,weather_code&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code`)
    const data = await res.json();
    
    weatherData.push(data);
    let hourly = data.hourly;
    hourlyData.push(hourly);
    getHourlyForecast();
    getDailyForecast();
    console.log(data);


    stateName.textContent = `${state}, `;
    countryName.textContent = country;

    const dateTemp = new Date(data.current.time);
    const dateString = dateTemp.toDateString();
    locationDate.textContent = dateString;

    temperature.textContent = (data.current.temperature_2m).toFixed(0) + "°C";
    temp.textContent = (data.current.temperature_2m).toFixed(0) + "°C";
    humidity.textContent = (data.current.relative_humidity_2m).toFixed(0) + "%";
    windSpeed.textContent = (data.current.wind_speed_10m).toFixed(0) + " km/h";
    precipitation.textContent = (data.current.precipitation).toFixed(0) + " mm";

}
function getIcons(){
    let iconMap;
    return iconMap={
        0: "assets/images/icon-sunny.webp",
        1: "assets/images/icon-sunny.webp",
        2: "assets/images/icon-partly-cloudy.webp",
        3: "assets/images/icon-overcast.webp",
        61: "assets/images/icon-rain.webp",
        63: "assets/images/icon-rain.webp",
        65: "assets/images/icon-rain.webp",
        71: "assets/images/icon-snow.webp",
        73: "assets/images/icon-snow.webp",
        75: "assets/images/icon-snow.webp",
        95: "assets/images/icon-storm.webp",
        96: "assets/images/icon-storm.webp",
        80: "assets/images/icon-drizzle.webp",
        45: "assets/images/icon-fog.webp"
    };
}
function getDailyForecast(){
    const container = document.querySelector(".daily-forecast");

    container.innerHTML = "";

    if(weatherData.length === 0){
        container.textContent = "No daily data available...";
        return;
    }

    // get the most recent fetched data
    const data = weatherData[weatherData.length - 1];
    const maxHour = data.daily.temperature_2m_max;
    const minHour = data.daily.temperature_2m_min;
    const days = data.daily.time;


      for (let i = 0; i < days.length; i++){
        const dailyBlock = document.createElement("div");
        dailyBlock.classList.add("daily-con");
        const dailyWeatherCode = data.daily.weather_code;
        let dWeatherCode = dailyWeatherCode[i];

        const dailyIconUrl = `${getIcons()[dWeatherCode]}`;
        const date = new Date(`${days[i]}T00:00:00`);
        const dayString = date.toLocaleDateString('en-US', { weekday: 'short' });

        dailyBlock.innerHTML = `
            <div class="day">
                <div class="week-day">${dayString}</div>
                <div class="day-icon"><img class="icon-image" src="${dailyIconUrl}"></div>
                <div class="daily-max-min">${maxHour[i].toFixed(0)}°C <span>${minHour[i].toFixed(0)}°C</span></div>
            </div>
        `;
        container.appendChild(dailyBlock);
      }
}

// Hourly Forecast function
function getHourlyForecast(){
      const container = document.querySelector(".hourly-forcast"); // parent element in your HTML

  // clear any previous data
  container.innerHTML = "";

  if (weatherData.length === 0) {
    container.textContent = "No hourly data available.";
    return;
  }

  // get the most recent fetched data
  const data = weatherData[weatherData.length - 1];
  const hours = data.hourly.time;
  const temps = data.hourly.temperature_2m;
  const weather_code = data.hourly.weather_code;



  // display next 24 hours
  for (let i = 15; i <= 22; i++) {
    const hourBlock = document.createElement("div");
    hourBlock.classList.add("hour-block");
    let h_code = weather_code[i];


    const iconUrl = `${getIcons()[h_code]}`;

    // format time nicely (e.g., "14:00" → "2 PM")
    const date = new Date(hours[i]);
    const timeString = date.toLocaleTimeString([], {
      hour: "2-digit"
    });

    hourBlock.innerHTML = `
      <div class="hourly-con">
        <div class="hour-time"><span><img class="icon-image" src="${iconUrl}"></span> ${timeString}</div>
        <div class="hour-temp">${temps[i].toFixed(0)}°C</div>
      </div>
    `;
    container.appendChild(hourBlock);
  }
}

// Search button event handler
searchBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const query = locationInput.value.trim();
    if(!query){
        alert("please enter a location name");
        return;
    }

    getWeather(query);
});

// Unit Selection event handler
optionsList.addEventListener('change', () => { 
    const data = weatherData.at(-1); // latest data

    // DOM elements
    const windUnitEl = document.querySelector(".wind_unit");
    const precipUnitEl = document.querySelector(".precip_unit");

    // All selected options
    const selectedUnits = Array.from(
        optionsList.querySelectorAll('input:checked')
    ).map(input => input.value);

    // Default units
    let windUnit = "km/h";
    let tempUnit = "Celsius";
    let precipUnit = "Millimeters";

    // Detect selected units individually
    selectedUnits.forEach(unit => {
        if (unit === "mph" || unit === "km/h") windUnit = unit;
        if (unit === "Fahrenheit" || unit === "Celsius") tempUnit = unit;
        if (unit === "Inches" || unit === "Millimeters") precipUnit = unit;
    });

    // Conversion functions
    const convert = {
        wind: (speed) => windUnit === "mph" ? speed * 0.621371 : speed,
        temp: (temp) => tempUnit === "Fahrenheit" ? (temp * 9/5) + 32 : temp,
        precip: (precip) => precipUnit === "Inches" ? precip / 25.4 : precip
    };

    // Apply conversions
    const windSpeedVal = convert.wind(data.current.wind_speed_10m).toFixed(0);
    const tempVal = convert.temp(data.current.temperature_2m).toFixed(0);
    const precipVal = convert.precip(data.current.precipitation).toFixed(0);

    // Update the UI
    windSpeed.textContent = windSpeedVal;
    windUnitEl.textContent = windUnit;

    temperature.textContent = `${tempVal}°${tempUnit === "Celsius" ? "C" : "F"}`;
    temp.textContent = `${tempVal}°${tempUnit === "Celsius" ? "C" : "F"}`;

    precipitation.textContent = precipVal;
    precipUnitEl.textContent = precipUnit === "Inches" ? "in" : "mm";

    console.log({ windUnit, tempUnit, precipUnit });
});

// Toggle dropdown visibility
selectBox.addEventListener('click', (e) => {
    e.preventDefault();
    const optionsList = document.querySelector('#optionsList');
    optionsList.style.display = 
        optionsList.style.display === 'block' ? 'none' : 'block';
});

    // optionsList.addEventListener('change', () => {
    //     const data = weatherData[weatherData.length - 1];
    //     const windUnit = document.querySelector(".wind_unit");
    //     const precipUnit = document.querySelector(".precip_unit");

    //     let speedInKmh = (data.current.wind_speed_10m);
    //     let speedInMph = (speedInKmh * 0.621371);


    //     let tempInCelsius = (data.current.temperature_2m).toFixed(0);
    //     let tempInFahrenheit = ((tempInCelsius * 9/5) + 32);

    //     let precipInMillimeters = (data.current.precipitation).toFixed(0);
    //     let precipInInches = (precipInMillimeters / 25.4);

    //     const selected = Array.from(
    //         optionsList.querySelectorAll('input:checked')
    //     ).map(input => input.value);

    //     for(let item of selected){
    //         if(item === "km/h"  || item === "Celsius" || item === "Millimeters"){
    //             windUnit.textContent = "km/h";
    //             temperature.textContent = tempInCelsius + "°C";
    //             temp.textContent = tempInCelsius + "°C";
    //             windSpeed.textContent = speedInKmh;
    //             precipitation.textContent = precipInMillimeters;
    //         }else if(item === "mph" || item === "Fahrenheit" || item === "Inches"){
    //             windUnit.textContent = "mph"
    //             temperature.textContent = tempInFahrenheit.toFixed(0) + "°F";
    //             temp.textContent = tempInFahrenheit.toFixed(0) + "°F";
    //             windSpeed.textContent = speedInMph.toFixed(0);
    //             precipitation.textContent = precipInInches.toFixed(0);
    //             precipUnit.textContent = " in"
    //         }else{
    //             windUnit.textContent = "km/h";
    //             temperature.textContent = tempInCelsius + "°C";
    //             temp.textContent = tempInCelsius + "°C";
    //             windSpeed.textContent = speedInKmh;
    //             precipitation.textContent = precipInMillimeters;
    //         }
    //     }
    //     console.log(selected);
    // });
    // selectBox.addEventListener('click', (e) => {
    //     e.preventDefault();
    //     const selectBox = document.querySelector('.select-box');
    //     const optionsList = document.querySelector('#optionsList');
    //     optionsList.style.display =
    //         optionsList.style.display === 'block' ? 'none' : 'block';
    // });

// Days selection event handler

const weekDaySelector = document.querySelector(".selection");
weekDaySelector.addEventListener("change", (e)=>{
    const weeks = (e.target.value);
    const container = document.querySelector(".hourly-forcast"); 
    container.innerHTML = "";

    const data = hourlyData[hourlyData.length - 1];
    const times = data.time;
    const temps = data.temperature_2m;
    const weatherCode = data.weather_code;

    const hourlyByDays = [];


    const hourlyTimes = times.map((time, i) => {
        const date = new Date(time + "Z"); // Add "Z" to treat as UTC time
        const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
        const hour = date.toLocaleTimeString([], {hour: "2-digit"});
        return{
            day: weekday,
            hour,
            temperature: temps[i],
            code: weatherCode[i]
        };

    });

    // console.log(hourlyTimes);
    for(let i = 0; i<hourlyTimes.length; i += 24){
        hourlyByDays.push(hourlyTimes.slice(i, i + 24));
    }

      // find the array for the selected weekday
  const selectedDayData = hourlyByDays.find(
    dayArray => dayArray[0].day.toLowerCase() === weeks
  );

  // if day exists, display the filtered hour block
    if (selectedDayData) {
        const filteredHours = selectedDayData.filter((element, index)=>{
            return index >= 14 && index <= 21;
        });

        filteredHours.forEach((hourData) => {
            const hourBlock = document.createElement("div");
            hourBlock.classList.add("hour-block");

            const iconUrl = `${getIcons()[hourData.code]}`;

            hourBlock.innerHTML = `
                <div class="hourly-con">
                <div class="hour-time">
                    <span><img class="icon-image" src="${iconUrl}"></span>
                    ${hourData.hour}
                </div>
                <div class="hour-temp">${hourData.temperature.toFixed(0)}°C</div>
                </div>
            `;

            container.appendChild(hourBlock);
        });
        
    } else {
        container.innerHTML = `<p>No data for ${weeks}</p>`;
    }
});

getWeather("Nigeria");