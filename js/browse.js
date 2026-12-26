// browse.js - tourists browse published guide packages and copy one into their trips

const currentUser = getCurrentUser();

const welcome = document.getElementById("welcome");
const filterInput = document.getElementById("filter-destination");
const browseMessage = document.getElementById("browse-message");
const packageList = document.getElementById("package-list");
const emptyState = document.getElementById("empty-state");

// If the guard redirected the user, currentUser is null, so skip the page code
if (currentUser) {
  welcome.textContent = `Welcome, ${currentUser.name}`;
  renderPackages();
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

// Only published packages whose destination matches the filter
function getVisiblePackages() {
  const search = filterInput.value.trim().toLowerCase();
  return getPackages()
    .filter(pkg => pkg.published)
    .filter(pkg => pkg.destination.toLowerCase().includes(search));
}

// Copy a package into this tourist's trips. The copy gets new ids,
// so changing it never changes the guide's original package.
function useItinerary(pkg, startDate) {
  const now = Date.now();
  const trip = {
    id: now.toString(),
    ownerEmail: currentUser.email,
    name: pkg.title,
    destination: pkg.destination,
    startDate,
    endDate: calculateEndDate(startDate, pkg.days),
    sourcePackageId: pkg.id,
    activities: pkg.activities.map((activity, index) => ({
      ...activity,
      id: `${now}-${index}`
    }))
  };

  const trips = getTrips();
  trips.push(trip);
  saveTrips(trips);

  // Open the new trip so the tourist can see it right away
  window.location.href = `trip.html?id=${trip.id}`;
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