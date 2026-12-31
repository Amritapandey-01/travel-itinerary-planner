// api.js - sends requests to the backend server and handles errors in one place

// Local development uses your laptop's server. The live site uses the hosted server.
const API_BASE_URL =
  location.hostname === "localhost" || location.hostname === "127.0.0.1"
    ? "http://localhost:5000/api"
    : "https://travel-itinerary-api-eby9.onrender.com/api";
async function apiRequest(path, options = {}) {
  // If a user is logged in, send their token so the server knows who is asking
  const token = getCurrentUser()?.token;
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(API_BASE_URL + path, { ...options, headers });
  } catch (error) {
    // fetch fails only when the server can't be reached at all
    throw new Error("Cannot reach the server. Make sure it is running.");
  }

  // Read the JSON reply. If it isn't JSON, use an empty object instead.
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }
  return data;
}
// Trips: every function calls the server, which checks the login and saves to MongoDB

async function fetchTrips() {
  const data = await apiRequest("/trips");
  return data.trips;
}

async function fetchTrip(tripId) {
  const data = await apiRequest(`/trips/${tripId}`);
  return data.trip;
}

async function createTrip(trip) {
  const data = await apiRequest("/trips", {
    method: "POST",
    body: JSON.stringify(trip)
  });
  return data.trip;
}

async function saveTripChanges(tripId, trip) {
  const data = await apiRequest(`/trips/${tripId}`, {
    method: "PUT",
    body: JSON.stringify(trip)
  });
  return data.trip;
}

async function removeTrip(tripId) {
  await apiRequest(`/trips/${tripId}`, { method: "DELETE" });
}
// Packages: guide pages and the tourist browse list

async function fetchMyPackages() {
  const data = await apiRequest("/packages/mine");
  return data.packages;
}

async function fetchPublishedPackages() {
  const data = await apiRequest("/packages/published");
  return data.packages;
}

async function fetchPackage(packageId) {
  const data = await apiRequest(`/packages/${packageId}`);
  return data.package;
}

async function createPackage(pkg) {
  const data = await apiRequest("/packages", {
    method: "POST",
    body: JSON.stringify(pkg)
  });
  return data.package;
}

async function savePackageChanges(packageId, pkg) {
  const data = await apiRequest(`/packages/${packageId}`, {
    method: "PUT",
    body: JSON.stringify(pkg)
  });
  return data.package;
}
// Guide profile

async function fetchGuideProfile() {
  const data = await apiRequest("/profile");
  return data.profile;
}

async function saveGuideProfile(profile) {
  const data = await apiRequest("/profile", {
    method: "PUT",
    body: JSON.stringify(profile)
  });
  return data.profile;
}