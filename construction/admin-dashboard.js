// admin-dashboard.js (Admin Dashboard App)

// --- 1. SESSION GUARD & LOGOUT ---
const adminSession = localStorage.getItem("buildLogAdminSession");
if (adminSession !== "active_true") {
  window.location.href = "admin-login.html";
}

document.getElementById("currentDateDisplay").textContent =
  new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

document.getElementById("adminLogoutBtn").addEventListener("click", () => {
  localStorage.removeItem("buildLogAdminSession");
  window.location.href = "admin-login.html";
});

// --- 2. RESPONSIVE SIDEBAR LOGIC ---
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const closeSidebarBtn = document.getElementById("closeSidebarBtn");
const sidebarOverlay = document.getElementById("sidebarOverlay");

function toggleSidebar() {
  sidebar.classList.toggle("open");
  sidebarOverlay.classList.toggle("active");
}
if (menuToggle) menuToggle.addEventListener("click", toggleSidebar);
if (closeSidebarBtn) closeSidebarBtn.addEventListener("click", toggleSidebar);
if (sidebarOverlay) sidebarOverlay.addEventListener("click", toggleSidebar);

// --- 3. SIDEBAR NAVIGATION LOGIC ---
const navItems = document.querySelectorAll(".nav-item");
const contentViews = document.querySelectorAll(".content-view");
const lockedTitle = document.getElementById("lockedTitle");

navItems.forEach((item) => {
  item.addEventListener("click", function () {
    navItems.forEach((nav) => nav.classList.remove("active"));
    this.classList.add("active");
    contentViews.forEach((view) => view.classList.remove("active"));

    const targetViewId = this.getAttribute("data-target");
    const targetView = document.getElementById(targetViewId);
    if (targetView) targetView.classList.add("active");

    if (targetViewId === "view-locked" && lockedTitle) {
      lockedTitle.textContent = this.getAttribute("data-title");
    }

    localStorage.setItem("buildLogActiveTab", targetViewId);

    if (window.innerWidth <= 768) {
      sidebar.classList.remove("open");
      sidebarOverlay.classList.remove("active");
    }
  });
});

const savedTab = localStorage.getItem("buildLogActiveTab");
if (savedTab) {
  const activeNavItem = Array.from(navItems).find(
    (item) => item.getAttribute("data-target") === savedTab,
  );
  if (activeNavItem) {
    activeNavItem.click();
  }
}

// --- 4. DATA ENGINES (CHART & TABLE) ---
let allLogs = JSON.parse(localStorage.getItem("siteLogs")) || [];
let currentFilteredLogs = [];

// THE LIVE CHART ENGINE
function renderOperationsChart() {
  const chartContainer = document.getElementById("operationsChartContainer");
  if (!chartContainer) return;

  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayCounts = [0, 0, 0, 0, 0, 0, 0];

  allLogs.forEach((log) => {
    const dateString = log.timestamp.split(",")[0];
    const logDate = new Date(dateString);

    if (!isNaN(logDate.getTime())) {
      let jsDay = logDate.getDay();
      let chartIndex = jsDay === 0 ? 6 : jsDay - 1;
      dayCounts[chartIndex]++;
    }
  });

  const maxCount = Math.max(...dayCounts, 1);

  let chartHTML = "";
  dayCounts.forEach((count, index) => {
    const heightPct = count === 0 ? 5 : Math.max((count / maxCount) * 100, 10);
    chartHTML += `
            <div class="bar-container" title="${count} Logs">
                <div class="bar" style="height: ${heightPct}%; transition: height 0.5s ease-out;"></div>
                <span>${dayNames[index]}</span>
            </div>
        `;
  });
  chartContainer.innerHTML = chartHTML;
}

// THE DATA TABLE ENGINE
const operationsTableBody = document.getElementById("operationsTableBody");
const searchLogs = document.getElementById("searchLogs");
const filterProject = document.getElementById("filterProject");
const filterType = document.getElementById("filterType");
const sortDate = document.getElementById("sortDate");

const savedFilters = JSON.parse(localStorage.getItem("buildLogFilters"));
if (savedFilters && searchLogs) {
  searchLogs.value = savedFilters.search || "";
  filterProject.value = savedFilters.project || "All";
  filterType.value = savedFilters.type || "All";
  sortDate.value = savedFilters.sort || "newest";
}

