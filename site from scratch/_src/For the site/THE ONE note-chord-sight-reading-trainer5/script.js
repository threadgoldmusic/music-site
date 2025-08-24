// Note/Chord Sight Reading Trainer — clean build (accidentals next to notes only)

// ===== DOM =====
const canvas      = document.getElementById('staff');
const ctx         = canvas.getContext('2d');
const bpmInput    = document.getElementById('bpm');
const beatsSel    = document.getElementById('beatsPerChange');
const clefSel     = document.getElementById('clef');
const keySelect   = document.getElementById('keySelect');
const metronomeCk = document.getElementById('metronome');
const startStop   = document.getElementById('startStop');
const errEl       = document.getElementById('error');
const minNoteSel  = document.getElementById('minNote');
const maxNoteSel  = document.getElementById('maxNote');
const spreadInp   = document.getElementById('spread');
const spreadLabel = document.getElementById('spreadLabel');
const leapInp     = document.getElementById('leap');
const leapLabel   = document.getElementById('leapLabel');
const noteCountInp= document.getElementById('noteCount');

// ===== Timing =====
let timer = null;
let running = false;
let changeEvery = Number(beatsSel.value);
let beatCounter = 0;

// ===== Audio (metronome) =====
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}
function clickSound() {
  if (!metronomeCk.checked) return;
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g   = audioCtx.createGain();
  osc.type = 'square';
  osc.frequency.value = 2000;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.25, now + 0.001);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}
function msPerBeat() {
  const bpm = Math.min(300, Math.max(20, Number(bpmInput.value) || 80));
  bpmInput.value = bpm;
  return 60000 / bpm;
}

// ===== Staff geometry =====
const lineGap = 20;
const TREBLE_TOP = 130;
const TREBLE_LINES = [0,1,2,3,4].map(i => TREBLE_TOP + i*lineGap);
const BASS_TOP = 250;
const BASS_LINES = [0,1,2,3,4].map(i => BASS_TOP + i*lineGap);
const staffLeftX  = 90;
const staffRightX = canvas.width - 20;
const trebleClefPos = { x: 24, y: TREBLE_TOP + 54 };
const bassClefPos   = { x: 36, y: BASS_TOP   + 48 };
const noteX = 380;

// Reference E4 = bottom treble line
const LETTERS = ["C","D","E","F","G","A","B"];
const LETTER_INDEX = Object.fromEntries(LETTERS.map((L,i)=>[L,i]));
const LETTER_PC = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
function stepsFromC0(ns){ const m=/^([A-G])(\d+)$/.exec(ns); return (+m[2])*7 + LETTER_INDEX[m[1]]; }
const E4_STEP = stepsFromC0("E4");
const E4_Y = TREBLE_LINES[4];
function yForStep(step){ return E4_Y - 10*(step - E4_STEP); }
function offsetToGlyph(a){ return a===1?"♯":a===-1?"♭":a===2?"♯♯":a===-2?"♭♭":""; }
function realLinesForMode(){
  const mode = clefSel.value;
  if (mode === "treble") return [...TREBLE_LINES];
  if (mode === "bass")   return [...BASS_LINES];
  return [...TREBLE_LINES, ...BASS_LINES].sort((a,b)=>a-b);
}
function drawLedgerLinesForY(y, realLines){
  ctx.lineWidth = 2; const short = 36, half = short/2;
  const set = new Set(realLines); const minL = realLines[0]; const maxL = realLines.at(-1);
  if (y < minL){
    for (let ly=minL-lineGap; y<=ly; ly-=lineGap){
      if (!set.has(ly)){ ctx.beginPath(); ctx.moveTo(noteX-half,ly); ctx.lineTo(noteX+half,ly); ctx.stroke(); }
    }
    return;
  }
  if (y > maxL){
    for (let ly=maxL+lineGap; y>=ly; ly+=lineGap){
      if (!set.has(ly)){ ctx.beginPath(); ctx.moveTo(noteX-half,ly); ctx.lineTo(noteX+half,ly); ctx.stroke(); }
    }
    return;
  }
  let prev=minL, next=maxL;
  for (let i=0;i<realLines.length;i++){
    if (realLines[i]<=y) prev=realLines[i];
    if (realLines[i]>=y){ next=realLines[i]; break; }
  }
  if (next-prev > lineGap){
    for (let ly=prev+lineGap; ly<next; ly+=lineGap){
      if (!set.has(ly)){ ctx.beginPath(); ctx.moveTo(noteX-half,ly); ctx.lineTo(noteX+half,ly); ctx.stroke(); }
    }
  }
}

