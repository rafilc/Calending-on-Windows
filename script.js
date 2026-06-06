const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

let current = new Date();
let viewYear = current.getFullYear();
let viewMonth = current.getMonth();
let selectedDate = null;
let events = JSON.parse(localStorage.getItem("berry-events") || "{}");

const monthLabel    = document.getElementById("monthLabel");
const daysGrid      = document.getElementById("daysGrid");
const selectedLabel = document.getElementById("selectedDateLabel");
const eventList     = document.getElementById("eventList");
const addBtn        = document.getElementById("addBtn");
const modalOverlay  = document.getElementById("modalOverlay");
const eventInput    = document.getElementById("eventInput");
const saveBtn       = document.getElementById("saveBtn");
const cancelBtn     = document.getElementById("cancelBtn");

document.getElementById("prevBtn").addEventListener("click", () => {
  viewMonth--;
  if (viewMonth < 0) { viewMonth = 11; viewYear--; }
  render(-1);
});

document.getElementById("nextBtn").addEventListener("click", () => {
  viewMonth++;
  if (viewMonth > 11) { viewMonth = 0; viewYear++; }
  render(1);
});

addBtn.addEventListener("click", () => {
  if (!selectedDate) return;
  eventInput.value = "";
  modalOverlay.classList.remove("hidden");
  setTimeout(() => eventInput.focus(), 50);
});

cancelBtn.addEventListener("click", () => modalOverlay.classList.add("hidden"));

saveBtn.addEventListener("click", saveEvent);

document.getElementById("closeBtn").addEventListener("click", () => {
  window.close();
});

document.getElementById("muteBtn").addEventListener("click", toggleAmbient); // ✅ correct place

eventInput.addEventListener("keydown", e => {
  if (e.key === "Enter") saveEvent();
  if (e.key === "Escape") modalOverlay.classList.add("hidden");
});

function saveEvent() {
  const name = eventInput.value.trim();
  if (!name || !selectedDate) return;
  if (!events[selectedDate]) events[selectedDate] = [];
  events[selectedDate].push(name);
  persist();
  playChime(); // ✅ inside function, plays only when saving
  modalOverlay.classList.add("hidden");
  renderEvents();
  renderDays();
}

function deleteEvent(dateKey, idx) {
  events[dateKey].splice(idx, 1);
  if (events[dateKey].length === 0) delete events[dateKey];
  persist();
  renderEvents();
  renderDays();
}

function persist() {
  localStorage.setItem("berry-events", JSON.stringify(events));
}

function dateKey(y, m, d) {
  return `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
}

function render(direction = 0) {
  monthLabel.textContent = `${MONTHS[viewMonth]} ${viewYear}`;

  if (direction !== 0) {
    const grid = document.getElementById("daysGrid");
    const fromX = direction > 0 ? "60px" : "-60px";
    grid.animate([
      { opacity: 0, transform: `translateX(${fromX})` },
      { opacity: 1, transform: "translateX(0)" }
    ], { duration: 280, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", fill: "forwards" });
  }

  renderDays();
  renderEvents();
}

function renderDays() {
  daysGrid.innerHTML = "";
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayKey = dateKey(current.getFullYear(), current.getMonth(), current.getDate());

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "day empty";
    daysGrid.appendChild(empty);
  }

  for (let d = 1; d <= totalDays; d++) {
    const key = dateKey(viewYear, viewMonth, d);
    const cell = document.createElement("div");
    cell.className = "day";
    cell.textContent = d;

    if (key === todayKey) cell.classList.add("today");
    if (key === selectedDate) cell.classList.add("selected");

    if (events[key] && events[key].length > 0) {
      const dot = document.createElement("div");
      dot.className = "dot";
      cell.appendChild(dot);
    }

    cell.addEventListener("click", () => {
      selectedDate = key;
      playClick(); // ✅ inside click handler, plays only on click
      renderDays();
      renderEvents();
    });

    daysGrid.appendChild(cell);
  }
}

function renderEvents() {
  eventList.innerHTML = "";

  if (!selectedDate) {
    selectedLabel.textContent = "Select a day";
    return;
  }

  const [y, m, d] = selectedDate.split("-");
  selectedLabel.textContent = `${MONTHS[parseInt(m)-1]} ${parseInt(d)}`;

  const list = events[selectedDate] || [];

  if (list.length === 0) {
    const empty = document.createElement("li");
    empty.className = "no-events";
    empty.textContent = "nakay buhaton ding? · click + para naa";
    eventList.appendChild(empty);
    return;
  }

  list.forEach((name, idx) => {
    const li = document.createElement("li");
    li.className = "event-item";
    li.style.opacity = "0";
    li.style.transform = "translateY(12px)";
    li.style.transition = `opacity 0.25s ease ${idx * 80}ms, transform 0.25s ease ${idx * 80}ms`;

    const seed = document.createElement("div");
    seed.className = "seed";

    const span = document.createElement("span");
    span.className = "event-name";
    span.textContent = name;
    span.title = "Click to edit";
    span.style.cursor = "pointer";

    span.addEventListener("click", () => {
      const input = document.createElement("input");
      input.type = "text";
      input.value = name;
      input.maxLength = 40;
      Object.assign(input.style, {
        background: "rgba(255,255,255,0.2)",
        border: "1.5px solid rgba(255,255,255,0.6)",
        borderRadius: "6px",
        color: "#fff",
        fontFamily: "berry",
        fontSize: "15px",
        fontWeight: "600",
        padding: "2px 6px",
        width: "100%",
        outline: "none",
      });

      span.replaceWith(input);
      input.focus();
      input.select();

      let committed = false;

      function commitEdit() {
        if (committed) return;
        committed = true;
        const newName = input.value.trim();
        if (newName && newName !== name) {
          events[selectedDate][idx] = newName;
          persist();
        }
        renderEvents();
        renderDays();
      }

      input.addEventListener("blur", commitEdit);
      input.addEventListener("keydown", e => {
        if (e.key === "Enter") { input.blur(); }
        if (e.key === "Escape") {
          committed = true;
          renderEvents();
        }
      });
    });

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.textContent = "×";
    del.title = "Delete event";
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteEvent(selectedDate, idx);
    });

    li.appendChild(seed);
    li.appendChild(span);
    li.appendChild(del);
    eventList.appendChild(li);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        li.style.opacity = "1";
        li.style.transform = "translateY(0)";
      });
    });
  });
}

render(0);