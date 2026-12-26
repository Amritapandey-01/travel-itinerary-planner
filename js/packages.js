// packages.js - create and list tour packages on packages.html

const currentUser = getCurrentUser();

const welcome = document.getElementById("welcome");
const packageForm = document.getElementById("package-form");
const packageMessage = document.getElementById("package-message");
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

function showPackageMessage(text, isError) {
  packageMessage.textContent = text;
  packageMessage.className = isError ? "message error" : "message success";
}

// Create a package when the form is submitted
packageForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const title = document.getElementById("package-title").value.trim();
  const destination = document.getElementById("package-destination").value.trim();
  const days = Number(document.getElementById("package-days").value);
  const price = Number(document.getElementById("package-price").value);

  if (!title || !destination) {
    showPackageMessage("Title and destination cannot be empty.", true);
    return;
  }
  if (!Number.isInteger(days) || days < 1 || days > 30) {
    showPackageMessage("Duration must be a whole number of days from 1 to 30.", true);
    return;
  }
  if (price < 0) {
    showPackageMessage("Price cannot be negative.", true);
    return;
  }

  const packages = getPackages();
  packages.push({
    id: Date.now().toString(),
    ownerEmail: currentUser.email,
    title,
    destination,
    days,
    price,
    activities: [],
    published: false // Phase 3 adds the publish button
  });
  savePackages(packages);

  packageForm.reset();
  showPackageMessage("Package created. Open it to add activities.", false);
  renderPackages();
});

// Draw the guide's packages
function renderPackages() {
  const myPackages = getPackages().filter(pkg => pkg.ownerEmail === currentUser.email);

  packageList.innerHTML = ""; // clear the old list before drawing it again
  emptyState.classList.toggle("hidden", myPackages.length > 0);

  myPackages.forEach(pkg => {
    const item = document.createElement("li");
    item.className = "trip-card";

    // textContent (not innerHTML) stops typed text from being run as HTML
    const title = document.createElement("h3");
    title.textContent = pkg.title;

    const details = document.createElement("p");
    details.textContent = `${pkg.destination} | ${pkg.days} day(s) | ₹${pkg.price.toLocaleString("en-IN")} per person | ${pkg.published ? "Published" : "Draft"}`;

    const link = document.createElement("a");
    link.href = `package.html?id=${pkg.id}`;
    link.textContent = "Edit itinerary";

    item.append(title, details, link);
    packageList.appendChild(item);
  });
}