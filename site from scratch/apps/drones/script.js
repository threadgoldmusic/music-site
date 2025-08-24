// --- UI Elements ---
const grid = document.getElementById("noteGrid");
const octaveSel = document.getElementById("octave");
const waveformSel = document.getElementById("waveform");
const volumeSlider = document.getElementById("volume");
const stopBtn = document.getElementById("stopBtn");

// 12 pitch classes with pretty labels (sharps/flats shown)
const PITCHES = [
  { idx: 0,  main: "C",  alt: "\u00A0" },           // C
  { idx: 1,  main: "C\u266F", alt: "D\u266D" },     // C♯ / D♭
  { idx: 2,  main: "D",  alt: "\u00A0" },
  { idx: 3,  main: "D\u266F", alt: "E\u266D" },     // D♯ / E♭
  { idx: 4,  main: "E",  alt: "\u00A0" },
  { idx: 5,  main: "F",  alt: "\u00A0" },
  { idx: 6,  main: "F\u266F", alt: "G\u266D" },     // F♯ / G♭
  { idx: 7,  main: "G",  alt: "\u00A0" },
  { idx: 8,  main: "G\u266F", alt: "A\u266D" },     // G♯ / A♭
  { idx: 9,  main: "A",  alt: "\u00A0" },
  { idx:10,  main: "A\u266F", alt: "B\u266D" },     // A♯ / B♭
  { idx:11,  main: "B",  alt: "\u00A0" }
];

// --- Audio setup (lazy-init on first interaction) ---
let audioCtx = null;
let osc = null;
let gain = null;
let running = false;

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  gain = audioCtx.createGain();
  gain.gain.value = Number(volumeSlider.value); // initial volume
  gain.connect(audioCtx.destination);
}

// Create and start a new oscillator if needed (drone-style)
function ensureOscillator() {
  if (osc) return;
  osc = audioCtx.createOscillator();
  osc.type = waveformSel.value; // sine/triangle/sawtooth/square
  osc.connect(gain);
  osc.start();
  running = true;
}

// Smoothly set frequency to avoid clicks
function setFrequency(freq) {
  const now = audioCtx.currentTime;
  // small ramp to avoid zipper/clicks
  osc.frequency.setTargetAtTime(freq, now, 0.01);
}

// Equal temperament: convert pitch-class index & octave to frequency
// MIDI: C-1 = 0 ... A4 = 69 (440 Hz)
function freqFor(idx, octave) {
  const midi = 12 * (Number(octave) + 1) + idx;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Build the grid of buttons
function buildGrid() {
  PITCHES.forEach(p => {
    const btn = document.createElement("button");
    btn.className = "note-btn";
    btn.dataset.idx = p.idx;

    const main = document.createElement("span");
    main.className = "note-name";
    main.textContent = p.main;

    const alt = document.createElement("span");
    alt.className = "note-alt";
    alt.textContent = p.alt;

    btn.appendChild(main);
    btn.appendChild(alt);
    grid.appendChild(btn);

    btn.addEventListener("click", async () => {
      initAudio();
      await audioCtx.resume();   // required on some browsers
      ensureOscillator();

      const octave = octaveSel.value;
      const f = freqFor(p.idx, octave);
      setFrequency(f);

      // gently bring volume up if currently at 0 (after Stop)
      const now = audioCtx.currentTime;
      const target = Number(volumeSlider.value);
      gain.gain.cancelScheduledValues(now);
      // ramp from current value to target
      gain.gain.setTargetAtTime(target, now, 0.03);
    });
  });
}

// Volume & waveform live updates
volumeSlider.addEventListener("input", () => {
  if (!audioCtx || !gain) return;
  const now = audioCtx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(Number(volumeSlider.value), now, 0.02);
});

waveformSel.addEventListener("change", () => {
  if (osc) osc.type = waveformSel.value;
});

// Stop button: gentle fade out, then stop & dispose the oscillator
stopBtn.addEventListener("click", () => {
  if (!audioCtx || !osc || !gain) return;
  const now = audioCtx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(0.0001, now, 0.04);
  setTimeout(() => {
    try { osc.stop(); } catch {}
    osc.disconnect();
    osc = null;
    running = false;
  }, 250);
});

// Build UI and we’re ready
buildGrid();

