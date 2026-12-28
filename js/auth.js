// auth.js - login and signup on index.html, using the backend API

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

// Send each role to its own page
function redirectByRole(role) {
  window.location.href = role === "guide" ? "guide.html" : "tourist.html";
}

// Save the token and user details. The token is what the server checks on each request.
function saveSession(data) {
  setCurrentUser({ token: data.token, ...data.user });
}

// Sign up: the server checks the details, hashes the password, and returns a token
signupForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  const role = document.querySelector('input[name="role"]:checked').value;

  showMessage("Please wait...", false);
  try {
    const data = await apiRequest("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role })
    });
    saveSession(data);
    redirectByRole(data.user.role);
  } catch (error) {
    showMessage(error.message, true);
  }
});

// Login: the server compares the password with the stored hash
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  showMessage("Please wait...", false);
  try {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    saveSession(data);
    redirectByRole(data.user.role);
  } catch (error) {
    showMessage(error.message, true);
  }
});