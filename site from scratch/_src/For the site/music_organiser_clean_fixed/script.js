// Music Knowledge Organiser
// Elements → Term pages with parents, breadcrumbs, and global search

// ===== Theme toggle =====
const themeToggle = document.getElementById('themeToggle');
if (themeToggle){
  const saved = localStorage.getItem('mko-theme');
  if (saved === 'dark') document.body.setAttribute('data-theme','dark');
  themeToggle.textContent = document.body.getAttribute('data-theme')==='dark' ? '☀️ Light' : '🌙 Dark';
  themeToggle.addEventListener('click', ()=>{
    const dark = document.body.getAttribute('data-theme')==='dark';
    if (dark) document.body.removeAttribute('data-theme');
    else document.body.setAttribute('data-theme','dark');
    localStorage.setItem('mko-theme', dark ? '' : 'dark');
    themeToggle.textContent = dark ? '🌙 Dark' : '☀️ Light';
  });
}

// ===== Data =====
const TERMS = {
  // Elements of Music (top-level)
  pitch:   { name: "Pitch", def: "How high or low a sound is.", links: ["melody","interval","tonality","modulation"] },
  duration:{ name: "Duration", def: "How long a note or sound lasts.", links: ["rhythm","metre","note-values","rests"] },
  dynamics:{ name: "Dynamics", def: "How loud or quiet the music is.", links: ["crescendo","diminuendo","piano","forte","sforzando","mezzo-forte","mezzo-piano","pianissimo","fortissimo"] },
  tempo:   { name: "Tempo", def: "The speed of the music.", links: ["accelerando","ritardando","a-tempo","allegro","andante","adagio","presto","rubato","bpm"] },
  texture: { name: "Texture", def: "How the layers of sound fit together.", links: ["monophonic","homophonic","polyphonic","melody-accompaniment","unison","canon","heterophonic","antiphonal"] },
  timbre:  { name: "Timbre (Sonority)", def: "The tone colour or character of a sound.", links: ["bright","warm","mellow","pizzicato","arco","tremolo","mute","vibrato"] },
  structure:{name: "Structure (Form)", def: "How sections of a piece are arranged.", links: ["binary","ternary","rondo","strophic","through-composed","verse-chorus","call-and-response","12-bar-blues","bridge","middle-8"] },
  melody:  { name: "Melody", def: "A tune; a sequence of pitches.", links: ["conjunct","disjunct","motif","sequence","ornament","trill","mordent","ostinato","riff","glissando","pitch-bend"] },
  harmony: { name: "Harmony", def: "Different notes sounding together (chords).", links: ["consonant","dissonant","cadence","perfect-cadence","plagal-cadence","imperfect-cadence","interrupted-cadence","pedal","drone","primary-triads","chord-progression","modulation"] },
  rhythm:  { name: "Rhythm", def: "Patterns of sounds and silences in time.", links: ["simple-time","compound-time","syncopation","polyrhythm","cross-rhythm","hemiola","triplet","swing","groove","backbeat","off-beats"] },
  metre:   { name: "Metre", def: "The pattern of strong and weak beats; often shown by the time signature.", links: ["time-signature","simple-time","compound-time","anacrusis","hemiola","pulse"] },
  articulation:{ name:"Articulation", def:"How notes are played or sung.", links:["staccato","legato","accent","tenuto","slur","marcato","trill","mordent"] },
  tonality: { name:"Tonality", def:"The key or mode a piece is in.", links:["major","minor","modal","pentatonic","atonal","key-signature","tonic","dominant","relative-minor","modulation"] },
  pulse:   { name:"Pulse", def:"The steady beat you can tap along to.", links:["bpm","metre","tempo"] },

  // Linked terminology (definitions are concise)
  // Dynamics
  crescendo:{ name:"Crescendo", def:"Getting louder.", links:["dynamics","forte","mezzo-forte"] },
  diminuendo:{ name:"Diminuendo", def:"Getting quieter.", links:["dynamics","piano","mezzo-piano"] },
  piano:{ name:"Piano (p)", def:"Quiet.", links:["pp","mp","dynamics"] },
  forte:{ name:"Forte (f)", def:"Loud.", links:["ff","mf","dynamics"] },
  pp:{ name:"Pianissimo (pp)", def:"Very quiet.", links:["piano"] },
  ff:{ name:"Fortissimo (ff)", def:"Very loud.", links:["forte"] },
  "mezzo-forte":{ name:"Mezzo Forte (mf)", def:"Medium loud.", links:["forte","dynamics"] },
  "mezzo-piano":{ name:"Mezzo Piano (mp)", def:"Medium quiet.", links:["piano","dynamics"] },
  sforzando:{ name:"Sforzando (sfz)", def:"A sudden, strong accent.", links:["accent","dynamics"] },

  // Tempo
  accelerando:{ name:"Accelerando", def:"Speeding up.", links:["tempo","allegro"] },
  ritardando:{ name:"Ritardando (rit.)", def:"Slowing down.", links:["tempo","adagio"] },
  "a-tempo":{ name:"A tempo", def:"Return to the original speed.", links:["tempo"] },
  allegro:{ name:"Allegro", def:"Fast, lively tempo.", links:["tempo","presto"] },
  andante:{ name:"Andante", def:"Walking pace.", links:["tempo","adagio"] },
  adagio:{ name:"Adagio", def:"Slow.", links:["tempo","andante"] },
  presto:{ name:"Presto", def:"Very fast.", links:["tempo","allegro"] },
  rubato:{ name:"Rubato", def:"Flexible tempo for expression.", links:["tempo"] },
  bpm:{ name:"BPM", def:"Beats per minute: a measure of tempo.", links:["tempo","pulse"] },

  // Texture
  monophonic:{ name:"Monophonic", def:"A single melody line.", links:["texture","unison"] },
  homophonic:{ name:"Homophonic", def:"Melody with chordal support.", links:["texture","melody-accompaniment"] },
  polyphonic:{ name:"Polyphonic", def:"Two or more independent lines.", links:["texture","canon","imitative"] },
  "melody-accompaniment":{ name:"Melody & Accompaniment", def:"Tune plus backing parts.", links:["homophonic","texture"] },
  unison:{ name:"Unison", def:"Same pitch together.", links:["monophonic","texture"] },
  heterophonic:{ name:"Heterophonic", def:"Same tune with varied versions at once.", links:["texture"] },
  canon:{ name:"Canon", def:"Strict imitation between parts.", links:["polyphonic","imitative"] },
  imitative:{ name:"Imitative", def:"Parts copy each other, not exactly at the same time.", links:["polyphonic","canon"] },

  // Timbre / Sonority
  bright:{ name:"Bright", def:"Clear, sharp tone quality.", links:["timbre"] },
  warm:{ name:"Warm", def:"Rounded, rich tone quality.", links:["timbre"] },
  mellow:{ name:"Mellow", def:"Soft, smooth tone quality.", links:["timbre"] },
  pizzicato:{ name:"Pizzicato", def:"Plucked strings.", links:["arco","timbre"] },
  arco:{ name:"Arco", def:"Bowed strings.", links:["pizzicato","timbre"] },
  tremolo:{ name:"Tremolo", def:"Rapid repeated bowing or note.", links:["timbre"] },
  mute:{ name:"Muted (con sord.)", def:"Played with a mute to soften/change tone.", links:["timbre"] },
  vibrato:{ name:"Vibrato", def:"A slight, regular pitch wobble for expression.", links:["timbre"] },

  // Structure
  binary:{ name:"Binary (AB)", def:"Two sections: A then B.", links:["structure"] },
  ternary:{ name:"Ternary (ABA)", def:"Three sections: A–B–A.", links:["structure"] },
  rondo:{ name:"Rondo (ABACA…)", def:"Recurring A section with episodes.", links:["structure"] },
  strophic:{ name:"Strophic", def:"Same music for each verse.", links:["structure","verse-chorus"] },
  "through-composed":{ name:"Through-composed", def:"New music for each section.", links:["structure"] },
  "verse-chorus":{ name:"Verse–Chorus", def:"Alternating verses and chorus.", links:["bridge","middle-8","structure"] },
  "call-and-response":{ name:"Call & Response", def:"Leader sings/plays, group answers.", links:["structure"] },
  "12-bar-blues":{ name:"12‑bar Blues", def:"Chord pattern often I–IV–V over 12 bars.", links:["primary-triads","structure"] },
  bridge:{ name:"Bridge / Middle 8", def:"A contrasting section.", links:["verse-chorus","structure"] },
  "middle-8":{ name:"Middle 8", def:"A short contrasting section (often 8 bars).", links:["verse-chorus","structure"] },

  // Melody
  conjunct:{ name:"Conjunct", def:"Moves by step.", links:["disjunct","melody"] },
  disjunct:{ name:"Disjunct", def:"Leaps between notes.", links:["conjunct","melody"] },
  motif:{ name:"Motif", def:"Short musical idea.", links:["sequence","ostinato","riff","melody"] },
  sequence:{ name:"Sequence", def:"Repeat of a motif higher or lower.", links:["motif","melody"] },
  ornament:{ name:"Ornament", def:"Decorative note(s) like trills.", links:["trill","mordent","melody","articulation"] },
  trill:{ name:"Trill", def:"Rapid alternation between two notes.", links:["ornament","articulation"] },
  mordent:{ name:"Mordent", def:"A quick upper or lower turn.", links:["ornament","articulation"] },
  ostinato:{ name:"Ostinato", def:"A repeating musical pattern.", links:["riff","melody"] },
  riff:{ name:"Riff", def:"A catchy repeating pattern (often in pop/rock).", links:["ostinato","melody"] },
  "glissando":{ name:"Glissando", def:"A continuous slide between pitches.", links:["melody"] },
  "pitch-bend":{ name:"Pitch bend", def:"Small slide up or down.", links:["melody"] },
  interval:{ name:"Interval", def:"Distance between two pitches.", links:["melody","harmony"] },

  // Harmony
  consonant:{ name:"Consonant", def:"Stable, pleasant-sounding.", links:["harmony"] },
  dissonant:{ name:"Dissonant", def:"Clashing, tense sound.", links:["harmony"] },
  cadence:{ name:"Cadence", def:"A musical ending in a phrase.", links:["perfect-cadence","plagal-cadence","imperfect-cadence","interrupted-cadence"] },
  "perfect-cadence":{ name:"Perfect cadence (V–I)", def:"Sounds finished.", links:["cadence","tonic","dominant"] },
  "plagal-cadence":{ name:"Plagal cadence (IV–I)", def:"Also sounds finished (Amen).", links:["cadence","tonic"] },
  "imperfect-cadence":{ name:"Imperfect cadence (I–V etc.)", def:"Sounds unfinished.", links:["cadence","dominant"] },
  "interrupted-cadence":{ name:"Interrupted cadence (V–VI)", def:"A surprise ending.", links:["cadence"] },
  pedal:{ name:"Pedal", def:"A long-held or repeated note.", links:["drone","harmony"] },
  drone:{ name:"Drone", def:"A constant note or interval under music.", links:["pedal","harmony"] },
  "primary-triads":{ name:"Primary triads (I, IV, V)", def:"The main chords of a key.", links:["harmony","12-bar-blues"] },
  "chord-progression":{ name:"Chord progression", def:"A sequence of chords.", links:["harmony"] },
  modulation:{ name:"Modulation", def:"Change of key.", links:["tonality","dominant","relative-minor"] },

  // Rhythm & Metre, Duration
  "note-values":{ name:"Note values", def:"Crotchet, minim, quaver, etc.", links:["duration","rests"] },
  rests:{ name:"Rests", def:"Silences in the music.", links:["duration","note-values"] },
  "time-signature":{ name:"Time signature", def:"Beats per bar and beat unit.", links:["metre"] },
  "simple-time":{ name:"Simple time", def:"Each beat splits into two (e.g., 2/4, 3/4, 4/4).", links:["metre","rhythm"] },
  "compound-time":{ name:"Compound time", def:"Each beat splits into three (e.g., 6/8).", links:["metre","rhythm"] },
  syncopation:{ name:"Syncopation", def:"Accents on weak/off beats.", links:["rhythm"] },
  "cross-rhythm":{ name:"Cross-rhythm", def:"Conflicting rhythms at once.", links:["polyrhythm","rhythm"] },
  polyrhythm:{ name:"Polyrhythm", def:"Two or more rhythms played together.", links:["cross-rhythm","rhythm"] },
  hemiola:{ name:"Hemiola", def:"A 2-against-3 feel across bars.", links:["rhythm","metre"] },
  triplet:{ name:"Triplet", def:"Three notes in the time of two.", links:["rhythm"] },
  swing:{ name:"Swing", def:"Uneven (long–short) quavers.", links:["rhythm"] },

  // Tonality
  major:{ name:"Major", def:"Often sounds bright/happy.", links:["tonality","minor","key-signature"] },
  minor:{ name:"Minor", def:"Often sounds sad/serious.", links:["tonality","major","key-signature"] },
  modal:{ name:"Modal", def:"Based on modes (e.g., Dorian).", links:["tonality"] },
  pentatonic:{ name:"Pentatonic", def:"A 5-note scale.", links:["tonality"] },
  atonal:{ name:"Atonal", def:"Music without a key centre.", links:["tonality"] },
  "key-signature":{ name:"Key signature", def:"Sharps/flats that define a key.", links:["tonality","modulation"] },
  tonic:{ name:"Tonic", def:"Home note/chord (I).", links:["dominant","tonality"] },
  dominant:{ name:"Dominant", def:"Fifth degree (V).", links:["tonic","tonality","perfect-cadence"] },
  "relative-minor":{ name:"Relative minor", def:"Minor key sharing the key signature with a major key.", links:["tonality","modulation"] },
};

