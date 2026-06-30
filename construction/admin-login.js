// admin-login.js
const adminLoginForm = document.getElementById("adminLoginForm");
const adminEmailInput = document.getElementById("adminEmail");
const adminPasswordInput = document.getElementById("adminPassword");
const errorMessage = document.getElementById("errorMessage");

// --- SET YOUR ADMIN CREDENTIALS HERE ---
const AUTHORIZED_EMAIL = "danieloluwatobafunmi@gmail.com";
const AUTHORIZED_PASSWORD = "12345678";

adminLoginForm.addEventListener("submit", function (e) {
  e.preventDefault();

  // Grab the values the user typed in
  const enteredEmail = adminEmailInput.value.trim();
  const enteredPassword = adminPasswordInput.value;

  // Check if they match your hardcoded credentials
  if (
    enteredEmail === AUTHORIZED_EMAIL &&
    enteredPassword === AUTHORIZED_PASSWORD
  ) {
    // Success! Hide the error message if it was showing
    errorMessage.classList.add("hidden");

    // Create an unforgeable "token" in localStorage to prove they logged in
    localStorage.setItem("buildLogAdminSession", "active_true");

    // Redirect to the dashboard (which we will build in Phase 2)
    window.location.href = "admin.html";
  } else {
    // Failure! Clear the password field and show the red alert
    adminPasswordInput.value = "";
    errorMessage.classList.remove("hidden");

    // Optional: Add a shake animation to the form for better UX
    adminLoginForm.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(10px)" },
        { transform: "translateX(-10px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 300 },
    );
  }
});
