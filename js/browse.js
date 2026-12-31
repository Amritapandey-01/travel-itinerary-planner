// browse.js - tourists browse published guide packages and copy one into their trips, using the API

const currentUser = getCurrentUser();

const welcome = document.getElementById("welcome");
const filterInput = document.getElementById("filter-destination");
const browseMessage = document.getElementById("browse-message");
const packageList = document.getElementById("package-list");
const emptyState = document.getElementById("empty-state");

let publishedPackages = []; // loaded once from the server, then filtered on this page

if (currentUser) {
  welcome.textContent = `Welcome, ${currentUser.name}`;
  loadPackages();
}

document.getElementById("logout-btn").addEventListener("click", () => {
  logout();
  window.location.href = "index.html";
});

// Redraw the list every time the filter changes
filterInput.addEventListener("input", renderPackages);

function showBrowseMessage(text, isError) {
  browseMessage.textContent = text;
  browseMessage.className = isError ? "message error" : "message success";
}

// Format a Date as YYYY-MM-DD, the same format the date inputs use
function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Work out the end date. Day 1 is the start date, so add days - 1.
function calculateEndDate(startDate, days) {
  const [year, month, day] = startDate.split("-").map(Number);
  return toDateString(new Date(year, month - 1, day + days - 1));
}

// Load every published package from the server
async function loadPackages() {
  try {
    publishedPackages = await fetchPublishedPackages();
    renderPackages();
  } catch (error) {
    showBrowseMessage(error.message, true);
  }
}

// Show only the packages whose destination matches the filter
function getVisiblePackages() {
  const search = filterInput.value.trim().toLowerCase();
  return publishedPackages.filter(pkg => pkg.destination.toLowerCase().includes(search));
}

// Copy a package into this tourist's trips through the API. The copied activities
// leave out their ids, so the server gives the copy its own ids. Changing the copy
// never changes the guide's original package.
async function useItinerary(pkg, startDate) {
  const copiedActivities = pkg.activities.map(activity => ({
    title: activity.title,
    dayNumber: activity.dayNumber,
    time: activity.time,
    location: activity.location,
    cost: activity.cost,
    notes: activity.notes
  }));

  try {
    const trip = await createTrip({
      name: pkg.title,
      destination: pkg.destination,
      startDate,
      endDate: calculateEndDate(startDate, pkg.days),
      activities: copiedActivities
    });
    // Open the new trip so the tourist can see it right away
    window.location.href = `trip.html?id=${trip.id}`;
  } catch (error) {
    showBrowseMessage(error.message, true);
  }
}

// Draw the published packages, each with a start date picker and a copy button
function renderPackages() {
  const packages = getVisiblePackages();

  packageList.innerHTML = ""; // clear the old list before drawing it again
  emptyState.classList.toggle("hidden", packages.length > 0);

  packages.forEach(pkg => {
    const item = document.createElement("li");
    item.className = "trip-card";

    // textContent (not innerHTML) stops typed text from being run as HTML
    const title = document.createElement("h3");
    title.textContent = pkg.title;

    const details = document.createElement("p");
    details.textContent = `${pkg.destination} | ${pkg.days} day(s) | ₹${pkg.price.toLocaleString("en-IN")} per person | Guide: ${pkg.guideName || "Local guide"}`;

    const dateLabel = document.createElement("label");
    dateLabel.textContent = "Start date";
    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.min = toDateString(new Date()); // no past start dates in the picker
    dateLabel.appendChild(dateInput);

    const useBtn = document.createElement("button");
    useBtn.type = "button";
    useBtn.textContent = "Use this itinerary";
    useBtn.addEventListener("click", () => {
      if (!dateInput.value) {
        showBrowseMessage("Choose a start date first.", true);
        return;
      }
      useItinerary(pkg, dateInput.value);
    });

    const buttons = document.createElement("div");
    buttons.className = "button-row";
    buttons.appendChild(useBtn);

    item.append(title, details, dateLabel, buttons);
    packageList.appendChild(item);
  });
}