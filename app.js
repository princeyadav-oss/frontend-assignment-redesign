
const DATA_URL = "data/work-items.json";
const PEOPLE_URL = "data/people-and-clients.json";

const $ = (id) => document.getElementById(id);

let allItems = [];
let peopleData = { people: [], clients: [] };
let activeView = "all";
let activeClient = "";
let demoMode = "normal";

const elements = {
  rows: $("rows"),
  search: $("search"),
  status: $("status-filter"),
  client: $("client-filter"),
  priority: $("priority-filter"),
  sort: $("sort-filter"),
  empty: $("empty-state")
};

// Safely display text from JSON
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .trim();
}

function getStatus(item) {
  return normalize(item.status);
}

function isDone(item) {
  return ["done", "completed", "complete"].includes(getStatus(item));
}

function isBlocked(item) {
  return getStatus(item) === "blocked";
}

function getToday() {
  return $("today-label")?.textContent?.trim() ||
    new Date().toISOString().slice(0, 10);
}

function isOverdue(item) {
  return Boolean(item.due) &&
    item.due < getToday() &&
    !isDone(item);
}

function isDueToday(item) {
  return item.due === getToday() && !isDone(item);
}

// Find owner names using people JSON
function getPersonName(initials) {
  const person = peopleData.people.find(
    p => p.initials === initials
  );

  return person ? person.name : initials;
}

function getOwners(item) {
  const owners = Array.isArray(item.owners)
    ? item.owners
    : item.owners ? [item.owners] : [];

  return owners.map(initials => `
    <span class="owner"
      title="${escapeHTML(getPersonName(initials))}">
      ${escapeHTML(initials)}
    </span>
  `).join("");
}

function statusClass(status) {
  return "status-" +
    normalize(status).replace(/\s+/g, "-");
}

function priorityClass(priority) {
  return "priority-" +
    normalize(priority).replace(/\s+/g, "-");
}

// Render individual work item
function renderRow(item) {
  return `
    <tr>
      <td>
        <strong>${escapeHTML(item.title)}</strong>
        <small>#${escapeHTML(item.id)}</small>
      </td>

      <td>
        ${escapeHTML(item.client || "—")}
        <small>${escapeHTML(item.brand || "")}</small>
      </td>

      <td>${escapeHTML(item.type || "—")}</td>

      <td>
        <span class="status ${statusClass(item.status)}">
          ${escapeHTML(item.status || "Unknown")}
        </span>
      </td>

      <td>
        <span class="priority ${priorityClass(item.priority)}">
          ${escapeHTML(item.priority || "—")}
        </span>
      </td>

      <td>${getOwners(item)}</td>

      <td>
        ${escapeHTML(item.due || "Not set")}
        ${isOverdue(item) ? "<small>Overdue</small>" : ""}
        ${isDueToday(item) ? "<small>Due today</small>" : ""}
      </td>
    </tr>
  `;
}

// Apply view, search and filters
function getVisibleItems() {
  let items = [...allItems];

  // Demo states
  if (demoMode === "empty") {
    return [];
  }

  if (demoMode === "overloaded") {
    // Original 1x + 4 additional copies = exactly 5x
    items = Array.from({ length: 5 }, () => [...allItems]).flat();
  }

  // Sidebar views
  if (activeView === "overdue") {
    items = items.filter(isOverdue);
  } else if (activeView === "blocked") {
    items = items.filter(isBlocked);
  } else if (activeView === "today") {
    items = items.filter(isDueToday);
  }

  // Client navigation
  if (activeClient) {
    items = items.filter(item =>
      normalize(item.client) === normalize(activeClient)
    );
  }

  // Search
  const searchTerm = elements.search.value
    .toLowerCase()
    .trim();

  if (searchTerm) {
    items = items.filter(item => {
      const searchable = [
        item.title,
        item.client,
        item.brand,
        item.type,
        item.status,
        item.priority,
        item.id,
        ...(Array.isArray(item.owners) ? item.owners : [])
      ].join(" ").toLowerCase();

      return searchable.includes(searchTerm);
    });
  }

  // Status filter
  if (elements.status.value) {
    items = items.filter(item =>
      normalize(item.status) === normalize(elements.status.value)
    );
  }

  // Client filter
  if (elements.client.value) {
    items = items.filter(item =>
      normalize(item.client) === normalize(elements.client.value)
    );
  }

  // Priority filter
  if (elements.priority.value) {
    items = items.filter(item =>
      normalize(item.priority) === normalize(elements.priority.value)
    );
  }

  // Sorting
  const sortBy = elements.sort.value;

  if (sortBy === "due") {
    items.sort((a, b) =>
      (a.due || "").localeCompare(b.due || "")
    );
  }

  if (sortBy === "priority") {
    const rank = {
      urgent: 0,
      high: 1,
      normal: 2,
      medium: 2,
      low: 3
    };

    items.sort((a, b) =>
      (rank[normalize(a.priority)] ?? 4) -
      (rank[normalize(b.priority)] ?? 4)
    );
  }

  if (sortBy === "title") {
    items.sort((a, b) =>
      (a.title || "").localeCompare(b.title || "")
    );
  }

  return items;
}

