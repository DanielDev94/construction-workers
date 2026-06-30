// --- DOM Elements ---
const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const logForm = document.getElementById("logForm");
const logType = document.getElementById("logType");
const logDescription = document.getElementById("logDescription");
const logFeed = document.getElementById("logFeed");

const getLocationBtn = document.getElementById("getLocationBtn");
const locationDisplay = document.getElementById("locationDisplay");
const latInput = document.getElementById("latInput");
const lngInput = document.getElementById("lngInput");

const confirmModal = document.getElementById("confirmModal");
const cancelSubmitBtn = document.getElementById("cancelSubmitBtn");
const confirmSubmitBtn = document.getElementById("confirmSubmitBtn");

const toastNotification = document.getElementById("toastNotification");
const toastMessage = document.getElementById("toastMessage");

const micBtn = document.getElementById("micBtn");

// Camera Elements
const imageInput = document.getElementById("imageInput");
const triggerImageBtn = document.getElementById("triggerImageBtn");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");

// Array to store up to 3 images
let capturedImages = [];

// --- Database & State Management ---
// Initialize logs array from localStorage
let logs = JSON.parse(localStorage.getItem("siteLogs")) || [];

// NEW: Grab BOTH Active Project and Active Worker from the Landing Page login
const activeProject =
  localStorage.getItem("buildLogActiveProject") || "Victoria Island";
const activeWorker =
  localStorage.getItem("buildLogActiveWorker") || "Unknown Worker";

// Update UI to show the logged-in user and project
const headerSubtitle = document.querySelector("header p");
if (headerSubtitle) {
  headerSubtitle.innerHTML = `
    <i class="fa-solid fa-hard-hat"></i> Active Site: <strong>${activeProject}</strong><br>
    <i class="fa-solid fa-id-badge" style="margin-top: 5px;"></i> Logged in as: <strong>${activeWorker}</strong>
  `;
}

// --- Theme Toggle Logic ---
const savedTheme = localStorage.getItem("buildLogTheme");
if (savedTheme === "dark") {
  body.classList.add("dark-theme");
  themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
}

themeToggle.addEventListener("click", () => {
  body.classList.toggle("dark-theme");
  const isDark = body.classList.contains("dark-theme");
  themeToggle.innerHTML = isDark
    ? '<i class="fa-solid fa-sun"></i> Light Mode'
    : '<i class="fa-solid fa-moon"></i> Dark Mode';
  localStorage.setItem("buildLogTheme", isDark ? "dark" : "light");
});

// --- Toast Function ---
function showToast(message) {
  toastMessage.textContent = message;
  toastNotification.classList.add("show");
  setTimeout(() => {
    toastNotification.classList.remove("show");
  }, 3000);
}

// --- Voice-to-Text Logic ---
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;

  micBtn.addEventListener("click", () => {
    micBtn.innerHTML =
      '<i class="fa-solid fa-microphone-lines fa-fade" style="color: red;"></i> Listening...';
    recognition.start();
  });

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    logDescription.value += (logDescription.value ? " " : "") + transcript;
    micBtn.innerHTML = '<i class="fa-solid fa-microphone"></i> Tap to Speak';
  };

  recognition.onerror = () => {
    micBtn.innerHTML =
      '<i class="fa-solid fa-microphone-slash"></i> Error. Try again.';
    setTimeout(() => {
      micBtn.innerHTML = '<i class="fa-solid fa-microphone"></i> Tap to Speak';
    }, 2000);
  };
} else {
  micBtn.style.display = "none";
}

// --- IMAGE COMPRESSION ENGINE ---
// Shrinks large smartphone photos down to lightweight base64 strings
function compressImage(file, callback) {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = function (event) {
    const img = new Image();
    img.src = event.target.result;
    img.onload = function () {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 800; // Standardize width to 800px

      let scaleSize = 1;
      if (img.width > MAX_WIDTH) {
        scaleSize = MAX_WIDTH / img.width;
      }

      canvas.width = img.width * scaleSize;
      canvas.height = img.height * scaleSize;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Compress to JPEG at 70% quality
      const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
      callback(compressedBase64);
    };
  };
}

