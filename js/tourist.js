// tourist.js - trip form and trip list on tourist.html, using the API

const currentUser = getCurrentUser();

const welcome = document.getElementById("welcome");
const tripForm = document.getElementById("trip-form");
const tripMessage = document.getElementById("trip-message");
const tripList = document.getElementById("trip-list");
const emptyState = document.getElementById("empty-state");

if (currentUser) {
  welcome.textContent = `Welcome, ${currentUser.name}`;
  renderTrips();
}

document.getElementById("logout-btn").addEventListener("click", () => {
  logout();
  window.location.href = "index.html";
});

function showTripMessage(text, isError) {
  tripMessage.textContent = text;
  tripMessage.className = isError ? "message error" : "message success";
}

// Number of days from start to end, counting both the first and last day
function countDays(startDate, endDate) {
  const msPerDay = 1000 * 60 * 60 * 24;
  const difference = new Date(endDate) - new Date(startDate);
  return Math.round(difference / msPerDay) + 1;
}

// Create a trip when the form is submitted
tripForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const name = document.getElementById("trip-name").value.trim();
  const destination = document.getElementById("trip-destination").value.trim();
  const startDate = document.getElementById("trip-start").value;
  const endDate = document.getElementById("trip-end").value;

  if (!name || !destination) {
    showTripMessage("Trip name and destination cannot be empty.", true);
    return;
  }
  // Dates are stored as YYYY-MM-DD text, which sorts correctly when compared
  if (endDate < startDate) {
    showTripMessage("End date cannot be before the start date.", true);
    return;
  }

  try {
    await createTrip({ name, destination, startDate, endDate, activities: [] });
    tripForm.reset();
    showTripMessage("Trip created.", false);
    await renderTrips();
  } catch (error) {
    showTripMessage(error.message, true);
  }
});

// Draw the logged-in tourist's trips, loaded from the server
async function renderTrips() {
  let trips;
  try {
    trips = await fetchTrips();
  } catch (error) {
    showTripMessage(error.message, true);
    return;
  }

  tripList.innerHTML = ""; // clear the old list before drawing it again
  emptyState.classList.toggle("hidden", trips.length > 0);

  trips.forEach(trip => {
    const item = document.createElement("li");
    item.className = "trip-card";

    // textContent (not innerHTML) stops typed text from being run as HTML
    const title = document.createElement("h3");
    title.textContent = trip.name;

    const details = document.createElement("p");
    details.textContent = `${trip.destination} | ${trip.startDate} to ${trip.endDate} | ${countDays(trip.startDate, trip.endDate)} day(s)`;

    const link = document.createElement("a");
    link.href = `trip.html?id=${trip.id}`;
    link.textContent = "Open itinerary";

    item.append(title, details, link);
    tripList.appendChild(item);
  });
}