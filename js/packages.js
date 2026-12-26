// packages.js - create, list, publish, and unpublish tour packages on packages.html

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
    guideName: currentUser.name,
    title,
    destination,
    days,
    price,
    activities: [],
    published: false // packages start as drafts
  });
  savePackages(packages);

  packageForm.reset();
  showPackageMessage("Package created. Open it to add activities.", false);
  renderPackages();
});

// Publish or unpublish a package. Tourists see only published packages.
function togglePublished(packageId) {
  const pkg = getPackageById(packageId);
  if (!pkg || pkg.ownerEmail !== currentUser.email) {
    return;
  }

  // A package with no activities would show tourists nothing useful
  if (!pkg.published && pkg.activities.length === 0) {
    showPackageMessage("Add at least one activity before publishing.", true);
    return;
  }

  pkg.published = !pkg.published;
  updatePackage(pkg);
  showPackageMessage(
    pkg.published ? "Package published. Tourists can now see it." : "Package unpublished. Tourists can no longer see it.",
    false
  );
  renderPackages();
}

// Draw the guide's packages, with status, edit link, and publish button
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

    const buttons = document.createElement("div");
    buttons.className = "button-row";

    const editLink = document.createElement("a");
    editLink.href = `package.html?id=${pkg.id}`;
    editLink.textContent = "Edit itinerary";

    const publishBtn = document.createElement("button");
    publishBtn.type = "button";
    publishBtn.textContent = pkg.published ? "Unpublish" : "Publish";
    publishBtn.addEventListener("click", () => togglePublished(pkg.id));

    buttons.append(editLink, publishBtn);
    item.append(title, details, buttons);
    packageList.appendChild(item);
  });
}