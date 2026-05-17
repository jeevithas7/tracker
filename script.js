const quotes = [

  "Small progress is still progress.",
  "Consistency creates success.",
  "Discipline beats motivation.",
  "Push yourself every day.",
  "You become your habits."

];

document.getElementById("quote").innerText =
  quotes[Math.floor(Math.random() * quotes.length)];

let habits = JSON.parse(localStorage.getItem("habits")) || [];
let xp = parseInt(localStorage.getItem("xp")) || 0;
let water = parseInt(localStorage.getItem("water")) || 0;

const today = new Date().toDateString();

if (localStorage.getItem("lastLogin") !== today) {

  xp += 5;

  localStorage.setItem("lastLogin", today);

}

function saveData() {

  localStorage.setItem("habits", JSON.stringify(habits));
  localStorage.setItem("xp", xp);
  localStorage.setItem("water", water);

}

function showPopup(message) {

  const popup = document.getElementById("popup");

  popup.innerText = message;

  popup.style.display = "block";

  setTimeout(() => {

    popup.style.display = "none";

  }, 2000);

}

function addHabit() {

  const input = document.getElementById("habitInput");
  const category = document.getElementById("category").value;

  if (input.value.trim() === "") {

    alert("Enter a habit");
    return;

  }

  habits.push({

    name: input.value,
    category: category,
    progress: 0,
    streak: 0,
    completedDates: []

  });

  input.value = "";

  saveData();
  renderHabits();

}

function completeHabit(index) {

  const today = new Date().toDateString();

  if (habits[index].completedDates.includes(today)) {

    alert("Already completed today");
    return;

  }

  const lastDate =
    habits[index].completedDates[habits[index].completedDates.length - 1];

  const yesterday = new Date();

  yesterday.setDate(yesterday.getDate() - 1);

  if (lastDate) {

    const last = new Date(lastDate).toDateString();

    if (last === yesterday.toDateString()) {

      habits[index].streak++;

    } else {

      habits[index].streak = 1;

    }

  } else {

    habits[index].streak = 1;

  }

  habits[index].progress++;

  habits[index].completedDates.push(today);

  xp += 10;

  document.getElementById("ding").play();

  showPopup("🎉 Habit Completed +10 XP");

  if (habits[index].progress === 30) {

    showPopup("🏆 30 Day Challenge Completed");

  }

  saveData();
  renderHabits();

}

function deleteHabit(index) {

  habits.splice(index, 1);

  saveData();
  renderHabits();

}

function editHabit(index) {

  const newName = prompt(
    "Edit Habit",
    habits[index].name
  );

  if (newName) {

    habits[index].name = newName;

    saveData();
    renderHabits();

  }

}

function renderHabits() {

  const grid = document.getElementById("habitGrid");

  grid.innerHTML = "";

  let best = 0;

  habits.forEach((habit, index) => {

    if (habit.streak > best) {

      best = habit.streak;

    }

    let percent = (habit.progress / 30) * 100;

    let badge = "Beginner";

    if (habit.streak >= 5) {

      badge = "Consistent";

    }

    if (habit.streak >= 15) {

      badge = "Discipline Master";

    }

    grid.innerHTML += `

    <div class="habit-card">

    <h3>${habit.name}</h3>

    <p>${habit.category}</p>

    <p>🔥 Streak: ${habit.streak}</p>

    <p>✅ ${habit.progress}/30 Days</p>

    <div class="badge">${badge}</div>

    <div class="progress-bar">
    <div class="progress" style="width:${percent}%"></div>
    </div>

    <div class="buttons">

    <button class="complete"
    onclick="completeHabit(${index})">
    Complete
    </button>

    <button class="edit"
    onclick="editHabit(${index})">
    Edit
    </button>

    <button class="delete"
    onclick="deleteHabit(${index})">
    Delete
    </button>

    </div>

    </div>

    `;

  });

  document.getElementById("totalHabits").innerText =
    habits.length;

  document.getElementById("xp").innerText =
    xp;

  document.getElementById("bestStreak").innerText =
    best + "🔥";

  document.getElementById("level").innerText =
    Math.floor(xp / 100) + 1;

  if (xp >= 100) {

    document.getElementById("achievement").innerText =
      "🔥 Rising Star";

  }

  if (xp >= 300) {

    document.getElementById("achievement").innerText =
      "👑 Habit Legend";

  }

  updateChart();
  generateCalendar();

}

function drinkWater() {

  if (water < 8) {

    water++;

    document.getElementById("waterText").innerText =
      `${water} / 8 Glasses`;

    saveData();

  }

}

document.getElementById("waterText").innerText =
  `${water} / 8 Glasses`;

let time = 1500;
let running = false;
let interval;

function startTimer() {

  if (running) return;

  running = true;

  interval = setInterval(() => {

    let mins = Math.floor(time / 60);
    let secs = time % 60;

    document.getElementById("timer").innerText =
      `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    time--;

    if (time < 0) {

      clearInterval(interval);

      running = false;

      time = 1500;

      showPopup("🎉 Focus Session Complete");

      document.getElementById("timer").innerText = "25:00";

    }

  }, 1000);

}

function toggleDark() {

  document.body.classList.toggle("dark");

}

function resetData() {

  if (confirm("Delete all habits?")) {

    localStorage.clear();
    location.reload();

  }

}

function generateCalendar() {

  const calendar = document.getElementById("calendar");

  calendar.innerHTML = "";

  for (let i = 0; i < 35; i++) {

    const box = document.createElement("div");

    box.classList.add("day");

    if (i < xp / 10) {

      box.classList.add("active-day");

    }

    calendar.appendChild(box);

  }

}

const ctx = document.getElementById("chart");

const chart = new Chart(ctx, {

  type: 'bar',

  data: {

    labels: [],

    datasets: [{

      label: 'Habit Progress',

      data: [],
      borderWidth: 1

    }]

  },

  options: {

    responsive: true,

    scales: {

      y: {

        beginAtZero: true,
        max: 30

      }

    }

  }

});

function updateChart() {

  chart.data.labels =
    habits.map(h => h.name);

  chart.data.datasets[0].data =
    habits.map(h => h.progress);

  chart.update();

}

renderHabits();