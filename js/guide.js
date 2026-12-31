// guide.js - dashboard stats and profile form on guide.html, using the API

const currentUser = getCurrentUser();

const welcome = document.getElementById("welcome");
const profileForm = document.getElementById("profile-form");
const profileMessage = document.getElementById("profile-message");
const profileView = document.getElementById("profile-view");
const emptyProfile = document.getElementById("empty-profile");
const formTitle = document.getElementById("form-title");
const profileStatus = document.getElementById("profile-status");

// If the guard redirected the user, currentUser is null, so skip the page code
if (currentUser) {
  welcome.textContent = `Welcome, ${currentUser.name}`;
  document.getElementById("profile-name").value = currentUser.name;
  document.getElementById("profile-email").value = currentUser.email;
  loadProfile();
  renderStats();
}

document.getElementById("logout-btn").addEventListener("click", () => {
  logout();
  window.location.href = "index.html";
});

function showProfileMessage(text, isError) {
  profileMessage.textContent = text;
  profileMessage.className = isError ? "message error" : "message success";
}

// Split "English, Hindi" into ["English", "Hindi"], ignoring extra commas and spaces
function parseLanguages(text) {
  return text
    .split(",")
    .map(language => language.trim())
    .filter(language => language !== "");
}

// Count this guide's packages, and how many are published. Loaded from the server.
async function renderStats() {
  try {
    const myPackages = await fetchMyPackages();
    const publishedCount = myPackages.filter(pkg => pkg.published).length;

    document.getElementById("stat-packages").textContent = myPackages.length;
    document.getElementById("stat-published").textContent = publishedCount;
    document.getElementById("stat-drafts").textContent = myPackages.length - publishedCount;
  } catch (error) {
    showProfileMessage(error.message, true);
  }
}

// Tell the guide whether their profile is saved
function updateProfileStatus(profile) {
  profileStatus.textContent = profile
    ? "Your profile is saved."
    : "Your profile is incomplete. Add your details in the form below.";
}

// Fill the form with a saved profile
function fillForm(profile) {
  document.getElementById("profile-name").value = profile.name;
  document.getElementById("profile-city").value = profile.city;
  document.getElementById("profile-languages").value = profile.languages.join(", ");
  document.getElementById("profile-phone").value = profile.phone || "";
}

// On page load, load the profile from the server and show it
async function loadProfile() {
  try {
    const profile = await fetchGuideProfile();
    if (profile) {
      fillForm(profile);
      showProfile(profile);
    }
    updateProfileStatus(profile);
  } catch (error) {
    showProfileMessage(error.message, true);
  }
}

// Save the profile to the server when the form is submitted
profileForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const name = document.getElementById("profile-name").value.trim();
  const city = document.getElementById("profile-city").value.trim();
  const languages = parseLanguages(document.getElementById("profile-languages").value);
  const phone = document.getElementById("profile-phone").value.trim();

  if (!name || !city || languages.length === 0) {
    showProfileMessage("Name, city, and at least one language are required.", true);
    return;
  }

  try {
    const profile = await saveGuideProfile({ name, city, languages, phone });
    showProfileMessage("Profile saved.", false);
    showProfile(profile);
    updateProfileStatus(profile);
  } catch (error) {
    showProfileMessage(error.message, true);
  }
});

// Draw the saved profile below the form
function showProfile(profile) {
  profileView.innerHTML = ""; // clear the old card before drawing the new one
  emptyProfile.classList.add("hidden");
  formTitle.textContent = "Edit your profile";

  const card = document.createElement("div");
  card.className = "trip-card";

  // textContent (not innerHTML) stops typed text from being run as HTML
  const title = document.createElement("h3");
  title.textContent = profile.name;

  const details = document.createElement("p");
  details.textContent = `${profile.city} | Languages: ${profile.languages.join(", ")}`;

  const contact = document.createElement("p");
  contact.textContent = `Phone: ${profile.phone || "not added"} | Email: ${profile.email}`;

  card.append(title, details, contact);
  profileView.appendChild(card);
}