// ===== Keys & signatures (15 major + 15 minor, accidentals applied per note) =====
const ALL_MAJOR = [
  "C major","G major","D major","A major","E major","B major","F# major","C# major",
  "F major","Bb major","Eb major","Ab major","Db major","Gb major","Cb major"
];
const ALL_MINOR = [
  "A minor","E minor","B minor","F# minor","C# minor","G# minor","D# minor","A# minor",
  "D minor","G minor","C minor","F minor","Bb minor","Eb minor","Ab minor"
];
const SHARP_ORDER = ["F","C","G","D","A","E","B"];
const FLAT_ORDER  = ["B","E","A","D","G","C","F"];
const SIG_COUNTS = new Map([
  ["C major",0],["G major",1],["D major",2],["A major",3],["E major",4],["B major",5],["F# major",6],["C# major",7],
  ["A minor",0],["E minor",1],["B minor",2],["F# minor",3],["C# minor",4],["G# minor",5],["D# minor",6],["A# minor",7],
  ["F major",1],["Bb major",2],["Eb major",3],["Ab major",4],["Db major",5],["Gb major",6],["Cb major",7],
  ["D minor",1],["G minor",2],["C minor",3],["F minor",4],["Bb minor",5],["Eb minor",6],["Ab minor",7]
]);
function sigTypeForKey(key){
  if (key === "Chromatic") return {type:"none", count:0};
  const count = SIG_COUNTS.get(key);
  if (count == null) return {type:"none", count:0};
  const sharpSide = new Set(["C major","A minor","G major","D major","A major","E major","B major","F# major","C# major",
                             "E minor","B minor","F# minor","C# minor","G# minor","D# minor","A# minor"]);
  return { type: sharpSide.has(key) ? "sharp" : "flat", count };
}
function keyAccidentalMap(key){
  const info = sigTypeForKey(key);
  if (info.type === "none") return null;
  const map = {C:0,D:0,E:0,F:0,G:0,A:0,B:0};
  if (info.type === "sharp"){
    for (let i=0;i<info.count;i++){ map[SHARP_ORDER[i]] = 1; }
  } else {
    for (let i=0;i<info.count;i++){ map[FLAT_ORDER[i]] = -1; }
  }
  return map;
}
function keyLetterToOffset(key, L){
  const km = keyAccidentalMap(key);
  if (!km) return 0;
  return km[L]||0;
}

// Build keys select
function buildKeySelect(){
  keySelect.innerHTML="";
  const optChrom=document.createElement("option"); optChrom.value="Chromatic"; optChrom.textContent="Chromatic"; keySelect.appendChild(optChrom);
  const ogMaj=document.createElement("optgroup"); ogMaj.label="Major keys";
  ALL_MAJOR.forEach(k=>{ const o=document.createElement("option"); o.value=k;o.textContent=k; ogMaj.appendChild(o); });
  keySelect.appendChild(ogMaj);
  const ogMin=document.createElement("optgroup"); ogMin.label="Minor keys";
  ALL_MINOR.forEach(k=>{ const o=document.createElement("option"); o.value=k;o.textContent=k; ogMin.appendChild(o); });
  keySelect.appendChild(ogMin);
  keySelect.value="Chromatic";
}

