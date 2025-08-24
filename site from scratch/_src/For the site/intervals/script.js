// Interval set (12 buttons, renamed with your changes)
const intervals = [
  "1", "b2/b9", "2/9", "b3",
  "3", "4", "b5/#4", "5",
  "b6/b13", "6/13", "b7", "7"
];

const display = document.getElementById("display");
const startStopBtn = document.getElementById("startStop");
const speedInput = document.getElementById("speed");
const grid = document.getElementById("intervalButtons");

let activeIntervals = new Set(intervals);
let timer = null;
let lastShown = null;
let running = false;

// build interval toggle buttons
intervals.forEach(iv => {
  const btn = document.createElement("button");
  btn.textContent = iv;
  btn.className = "interval-btn active";
  btn.onclick = () => toggleInterval(btn, iv);
  grid.appendChild(btn);
});

function toggleInterval(btn, iv) {
  if (activeIntervals.has(iv)) {
    activeIntervals.delete(iv);
    btn.classList.remove("active");
  } else {
    activeIntervals.add(iv);
    btn.classList.add("active");
  }
}

function showRandom(forceNew=false) {
  if (activeIntervals.size === 0) {
    display.textContent = "—";
    return;
  }
  let choices = Array.from(activeIntervals);
  let choice;
  do {
    choice = choices[Math.floor(Math.random()*choices.length)];
  } while (!forceNew && choices.length > 1 && choice === lastShown);

  lastShown = choice;
  display.textContent = choice;
}

function start() {
  const delay = Math.max(200, Number(speedInput.value) * 1000);
  timer = setInterval(() => showRandom(false), delay);
  showRandom(true);
  running = true;
  startStopBtn.textContent = "Stop";
}

function stop() {
  clearInterval(timer);
  timer = null;
  running = false;
  startStopBtn.textContent = "Start";
}

startStopBtn.onclick = () => {
  if (running) stop();
  else {
    if (activeIntervals.size === 0) {
      alert("Select at least one interval!");
      return;
    }
    start();
  }
};