// === AQA GCSE additional terminology (concise, GCSE-friendly) ===
if (!TERMS['anacrusis']) TERMS['anacrusis'] = { name:'Anacrusis', def:'Pickup note(s) before the first full bar.', links:['metre','rhythm'] };
if (!TERMS['augmentation']) TERMS['augmentation'] = { name:'Augmentation', def:'Note values made longer.', links:['diminution','rhythm'] };
if (!TERMS['diminution']) TERMS['diminution'] = { name:'Diminution', def:'Note values made shorter.', links:['augmentation','rhythm'] };
if (!TERMS['hemiola']) TERMS['hemiola'] = { name:'Hemiola', def:'A 2‑against‑3 feel across the barline.', links:['rhythm','metre'] };
if (!TERMS['scotch-snap']) TERMS['scotch-snap'] = { name:'Scotch snap', def:'Short‑long rhythm pattern (Scottish feel).', links:['rhythm','metre','swing'] };
if (!TERMS['pause']) TERMS['pause'] = { name:'Pause (fermata)', def:'A hold on a note or rest.', links:['tempo','rhythm'] };
if (!TERMS['semibreve']) TERMS['semibreve'] = { name:'Semibreve', def:'A 4‑beat note in 4/4.', links:['note-values','duration'] };
if (!TERMS['minim']) TERMS['minim'] = { name:'Minim', def:'A 2‑beat note in 4/4.', links:['note-values','duration'] };
if (!TERMS['crotchet']) TERMS['crotchet'] = { name:'Crotchet', def:'A 1‑beat note in 4/4.', links:['note-values','duration'] };
if (!TERMS['quaver']) TERMS['quaver'] = { name:'Quaver', def:'Half‑beat note in 4/4.', links:['note-values','duration'] };
if (!TERMS['semiquaver']) TERMS['semiquaver'] = { name:'Semiquaver', def:'Quarter‑beat note in 4/4.', links:['note-values','duration'] };
if (!TERMS['melismatic']) TERMS['melismatic'] = { name:'Melismatic', def:'Many notes per syllable.', links:['syllabic','melody'] };
if (!TERMS['syllabic']) TERMS['syllabic'] = { name:'Syllabic', def:'One note per syllable.', links:['melismatic','melody'] };
if (!TERMS['antiphonal']) TERMS['antiphonal'] = { name:'Antiphonal', def:'Alternating groups or spaces answering each other.', links:['texture','canon'] };
if (!TERMS['ground-bass']) TERMS['ground-bass'] = { name:'Ground bass', def:'A repeating bass line.', links:['ostinato','harmony'] };
if (!TERMS['leitmotif']) TERMS['leitmotif'] = { name:'Leitmotif', def:'A recurring theme linked to a person/idea.', links:['motif','structure'] };
if (!TERMS['tessitura']) TERMS['tessitura'] = { name:'Tessitura', def:'The most comfortable pitch range for a voice/part.', links:['range','melody'] };
if (!TERMS['arpeggio']) TERMS['arpeggio'] = { name:'Arpeggio (broken chord)', def:'Chord notes played one after another.', links:['harmony','melody'] };
if (!TERMS['a-cappella']) TERMS['a-cappella'] = { name:'A cappella', def:'Singing without instruments.', links:['texture','timbre'] };

