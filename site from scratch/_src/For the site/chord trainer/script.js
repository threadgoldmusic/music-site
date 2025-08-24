// --- Roots (internal = 0..11); display varies by accidental preference ---
const ROOTS_SHARP = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const ROOTS_FLAT  = ["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"];
const ENHARMONIC_IDX = new Set([1,3,6,8,10]); // indices that have distinct ♯/♭ names

// Chord qualities (triads, 7ths, extensions, sus, etc.)
const QUALITIES = [
  // Triads
  { id: "maj",   label: "maj",    name: (r) => r },            // major triad shown as "C"
  { id: "min",   label: "min",    name: (r) => r + "m" },      // "Cm"
  { id: "aug",   label: "aug",    name: (r) => r + "aug" },    // "Caug"
  { id: "dim",   label: "dim",    name: (r) => r + "dim" },    // "Cdim"

  // Sevenths
  { id: "7",     label: "7",      name: (r) => r + "7" },      // Dominant 7
  { id: "maj7",  label: "maj7",   name: (r) => r + "maj7" },
  { id: "m7",    label: "m7",     name: (r) => r + "m7" },
  { id: "m7b5",  label: "m7♭5",   name: (r) => r + "m7♭5" },   // Half-diminished
  { id: "dim7",  label: "dim7",   name: (r) => r + "dim7" },   // Fully diminished

  // Suspensions
  { id: "sus2",  label: "sus2",   name: (r) => r + "sus2" },
  { id: "sus4",  label: "sus4",   name: (r) => r + "sus4" },

  // Sixths / adds
  { id: "6",     label: "6",      name: (r) => r + "6" },
  { id: "m6",    label: "m6",     name: (r) => r + "m6" },
  { id: "add9",  label: "add9",   name: (r) => r + "add9" },

  // Extensions
  { id: "9",     label: "9",      name: (r) => r + "9" },
  { id: "m9",    label: "m9",     name: (r) => r + "m9" },
  { id: "maj9",  label: "maj9",   name: (r) => r + "maj9" },
  { id: "11",    label: "11",     name: (r) => r + "11" },
  { id: "13",    label: "13",     name: (r) => r + "13" },
];

// --- DOM elements ---
const displayEl = document.getElementById("display");
const speedInput = document.getElementById("speed");
const startStopBtn = document.getElementById("startStop");
const grid = document.getElementById("qualityGrid");
const btnMajMinOnly = document.getElementById("majMinOnly");
const btnSelectAll = document.getElementById("selectAll");
const accPrefEl = document.getElementById("accPref");

// --- State ---
let activeQualityIds = new Set(["maj", "min"]); // default: just Maj & Min
let timer = null;
let lastShown = null;
let running = false;

// Build the quality toggle grid
function buildQualityGrid() {
  QUALITIES.forEach(q => {
    const btn = document.createElement("button");
    btn.className = "qual-btn" + (activeQualityIds.has(q.id) ? " active" : "");
    btn.textContent = q.label;
    btn.dataset.id = q.id;
    btn.addEventListener("click", () => toggleQuality(btn, q.id));
    grid.appendChild(btn);
  });
}
buildQualityGrid();

function toggleQuality(btn, id) {
  if (activeQualityIds.has(id)) {
    activeQualityIds.delete(id);
    btn.classList.remove("active");
  } else {
    activeQualityIds.add(id);
    btn.classList.add("active");
  }
}

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Name the root according to accidental preference
function rootName(idx) {
  const pref = accPrefEl.value; // 'random' | 'sharps' | 'flats'
  if (pref === "sharps") return ROOTS_SHARP[idx];
  if (pref === "flats")  return ROOTS_FLAT[idx];
  // random per chord when enharmonic exists; naturals are identical
  if (ENHARMONIC_IDX.has(idx)) {
    return Math.random() < 0.5 ? ROOTS_SHARP[idx] : ROOTS_FLAT[idx];
  }
  return ROOTS_SHARP[idx]; // same as flat for naturals
}

function nextChord(forceNew = false) {
  if (activeQualityIds.size === 0) {
    displayEl.textContent = "—";
    return;
  }
  const activeQuals = QUALITIES.filter(q => activeQualityIds.has(q.id));
  let idx, qual, name;
  do {
    idx = Math.floor(Math.random() * 12); // 0..11
    qual = randomChoice(activeQuals);
    name = qual.name(rootName(idx));
  } while (!forceNew && activeQuals.length * 12 > 1 && name === lastShown);

  lastShown = name;
  displayEl.textContent = name;
}

function start() {
  const delay = Math.max(200, Number(speedInput.value) * 1000);
  timer = setInterval(() => nextChord(false), delay);
  nextChord(true);
  running = true;
  startStopBtn.textContent = "Stop";
}

function stop() {
  clearInterval(timer);
  timer = null;
  running = false;
  startStopBtn.textContent = "Start";
}

// Controls
startStopBtn.addEventListener("click", () => {
  if (running) stop();
  else {
    if (activeQualityIds.size === 0) {
      alert("Select at least one chord quality.");
      return;
    }
    start();
  }
});

btnMajMinOnly.addEventListener("click", () => {
  activeQualityIds = new Set(["maj", "min"]);
  refreshButtons();
});

btnSelectAll.addEventListener("click", () => {
  activeQualityIds = new Set(QUALITIES.map(q => q.id));
  refreshButtons();
});

function refreshButtons() {
  document.querySelectorAll(".qual-btn").forEach(btn => {
    if (activeQualityIds.has(btn.dataset.id)) btn.classList.add("active");
    else btn.classList.remove("active");
  });
}

