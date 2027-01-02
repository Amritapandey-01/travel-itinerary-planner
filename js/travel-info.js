// travel-info.js - weather, sunrise and sunset, and currency conversion for a trip.
// Both services are free and need no API key.

const FORECAST_DAYS = 16; // the free forecast covers 16 days ahead
const CURRENCY_CHOICES = ["USD", "EUR", "GBP", "AED", "THB", "JPY"];
const rateCache = {};  // remembers each exchange rate, so the page doesn't ask twice
const placeCache = {}; // remembers each destination's coordinates, so they aren't looked up twice

// Weather codes from Open-Meteo (the WMO standard), with labels and icons for day and night
const WEATHER_GROUPS = [
  { codes: [0], day: "Sunny", night: "Clear", icon: "☀️", nightIcon: "🌙" },
  { codes: [1], day: "Mostly sunny", night: "Mostly clear", icon: "🌤️", nightIcon: "🌙" },
  { codes: [2], day: "Partly cloudy", night: "Partly cloudy", icon: "⛅", nightIcon: "☁️" },
  { codes: [3], day: "Cloudy", night: "Cloudy", icon: "☁️", nightIcon: "☁️" },
  { codes: [45, 48], day: "Foggy", night: "Foggy", icon: "🌫️", nightIcon: "🌫️" },
  { codes: [51, 53, 55, 56, 57], day: "Drizzle", night: "Drizzle", icon: "🌦️", nightIcon: "🌦️" },
  { codes: [61, 63, 65, 66, 67, 80, 81, 82], day: "Rainy", night: "Rainy", icon: "🌧️", nightIcon: "🌧️" },
  { codes: [71, 73, 75, 77, 85, 86], day: "Snowy", night: "Snowy", icon: "❄️", nightIcon: "❄️" },
  { codes: [95, 96, 99], day: "Thunderstorm", night: "Thunderstorm", icon: "⛈️", nightIcon: "⛈️" }
];

// Show the weather and the budget conversion. trip.js calls this after the trip loads.
function showTravelInfo(trip) {
  const total = trip.activities.reduce((sum, activity) => sum + (activity.cost || 0), 0);
  renderCurrency(total);
  renderWeather(trip);
  renderTopWeather(trip);
}

// Turn "Goa, India" into coordinates. Only a place whose name matches the first word exactly
// is accepted, and the country or state after the comma picks between matches with that name.
// If nothing matches exactly, show an error rather than a different place.
async function findPlace(destination) {
  if (placeCache[destination]) return placeCache[destination];

  const parts = destination.split(",").map(part => part.trim()).filter(Boolean);
  const name = parts[0] || "";
  const wantedText = parts.slice(1).map(part => part.toLowerCase());

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=10`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not look up the destination for weather.");
  const data = await response.json();
  const results = data.results || [];

  const nameLower = name.toLowerCase();
  const sameName = results.filter(place => (place.name || "").toLowerCase() === nameLower);

  const mentionedInDestination = place => {
    const country = (place.country || "").toLowerCase();
    const region = (place.admin1 || "").toLowerCase();
    return wantedText.some(text => text === country || text === region);
  };

  const best = sameName.find(mentionedInDestination) || sameName[0];
  if (!best) {
    throw new Error(`Could not find "${destination}" for the weather. Check the spelling, for example "Goa, India".`);
  }

  placeCache[destination] = best;
  return best;
}

// Describe a weather code in words and an icon, using day or night wording
function describeWeather(code, isDay) {
  const group = WEATHER_GROUPS.find(item => item.codes.includes(code));
  if (!group) return { label: "Unknown", icon: "🌡️" };
  return isDay
    ? { label: group.day, icon: group.icon }
    : { label: group.night, icon: group.nightIcon };
}

// Open-Meteo returns local times like "2027-01-02T06:58". Show them as "6:58 AM".
function formatClock(localTime) {
  const [hours, minutes] = localTime.slice(11, 16).split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

// The small widget at the top right of the trip page: the city's current weather,
// plus sunrise and sunset in that city's local time
async function renderTopWeather(trip) {
  const widget = document.getElementById("weather-widget");
  if (!widget) return; // this page has no widget

  widget.classList.remove("hidden");
  widget.textContent = "Loading weather...";

  try {
    const place = await findPlace(trip.destination);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,weather_code,is_day&daily=sunrise,sunset&timezone=auto&forecast_days=1`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Weather unavailable.");
    const data = await response.json();

    const now = data.current;
    const sky = describeWeather(now.weather_code, now.is_day === 1);

    widget.replaceChildren();

    const main = document.createElement("div");
    main.className = "weather-now";
    const icon = document.createElement("span");
    icon.className = "weather-icon";
    icon.textContent = sky.icon;
    main.append(icon, `${place.name}: ${Math.round(now.temperature_2m)}°C, ${sky.label}`);

    const sun = document.createElement("div");
    sun.className = "weather-sun";
    sun.textContent = `Sunrise ${formatClock(data.daily.sunrise[0])} · Sunset ${formatClock(data.daily.sunset[0])}`;

    // Open-Meteo requires a link to its site next to the location
    const credit = document.createElement("div");
    credit.className = "weather-sun";
    const link = document.createElement("a");
    link.href = "https://open-meteo.com/";
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Weather data by Open-Meteo.com";
    credit.appendChild(link);

    widget.append(main, sun, credit);
  } catch (error) {
    widget.classList.add("hidden"); // hide the widget quietly if the weather can't load
  }
}

