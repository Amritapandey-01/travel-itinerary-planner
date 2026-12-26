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
// Guide profiles: one array holding every guide's profile.
// Each profile has an ownerEmail, so each guide sees only their own.
function getGuideProfiles() {
  return JSON.parse(localStorage.getItem("guideProfiles")) || [];
}

function saveGuideProfiles(profiles) {
  localStorage.setItem("guideProfiles", JSON.stringify(profiles));
}
// Find one trip by its id
function getTripById(tripId) {
  return getTrips().find(trip => trip.id === tripId);
}

// Save a changed trip by replacing the old copy that has the same id
function updateTrip(updatedTrip) {
  const trips = getTrips().map(trip => trip.id === updatedTrip.id ? updatedTrip : trip);
  saveTrips(trips);
}
// Tour packages built by guides. Each package has an ownerEmail, so each guide sees only their own.
function getPackages() {
  return JSON.parse(localStorage.getItem("packages")) || [];
}

function savePackages(packages) {
  localStorage.setItem("packages", JSON.stringify(packages));
}

function getPackageById(packageId) {
  return getPackages().find(pkg => pkg.id === packageId);
}

// Save a changed package by replacing the old copy that has the same id
function updatePackage(updatedPackage) {
  const packages = getPackages().map(pkg => pkg.id === updatedPackage.id ? updatedPackage : pkg);
  savePackages(packages);
}