function renderAdminTable() {
  if (!operationsTableBody) return;

  const searchTerm = searchLogs.value.toLowerCase().trim();
  const projectTerm = filterProject.value;
  const typeTerm = filterType.value;
  const sortOrder = sortDate.value;

  localStorage.setItem(
    "buildLogFilters",
    JSON.stringify({
      search: searchLogs.value,
      project: projectTerm,
      type: typeTerm,
      sort: sortOrder,
    }),
  );

  currentFilteredLogs = allLogs.filter((log) => {
    const logProject = log.project || "Victoria Island";
    const matchesSearch =
      log.description.toLowerCase().includes(searchTerm) ||
      log.location.toLowerCase().includes(searchTerm);
    const matchesProject = projectTerm === "All" || logProject === projectTerm;
    const matchesType = typeTerm === "All" || log.type === typeTerm;
    return matchesSearch && matchesProject && matchesType;
  });

  currentFilteredLogs.sort((a, b) => {
    if (sortOrder === "newest") return b.id - a.id;
    return a.id - b.id;
  });

  operationsTableBody.innerHTML = "";

  if (currentFilteredLogs.length === 0) {
    operationsTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 40px;">
                    <i class="fa-solid fa-folder-open" style="font-size: 2rem; margin-bottom: 10px; opacity: 0.5;"></i><br>
                    No operational logs match your current filter criteria.
                </td>
            </tr>`;
    return;
  }

  currentFilteredLogs.forEach((log) => {
    const tr = document.createElement("tr");
    const logProject = log.project || "Victoria Island";
    const loggedBy = log.workerName || "Anonymous"; // Grab the worker's name!

    // Badges
    let badgeClass = "badge-progress";
    if (log.type === "Safety Hazard") badgeClass = "badge-safety";
    if (log.type === "Material Request") badgeClass = "badge-material";

    // Workflow Status Formatting
    const logStatus = log.status || "Open";
    let statusColorClass = "status-open";
    if (logStatus === "In Progress") statusColorClass = "status-progress";
    if (logStatus === "Resolved") statusColorClass = "status-resolved";

    // Images
    let imagesHTML =
      '<span style="color: var(--text-muted); font-size: 0.85rem; font-style: italic;">No Visual Evidence</span>';
    if (log.images && log.images.length > 0) {
      imagesHTML = '<div class="thumb-grid">';
      log.images.forEach((img) => {
        imagesHTML += `<img src="${img}" alt="Evidence" onclick="let w = window.open('about:blank'); w.document.write('<img src=\\'${img}\\' style=\\'max-width: 100%;\\'>');">`;
      });
      imagesHTML += "</div>";
    }

    // Date processing
    const logDateObj = new Date(log.timestamp);
    let dayName = "Unknown";
    if (!isNaN(logDateObj.getTime())) {
      dayName = logDateObj.toLocaleDateString("en-US", { weekday: "long" });
    }
    const timeParts = log.timestamp.split(", ");
    const dateStr = timeParts[0];
    const timeStr = timeParts[1] || "";

    tr.innerHTML = `
            <td>
                <div style="font-weight: 700; color: var(--admin-primary); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em;">${dayName}</div>
                <div style="font-weight: 600; color: var(--text-main); margin-top: 4px;">${dateStr}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">${timeStr}</div>
                <div style="margin-top: 10px; font-size: 0.75rem; color: #475569; background-color: #f1f5f9; padding: 4px 6px; border-radius: 4px; display: inline-block;">
                    <i class="fa-solid fa-user-helmet-safety"></i> ${loggedBy}
                </div>
            </td>
            <td style="font-weight: 500;">${logProject}</td>
            <td><span class="badge ${badgeClass}">${log.type}</span></td>
            <td>
                <p class="table-desc">${log.description}</p>
                <div class="table-loc"><i class="fa-solid fa-location-crosshairs" style="color: var(--admin-primary);"></i> ${log.location}</div>
            </td>
            <td>${imagesHTML}</td>
            <td>
                <select class="status-select ${statusColorClass}" data-id="${log.id}">
                    <option value="Open" ${logStatus === "Open" ? "selected" : ""}>Open</option>
                    <option value="In Progress" ${logStatus === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Resolved" ${logStatus === "Resolved" ? "selected" : ""}>Resolved</option>
                </select>
            </td>
        `;
    operationsTableBody.appendChild(tr);
  });
}

// Attach filter listeners
if (searchLogs) {
  searchLogs.addEventListener("input", renderAdminTable);
  filterProject.addEventListener("change", renderAdminTable);
  filterType.addEventListener("change", renderAdminTable);
  sortDate.addEventListener("change", renderAdminTable);
}

// Listen for Status Changes in the table
if (operationsTableBody) {
  operationsTableBody.addEventListener("change", function (e) {
    if (e.target.classList.contains("status-select")) {
      const logId = parseInt(e.target.getAttribute("data-id"));
      const newStatus = e.target.value;

      const logIndex = allLogs.findIndex((l) => l.id === logId);
      if (logIndex !== -1) {
        allLogs[logIndex].status = newStatus;
        localStorage.setItem("siteLogs", JSON.stringify(allLogs));
        renderAdminTable();
      }
    }
  });
}

// Initial Boot Sequence
renderOperationsChart();
renderAdminTable();

// --- 5. MONTHLY REPORT GENERATOR (PDF EXPORT) ---
const viewReport = document.getElementById("view-report");
const viewOperations = document.getElementById("view-operations");
const printableDocument = document.getElementById("printableDocument");
const btnBackToOps = document.getElementById("btnBackToOps");
const btnConfirmPrint = document.getElementById("btnConfirmPrint");
const exportReportBtn = document.getElementById("exportReportBtn");

if (exportReportBtn) {
  exportReportBtn.addEventListener("click", () => {
    document
      .querySelectorAll(".content-view")
      .forEach((v) => v.classList.remove("active"));
    viewReport.classList.add("active");

    const filterProjectVal =
      filterProject.options[filterProject.selectedIndex].text;
    const filterTypeVal = filterType.options[filterType.selectedIndex].text;
    const dateGenerated = new Date().toLocaleString();

    let tableHTML = `
            <div class="report-header">
                <h2>BuildLog HQ - Site Operations Report</h2>
                <p>Generated on: ${dateGenerated}</p>
            </div>
            <div class="report-meta">
                <span>Project Scope: ${filterProjectVal}</span>
                <span>Report Category: ${filterTypeVal}</span>
                <span>Total Records: ${currentFilteredLogs.length}</span>
            </div>
            <div style="overflow-x: auto; width: 100%;">
                <table class="data-table" style="width: 100%; min-width: 700px;">
                    <thead>
                        <tr>
                            <th>Date & Time</th>
                            <th>Project Site</th>
                            <th>Type</th>
                            <th>Description & Location</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

    if (currentFilteredLogs.length === 0) {
      tableHTML += `<tr><td colspan="5" style="text-align: center; padding: 20px;">No records found for this criteria.</td></tr>`;
    } else {
      currentFilteredLogs.forEach((log) => {
        const logProject = log.project || "Victoria Island";
        const logStatus = log.status || "Open";
        const loggedBy = log.workerName || "Anonymous"; // Export worker name

        const logDateObj = new Date(log.timestamp);
        let dayName = "";
        if (!isNaN(logDateObj.getTime())) {
          dayName =
            logDateObj.toLocaleDateString("en-US", { weekday: "short" }) + ", ";
        }

        const timeParts = log.timestamp.split(", ");
        const dateStr = timeParts[0];
        const timeStr = timeParts[1] || "";

        tableHTML += `
                    <tr>
                        <td>
                            <strong>${dayName}${dateStr}</strong><br>
                            <small style="color: #666;">${timeStr}</small><br>
                            <small style="color: #333; font-style: italic;">By: ${loggedBy}</small>
                        </td>
                        <td><strong>${logProject}</strong></td>
                        <td><span class="badge" style="border: 1px solid #333;">${log.type}</span></td>
                        <td>
                            <p style="margin: 0 0 5px 0;">${log.description}</p>
                            <small style="color: #666;">Coord: ${log.location}</small>
                        </td>
                        <td><strong>${logStatus}</strong></td>
                    </tr>
                `;
      });
    }

    tableHTML += `</tbody></table></div>`;
    printableDocument.innerHTML = tableHTML;
  });
}

if (btnBackToOps) {
  btnBackToOps.addEventListener("click", () => {
    document
      .querySelectorAll(".content-view")
      .forEach((v) => v.classList.remove("active"));
    viewOperations.classList.add("active");
  });
}

if (btnConfirmPrint) {
  btnConfirmPrint.addEventListener("click", () => {
    window.print();
  });
}
