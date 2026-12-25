// auth.js - handles the login and sign-up forms on index.html

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const showLoginBtn = document.getElementById("show-login");
const showSignupBtn = document.getElementById("show-signup");
const message = document.getElementById("message");

// Switch between the Login and Sign up tabs
showLoginBtn.addEventListener("click", () => showForm("login"));
showSignupBtn.addEventListener("click", () => showForm("signup"));

function showForm(which) {
  const isLogin = which === "login";
  loginForm.classList.toggle("hidden", !isLogin);
  signupForm.classList.toggle("hidden", isLogin);
  showLoginBtn.classList.toggle("active", isLogin);
  showSignupBtn.classList.toggle("active", !isLogin);
  message.textContent = "";
}

function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "message error" : "message success";
}

// Turn a password into a SHA-256 hash so it isn't saved as plain text.
// This is only demo-level protection. A real app hashes passwords on a server.
async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  const bytes = Array.from(new Uint8Array(buffer));
  return bytes.map(b => b.toString(16).padStart(2, "0")).join("");
}

// Send each role to its own page
function redirectByRole(role) {
  window.location.href = role === "guide" ? "guide.html" : "tourist.html";
}

// Sign up
signupForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim().toLowerCase();
  const password = document.getElementById("signup-password").value;
  const role = document.querySelector('input[name="role"]:checked').value;

  const users = getUsers();
  if (users.some(user => user.email === email)) {
    showMessage("An account with this email already exists. Try logging in.", true);
    return;
  }

  const passwordHash = await hashPassword(password);
  users.push({ name, email, passwordHash, role });
  saveUsers(users);

  setCurrentUser({ name, email, role });
  redirectByRole(role);
});

// Login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;

  const user = getUsers().find(u => u.email === email);
  const passwordHash = await hashPassword(password);

  // Use the same message for both cases so the page doesn't reveal which emails exist
  if (!user || user.passwordHash !== passwordHash) {
    showMessage("Email or password is incorrect.", true);
    return;
  }

  setCurrentUser({ name: user.name, email: user.email, role: user.role });
  redirectByRole(user.role);
});