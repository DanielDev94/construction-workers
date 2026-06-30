// landing.js

// --- AUTHORIZED WORKER DATABASE ---
const authorizedWorkers = {
  1045: "Daniel Enikuomehin",
  2088: "Site Foreman Alpha",
  3055: "Structural Engineer Beta",
  4012: "Safety Inspector Gamma",
  5099: "Logistics Manager Delta",
};

const projectForm = document.getElementById("projectForm");
const projectSelect = document.getElementById("projectSelect");
const workerIdInput = document.getElementById("workerIdInput");
const authError = document.getElementById("authError");

projectForm.addEventListener("submit", function (e) {
  e.preventDefault();

  // 1. Verify Worker ID First
  const enteredId = workerIdInput.value.trim();

  if (!authorizedWorkers[enteredId]) {
    // ID not found: Show error, outline input in red, and abort submission
    authError.style.display = "block";
    workerIdInput.style.borderColor = "#ef4444";
    workerIdInput.focus();
    return; // Stop the function here so they don't redirect
  }

  // ID is valid: Hide error and restore border color
  authError.style.display = "none";
  workerIdInput.style.borderColor = "#cbd5e1";

  // 2. Grab the validated worker's name and the selected project
  const activeWorkerName = authorizedWorkers[enteredId];
  const activeProject = projectSelect.value;

  // 3. Save BOTH to localStorage so the main app (index.html) can use them
  localStorage.setItem("buildLogActiveWorker", activeWorkerName);
  localStorage.setItem("buildLogActiveProject", activeProject);

  // 4. Redirect the user to the main logging dashboard
  window.location.href = "index.html";
});