// --- Multi-Image Logic ---
function renderImagePreviews() {
  imagePreviewContainer.innerHTML = "";

  if (capturedImages.length === 0) {
    imagePreviewContainer.classList.add("hidden");
    triggerImageBtn.style.display = "block";
    return;
  }

  imagePreviewContainer.classList.remove("hidden");

  capturedImages.forEach((imgData, index) => {
    const wrapper = document.createElement("div");
    wrapper.classList.add("image-wrapper");

    wrapper.innerHTML = `
      <img src="${imgData}" alt="Captured preview">
      <button type="button" class="remove-img-btn" data-index="${index}">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;
    imagePreviewContainer.appendChild(wrapper);
  });

  const deleteBtns = document.querySelectorAll(".remove-img-btn");
  deleteBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const indexToRemove = parseInt(this.getAttribute("data-index"));
      capturedImages.splice(indexToRemove, 1);
      renderImagePreviews();
    });
  });

  if (capturedImages.length >= 3) {
    triggerImageBtn.style.display = "none";
  } else {
    triggerImageBtn.style.display = "block";
  }
}

triggerImageBtn.addEventListener("click", () => {
  imageInput.click();
});

imageInput.addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (file && capturedImages.length < 3) {
    // NEW: Pass the file through our compression engine before saving!
    compressImage(file, function (compressedBase64) {
      capturedImages.push(compressedBase64);
      renderImagePreviews();
      imageInput.value = "";
    });
  }
});

// --- Geolocation Logic ---
getLocationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    locationDisplay.textContent = "Geolocation is not supported.";
    return;
  }
  locationDisplay.textContent = "Locating...";
  getLocationBtn.disabled = true;

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      latInput.value = lat;
      lngInput.value = lng;
      locationDisplay.textContent = `Location captured: ${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
      getLocationBtn.innerHTML =
        '<i class="fa-solid fa-check"></i> Location Saved';
      getLocationBtn.style.backgroundColor = "#10b981";
      getLocationBtn.style.color = "white";
    },
    (error) => {
      locationDisplay.textContent =
        "Unable to retrieve location. Using fallback.";
      getLocationBtn.disabled = false;
      latInput.value = 6.5244;
      lngInput.value = 3.3792;
    },
  );
});

// --- Render Feed Logic (With Project Filtering) ---
function renderLogs() {
  logFeed.innerHTML = "";

  // Filter logs by the currently active project
  const projectLogs = logs.filter((log) => {
    const logLocation = log.project || "Victoria Island";
    return logLocation === activeProject;
  });

  if (projectLogs.length === 0) {
    logFeed.innerHTML = `<p style="color: var(--text-muted);">No logs recorded yet for ${activeProject}.</p>`;
    return;
  }

  projectLogs.forEach((log) => {
    const card = document.createElement("div");
    card.classList.add("log-card");

    let imagesHTML = "";
    if (log.images && log.images.length > 0) {
      imagesHTML = '<div class="log-images-grid">';
      log.images.forEach((img) => {
        imagesHTML += `<img src="${img}" alt="Evidence" class="log-image">`;
      });
      imagesHTML += "</div>";
    }

    // NEW: Added the worker's name to the feed card
    const loggedBy = log.workerName || "Anonymous";

    card.innerHTML = `
      <h3>${log.type}</h3>
      <div class="log-date">${log.timestamp} | <i class="fa-solid fa-location-dot" style="color: var(--primary-color);"></i> ${log.location}</div>
      <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 10px;"><i class="fa-solid fa-user-helmet-safety"></i> Logged by: ${loggedBy}</div>
      <p>${log.description}</p>
      ${imagesHTML}
    `;
    logFeed.prepend(card);
  });
}

// --- Form Submission & Modal Logic ---
logForm.addEventListener("submit", function (e) {
  e.preventDefault();
  confirmModal.classList.remove("hidden");
});

cancelSubmitBtn.addEventListener("click", function () {
  confirmModal.classList.add("hidden");
});

confirmSubmitBtn.addEventListener("click", function () {
  confirmModal.classList.add("hidden");

  // Prepare the log with all the new enterprise data
  const newLog = {
    id: Date.now(),
    project: activeProject,
    workerName: activeWorker, // Tag log with the authenticated user
    status: "Open", // Required for Admin Dashboard workflow
    type: logType.value,
    description: logDescription.value,
    timestamp: new Date().toLocaleString(),
    location: latInput.value
      ? `${latInput.value}, ${lngInput.value}`
      : "No location provided",
    images: [...capturedImages],
  };

  logs.push(newLog);
  localStorage.setItem("siteLogs", JSON.stringify(logs));

  // Reset Form
  logForm.reset();

  // Reset Location
  locationDisplay.textContent = "";
  latInput.value = "";
  lngInput.value = "";
  getLocationBtn.innerHTML =
    '<i class="fa-solid fa-location-dot"></i> Append Location';
  getLocationBtn.style.backgroundColor = "transparent";
  getLocationBtn.style.color = "var(--text-main)";
  getLocationBtn.disabled = false;

  // Reset Images
  capturedImages = [];
  renderImagePreviews();

  // Render & Feedback
  renderLogs();

  if (navigator.vibrate) {
    navigator.vibrate(50);
  }
  showToast("Log securely committed.");
});

// Initial Render
renderLogs();
