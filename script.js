const timeDisplay = document.getElementById("time-display");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const modeBtns = document.querySelectorAll(".mode-btn");
const themeToggle = document.getElementById("theme-toggle");

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

let timerId = null;
let isRunning = false;
let currentModeMinutes = 25;
let secondsLeft = currentModeMinutes * 60;

// --- Timer Logic ---
function updateDisplay() {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  timeDisplay.textContent = formatted;
  document.title = `${formatted} — FocusFlow`;
}

function toggleTimer() {
  if (isRunning) {
    clearInterval(timerId);
    isRunning = false;
    startBtn.textContent = "Start";
  } else {
    isRunning = true;
    startBtn.textContent = "Pause";
    timerId = setInterval(() => {
      if (secondsLeft > 0) {
        secondsLeft--;
        updateDisplay();
      } else {
        clearInterval(timerId);
        isRunning = false;
        startBtn.textContent = "Start";
        playChime();
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerId);
  isRunning = false;
  startBtn.textContent = "Start";
  secondsLeft = currentModeMinutes * 60;
  updateDisplay();
}

function playChime() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5 note
  osc.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.5);
}

modeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    modeBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentModeMinutes = Number(btn.dataset.time);
    resetTimer();
  });
});

startBtn.addEventListener("click", toggleTimer);
resetBtn.addEventListener("click", resetTimer);

// --- Theme Logic ---
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// --- Task Logic (Saved in localStorage) ---
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveAndRenderTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.done ? "done" : ""}`;

    const span = document.createElement("span");
    span.textContent = task.text;
    span.addEventListener("click", () => {
      tasks[index].done = !tasks[index].done;
      saveAndRenderTasks();
    });

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "×";
    delBtn.addEventListener("click", () => {
      tasks.splice(index, 1);
      saveAndRenderTasks();
    });

    li.append(span, delBtn);
    taskList.appendChild(li);
  });
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  taskInput.value = "";
  saveAndRenderTasks();
});

updateDisplay();
saveAndRenderTasks();