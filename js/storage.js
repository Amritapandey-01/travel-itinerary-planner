// storage.js - keeps only the logged-in user's session in the browser.
// Trips, packages, and profiles live on the server in MongoDB.

// Save the session after login: the token plus the user's details
function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}

// Read the session, or null if nobody is logged in
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

// Log out: remove the session. Data on the server is not affected.
function logout() {
  localStorage.removeItem("currentUser");
}

// Remove data saved by the old localStorage version, including old password hashes.
// This runs on every page load, and does nothing once the keys are gone.
function clearOldLocalData() {
  ["users", "trips", "packages", "guideProfiles"].forEach(key => localStorage.removeItem(key));
}

clearOldLocalData();