const ELEMENTS = [
  "pitch","duration","dynamics","tempo","texture","timbre","structure",
  "melody","harmony","rhythm","metre","articulation","tonality","pulse"
];

// ===== Build reverse links (parents) =====
const PARENTS = {};
for (const [pid, pdata] of Object.entries(TERMS)) {
  (pdata.links || []).forEach(cid => {
    if (!PARENTS[cid]) PARENTS[cid] = new Set();
    PARENTS[cid].add(pid);
  });
}
function getParents(id){
  return Array.from(PARENTS[id] || []);
}

// ===== DOM =====
const content = document.getElementById('content');
const search  = document.getElementById('search');
const clearSearch = document.getElementById('clearSearch');
const searchBtn = document.getElementById('searchBtn');
const homeBtn = document.getElementById('homeBtn');
const backBtn = document.getElementById('backBtn');
const shareLink = document.getElementById('shareLink');
const backStartBtn = document.getElementById('backStartBtn');

// ===== Breadcrumbs =====
function choosePrimaryParent(id){
  const parents = getParents(id);
  if (!parents.length) return '';
  const preferred = parents.find(p => ELEMENTS.includes(p));
  return preferred || parents[0];
}
function buildBreadcrumbs(id){
  const trail = [];
  trail.push({ id:'', name:'Elements' });
  const primary = choosePrimaryParent(id);
  if (primary && TERMS[primary]) trail.push({ id: primary, name: TERMS[primary].name });
  if (TERMS[id]) trail.push({ id, name: TERMS[id].name });
  const parts = trail.map((c,i)=> i < trail.length-1
    ? `<button class="crumb" data-id="${c.id}">${c.name}</button>`
    : `<span class="crumb current" aria-current="page">${c.name}</span>`
  ).join('<span class="crumb-sep">›</span>');
  return `<nav class="breadcrumbs" aria-label="Breadcrumbs">${parts}</nav>`;
}

