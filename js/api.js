// api.js - sends requests to the backend server and handles errors in one place

const API_BASE_URL = "http://localhost:5000/api";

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