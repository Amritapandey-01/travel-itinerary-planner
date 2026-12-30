// guide.js - dashboard stats and profile form on guide.html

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

// Find this guide's saved profile, if any
function findMyProfile() {
  return getGuideProfiles().find(profile => profile.ownerEmail === currentUser.email);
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

// On page load, fill the form and show the saved profile
function loadProfile() {
  const profile = findMyProfile();
  if (profile) {
    document.getElementById("profile-name").value = profile.name;
    document.getElementById("profile-city").value = profile.city;
    document.getElementById("profile-languages").value = profile.languages.join(", ");
    document.getElementById("profile-phone").value = profile.phone;
    showProfile(profile);
  }
  updateProfileStatus(profile);
}

profileForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const name = document.getElementById("profile-name").value.trim();
  const city = document.getElementById("profile-city").value.trim();
  const languages = parseLanguages(document.getElementById("profile-languages").value);
  const phone = document.getElementById("profile-phone").value.trim();

  if (!name || !city || languages.length === 0) {
    showProfileMessage("Name, city, and at least one language are required.", true);
    return;
  }

  // Keep every other guide's profile, and replace this guide's profile with the new one
  const otherProfiles = getGuideProfiles().filter(profile => profile.ownerEmail !== currentUser.email);
  const profile = {
    ownerEmail: currentUser.email,
    name,
    city,
    languages,
    phone,
    email: currentUser.email
  };
  saveGuideProfiles([...otherProfiles, profile]);

  showProfileMessage("Profile saved.", false);
  showProfile(profile);
  updateProfileStatus(profile);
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