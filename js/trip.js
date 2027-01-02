// trip.js - one trip's activities, budget, Maps links, and printing, using the API

const currentUser = getCurrentUser();

const welcome = document.getElementById("welcome");
const notFound = document.getElementById("not-found");
const tripContent = document.getElementById("trip-content");
const tripTitle = document.getElementById("trip-title");
const tripDetails = document.getElementById("trip-details");
const budgetTotal = document.getElementById("budget-total");
const daysContainer = document.getElementById("days");

const activityForm = document.getElementById("activity-form");
const activityFormTitle = document.getElementById("activity-form-title");
const activitySubmit = document.getElementById("activity-submit");
const cancelEditBtn = document.getElementById("cancel-edit");
const activityMessage = document.getElementById("activity-message");
const daySelect = document.getElementById("activity-day");
const printBtn = document.getElementById("print-btn");

// The trip id comes from the link, for example trip.html?id=6b32...
const tripId = new URLSearchParams(window.location.search).get("id");

let trip = null;       // the trip being viewed, loaded from the server
let editingId = null;  // null while adding; the activity's id while editing

if (currentUser) {
  welcome.textContent = `Welcome, ${currentUser.name}`;
  loadTrip();
}

document.getElementById("logout-btn").addEventListener("click", () => {
  logout();
  window.location.href = "index.html";
});

// Open the browser's print dialog. Choose "Save as PDF" as the destination to export.
printBtn.addEventListener("click", () => window.print());

// Load the trip from the server. If it doesn't belong to this user, the server returns 404.
async function loadTrip() {
  try {
    trip = await fetchTrip(tripId);
    tripTitle.textContent = trip.name;
    tripDetails.textContent = `${trip.destination} | ${trip.startDate} to ${trip.endDate} | ${countDays(trip.startDate, trip.endDate)} day(s)`;
    fillDayOptions();
    renderDays();
    showTravelInfo(trip); // weather and currency, from travel-info.js
  } catch (error) {
    notFound.textContent = error.message;
    notFound.classList.remove("hidden");
    tripContent.classList.add("hidden");
  }
}

// Save the whole trip to the server. Every add, edit, and delete goes through this.
async function persistTrip() {
  trip = await saveTripChanges(trip.id, {
    name: trip.name,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    activities: trip.activities
  });
}

// Add or save an activity when the form is submitted
activityForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const title = document.getElementById("activity-title").value.trim();
  const dayNumber = Number(daySelect.value);
  const time = document.getElementById("activity-time").value;
  const location = document.getElementById("activity-location").value.trim();
  const cost = Number(document.getElementById("activity-cost").value) || 0;
  const notes = document.getElementById("activity-notes").value.trim();

  if (!title) {
    showActivityMessage("Please give the activity a title.", true);
    return;
  }
  if (cost < 0) {
    showActivityMessage("Cost cannot be negative.", true);
    return;
  }

  const wasEditing = editingId !== null;

  if (wasEditing) {
    // Replace the activity being edited, keeping its id
    trip.activities = trip.activities.map(activity =>
      activity.id === editingId
        ? { ...activity, title, dayNumber, time, location, cost, notes }
        : activity
    );
  } else {
    // A temporary id is enough here. The server gives the activity a real id when it saves.
    trip.activities.push({ id: "new", title, dayNumber, time, location, cost, notes });
  }

  try {
    await persistTrip();
    resetActivityForm();
    showActivityMessage(wasEditing ? "Activity updated." : "Activity added.", false);
    renderDays();
  } catch (error) {
    showActivityMessage(error.message, true);
    await loadTrip(); // reload from the server so the screen matches the saved data
  }
});

// Leave edit mode without saving
cancelEditBtn.addEventListener("click", () => {
  resetActivityForm();
  showActivityMessage("", false);
});

function showActivityMessage(text, isError) {
  activityMessage.textContent = text;
  activityMessage.className = isError ? "message error" : "message success";
}

// Number of days from start to end, counting both the first and last day
function countDays(startDate, endDate) {
  const msPerDay = 1000 * 60 * 60 * 24;
  const difference = new Date(endDate) - new Date(startDate);
  return Math.round(difference / msPerDay) + 1;
}

