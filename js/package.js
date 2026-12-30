// package.js - one package's activities and price summary, using the API

const currentUser = getCurrentUser();

const welcome = document.getElementById("welcome");
const notFound = document.getElementById("not-found");
const packageContent = document.getElementById("package-content");
const packageTitle = document.getElementById("package-title");
const packageDetails = document.getElementById("package-details");
const priceSummary = document.getElementById("price-summary");
const daysContainer = document.getElementById("days");

const activityForm = document.getElementById("activity-form");
const activityFormTitle = document.getElementById("activity-form-title");
const activitySubmit = document.getElementById("activity-submit");
const cancelEditBtn = document.getElementById("cancel-edit");
const activityMessage = document.getElementById("activity-message");
const daySelect = document.getElementById("activity-day");

// The package id comes from the link, for example package.html?id=6b32...
const packageId = new URLSearchParams(window.location.search).get("id");

let pkg = null;        // the package being edited, loaded from the server
let editingId = null;  // null while adding; the activity's id while editing

if (currentUser) {
  welcome.textContent = `Welcome, ${currentUser.name}`;
  loadPackage();
}

document.getElementById("logout-btn").addEventListener("click", () => {
  logout();
  window.location.href = "index.html";
});

function showActivityMessage(text, isError) {
  activityMessage.textContent = text;
  activityMessage.className = isError ? "message error" : "message success";
}

// Load the package from the server. If the guide doesn't own it, the server returns 404.
async function loadPackage() {
  try {
    pkg = await fetchPackage(packageId);
    packageTitle.textContent = pkg.title;
    packageDetails.textContent = `${pkg.destination} | ${pkg.days} day(s)`;
    fillDayOptions();
    renderDays();
  } catch (error) {
    notFound.textContent = error.message;
    notFound.classList.remove("hidden");
    packageContent.classList.add("hidden");
  }
}

// Save the whole package to the server. Every add, edit, and delete goes through this.
async function persistPackage() {
  pkg = await savePackageChanges(pkg.id, {
    title: pkg.title,
    destination: pkg.destination,
    days: pkg.days,
    price: pkg.price,
    published: pkg.published,
    activities: pkg.activities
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
    pkg.activities = pkg.activities.map(activity =>
      activity.id === editingId
        ? { ...activity, title, dayNumber, time, location, cost, notes }
        : activity
    );
  } else {
    // A temporary id is enough. The server gives the activity a real id when it saves.
    pkg.activities.push({ id: "new", title, dayNumber, time, location, cost, notes });
  }

  try {
    await persistPackage();
    resetActivityForm();
    showActivityMessage(wasEditing ? "Activity updated." : "Activity added.", false);
    renderDays();
  } catch (error) {
    showActivityMessage(error.message, true);
    await loadPackage(); // reload so the screen matches the saved data
  }
});

// Leave edit mode without saving
cancelEditBtn.addEventListener("click", () => {
  resetActivityForm();
  showActivityMessage("", false);
});

// Fill the Day dropdown with one option per day in the package
function fillDayOptions() {
  daySelect.innerHTML = "";
  for (let day = 1; day <= pkg.days; day++) {
    const option = document.createElement("option");
    option.value = day;
    option.textContent = `Day ${day}`;
    daySelect.appendChild(option);
  }
}

// Fill the form with an existing activity so the guide can change it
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
  pkg.activities = pkg.activities.filter(activity => activity.id !== activityId);
  if (editingId === activityId) {
    resetActivityForm();
  }
  try {
    await persistPackage();
    renderDays();
  } catch (error) {
    // A published package must keep at least one activity, so the server may refuse this
    showActivityMessage(error.message, true);
    await loadPackage();
  }
}

// Draw one card for an activity, with Edit and Delete buttons
function createActivityCard(activity) {
  const card = document.createElement("div");
  card.className = "trip-card";

  // textContent (not innerHTML) stops typed text from being run as HTML
  const title = document.createElement("h3");
  title.textContent = activity.time ? `${activity.time} - ${activity.title}` : activity.title;

  const details = document.createElement("p");
  details.textContent = `${activity.location || "No location"} | ₹${activity.cost.toLocaleString("en-IN")}`;

  card.append(title, details);

  if (activity.notes) {
    const notes = document.createElement("p");
    notes.textContent = `Notes: ${activity.notes}`;
    card.appendChild(notes);
  }

  const buttons = document.createElement("div");
  buttons.className = "button-row";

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

// Show the activity total next to the price the guide charges, so they can check their margin
function renderPriceSummary() {
  const activityTotal = pkg.activities.reduce((sum, activity) => sum + activity.cost, 0);
  priceSummary.textContent = `Price per person: ₹${pkg.price.toLocaleString("en-IN")} | Activities cost: ₹${activityTotal.toLocaleString("en-IN")}`;
}

// Draw every day of the package, with its activities and subtotal
function renderDays() {
  daysContainer.innerHTML = ""; // clear the old view before drawing it again
  renderPriceSummary();

  for (let day = 1; day <= pkg.days; day++) {
    // Sort by time, and put activities with no time at the end of the day
    const dayActivities = pkg.activities
      .filter(activity => activity.dayNumber === day)
      .sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));

    const daySubtotal = dayActivities.reduce((sum, activity) => sum + activity.cost, 0);

    const block = document.createElement("div");
    block.className = "day-block";

    const heading = document.createElement("h4");
    heading.textContent = `Day ${day} | ₹${daySubtotal.toLocaleString("en-IN")}`;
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