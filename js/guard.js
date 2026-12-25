// guard.js - keeps visitors on the right page for their role

function requireRole(expectedRole) {
  const user = getCurrentUser();

  // Not logged in: send to the login page
  if (!user) {
    window.location.href = "index.html";
    return null;
  }

  // Logged in with the wrong role: send to their own dashboard
  if (user.role !== expectedRole) {
    window.location.href = user.role === "guide" ? "guide.html" : "tourist.html";
    return null;
  }

  return user;
}