// Dates arrive as YYYY-MM-DD text. Build a readable label from the parts.
function formatShortDate(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

// Show the forecast for the days of the trip that the forecast covers
async function renderWeather(trip) {
  const box = document.getElementById("weather-box");
  box.replaceChildren();
  const loading = document.createElement("p");
  loading.textContent = "Loading weather...";
  box.appendChild(loading);

  try {
    const place = await findPlace(trip.destination);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=${FORECAST_DAYS}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Could not load the weather forecast.");
    const daily = (await response.json()).daily;

    box.replaceChildren();

    const heading = document.createElement("p");
    heading.className = "weather-place";
    heading.append(`Forecast for ${place.name}${place.country ? ", " + place.country : ""}. Weather data by `);
    const credit = document.createElement("a");
    credit.href = "https://open-meteo.com/";
    credit.target = "_blank";
    credit.rel = "noopener";
    credit.textContent = "Open-Meteo.com";
    heading.appendChild(credit);
    box.appendChild(heading);

    const lastForecastDay = daily.time[daily.time.length - 1];
    if (trip.startDate > lastForecastDay) {
      const note = document.createElement("p");
      note.className = "empty-state";
      note.textContent = "The forecast opens 16 days before the trip starts. Check back closer to your trip.";
      box.appendChild(note);
      return;
    }

    daily.time.forEach((day, i) => {
      if (day < trip.startDate || day > trip.endDate) return;
      const row = document.createElement("p");
      row.className = "weather-row";
      const rain = daily.precipitation_probability_max[i] ?? "n/a";
      row.textContent =
        `${formatShortDate(day)}: ${Math.round(daily.temperature_2m_min[i])}°C to ` +
        `${Math.round(daily.temperature_2m_max[i])}°C, ${rain}% chance of rain`;
      box.appendChild(row);
    });
  } catch (error) {
    box.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = error.message;
    box.appendChild(message);
  }
}

// Get how many units of the "to" currency one unit of "from" buys, from Frankfurter
async function getRate(from, to) {
  const key = `${from}-${to}`;
  if (rateCache[key]) return rateCache[key];

  const response = await fetch(`https://api.frankfurter.dev/v2/rate/${from}/${to}`);
  if (!response.ok) throw new Error("Could not load the exchange rate.");
  const data = await response.json();
  const rate = data.rate ?? (Array.isArray(data) ? data[0]?.rate : undefined);
  if (typeof rate !== "number") throw new Error("Unexpected exchange rate response.");

  rateCache[key] = rate;
  return rate;
}

// Convert the trip's budget from rupees into the currency the user picks
function renderCurrency(totalINR) {
  const box = document.getElementById("currency-box");
  box.replaceChildren();

  const label = document.createElement("p");
  label.textContent = "Budget in another currency (live rate):";

  const select = document.createElement("select");
  CURRENCY_CHOICES.forEach(code => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = code;
    select.appendChild(option);
  });

  const result = document.createElement("p");
  result.className = "weather-row";

  const update = async () => {
    result.textContent = "Loading rate...";
    try {
      const rate = await getRate("INR", select.value);
      const converted = (totalINR * rate).toLocaleString("en-US", { maximumFractionDigits: 2 });
      result.textContent = `₹${totalINR.toLocaleString("en-IN")} is about ${converted} ${select.value}`;
    } catch (error) {
      result.textContent = error.message;
    }
  };

  select.addEventListener("change", update);
  box.append(label, select, result);
  update();

  const credit = document.createElement("p");
  credit.className = "empty-state";
  credit.textContent = "Exchange rates from Frankfurter (frankfurter.dev), based on European Central Bank data.";
  box.appendChild(credit);
}