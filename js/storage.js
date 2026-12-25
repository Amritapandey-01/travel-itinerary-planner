// storage.js - the only file that reads and writes localStorage

function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function logout() {
  localStorage.removeItem("currentUser");
}

// Trips: one array holding every tourist's trips.
// Each trip has an ownerEmail, so each tourist sees only their own.
function getTrips() {
  return JSON.parse(localStorage.getItem("trips")) || [];
}

function saveTrips(trips) {
  localStorage.setItem("trips", JSON.stringify(trips));
}