// ===== Rendering =====
function renderHome(filter=""){
  const q = (filter || "").trim().toLowerCase();

  // If query: search across ALL terms (name + definition + id).
  // If no query: show the Elements grid.
  const items = q
    ? Object.entries(TERMS)
        .map(([id, data]) => ({ id, ...data }))
        .filter(t =>
          (t.name && t.name.toLowerCase().includes(q)) ||
          (t.def && t.def.toLowerCase().includes(q)) ||
          (t.id && t.id.toLowerCase().includes(q))
        )
        .sort((a, b) => {
          const an = (a.name||'').toLowerCase(), bn = (b.name||'').toLowerCase();
          const sA = an.startsWith(q) ? 0 : 1;
          const sB = bn.startsWith(q) ? 0 : 1;
          if (sA !== sB) return sA - sB;
          return an.localeCompare(bn);
        })
    : ELEMENTS.map(id => ({ id, ...(TERMS[id] || { name: id, def: '' }) }));

  const heading = q ? `Results for "${filter}"` : "Elements of Music";

  const grid = items.map(t => {
    const displayName = t.name || (t.id ? t.id.replace(/-/g,' ') : '');
    const displayDef = t.def || '';
    return `
    <article class="card" role="button" tabindex="0" data-id="${t.id}" aria-label="${displayName}">
      <h3>${displayName}</h3>
      <p>${displayDef}</p>
      <div class="section-title">${q ? 'Open term' : 'Click to open'}</div>
    </article>
  `;
  }).join("");

  content.innerHTML = `
    <div class="details" style="padding-bottom:0">
      <h2>${heading}</h2>
      ${items.length === 0 ? '<p class="muted">No results. Try another word.</p>' : '<p class="def"></p>'}
    </div>
    <div class="grid">${items.length ? grid : ''}</div>
  `;

  // attach
  [...content.querySelectorAll('.card')].forEach(card => {
    card.addEventListener('click', ()=> goto(card.dataset.id));
    card.addEventListener('keypress', (e)=> { if (e.key === "Enter") goto(card.dataset.id); });
  });
  setHash("");
}