// ===== Pools (for chords) =====
const CHROMATIC_ROOTS = ["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];
const CHROM_BASIC = ["maj","min","dim","aug"];
const CHROM_ADV7  = ["maj7","min7","7","ø7","dim7"];
function triadName(root,q){ return q==="maj"?root:q==="min"?root+"m":q==="dim"?root+"dim":root+"aug"; }
function seventhName(root,q){ return q==="maj7"?root+"maj7":q==="min7"?root+"m7":q==="7"?root+"7":q==="ø7"?root+"ø7":root+"dim7"; }
function chromAdvancedSet(){ const out=[]; for(const r of CHROMATIC_ROOTS){ for(const q of CHROM_BASIC) out.push(triadName(r,q)); for(const q of CHROM_ADV7) out.push(seventhName(r,q)); } return out; }

let chordPool=[]; let lastChordLabel=null;
function getScaleForKey(key){
  if (key==="Chromatic") return null;
  const tonic = key.split(" ")[0][0]; // letter only
  const letters = ["C","D","E","F","G","A","B"];
  const map = keyAccidentalMap(key) || {C:0,D:0,E:0,F:0,G:0,A:0,B:0};
  const rot = letters.indexOf(tonic);
  const rotLetters = letters.slice(rot).concat(letters.slice(0,rot));
  return rotLetters.map(L => {
    const off = map[L]||0;
    if (off===1) return L+"#";
    if (off===-1) return L+"b";
    if (off===2) return L+"##";
    if (off===-2) return L+"bb";
    return L;
  });
}
function rebuildPool(){
  const key = keySelect.value;
  if (key === "Chromatic"){ chordPool = chromAdvancedSet(); return; }
  const scale = getScaleForKey(key);
  if (!scale){ chordPool = chromAdvancedSet(); return; }
  const major = /major$/.test(key);
  const triQual = major?["maj","min","min","maj","maj","min","dim"]:["min","dim","maj","min","min","maj","maj"];
  const sevQual = major?["maj7","min7","min7","maj7","7","min7","ø7"]:["min7","ø7","maj7","min7","min7","maj7","7"];
  const triads = triQual.map((q,i)=> triadName(scale[i], q));
  const sevenths = sevQual.map((q,i)=> seventhName(scale[i], q));
  chordPool = triads.concat(sevenths);
}
function pickChordLabel(){
  if (chordPool.length===0) return "C";
  let c; for (let i=0;i<5;i++){ c=chordPool[Math.floor(Math.random()*chordPool.length)]; if (c!==lastChordLabel) break; }
  lastChordLabel=c; return c;
}

// ===== Spread & Leap logic =====
const RANGE_MIN="D1", RANGE_MAX="B6";
let allowedSteps=[];
let lastCenterStep=null;

function buildRange(minNote,maxNote){ let a=stepsFromC0(minNote), b=stepsFromC0(maxNote); if (a>b) [a,b]=[b,a]; const out=[]; for(let s=a;s<=b;s++) out.push(s); return out; }
function noteFromStep(step){ const oct=Math.floor(step/7); const L=LETTERS[step%7]; return `${L}${oct}`; }
function updateAllowedSteps(){
  let minN=minNoteSel.value, maxN=maxNoteSel.value;
  if (stepsFromC0(minN) > stepsFromC0(maxN)){ [minN,maxN]=[maxN,minN]; minNoteSel.value=minN; maxNoteSel.value=maxN; }
  allowedSteps = buildRange(minN,maxN);
  lastCenterStep=null;
}

function pickCenterStep(){
  if (allowedSteps.length===0) allowedSteps = buildRange(RANGE_MIN, RANGE_MAX);
  const minS = allowedSteps[0], maxS = allowedSteps.at(-1);
  const allowedSpan = maxS - minS;
  const leapNorm = Math.max(0, Math.min(1, Number(leapInp.value)/100));
  const maxLeapSteps = Math.round(leapNorm * allowedSpan);
  if (lastCenterStep == null){
    const center = allowedSteps[Math.floor(Math.random() * allowedSteps.length)];
    lastCenterStep = center;
    return center;
  }
  const low = Math.max(minS, lastCenterStep - maxLeapSteps);
  const high= Math.min(maxS, lastCenterStep + maxLeapSteps);
  const center = Math.floor(low + Math.random() * (high - low + 1));
  lastCenterStep = center;
  return center;
}

function realizeSingleNote(){
  if (allowedSteps.length===0) allowedSteps = buildRange(RANGE_MIN, RANGE_MAX);
  const minS = allowedSteps[0], maxS = allowedSteps.at(-1);
  const allowedSpan = maxS - minS;
  const center = pickCenterStep();
  const spreadNorm = Math.max(0, Math.min(1, Number(spreadInp.value)/100));
  const targetSpan = Math.round(spreadNorm * Math.max(1, Math.floor(allowedSpan * 0.9)));
  const half = Math.floor(targetSpan / 2);
  let winMin = Math.max(minS, center - half);
  let winMax = Math.min(maxS, center + half);
  if (winMax < winMin) [winMin, winMax] = [winMax, winMin];
  const step = Math.floor(winMin + Math.random() * (winMax - winMin + 1));
  const L = LETTERS[step % 7];
  let accOffset;
  if (keySelect.value === "Chromatic") {
    const r = Math.random();
    accOffset = r < 0.33 ? -1 : (r < 0.66 ? 0 : 1);
    if ((L==="E" || L==="B") && accOffset===1) accOffset = 0; // avoid E# / B#
    if ((L==="C" || L==="F") && accOffset===-1) accOffset = 0; // avoid Cb / Fb
  } else {
    accOffset = keyLetterToOffset(keySelect.value, L);
  }
  return [{ step, L, accOffset, y: yForStep(step) }];
}

// Chord spelling helpers
function accToOffset(acc){ return acc==="##"?2:acc==="bb"?-2:acc==="#"?1:acc==="b"?-1:0; }
function parseRootStr(s){ const m=/^([A-G])(#{1}|b{1})?$/.exec(s); return { L:m[1], acc:m[2]||null }; }
const INTERVALS = { M3:4, m3:3, P5:7, d5:6, A5:8, M7:11, m7:10, d7:9 };
const STEP_OFF  = { "3rd":2, "5th":4, "7th":6 };
function desiredAccFor(L, desiredPc){
  const basePc=LETTER_PC[L]; let a=(desiredPc-basePc)%12; if (a<0) a+=12; if (a>6) a-=12; if (a>2) a=2; if (a<-2) a=-2; return a;
}
function spellChromaticChord(rootStr,quality){
  const {L,acc} = parseRootStr(rootStr);
  const rootPc = (LETTER_PC[L] + accToOffset(acc)) % 12;
  const tones=[{ L, accOffset: accToOffset(acc) }];
  function add(stepName, semis){
    const targetLetter = LETTERS[(LETTER_INDEX[L] + STEP_OFF[stepName]) % 7];
    const targetPc = (rootPc + semis) % 12;
    tones.push({ L: targetLetter, accOffset: desiredAccFor(targetLetter, targetPc) });
  }
  switch(quality){
    case "maj": add("3rd",INTERVALS.M3); add("5th",INTERVALS.P5); break;
    case "min": add("3rd",INTERVALS.m3); add("5th",INTERVALS.P5); break;
    case "dim": add("3rd",INTERVALS.m3); add("5th",INTERVALS.d5); break;
    case "aug": add("3rd",INTERVALS.M3); add("5th",INTERVALS.A5); break;
    case "maj7": add("3rd",INTERVALS.M3); add("5th",INTERVALS.P5); add("7th",INTERVALS.M7); break;
    case "min7": add("3rd",INTERVALS.m3); add("5th",INTERVALS.P5); add("7th",INTERVALS.m7); break;
    case "7":    add("3rd",INTERVALS.M3); add("5th",INTERVALS.P5); add("7th",INTERVALS.m7); break;
    case "ø7":   add("3rd",INTERVALS.m3); add("5th",INTERVALS.d5); add("7th",INTERVALS.m7); break;
    case "dim7": add("3rd",INTERVALS.m3); add("5th",INTERVALS.d5); add("7th",INTERVALS.d7); break;
  }
  return tones;
}

function realizeChordSteps(tones){
  const n = Math.max(1, Math.min(8, Number(noteCountInp.value) || 3));
  if (n === 1) return realizeSingleNote();

  if (allowedSteps.length===0) allowedSteps = buildRange(RANGE_MIN, RANGE_MAX);
  const minS = allowedSteps[0], maxS = allowedSteps.at(-1);
  const allowedSpan = maxS - minS;
  const center = pickCenterStep();
  const spreadNorm = Math.max(0, Math.min(1, Number(spreadInp.value)/100));
  const minSpan = Math.max(0, n - 1);
  const maxSpan = Math.max(minSpan, Math.floor(allowedSpan * 0.9));
  const targetSpan = Math.round(minSpan + spreadNorm * (maxSpan - minSpan));
  const half = Math.floor(targetSpan / 2);
  let winMin = Math.max(minS, center - half);
  let winMax = Math.min(maxS, center + half);
  if ((winMax - winMin + 1) < n){
    const need = n - (winMax - winMin + 1);
    winMin = Math.max(minS, winMin - Math.ceil(need/2));
    winMax = Math.min(maxS, winMax + Math.floor(need/2));
  }

  const letters = tones.map(t=>t.L);
  const accByL  = Object.fromEntries(tones.map(t=>[t.L, t.accOffset]));
  let candidates = [];
  for (let s = winMin; s <= winMax; s++){
    const L = LETTERS[s % 7];
    if (letters.includes(L)) candidates.push(s);
  }
  if (candidates.length < n){
    candidates = [];
    for (let s = minS; s <= maxS; s++){
      const L = LETTERS[s % 7];
      if (letters.includes(L)) candidates.push(s);
    }
  }
  if (candidates.length === 0) candidates = allowedSteps.slice();

  const picked = [];
  if (candidates.length >= n){
    for (let i=0;i<n;i++){
      const idx = Math.round(i * (candidates.length - 1) / Math.max(1, (n - 1)));
      picked.push(candidates[idx]);
    }
    for (let i=0; i<picked.length; i++){
      const jitter = Math.floor((Math.random() - 0.5) * Math.max(1, Math.floor(targetSpan * 0.05)));
      picked[i] = Math.min(winMax, Math.max(winMin, picked[i] + jitter));
    }
    picked.sort((a,b)=>a-b);
    for (let i=1;i<picked.length;i++){
      if (picked[i] === picked[i-1]) picked[i] = Math.min(winMax, picked[i] + 1);
    }
  } else {
    const used = new Set();
    while (picked.length < n && candidates.length){
      const s = candidates.splice(Math.floor(Math.random()*candidates.length),1)[0];
      if (!used.has(s)){ used.add(s); picked.push(s); }
    }
    picked.sort((a,b)=>a-b);
  }

  return picked.map(s=>({ step:s, L:LETTERS[s%7], accOffset: (accByL[LETTERS[s%7]] ?? keyLetterToOffset(keySelect.value, LETTERS[s%7])), y:yForStep(s) }));
}

// ===== Draw helpers =====
function drawStaves(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle="black"; ctx.lineWidth=2;
  ctx.textBaseline = "middle";
  const mode=clefSel.value;
  if (mode==="treble" || mode==="grand"){
    for(const y of TREBLE_LINES){ ctx.beginPath(); ctx.moveTo(staffLeftX,y); ctx.lineTo(staffRightX,y); ctx.stroke(); }
    ctx.font="120px serif"; ctx.fillText("𝄞", trebleClefPos.x, trebleClefPos.y);
  }
  if (mode==="bass" || mode==="grand"){
    for(const y of BASS_LINES){ ctx.beginPath(); ctx.moveTo(staffLeftX,y); ctx.lineTo(staffRightX,y); ctx.stroke(); }
    ctx.font="95px serif"; ctx.fillText("𝄢", bassClefPos.x, bassClefPos.y);
  }
}

function drawPoints(points){
  const realLines = realLinesForMode();
  points.sort((a,b)=>a.y-b.y);
  let lastY=null, toggle=false;
  for (const p of points){
    p.xOff = 0;
    if (lastY!==null && Math.abs(p.y-lastY)<=10){ p.xOff = toggle?-9:9; toggle=!toggle; } else { toggle=false; }
    lastY = p.y;
  }
  drawStaves();
  ctx.font="28px serif"; ctx.textBaseline="middle"; ctx.fillStyle="#111";
  for (const p of points){ const g=offsetToGlyph(p.accOffset); if (g) ctx.fillText(g, noteX + p.xOff - 28, p.y); }
  for (const p of points){ ctx.beginPath(); ctx.ellipse(noteX + p.xOff, p.y, 12, 8, 0, 0, Math.PI*2); ctx.fillStyle="#111"; ctx.fill(); }
  for (const p of points){ drawLedgerLinesForY(p.y, realLines); }
}

// ===== Transport =====
function tick(){ clickSound(); beatCounter=(beatCounter+1)%changeEvery; if (beatCounter===0) renderChordOrNote(); }
function start(){ beatCounter=0; renderChordOrNote(); timer=setInterval(tick, msPerBeat()); running=true; startStop.textContent="Stop"; }
function stop(){ clearInterval(timer); timer=null; running=false; startStop.textContent="Start"; }

// ===== Events =====
startStop.addEventListener('click', ()=> running?stop():start());
bpmInput.addEventListener('input', ()=> { if (running){ stop(); start(); } });
beatsSel.addEventListener('change', ()=> { changeEvery=Number(beatsSel.value); beatCounter=0; if (running){ stop(); start(); } });
clefSel.addEventListener('change', ()=> { lastCenterStep=null; renderChordOrNote(); });
keySelect.addEventListener('change', ()=> { rebuildPool(); lastCenterStep=null; if (running){ stop(); start(); } else { renderChordOrNote(); } });
minNoteSel.addEventListener('change', ()=> { updateAllowedSteps(); renderChordOrNote(); });
maxNoteSel.addEventListener('change', ()=> { updateAllowedSteps(); renderChordOrNote(); });
spreadInp.addEventListener('input', ()=> {
  const v = Number(spreadInp.value);
  spreadLabel.textContent = v < 20 ? "Compact" : v < 60 ? "Medium" : "Wide";
  renderChordOrNote();
});
leapInp.addEventListener('input', ()=> {
  const v = Number(leapInp.value);
  leapLabel.textContent = v < 20 ? "Small" : v < 60 ? "Medium" : "Large";
});
noteCountInp.addEventListener('input', ()=> {
  const v = Math.max(1, Math.min(8, Number(noteCountInp.value) || 3));
  noteCountInp.value = v;
  lastCenterStep=null;
  renderChordOrNote();
});

// ===== Init =====
function init(){
  // Build range selects
  [minNoteSel,maxNoteSel].forEach(sel=> sel.innerHTML="");
  const allSteps=buildRange("D1","B6");
  const allLabels=allSteps.map(step=>noteFromStep(step));
  for(const n of allLabels){
    const o1=document.createElement("option"); o1.value=o1.textContent=n; minNoteSel.appendChild(o1);
    const o2=document.createElement("option"); o2.value=o2.textContent=n; maxNoteSel.appendChild(o2);
  }
  minNoteSel.value="D1"; maxNoteSel.value="B6";
  updateAllowedSteps();
  // Keys
  buildKeySelect();
  rebuildPool();
  // First render
  renderChordOrNote();
}
function renderChordOrNote(){
  errEl.textContent = "";
  try {
    const n = Math.max(1, Math.min(8, Number(noteCountInp.value) || 3));
    let points;
    if (n === 1){
      points = realizeSingleNote();
    } else {
      const label = pickChordLabel();
      const m = /^([A-G](?:#|b)?)(.*)$/.exec(label);
      const root = m[1], qual = m[2] || "";
      const qMap = { "": "maj", "m":"min", "dim":"dim", "aug":"aug", "maj7":"maj7", "m7":"min7", "7":"7", "ø7":"ø7", "dim7":"dim7" };
      const key = keySelect.value;
      let tones;
      if (key === "Chromatic"){
        tones = spellChromaticChord(root, qMap[qual]);
      } else {
        const scale = getScaleForKey(key);
        const deg = scale.findIndex(s => s === root);
        if (deg === -1){
          tones = spellChromaticChord(root, qMap[qual]);
        } else {
          const need7 = /maj7|m7|ø7|dim7|[^m]7$/.test(qual);
          const thirds = [0,2,4].concat(need7?[6]:[]);
          tones = thirds.map(off => {
            const tone = scale[(deg + off) % 7];
            const mm = /^([A-G])(#{1,2}|b{1,2})?$/.exec(tone);
            return { L:mm[1], accOffset: (mm[2]==="##"?2:mm[2]==="bb"?-2:mm[2]==="#"?1:mm[2]==="b"?-1:0) };
          });
        }
      }
      points = realizeChordSteps(tones);
    }
    drawPoints(points);
  } catch (e) {
    drawStaves();
    errEl.textContent = "Error: " + (e && e.message ? e.message : e);
  }
}
init();
