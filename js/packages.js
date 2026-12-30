// packages.js - the guide's package list, create form, and publish button, using the API

const currentUser = getCurrentUser();

const welcome = document.getElementById("welcome");
const packageForm = document.getElementById("package-form");
const packageMessage = document.getElementById("package-message");
const packageList = document.getElementById("package-list");
const emptyState = document.getElementById("empty-state");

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

// Create a draft package when the form is submitted
packageForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const title = document.getElementById("package-title").value.trim();
  const destination = document.getElementById("package-destination").value.trim();
  const days = Number(document.getElementById("package-days").value);
  const price = Number(document.getElementById("package-price").value);

  // The server repeats these checks. This gives quicker feedback.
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

  try {
    await createPackage({ title, destination, days, price, activities: [] });
    packageForm.reset();
    showPackageMessage("Package created. Open it to add activities.", false);
    await renderPackages();
  } catch (error) {
    showPackageMessage(error.message, true);
  }
});

// Publish or unpublish. The server refuses to publish a package with no activities.
async function togglePublished(pkg) {
  const nowPublished = !pkg.published;
  try {
    await savePackageChanges(pkg.id, { ...pkg, published: nowPublished });
    showPackageMessage(
      nowPublished ? "Package published. Tourists can now see it." : "Package unpublished. Tourists can no longer see it.",
      false
    );
    await renderPackages();
  } catch (error) {
    showPackageMessage(error.message, true);
  }
}

// Draw the guide's packages, loaded from the server
async function renderPackages() {
  let packages;
  try {
    packages = await fetchMyPackages();
  } catch (error) {
    showPackageMessage(error.message, true);
    return;
  }

  packageList.innerHTML = ""; // clear the old list before drawing it again
  emptyState.classList.toggle("hidden", packages.length > 0);

  packages.forEach(pkg => {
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
    publishBtn.addEventListener("click", () => togglePublished(pkg));

    buttons.append(editLink, publishBtn);
    item.append(title, details, buttons);
    packageList.appendChild(item);
  });
}