function chipHtml(id){
  const t = TERMS[id];
  if (!t) return "";
  return `<span class="chip" data-id="${id}" role="button" tabindex="0" aria-label="${t.name}"><span class="note-ico">♪</span>${t.name}</span>`;
}

function renderTerm(id){
  const t = TERMS[id];
  if (!t){ renderHome(search.value || ""); return; }
  const links = (t.links||[]).map(chipHtml).join("");
  const parents = getParents(id).map(chipHtml).join("");

  content.innerHTML = `
    ${buildBreadcrumbs(id)}
    <div class="details">
      <h2>${t.name}</h2>
      <p class="def">${t.def}</p>

      ${parents ? `
        <div class="section-title">Belongs to</div>
        <div class="chips">${parents}</div>
      ` : ''}

      <div class="section-title">Related terminology</div>
      <div class="chips">${links || '<span class="muted">No direct links.</span>'}</div>

      <div class="section-title" style="margin-top:14px;">Browse all Elements</div>
      <div class="chips">${ELEMENTS.map(chipHtml).join("")}</div>
    </div>
  `;
  // attach chips
  [...content.querySelectorAll('.chip')].forEach(ch => {
    ch.addEventListener('click', ()=> goto(ch.dataset.id));
    ch.addEventListener('keypress', (e)=> { if (e.key === "Enter") goto(ch.dataset.id); });
  });
  // breadcrumbs click handlers
  [...content.querySelectorAll('.breadcrumbs .crumb')].forEach(bc => {
    bc.addEventListener('click', ()=> goto(bc.dataset.id || ''));
    bc.addEventListener('keypress', (e)=> { if (e.key === "Enter") goto(bc.dataset.id || ''); });
  });
  setHash(id);
}