// Update dashboard statistics
function renderStats() {
  const total = allItems.length;
  const overdue = allItems.filter(isOverdue).length;
  const blocked = allItems.filter(isBlocked).length;
  const today = allItems.filter(isDueToday).length;
  const completed = allItems.filter(isDone).length;

  const percent = total
    ? Math.round((completed / total) * 100)
    : 0;

  if ($("attention-overdue"))
    $("attention-overdue").textContent = overdue;

  if ($("attention-blocked"))
    $("attention-blocked").textContent = blocked;

  if ($("attention-today"))
    $("attention-today").textContent = today;

  if ($("completion-percent"))
    $("completion-percent").textContent = `${percent}%`;

  if ($("completion-progress"))
    $("completion-progress").style.width = `${percent}%`;

  if ($("completion-caption")) {
    $("completion-caption").textContent =
      `${completed} of ${total} items completed`;
  }

  if ($("nav-total"))
    $("nav-total").textContent = total;

  if ($("nav-overdue"))
    $("nav-overdue").textContent = overdue;

  if ($("nav-blocked"))
    $("nav-blocked").textContent = blocked;
}

// Populate client dropdown and sidebar
function renderClients() {
  const clients = peopleData.clients || [];

  elements.client.innerHTML =
    '<option value="">All clients</option>' +
    clients.map(client => `
      <option value="${escapeHTML(client.name)}">
        ${escapeHTML(client.name)}
      </option>
    `).join("");

  const links = $("client-links");

  if (links) {
    links.innerHTML = clients.map(client => `
      <button type="button"
        data-client="${escapeHTML(client.name)}">
        ${escapeHTML(client.name)}
      </button>
    `).join("");

    links.querySelectorAll("[data-client]").forEach(button => {
      button.addEventListener("click", () => {
        activeClient = button.dataset.client;
        activeView = "all";
        elements.client.value = activeClient;
        render();
      });
    });
  }
}

// Render complete dashboard
function render() {
  const items = getVisibleItems();

  elements.rows.innerHTML = items.map(renderRow).join("");

  if (elements.empty) {
    elements.empty.hidden = items.length !== 0;
  }

  if ($("result-total")) {
    $("result-total").textContent =
      `${items.length} items`;
  }

  if ($("table-summary")) {
    $("table-summary").textContent =
      `Showing ${items.length} of ${allItems.length} items`;
  }

  if ($("active-view")) {
    $("active-view").textContent =
      activeClient ||
      activeView.charAt(0).toUpperCase() + activeView.slice(1);
  }

  document.querySelectorAll("[data-view]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.view === activeView
    );
  });
}

// Reset all filters
function clearFilters() {
  elements.search.value = "";
  elements.status.value = "";
  elements.client.value = "";
  elements.priority.value = "";
  elements.sort.value = "";

  activeClient = "";
  activeView = "all";

  render();
}

// Event listeners
function setupEvents() {
  [
    elements.search,
    elements.status,
    elements.client,
    elements.priority,
    elements.sort
  ].forEach(element => {
    element.addEventListener("input", render);
    element.addEventListener("change", render);
  });

  // Sidebar navigation
  document.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => {
      activeView = button.dataset.view;
      activeClient = "";
      elements.client.value = "";
      render();
    });
  });

  // Theme toggle
  $("theme-toggle")?.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    localStorage.setItem(
      "studio-theme",
      document.body.classList.contains("dark")
        ? "dark"
        : "light"
    );
  });

  // Filter visibility
  $("filter-toggle")?.addEventListener("click", () => {
    document.querySelector(".filter-row")
      ?.classList.toggle("collapsed");
  });

  $("clear-filters")?.addEventListener("click", clearFilters);
  $("empty-reset")?.addEventListener("click", clearFilters);
  $("reset-view")?.addEventListener("click", clearFilters);

  // Demo mode selector
  $("demo-mode")?.addEventListener("change", event => {
    demoMode = event.target.value;
    render();
  });
}

// Load JSON data and initialize application
async function init() {
  try {
    const [workResponse, peopleResponse] = await Promise.all([
      fetch(DATA_URL),
      fetch(PEOPLE_URL)
    ]);

    if (!workResponse.ok || !peopleResponse.ok) {
      throw new Error("Could not load project data.");
    }

    const workData = await workResponse.json();
    peopleData = await peopleResponse.json();

    allItems = Array.isArray(workData)
      ? workData
      : workData.items || [];

    // Use assignment date as current date
    if (workData.today && $("today-label")) {
      $("today-label").textContent = workData.today;
    }

    renderStats();
    renderClients();
    setupEvents();

    // Restore saved theme
    if (localStorage.getItem("studio-theme") === "dark") {
      document.body.classList.add("dark");
    }

    render();

  } catch (error) {
    console.error("Dashboard error:", error);

    elements.rows.innerHTML = `
      <tr>
        <td colspan="7">
          Could not load dashboard data.
          Please check your JSON files and local server.
        </td>
      </tr>
    `;
  }
}

init();
