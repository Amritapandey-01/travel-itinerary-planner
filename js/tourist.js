// tourist.js - logic for tourist.html

const currentUser = getCurrentUser();

// If the guard redirected the user, currentUser is null, so skip the page code
if (currentUser) {
  document.getElementById("welcome").textContent = `Welcome, ${currentUser.name}`;
}

document.getElementById("logout-btn").addEventListener("click", () => {
  logout();
  window.location.href = "index.html";
});