// ===== Navigation & URL hash =====
function goto(id){
  history.pushState({ id }, "", id ? `#term=${encodeURIComponent(id)}` : "#");
  if (id) renderTerm(id);
  else renderHome(search.value || "");
  updateShare();
}
function setHash(id){
  const wanted = id ? `#term=${encodeURIComponent(id)}` : "#";
  if (location.hash !== wanted) location.replace(wanted);
  updateShare();
}
window.addEventListener('popstate', e=>{
  const id = parseHash();
  if (id) renderTerm(id);
  else renderHome(search.value || "");
});
function parseHash(){
  const m = /^#term=([^&]+)$/.exec(location.hash);
  return m ? decodeURIComponent(m[1]) : "";
}
function updateShare(){
  const href = location.href;
  shareLink.href = href;
  shareLink.onclick = (e)=>{
    e.preventDefault();
    navigator.clipboard?.writeText(href);
    shareLink.textContent = "✅ Copied!";
    setTimeout(()=> shareLink.textContent = "🔗 Copy link", 1200);
  };
}

// ===== Search =====
searchBtn.addEventListener('click', ()=>{
  renderHome(search.value);
});
search.addEventListener('keydown', (e)=>{
  if (e.key === 'Enter') { renderHome(search.value); }
  if (e.key === 'Escape') { search.value = ""; renderHome(""); }
});
search.addEventListener('input', ()=>{
  const id = parseHash();
  if (id) return; // don’t live-filter when in a detail view
  renderHome(search.value);
});
clearSearch.addEventListener('click', ()=>{
  search.value = "";
  renderHome("");
  search.focus();
});

// Footer buttons
backStartBtn.addEventListener('click', ()=>{ search.value=''; goto(''); });
homeBtn.addEventListener('click', ()=> goto(""));
backBtn.addEventListener('click', ()=> history.back());

// ===== Init =====
(function init(){
  try{
    const id = parseHash();
    if (id) renderTerm(id);
    else renderHome();
    updateShare();
  }catch(err){
    const content = document.getElementById('content');
    content.innerHTML = `<pre style="white-space:pre-wrap;color:#b91c1c;background:#fee2e2;border:1px solid #fecaca;padding:12px;border-radius:8px;">
JS error: ${String(err)}</pre>`;
    console.error(err);
  }
})();