// Readable date for a day number, for example "Wed, 20 Jan 2027"
function formatDay(dayNumber) {
  const [year, month, day] = trip.startDate.split("-").map(Number);
  // Build the date from its parts so the browser doesn't shift it by a timezone
  const date = new Date(year, month - 1, day + dayNumber - 1);
  return date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

// Fill the Day dropdown with one option per day of the trip
function fillDayOptions() {
  daySelect.innerHTML = "";
  const dayCount = countDays(trip.startDate, trip.endDate);
  for (let day = 1; day <= dayCount; day++) {
    const option = document.createElement("option");
    option.value = day;
    option.textContent = `Day ${day} (${formatDay(day)})`;
    daySelect.appendChild(option);
  }
}

// Fill the form with an existing activity so the user can change it
function startEdit(activity) {
  editingId = activity.id;
  document.getElementById("activity-title").value = activity.title;
  daySelect.value = activity.dayNumber;
  document.getElementById("activity-time").value = activity.time;
  document.getElementById("activity-location").value = activity.location;
  document.getElementById("activity-cost").value = activity.cost;
  document.getElementById("activity-notes").value = activity.notes;

  activityFormTitle.textContent = "Edit activity";
  activitySubmit.textContent = "Save changes";
  cancelEditBtn.classList.remove("hidden");
  activityForm.scrollIntoView({ behavior: "smooth" });
  document.getElementById("activity-title").focus();
}

function resetActivityForm() {
  activityForm.reset();
  editingId = null;
  activityFormTitle.textContent = "Add an activity";
  activitySubmit.textContent = "Add activity";
  cancelEditBtn.classList.add("hidden");
}

async function deleteActivity(activityId) {
  if (!confirm("Delete this activity?")) {
    return;
  }
  trip.activities = trip.activities.filter(activity => activity.id !== activityId);
  if (editingId === activityId) {
    resetActivityForm();
  }
  try {
    await persistTrip();
    renderDays();
  } catch (error) {
    showActivityMessage(error.message, true);
    await loadTrip();
  }
}

// Link to a Google Maps search for the activity. Needs no API key.
function createMapLink(activity) {
  // Use the location if it's filled in, otherwise the activity title, plus the destination
  const place = activity.location || activity.title;
  const query = encodeURIComponent(`${place} ${trip.destination}`);

  const link = document.createElement("a");
  link.href = `https://www.google.com/maps/search/?api=1&query=${query}`;
  link.target = "_blank"; // open in a new tab
  link.rel = "noopener";  // stop the new tab from controlling this page
  link.textContent = "Open in Google Maps";
  link.className = "map-link no-print";
  return link;
}

// Draw one card for an activity, with a Maps link and Edit and Delete buttons
function createActivityCard(activity) {
  const card = document.createElement("div");
  card.className = "trip-card";

  // textContent (not innerHTML) stops typed text from being run as HTML
  const title = document.createElement("h3");
  title.textContent = activity.time ? `${activity.time} - ${activity.title}` : activity.title;

  const details = document.createElement("p");
  details.textContent = `${activity.location || "No location"} | ₹${activity.cost.toLocaleString("en-IN")}`;

  card.append(title, details, createMapLink(activity));

  if (activity.notes) {
    const notes = document.createElement("p");
    notes.textContent = `Notes: ${activity.notes}`;
    card.appendChild(notes);
  }

  const buttons = document.createElement("div");
  buttons.className = "button-row no-print";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => startEdit(activity));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "secondary";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => deleteActivity(activity.id));

  buttons.append(editBtn, deleteBtn);
  card.appendChild(buttons);
  return card;
}

// Draw every day of the trip, with its activities, subtotal, and the total budget
function renderDays() {
  daysContainer.innerHTML = ""; // clear the old view before drawing it again

  const total = trip.activities.reduce((sum, activity) => sum + activity.cost, 0);
  budgetTotal.textContent = `Total budget: ₹${total.toLocaleString("en-IN")}`;

  const dayCount = countDays(trip.startDate, trip.endDate);
  for (let day = 1; day <= dayCount; day++) {
    // Sort by time, and put activities with no time at the end of the day
    const dayActivities = trip.activities
      .filter(activity => activity.dayNumber === day)
      .sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));

    const daySubtotal = dayActivities.reduce((sum, activity) => sum + activity.cost, 0);

    const block = document.createElement("div");
    block.className = "day-block";

    const heading = document.createElement("h4");
    heading.textContent = `Day ${day}: ${formatDay(day)} | ₹${daySubtotal.toLocaleString("en-IN")}`;
    block.appendChild(heading);

    if (dayActivities.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No activities yet.";
      block.appendChild(empty);
    }

    dayActivities.forEach(activity => {
      block.appendChild(createActivityCard(activity));
    });

    daysContainer.appendChild(block);
  }
}