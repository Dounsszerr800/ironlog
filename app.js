import { inkPanel, inkShell } from './ink39.js';
import { initIronSelects } from './select-ui.js?v=28';
import { createCloudSync } from './cloud.js?v=45';
import { createNutrition, validJournal } from './nutrition.js?v=45';
import { createSpotifyPanel } from './spotify.js?v=24';

const STORAGE_KEY = 'ironlog-data-v1';
const MUSCLES = ['Pectoraux', 'Deltoïdes', 'Coiffe des rotateurs', 'Trapèzes', 'Grands dorsaux', 'Rhomboïdes', 'Grand rond', 'Dentelé antérieur', 'Biceps', 'Triceps', 'Avant-bras', 'Mains', 'Abdominaux', 'Obliques', 'Lombaires', 'Érecteurs du rachis', 'Fessiers', 'Quadriceps', 'Adducteurs', 'Ischio-jambiers', 'Mollets', 'Tibial antérieur', 'Fibulaires', 'Pieds'];
const MUSCLE_VIEW_GROUPS = [
  { key: 'Biceps', label: 'Biceps', sources: ['Biceps'] },
  { key: 'Triceps', label: 'Triceps', sources: ['Triceps'] },
  { key: 'Trapèzes', label: 'Trapèzes', sources: ['Trapèzes'] },
  { key: 'Grands dorsaux', label: 'Grands dorsaux', sources: ['Grands dorsaux'] },
  { key: 'Ischio-jambiers', label: 'Ischio-jambiers', sources: ['Ischio-jambiers'] },
  { key: 'Quadriceps', label: 'Quadriceps', sources: ['Quadriceps'] },
  { key: 'Mollets', label: 'Mollets', sources: ['Mollets'] },
  { key: 'Épaules', label: 'Épaules', sources: ['Deltoïdes'] },
  { key: 'Abdos', label: 'Abdominaux', sources: ['Abdominaux', 'Obliques'] },
  { key: 'Pectoraux', label: 'Pectoraux', sources: ['Pectoraux'] },
  { key: 'Avant-bras', label: 'Avant-bras', sources: ['Avant-bras'] },
  { key: 'Fessiers', label: 'Fessiers', sources: ['Fessiers'] }
];
const MUSCLE_VIEW_GROUP_BY_KEY = new Map(MUSCLE_VIEW_GROUPS.map((group) => [group.key, group]));
const RESTING_MUSCLE_COLOR = '#49474d';
const LEGACY_MUSCLE_ALIASES = {
  'Dos': ['Grands dorsaux', 'Trapèzes', 'Rhomboïdes', 'Érecteurs du rachis'],
  'Épaules': ['Deltoïdes', 'Coiffe des rotateurs']
};

const DEFAULT_EXERCISES = [
  { id: "glute-bridge", name: "Pont fessier", category: "Street workout", muscle: "Fessiers", secondary: ["Ischio-jambiers"], equipment: "Poids du corps", type: "Renforcement" },
  { id: "hip-abduction", name: "Abduction de hanche", category: "Salle", muscle: "Fessiers", secondary: [], equipment: "Machine", type: "Renforcement" },
  { id: "glute-kickback", name: "Kickback poulie", category: "Salle", muscle: "Fessiers", secondary: [], equipment: "Poulie", type: "Renforcement" },
  { id: "romanian-deadlift", name: "Soulevé de terre roumain", category: "Salle", muscle: "Ischio-jambiers", secondary: ["Fessiers"], equipment: "Barre ou haltères", type: "Force" },
  { id: "leg-press", name: "Presse à cuisses", category: "Salle", muscle: "Quadriceps", secondary: ["Fessiers"], equipment: "Machine", type: "Force" },
  { id: "bodyweight-lunge", name: "Fentes", category: "Street workout", muscle: "Quadriceps", secondary: ["Fessiers"], equipment: "Poids du corps", type: "Renforcement" },
  { id: "bench-press", name: "Développé couché", category: "Salle", muscle: "Pectoraux", secondary: ["Triceps", "Deltoïdes"], equipment: "Barre", type: "Force" },
  { id: "incline-bench-bar", name: "Développé incliné", category: "Salle", muscle: "Pectoraux", secondary: ["Triceps", "Deltoïdes"], equipment: "Barre", type: "Hypertrophie" },
  { id: "incline-bench", name: "Développé incliné haltères", category: "Salle", muscle: "Pectoraux", secondary: ["Triceps", "Deltoïdes"], equipment: "Haltères", type: "Hypertrophie" },
  { id: "flat-dumbbell-press", name: "Développé couché haltères", category: "Salle", muscle: "Pectoraux", secondary: ["Triceps", "Deltoïdes"], equipment: "Haltères", type: "Hypertrophie" },
  { id: "push-up", name: "Pompes", category: "Street workout", muscle: "Pectoraux", secondary: ["Triceps", "Deltoïdes", "Abdominaux"], equipment: "Poids du corps", type: "Endurance" },
  { id: "weighted-dips", name: "Dips pectoraux", category: "Street workout", muscle: "Pectoraux", secondary: ["Triceps", "Deltoïdes"], equipment: "Barres parallèles", type: "Force" },
  { id: "pull-up", name: "Tractions pronation", category: "Street workout", muscle: "Grands dorsaux", secondary: ["Biceps", "Avant-bras"], equipment: "Barre de traction", type: "Force" },
  { id: "chin-up", name: "Tractions supination", category: "Street workout", muscle: "Biceps", secondary: ["Grands dorsaux", "Avant-bras"], equipment: "Barre de traction", type: "Force" },
  { id: "australian-pull-up", name: "Tractions australiennes", category: "Street workout", muscle: "Grands dorsaux", secondary: ["Biceps", "Trapèzes"], equipment: "Barre basse", type: "Hypertrophie" },
  { id: "neutral-grip-pull-up", name: "Tractions prise neutre", category: "Street workout", muscle: "Grands dorsaux", secondary: ["Biceps", "Avant-bras"], equipment: "Barre de traction", type: "Force" },
  { id: "barbell-row", name: "Rowing barre", category: "Salle", muscle: "Grands dorsaux", secondary: ["Trapèzes", "Biceps"], equipment: "Barre", type: "Force" },
  { id: "lat-pulldown", name: "Tirage vertical", category: "Salle", muscle: "Grands dorsaux", secondary: ["Biceps", "Avant-bras"], equipment: "Poulie", type: "Hypertrophie" },
  { id: "muscle-up", name: "Muscle-up", category: "Street workout", muscle: "Grands dorsaux", secondary: ["Biceps", "Pectoraux", "Triceps"], equipment: "Barre de traction", type: "Explosivité" },
  { id: "overhead-press", name: "Développé militaire", category: "Salle", muscle: "Deltoïdes", secondary: ["Triceps", "Abdominaux"], equipment: "Barre ou haltères", type: "Force" },
  { id: "lateral-raise-dumbbell", name: "Élévations latérales haltères", category: "Salle", muscle: "Deltoïdes", secondary: ["Trapèzes"], equipment: "Haltères", type: "Hypertrophie" },
  { id: "lateral-raise-cable", name: "Élévations latérales poulie", category: "Salle", muscle: "Deltoïdes", secondary: ["Trapèzes"], equipment: "Poulie", type: "Hypertrophie" },
  { id: "biceps-curl", name: "Curl haltères", category: "Salle", muscle: "Biceps", secondary: ["Avant-bras"], equipment: "Haltères", type: "Hypertrophie" },
  { id: "hammer-curl", name: "Curl marteau", category: "Salle", muscle: "Biceps", secondary: ["Avant-bras"], equipment: "Haltères", type: "Hypertrophie" },
  { id: "triceps-pushdown", name: "Extension triceps poulie", category: "Salle", muscle: "Triceps", secondary: ["Avant-bras"], equipment: "Poulie", type: "Hypertrophie" },
  { id: "squat", name: "Squat barre", category: "Salle", muscle: "Quadriceps", secondary: ["Fessiers", "Abdominaux"], equipment: "Barre", type: "Force" },
  { id: "bulgarian-squat", name: "Fente bulgare", category: "Salle", muscle: "Quadriceps", secondary: ["Fessiers", "Ischio-jambiers"], equipment: "Haltères", type: "Hypertrophie" },
  { id: "deadlift", name: "Soulevé de terre", category: "Salle", muscle: "Ischio-jambiers", secondary: ["Fessiers", "Érecteurs du rachis", "Trapèzes", "Avant-bras"], equipment: "Barre", type: "Force" },
  { id: "leg-curl", name: "Leg curl", category: "Salle", muscle: "Ischio-jambiers", secondary: [], equipment: "Machine", type: "Hypertrophie" },
  { id: "overhead-triceps-extension", name: "Extension triceps au-dessus de la tête", category: "Salle", muscle: "Triceps", secondary: [], equipment: "Poulie ou haltère", type: "Hypertrophie" },
  { id: "hip-thrust", name: "Hip thrust", category: "Salle", muscle: "Fessiers", secondary: ["Ischio-jambiers"], equipment: "Barre ou machine", type: "Hypertrophie" },
  { id: "calf-raise", name: "Mollets debout", category: "Salle", muscle: "Mollets", secondary: [], equipment: "Machine ou haltères", type: "Hypertrophie" },
  { id: "plank", name: "Gainage planche", category: "Street workout", muscle: "Abdominaux", secondary: ["Deltoïdes"], equipment: "Poids du corps", type: "Gainage" },
  { id: "pallof-press", name: "Pallof press", category: "Salle", muscle: "Abdominaux", secondary: ["Deltoïdes"], equipment: "Poulie ou élastique", type: "Gainage" },
  { id: "wrist-curl", name: "Wrist curl", category: "Salle", muscle: "Avant-bras", secondary: [], equipment: "Haltères", type: "Hypertrophie" },
  { id: "pec-fly", name: "Pec fly", category: "Salle", muscle: "Pectoraux", secondary: ["Deltoïdes"], equipment: "Machine pec deck", type: "Hypertrophie" },
  { id: "chest-supported-row", name: "Rowing poitrine appuyée", category: "Salle", muscle: "Grands dorsaux", secondary: ["Trapèzes", "Biceps"], equipment: "Machine ou banc + haltères", type: "Hypertrophie" },
  { id: "machine-curl", name: "Curl machine", category: "Salle", muscle: "Biceps", secondary: ["Avant-bras"], equipment: "Machine", type: "Hypertrophie" },
  { id: "leg-raise", name: "Relevés de jambes", category: "Street workout", muscle: "Abdominaux", secondary: ["Avant-bras"], equipment: "Barre de traction ou sol", type: "Gainage" },
  { id: "machine-crunch", name: "Crunch machine", category: "Salle", muscle: "Abdominaux", secondary: [], equipment: "Machine", type: "Hypertrophie" },
  { id: "reverse-pec-fly", name: "Pec fly reverse", category: "Salle", muscle: "Deltoïdes", secondary: ["Trapèzes"], equipment: "Machine pec deck", type: "Hypertrophie" },
  { id: "shrug", name: "Shrugs", category: "Salle", muscle: "Trapèzes", secondary: ["Avant-bras"], equipment: "Haltères ou barre", type: "Hypertrophie" },
  {"id": "dips-triceps", "name": "Dips triceps", "category": "Street workout", "muscle": "Triceps", "secondary": ["Pectoraux", "Deltoïdes"], "equipment": "Barres parallèles", "type": "Renforcement"},
  {"id": "dips-chest-weighted", "name": "Dips pectoraux lestés", "category": "Street workout", "muscle": "Pectoraux", "secondary": ["Triceps", "Deltoïdes"], "equipment": "Barres parallèles + lest", "type": "Renforcement"},
  {"id": "dips-triceps-weighted", "name": "Dips triceps lestés", "category": "Street workout", "muscle": "Triceps", "secondary": ["Pectoraux", "Deltoïdes"], "equipment": "Barres parallèles + lest", "type": "Renforcement"},
  {"id": "diamond-pushup", "name": "Pompes diamant", "category": "Street workout", "muscle": "Triceps", "secondary": ["Pectoraux", "Deltoïdes"], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "incline-pushup", "name": "Pompes inclinées", "category": "Street workout", "muscle": "Pectoraux", "secondary": ["Triceps", "Deltoïdes"], "equipment": "Support stable", "type": "Renforcement"},
  {"id": "decline-pushup", "name": "Pompes déclinées", "category": "Street workout", "muscle": "Pectoraux", "secondary": ["Triceps", "Deltoïdes"], "equipment": "Support stable", "type": "Renforcement"},
  {"id": "wide-pushup", "name": "Pompes larges", "category": "Street workout", "muscle": "Pectoraux", "secondary": ["Triceps", "Deltoïdes"], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "pike-pushup", "name": "Pompes pike", "category": "Street workout", "muscle": "Deltoïdes", "secondary": ["Triceps"], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "weighted-pullup", "name": "Tractions pronation lestées", "category": "Street workout", "muscle": "Grands dorsaux", "secondary": ["Biceps", "Avant-bras"], "equipment": "Barre + lest", "type": "Renforcement"},
  {"id": "hanging-knee-raise", "name": "Relevés de genoux suspendu", "category": "Street workout", "muscle": "Abdominaux", "secondary": ["Avant-bras"], "equipment": "Barre de traction", "type": "Renforcement"},
  {"id": "air-squat", "name": "Squat poids du corps", "category": "Street workout", "muscle": "Quadriceps", "secondary": ["Fessiers"], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "reverse-lunge", "name": "Fentes arrière", "category": "Street workout", "muscle": "Quadriceps", "secondary": ["Fessiers"], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "single-leg-bridge", "name": "Pont fessier unilatéral", "category": "Street workout", "muscle": "Fessiers", "secondary": ["Ischio-jambiers"], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "reverse-crunch", "name": "Crunch inversé", "category": "Street workout", "muscle": "Abdominaux", "secondary": [], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "dead-bug", "name": "Dead bug", "category": "Street workout", "muscle": "Abdominaux", "secondary": [], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "bodyweight-calf", "name": "Mollets poids du corps", "category": "Street workout", "muscle": "Mollets", "secondary": [], "equipment": "Poids du corps", "type": "Renforcement"},
  {"id": "leg-extension", "name": "Leg extension", "category": "Salle", "muscle": "Quadriceps", "secondary": [], "equipment": "Machine", "type": "Renforcement"},
  {"id": "hack-squat", "name": "Hack squat", "category": "Salle", "muscle": "Quadriceps", "secondary": ["Fessiers"], "equipment": "Machine", "type": "Renforcement"},
  {"id": "goblet-squat", "name": "Goblet squat", "category": "Salle", "muscle": "Quadriceps", "secondary": ["Fessiers", "Abdominaux"], "equipment": "Haltère", "type": "Renforcement"},
  {"id": "seated-row", "name": "Rowing poulie basse", "category": "Salle", "muscle": "Grands dorsaux", "secondary": ["Biceps", "Trapèzes"], "equipment": "Poulie", "type": "Renforcement"},
  {"id": "one-arm-row", "name": "Rowing haltère unilatéral", "category": "Salle", "muscle": "Grands dorsaux", "secondary": ["Biceps", "Trapèzes"], "equipment": "Haltère", "type": "Renforcement"},
  {"id": "face-pull", "name": "Face pull", "category": "Salle", "muscle": "Deltoïdes", "secondary": ["Trapèzes"], "equipment": "Poulie", "type": "Renforcement"},
  {"id": "cable-fly", "name": "Écartés poulie", "category": "Salle", "muscle": "Pectoraux", "secondary": ["Deltoïdes"], "equipment": "Poulie", "type": "Renforcement"},
  {"id": "close-grip-bench", "name": "Développé couché prise serrée", "category": "Salle", "muscle": "Triceps", "secondary": ["Pectoraux", "Deltoïdes"], "equipment": "Barre", "type": "Renforcement"},
  {"id": "incline-curl", "name": "Curl incliné", "category": "Salle", "muscle": "Biceps", "secondary": ["Avant-bras"], "equipment": "Haltères", "type": "Renforcement"},
  {"id": "preacher-curl", "name": "Curl pupitre", "category": "Salle", "muscle": "Biceps", "secondary": ["Avant-bras"], "equipment": "Machine ou barre", "type": "Renforcement"},
  {"id": "reverse-curl", "name": "Curl inversé", "category": "Salle", "muscle": "Avant-bras", "secondary": ["Biceps"], "equipment": "Barre", "type": "Renforcement"},
  {"id": "seated-calf", "name": "Mollets assis", "category": "Salle", "muscle": "Mollets", "secondary": [], "equipment": "Machine", "type": "Renforcement"},
  {"id": "cable-crunch", "name": "Crunch poulie", "category": "Salle", "muscle": "Abdominaux", "secondary": [], "equipment": "Poulie", "type": "Renforcement"},
  {"id": "step-up", "name": "Step-up", "category": "Salle", "muscle": "Quadriceps", "secondary": ["Fessiers"], "equipment": "Banc stable", "type": "Renforcement"},
  {"id": "chest-press", "name": "Chest press", "category": "Salle", "muscle": "Pectoraux", "secondary": ["Triceps", "Deltoïdes"], "equipment": "Machine", "type": "Renforcement"},
  {"id": "shoulder-press", "name": "Développé épaules machine", "category": "Salle", "muscle": "Deltoïdes", "secondary": ["Triceps"], "equipment": "Machine", "type": "Renforcement"}
];

function emptyDB() { return { sessions: [], customExercises: [], calendarEvents: [], nutrition: [], createdAt: new Date().toISOString() }; }
function loadDB() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (parsed && Array.isArray(parsed.sessions) && Array.isArray(parsed.customExercises)) return { ...parsed, nutrition: validJournal(parsed.nutrition)?parsed.nutrition:undefined, calendarEvents: Array.isArray(parsed.calendarEvents)?parsed.calendarEvents:[] };
  } catch (error) { console.warn('Données IRONLOG illisibles :', error); }
  return emptyDB();
}
let db = loadDB();
let currentView = 'accueil';
let exerciseQuery = '';
let exerciseFilter = 'Tous';
let sessionFilter = 'all';
let sessionWeekOffset = 0;
let recordMonthOffset = 0;
let recordExerciseId = '';
let anatomyImports = null;
// Independent, device-local stopwatch: timestamps survive navigation,
// display throttling, sleep and refresh without creating workout data.
const CHRONO_KEY = 'ironlog-chrono-v1';
function loadChrono() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHRONO_KEY) || 'null');
    if (saved && Number.isFinite(saved.elapsedMs) && saved.elapsedMs >= 0 &&
        (saved.runningSince === null || (Number.isFinite(saved.runningSince) && saved.runningSince >= 0))) {
      return {elapsedMs:saved.elapsedMs,runningSince:saved.runningSince};
    }
  } catch {}
  return {elapsedMs:0,runningSince:null};
}
let chrono = loadChrono();
let chronoInterval = null;
function chronoElapsed(now = Date.now()) {
  return chrono.elapsedMs + (chrono.runningSince === null ? 0 : Math.max(0,now-chrono.runningSince));
}
function chronoText(ms = chronoElapsed()) {
  const seconds = Math.floor(Math.max(0,ms)/1000);
  const two = n => String(n).padStart(2,'0');
  return [Math.floor(seconds/3600), Math.floor(seconds/60)%60, seconds%60].map(two).join(':');
}
function chronoLabel() {
  return chrono.runningSince !== null?'En cours':chrono.elapsedMs>0?'En pause':'Prêt';
}
function persistChrono() {
  try { localStorage.setItem(CHRONO_KEY, JSON.stringify(chrono)); }
  catch { /* Timer still works in memory if local storage is unavailable. */ }
}
function toggleChrono(now = Date.now()) {
  if (chrono.runningSince === null) chrono.runningSince=now;
  else {
    chrono.elapsedMs=chronoElapsed(now);
    chrono.runningSince=null;
  }
  persistChrono();
  syncChronoUI();
}
function resetChrono() {
  chrono={elapsedMs:0,runningSince:null};
  persistChrono();
  syncChronoUI();
}
function stopChronoRefresh() {
  if (chronoInterval !== null) clearInterval(chronoInterval);
  chronoInterval=null;
}
function updateChronoDisplay() {
  const display=document.getElementById('chronoDisplay');
  if (!display || document.hidden) {stopChronoRefresh();return;}
  const value=chronoText();
  if(display.textContent!==value) display.textContent=value;
}
function syncChronoUI() {
  stopChronoRefresh();
  const display=document.getElementById('chronoDisplay');
  if (!display) return;
  const running=chrono.runningSince!==null;
  display.textContent=chronoText();
  const status=document.getElementById('chronoStatus');
  if(status) {status.textContent=chronoLabel();status.dataset.running=String(running);}
  const button=document.getElementById('chronoToggle');
  if(button) {button.textContent=running?'Pause':chrono.elapsedMs>0?'Reprendre':'Démarrer';button.setAttribute('aria-pressed',String(running));}
  const reset=document.getElementById('chronoReset');
  if(reset) reset.disabled=!running&&chrono.elapsedMs===0;
  if(running&&!document.hidden) chronoInterval=setInterval(updateChronoDisplay,200);
}
function renderChrono() {
  const running=chrono.runningSince!==null;
  return `<section class="card chrono-card" aria-labelledby="chronoHeading">
    <div class="chrono-heading"><h2 id="chronoHeading"><span class="chrono-icon" aria-hidden="true">◴</span> Chronomètre</h2><span id="chronoStatus" class="chrono-status" data-running="${running}" role="status">${chronoLabel()}</span></div>
    <output id="chronoDisplay" class="chrono-display" role="timer" aria-live="off">${chronoText()}</output>
    <div class="chrono-actions"><button type="button" class="btn btn-primary" id="chronoToggle" data-action="chrono-toggle" aria-pressed="${running}">${running?'Pause':chrono.elapsedMs>0?'Reprendre':'Démarrer'}</button><button type="button" class="btn btn-secondary" id="chronoReset" data-action="chrono-reset" ${!running&&chrono.elapsedMs===0?'disabled':''}>Remettre à zéro</button></div>
  </section>`;
}

let draft = null;
let editingSessionId = null;
let toastTimer = null;
let selectedMuscle = 'Pectoraux';
let selectedAnatomicalStructure = null;
let anatomyMuscleEntities = new Map();
let muscleViewerCleanup = null;
let currentWeekMuscleStats = {};
let muscleViewerStatus = {};
let muscleViewerRefresh = null;


const app = document.getElementById('app');
const modalRoot = document.getElementById('modalRoot');

function saveDB() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    cloud.localChanged();
    return true;
  } catch (error) {
    showToast('Stockage saturé : exporte tes données.');
    console.error(error);
    return false;
  }
}
function allExercises() { return [...DEFAULT_EXERCISES, ...db.customExercises]; }
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function dateObj(iso) { return new Date(`${iso}T12:00:00`); }
function formatDate(iso, options = { day: 'numeric', month: 'short' }) {
  if (!iso) return '—';
  return dateObj(iso).toLocaleDateString('fr-FR', options);
}
function weekStart(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}
function isThisWeek(iso) {
  const d = dateObj(iso);
  const start = weekStart();
  const end = new Date(start); end.setDate(end.getDate() + 7);
  return d >= start && d < end;
}
function isValidatedSession(session) { return session.completed === true || session.completed === undefined; }
function getValidatedSessions() { return db.sessions.filter(isValidatedSession); }
function getWeekSessions() { return getValidatedSessions().filter((session) => isThisWeek(session.date)); }
function periodWeek(offset = 0) {
  const start = weekStart();
  start.setDate(start.getDate() + 7 * offset);
  const end = new Date(start); end.setDate(end.getDate() + 7);
  const last = new Date(end); last.setDate(last.getDate()-1);
  const label = start.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}) + ' – ' + last.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});
  return {start,end,label,sessions:getValidatedSessions().filter(session => dateObj(session.date)>=start && dateObj(session.date)<end)};
}
function periodMonth(offset = 0) {
  const now = new Date();
  const start = new Date(now.getFullYear(),now.getMonth()+offset,1);
  const end = new Date(start.getFullYear(),start.getMonth()+1,1);
  const days = new Date(start.getFullYear(), start.getMonth()+1, 0).getDate();
  const label = start.toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
  return {start,end,days,label,sessions:getValidatedSessions().filter(session=>dateObj(session.date)>=start && dateObj(session.date)<end)};
}
function periodControl(period,label,offset) {
  return `<div class="period-control"><button class="period-button" type="button" data-action="${period}-prev" aria-label="Période précédente">‹</button><span>${esc(label)}</span><button class="period-button" type="button" data-action="${period}-next" aria-label="Période suivante" ${offset>=0?'disabled':''}>›</button></div>`;
}
const numFR = (n) => Number(n).toLocaleString('fr-FR',{maximumFractionDigits:1});

function sessionSetCount(session) { return session.exercises.reduce((total, item) => total + item.sets.length, 0); }
function sessionVolume(session) {
  return session.exercises.reduce((total, item) => total + item.sets.reduce((sum, set) => sum + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0), 0);
}
function effectiveMuscleStats(sessions) {
  const totals = Object.fromEntries(MUSCLES.map((muscle) => [muscle, 0]));
  const addVolume = (muscle, amount) => {
    const targets = LEGACY_MUSCLE_ALIASES[muscle] || [muscle];
    const sharedAmount = LEGACY_MUSCLE_ALIASES[muscle] ? amount / targets.length : amount;
    targets.forEach((target) => { if (totals[target] !== undefined) totals[target] += sharedAmount; });
  };
  sessions.forEach((session) => session.exercises.forEach((item) => {
    const count = item.sets.length;
    addVolume(item.muscle, count);
    (item.secondary || []).forEach((muscle) => addVolume(muscle, count * 0.5));
  }));
  return totals;
}
function allRecords() {
  const records = new Map();
  getValidatedSessions().forEach((session) => session.exercises.forEach((item) => {
    item.sets.forEach((set) => {
      if(set.seconds && !set.reps)return;
      const weight = Number(set.weight) || 0;
      const reps = Number(set.reps) || 0;
      const old = records.get(item.exerciseId);
      if (!old || weight > old.weight || (weight === old.weight && reps > old.reps)) {
        records.set(item.exerciseId, { exerciseId: item.exerciseId, name: item.name, weight, reps, date: session.date, category: item.category });
      }
    });
  }));
  return [...records.values()].sort((a, b) => b.weight - a.weight || b.reps - a.reps);
}
function exerciseBest(id) { return allRecords().find((record) => record.exerciseId === id) || null; }
function exerciseProgressChart(id) {
  const points = getValidatedSessions()
    .filter((session) => session.exercises.some((item) => item.exerciseId === id))
    .map((session) => {
      const item = session.exercises.find((entry) => entry.exerciseId === id);
      const sets = item.sets || [];
      return { date: session.date, load: Math.max(0, ...sets.map((set) => Number(set.weight) || 0)), reps: Math.max(0, ...sets.map((set) => Number(set.reps) || 0)) };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!points.length) return '<p class="muted" style="font-size:11px">Enregistre plusieurs séances pour voir ta progression.</p>';
  const useReps = points.every((point) => point.load === 0);
  const values = points.map((point) => useReps ? point.reps : point.load);
  const unit = useReps ? 'répétitions' : 'kg de charge';
  if (points.length === 1) return `<div class="progress-single"><strong>${values[0]} ${useReps ? 'répétitions' : 'kg'}</strong><span>Première performance enregistrée · ajoute d'autres séances pour tracer la courbe.</span></div>`;
  const width = 320, height = 142, left = 28, right = 10, top = 12, bottom = 28;
  const min = Math.min(...values), max = Math.max(...values);
  const spread = Math.max(1, max - min);
  const x = (index) => left + index * (width - left - right) / (values.length - 1);
  const y = (value) => top + (max - value + spread * 0.12) * (height - top - bottom) / (spread * 1.24);
  const coords = values.map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(' ');
  const dots = values.map((value, index) => `<circle cx="${x(index).toFixed(1)}" cy="${y(value).toFixed(1)}" r="3.5" fill="#e44b55"><title>${formatDate(points[index].date,{day:'numeric',month:'short',year:'numeric'})} : ${value} ${useReps ? 'reps' : 'kg'}</title></circle>`).join('');
  const firstLabel = formatDate(points[0].date,{day:'numeric',month:'short'});
  const lastLabel = formatDate(points.at(-1).date,{day:'numeric',month:'short'});
  return `<div class="progress-chart-wrap"><div class="progress-chart-meta"><span>${points.length} séances suivies</span><strong>${values.at(-1)} ${useReps ? 'reps' : 'kg'} actuellement</strong></div><svg class="progress-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Progression en ${unit} sur ${points.length} séances"><line x1="${left}" y1="${top+8}" x2="${width-right}" y2="${top+8}" class="chart-grid"/><line x1="${left}" y1="${height-bottom}" x2="${width-right}" y2="${height-bottom}" class="chart-grid"/><polyline points="${coords}" class="chart-line"/>${dots}<text x="${left}" y="${height-7}" class="chart-label">${esc(firstLabel)}</text><text x="${width-right}" y="${height-7}" text-anchor="end" class="chart-label">${esc(lastLabel)}</text></svg><p class="muted" style="font-size:9px;margin:0">${useReps ? 'Meilleur nombre de répétitions par séance.' : 'Charge externe maximale par séance, sans compter le poids du corps.'}</p></div>`;
}
function totalWorkoutsThisWeek() { return getWeekSessions().length; }
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; document.body.appendChild(toast); }
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast?.remove(), 2600);
}
function setView(view) {
  if (currentView !== view) spotify.collapse();
  if (view === 'accueil') nutrition.reset();
  currentView = view;
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function emptyState(icon, title, copy, buttonText, action) {
  return `<div class="empty-state"><div class="empty-icon">${icon}</div><h3>${title}</h3><p>${copy}</p>${buttonText ? `<button class="btn btn-primary" data-action="${action}">${buttonText}</button>` : ''}</div>`;
}
function sessionCard(session) {
  const exCount = session.exercises.length;
  const valid = isValidatedSession(session);
  return `<button class="session-card" data-action="session-detail" data-id="${esc(session.id)}" style="width:100%;text-align:left;color:inherit">
    <span class="session-date"><strong>${dateObj(session.date).getDate()}</strong><span>${dateObj(session.date).toLocaleDateString('fr-FR',{month:'short'})}</span></span>
    <span class="session-info"><h3>${esc(session.name)}</h3><p>${esc(session.category)} · ${exCount} exercice${exCount>1?'s':''} · ${sessionSetCount(session)} séries</p><span class="session-state ${valid?'is-valid':'is-draft'}"><i></i>${valid?'Validée':'Brouillon'}</span></span>
    <span class="session-arrow" aria-hidden="true">›</span>
  </button>`;
}
function muscleBars(stats) {
  const entries = Object.entries(stats).filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return `<p class="muted" style="font-size:12px;margin:0">Tes muscles travaillés apparaîtront ici après ta première séance.</p>`;
  const max = Math.max(...entries.map((entry) => entry[1]));
  return `<div class="muscle-list">${entries.slice(0, 7).map(([name, value]) => `<div class="muscle-row"><span class="muscle-name">${esc(name)}</span><div class="progress-track"><div class="progress-fill" style="width:${Math.max(4, value / max * 100)}%"></div></div><span class="muscle-count">${Number.isInteger(value) ? value : value.toFixed(1)}</span></div>`).join('')}</div>`;
}
function muscleRadar(stats, compact = false) {
  const order = ['Pectoraux','Épaules','Triceps','Biceps','Avant-bras','Abdos','Quadriceps','Ischio-jambiers','Fessiers','Mollets','Grands dorsaux','Trapèzes'];
  const aliases = {'Pectoraux':'Pecs','Grands dorsaux':'Dorsaux','Ischio-jambiers':'Ischios','Abdos':'Abdos'};
  const groups = order.map(key => MUSCLE_VIEW_GROUP_BY_KEY.get(key));
  const values = groups.map(group => group.sources.reduce((sum, source) => sum + (stats[source] || 0), 0));
  const max = Math.max(4, Math.ceil(Math.max(0,...values)/4)*4);
  const cx = 170, cy = 148, radius = 89;
  const point = (index, scale) => {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / groups.length;
    return [cx+Math.cos(angle)*radius*scale,cy+Math.sin(angle)*radius*scale];
  };
  const path = (scale) => groups.map((_,i)=>point(i,scale).map(v=>v.toFixed(1)).join(',')).join(' ');
  const polygon = values.map((value,i)=>point(i,value/max).map(v=>v.toFixed(1)).join(',')).join(' ');
  const rings = [.25,.5,.75,1].map(scale=>`<polygon class="radar-grid" points="${path(scale)}"/>`).join('');
  const axes = groups.map((group,i)=>{
    const [x,y]=point(i,1.34);
    const [ax,ay]=point(i,1);
    const value=values[i];
    return `<line class="radar-axis" x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}"/><text class="radar-label" x="${x}" y="${y-1}" text-anchor="middle">${esc(aliases[group.key]||group.label)}</text><text class="radar-number ${value>0?'has-value':''}" x="${x}" y="${y+13}" text-anchor="middle">${numFR(value)}</text>`;
  }).join('');
  const dots = values.map((value,i)=>{
    if (!value) return '';
    const [x,y]=point(i,value/max);
    return `<circle class="radar-dot" cx="${x}" cy="${y}" r="3.1"/>`;
  }).join('');
  const any = values.some(v=>v>0);
  const description = groups.map((group,i)=>group.label+': '+numFR(values[i])).join(', ');
  return `<div class="radar-wrap ${compact?'radar-compact':''}"><svg viewBox="0 0 340 299" role="img" aria-label="${esc('Séries équivalentes. '+description)}">${rings}${axes}${any?`<polygon class="radar-area" points="${polygon}"/>${dots}`:'<circle cx="170" cy="148" r="3" fill="#6c6d75"/>'}</svg><div class="radar-footer"><span><i></i> Séries équivalentes</span><span>Échelle 0–${max}</span></div><p class="chart-note">Principales × 1 · secondaires × 0,5 · séances validées uniquement.</p>${any?'':'<p class="radar-empty">Aucune série enregistrée pour cette semaine.</p>'}</div>`;
}
function monthlyRecordsChart() {
  const validated = [...getValidatedSessions()].sort((a,b)=>a.date.localeCompare(b.date));
  if (!validated.length) return '<p class="muted">Valide tes séances pour afficher tes records mensuels.</p>';
  const bestByExercise = new Map();
  const byMonth = new Map();
  validated.forEach((session) => {
    const month = session.date.slice(0,7);
    session.exercises.forEach((item) => item.sets.forEach((set) => {
      const weight = Number(set.weight) || 0;
      const reps = Number(set.reps) || 0;
      const previous = bestByExercise.get(item.exerciseId);
      if (!previous || weight > previous.weight || (weight === previous.weight && reps > previous.reps)) {
        byMonth.set(month,(byMonth.get(month)||0)+1);
        bestByExercise.set(item.exerciseId,{weight,reps});
      }
    }));
  });
  const entries = [...byMonth.entries()].sort((a,b)=>a[0].localeCompare(b[0])).slice(-6);
  if (!entries.length) return '<p class="muted">Aucun nouveau record enregistré sur cette période.</p>';
  const max = Math.max(1,...entries.map(([,v])=>v));
  return `<div class="monthly-chart">${entries.map(([month,value])=>`<div class="month-column"><strong>${value}</strong><div class="month-bar-track"><i style="height:${Math.max(5,value/max*100)}%"></i></div><small>${new Date(`${month}-15T12:00:00`).toLocaleDateString('fr-FR',{month:'short'})}</small></div>`).join('')}</div><p class="muted chart-note">Séries établissant ou améliorant un record, par mois. Séances validées uniquement.</p>`;
}
function statCard(label,value,detail) {
  return `<div class="stat-card"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-foot">${detail}</div></div>`;
}
// V25 — personal calendar: planned and manually logged activities are separate
// from workout sets. Existing validated workouts appear automatically.
const CALENDAR_TYPES=['Salle','Street workout','Mixte','MMA','Grappling','Lutte','Boxe','Kick-boxing','Football','Cheerleading','Cardio','Autre'];
const CALENDAR_LIFT_TYPES=new Set(['Salle','Street workout','Mixte']);
let calendarDate=todayISO();
let calendarMonth=calendarDate.slice(0,7);
function localISO(d) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function validCalendarDate(date) {
  return typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(dateObj(date).getTime()) && localISO(dateObj(date))===date;
}
function calendarMonthDays(month) {
  const d=dateObj(month+'-01');
  const first=(d.getDay()+6)%7;
  const count=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  const after=(7-(first+count)%7)%7;
  return Array.from({length:first+count+after},(_,i)=>{
    const day=i-first+1;
    const value=new Date(d.getFullYear(),d.getMonth(),day,12);
    return {date:localISO(value),inMonth:day>=1&&day<=count,day:value.getDate()};
  });
}
function calendarEvents() { return Array.isArray(db.calendarEvents)?db.calendarEvents.filter(e=>e&&typeof e.id==='string'):[]; }
function linkedSessions(id) { return db.sessions.filter(s=>s.calendarEventId===id); }
function calendarEntries() {
  const entries=[];
  const suppressedDrafts=new Set();
  for(const event of calendarEvents()) {
    if(!validCalendarDate(event.date))continue;
    const linked=linkedSessions(event.id);
    // A validated linked strength session replaces its planned activity.
    if(linked.some(isValidatedSession))continue;
    for(const s of linked)if(!isValidatedSession(s))suppressedDrafts.add(s.id);
    entries.push({kind:'event',id:event.id,date:event.date,start:event.start||'',end:event.end||'',name:event.name,type:event.type,status:event.status==='done'?'done':'planned',linked:linked[0]||null,event});
  }
  for(const session of db.sessions){
    if(!validCalendarDate(session.date)||suppressedDrafts.has(session.id))continue;
    const plan=calendarEvents().find(e=>e.id===session.calendarEventId);
    entries.push({kind:'session',id:session.id,date:session.date,start:plan?.start||'',end:plan?.end||'',name:session.name,type:session.category,status:isValidatedSession(session)?'done':'draft',session});
  }
  return entries.sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start)||String(a.name).localeCompare(String(b.name),'fr'));
}
function calendarStatusLabel(status){return {done:'Réalisé',planned:'Prévu',draft:'Brouillon'}[status]||'Prévu';}
function calendarTime(entry){return entry.start?(entry.end?entry.start+' – '+entry.end:entry.start):'Horaire libre';}
function calendarEntryRow(e){
  const action=e.kind==='session'?'session-detail':'calendar-detail';
  const meta=e.kind==='session'?e.type+' · '+sessionSetCount(e.session)+' séries':e.type+' · '+calendarTime(e);
  return `<button type="button" class="calendar-entry" data-action="${action}" data-id="${esc(e.id)}"><span class="calendar-entry-stripe" data-status="${e.status}"></span><span class="calendar-entry-main"><strong>${esc(e.name)}</strong><small>${esc(meta)}</small>${e.linked?'<small>Séance liée en brouillon</small>':''}</span><span class="calendar-entry-state" data-status="${e.status}">${calendarStatusLabel(e.status)}</span><span class="calendar-chevron" aria-hidden="true">›</span></button>`;
}
function calendarHomeCard(){
  const today=todayISO();
  const next=calendarEntries().filter(e=>e.status==='planned'&&e.date>=today).slice(0,2);
  return `<section class="card calendar-home"><div class="section-head"><h2><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></svg> Planning</h2><button class="section-link" data-view="calendrier">Calendrier ›</button></div>${next.length?next.map(e=>`<button type="button" class="calendar-home-event" data-action="calendar-open-date" data-date="${esc(e.date)}"><span><strong>${esc(e.name)}</strong><small>${esc(e.type)} · ${esc(calendarTime(e))}</small></span><b>${esc(formatDate(e.date,{weekday:'short',day:'numeric',month:'short'}))}</b></button>`).join(''):'<p class="muted calendar-home-empty">Aucun entraînement prévu.</p>'}<button type="button" class="btn btn-secondary btn-full" data-action="calendar-plan-today">＋ Programmer un entraînement</button></section>`;
}
function renderCalendar(){
  const today=todayISO(),monthStart=calendarMonth+'-01';
  const monthLabel=dateObj(monthStart).toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
  const entries=calendarEntries();
  const monthEntries=entries.filter(e=>e.date.startsWith(calendarMonth+'-'));
  const byDay=new Map();
  entries.forEach(e=>{if(!byDay.has(e.date))byDay.set(e.date,[]);byDay.get(e.date).push(e);});
  const done=monthEntries.filter(e=>e.status==='done').length;
  const planned=monthEntries.filter(e=>e.status==='planned').length;
  const days=calendarMonthDays(calendarMonth).map(day=>{
    const all=byDay.get(day.date)||[];
    const statuses=['done','planned','draft'].filter(s=>all.some(e=>e.status===s));
    const label=formatDate(day.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(all.length?', '+all.length+' activité(s)':'');
    return `<button type="button" class="calendar-day ${day.inMonth?'':'calendar-outside'} ${day.date===today?'calendar-today':''} ${day.date===calendarDate?'calendar-selected':''}" data-action="calendar-day" data-date="${day.date}" aria-label="${esc(label)}" aria-pressed="${day.date===calendarDate}"><span>${day.day}</span><span class="calendar-dots">${statuses.map(s=>`<i data-status="${s}"></i>`).join('')}</span></button>`;
  }).join('');
  const selected=byDay.get(calendarDate)||[];
  const weekday=formatDate(calendarDate,{weekday:'long',day:'numeric',month:'long'});
  return `<div class="page-title-row dashboard-title calendar-title"><div><h1>Calendrier</h1><p class="page-subtitle">Tes entraînements et ton planning.</p></div><button class="btn btn-primary" data-action="calendar-add">＋ Ajouter</button></div>
    <section class="card calendar-card">
      <div class="calendar-month-head"><button class="period-button" type="button" data-action="calendar-prev" aria-label="Mois précédent">‹</button><h2>${esc(monthLabel)}</h2><button class="period-button" type="button" data-action="calendar-next" aria-label="Mois suivant">›</button></div>
      <div class="calendar-month-summary"><span><i data-status="done"></i><strong>${done}</strong> réalisé${done===1?'':'s'}</span><span><i data-status="planned"></i><strong>${planned}</strong> prévu${planned===1?'':'s'}</span><button type="button" class="section-link" data-action="calendar-today">Aujourd'hui</button></div>
      <div class="calendar-grid" role="group" aria-label="Calendrier de ${esc(monthLabel)}">${['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(day=>`<span class="calendar-weekday">${day}</span>`).join('')}${days}</div>
      <div class="calendar-legend"><span><i data-status="done"></i> Réalisé</span><span><i data-status="planned"></i> Prévu</span><span><i data-status="draft"></i> Brouillon</span></div>
    </section>
    <div class="section-head calendar-selected-heading"><h2>${esc(weekday)}</h2><span class="muted">${selected.length} activité${selected.length===1?'':'s'}</span></div>
    ${selected.length?selected.map(calendarEntryRow).join(''):'<div class="card calendar-empty">Rien d’enregistré pour cette date.</div>'}
    <div class="calendar-day-actions"><button type="button" class="btn btn-primary btn-full" data-action="calendar-add">＋ Programmer / noter</button><button type="button" class="btn btn-secondary btn-full" data-action="calendar-new-workout">Créer une séance détaillée</button></div>`;
}
function selectCalendarDate(date,open=false){
  if(!validCalendarDate(date))return;
  calendarDate=date;calendarMonth=date.slice(0,7);
  if(open)setView('calendrier');else render();
}
function moveCalendarMonth(amount){
  const d=dateObj(calendarMonth+'-01');d.setMonth(d.getMonth()+amount);
  calendarMonth=localISO(d).slice(0,7);
  calendarDate=calendarMonth===todayISO().slice(0,7)?todayISO():calendarMonth+'-01';
  render();
}
function openCalendarForm(id=null) {
  const old=calendarEvents().find(e=>e.id===id);
  if(id&&!old)return;
  // A linked workout owns its detailed record; edit its date/name from the workout.
  const body=`<form id="calendarForm" data-id="${esc(id||'')}">
  <label class="form-label" for="calName">Nom de l’entraînement</label><input id="calName" class="field" name="name" maxlength="70" required placeholder="Ex. MMA au club" value="${esc(old?.name||'')}">
  <label class="form-label" for="calType">Activité</label><select class="field" id="calType" name="type">${CALENDAR_TYPES.map(t=>`<option value="${esc(t)}" ${t===(old?.type||'MMA')?'selected':''}>${esc(t)}</option>`).join('')}</select>
  <label class="form-label" for="calDate">Date</label><input class="field" type="date" id="calDate" name="date" required value="${esc(old?.date||calendarDate)}">
  <div class="field-row"><div><label class="form-label" for="calStart">Début (facultatif)</label><input class="field" id="calStart" type="time" name="start" value="${esc(old?.start||'')}"></div><div><label class="form-label" for="calEnd">Fin (facultatif)</label><input class="field" id="calEnd" type="time" name="end" value="${esc(old?.end||'')}"></div></div>
  <label class="form-label" for="calStatus">État</label><select class="field" id="calStatus" name="status"><option value="planned" ${old?.status!=='done'?'selected':''}>Prévu</option><option value="done" ${old?.status==='done'?'selected':''}>Déjà réalisé</option></select>
  ${!old?`<label class="form-label" for="calRepeat">Répétition (facultatif)</label><select class="field" id="calRepeat" name="repeat"><option value="1">Une fois</option><option value="4">Chaque semaine · 4 occurrences</option><option value="8">Chaque semaine · 8 occurrences</option><option value="12">Chaque semaine · 12 occurrences</option></select><p class="calendar-form-help">Pour les activités prévues uniquement. Les dates sont modifiables une par une.</p>`:''}
  <label class="form-label" for="calNotes">Notes (facultatif)</label><textarea class="field" id="calNotes" name="notes" maxlength="500" placeholder="Lieu, groupe, informations…">${esc(old?.notes||'')}</textarea>
  <p class="calendar-form-help">Les activités du calendrier n’ajoutent pas de séries aux muscles ou aux records.</p><button type="submit" class="btn btn-primary btn-full" style="margin-top:12px">Enregistrer</button></form>`;
  openModal(old?'Modifier l’entraînement':'Ajouter un entraînement',body);
}
function makeCalendarEvents(input, old=null, idMaker=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2), now=new Date().toISOString()){
  const name=String(input.name||'').trim().slice(0,70),date=String(input.date||''),type=String(input.type||''),status=String(input.status||'planned');
  const start=String(input.start||''),end=String(input.end||'');
  const timeOk=t=>!t||/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  if(!name||!validCalendarDate(date)||!CALENDAR_TYPES.includes(type)||!['planned','done'].includes(status)||!timeOk(start)||!timeOk(end))throw new Error('Vérifie les informations de l’entraînement.');
  if(end&&!start)throw new Error('Indique aussi l’heure de début.');
  if(end&&end<=start)throw new Error('L’heure de fin doit être après le début (même jour).');
  if(status==='done'&&date>todayISO())throw new Error('Un entraînement futur ne peut pas être marqué comme réalisé.');
  const repeat=old||status==='done'?1:[1,4,8,12].includes(Number(input.repeat))?Number(input.repeat):1;
  return Array.from({length:repeat},(_,i)=>{
    const day=dateObj(date);day.setDate(day.getDate()+i*7);
    return {id:old?.id||'cal-'+idMaker(),name,type,date:localISO(day),start,end,status,notes:String(input.notes||'').trim().slice(0,500),createdAt:old?.createdAt||now,updatedAt:now};
  });
}
function saveCalendarForm(event){
  event.preventDefault();
  const id=event.target.dataset.id;
  const old=id?calendarEvents().find(e=>e.id===id):null;
  if(id&&!old){showToast('Cet entraînement n’existe plus.');closeModal();return;}
  if(old&&linkedSessions(old.id).length){showToast('Une séance détaillée est déjà liée. Modifie cette séance.');return;}
  try{
    const next=makeCalendarEvents(Object.fromEntries(new FormData(event.target)),old);
    const previous=db.calendarEvents;
    db.calendarEvents=[...calendarEvents().filter(e=>e.id!==id),...next];
    if(!saveDB()){db.calendarEvents=previous;return;}
    calendarDate=next[0].date;calendarMonth=calendarDate.slice(0,7);
    closeModal();setView('calendrier');showToast(next.length===1?'Entraînement enregistré.':next.length+' dates enregistrées.');
  }catch(e){showToast(e.message);}
}
function openCalendarDetail(id){
  const e=calendarEvents().find(event=>event.id===id);
  if(!e)return;
  const linked=linkedSessions(id).find(s=>!isValidatedSession(s));
  const status=e.status==='done'?'done':'planned';
  const body=`<div class="calendar-detail-meta"><span class="calendar-entry-state" data-status="${status}">${calendarStatusLabel(status)}</span><span class="pill">${esc(e.type)}</span></div><p>${esc(formatDate(e.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))} · ${esc(calendarTime(e))}</p>${e.notes?`<p class="calendar-notes">${esc(e.notes)}</p>`:''}<p class="calendar-form-help">${linked?'Cette activité est liée à une séance en brouillon. Valide la séance détaillée pour actualiser les records.':'Cette activité reste dans le calendrier uniquement.'}</p>`;
  const actions=linked?`<button class="btn btn-primary" data-action="session-detail" data-id="${esc(linked.id)}">Voir la séance</button>`:`${status==='planned'&&CALENDAR_LIFT_TYPES.has(e.type)?`<button class="btn btn-primary" data-action="calendar-start" data-id="${esc(id)}">Créer la séance détaillée</button>`:''}${status==='done'||e.date<=todayISO()?`<button class="btn ${status==='done'?'btn-secondary':'btn-primary'}" data-action="calendar-toggle" data-id="${esc(id)}">${status==='done'?'Repasser en prévu':'Marquer comme réalisé'}</button>`:''}<button class="btn btn-secondary" data-action="calendar-edit" data-id="${esc(id)}">Modifier</button><button class="btn btn-danger" data-action="calendar-delete" data-id="${esc(id)}">Supprimer</button>`;
  openModal(esc(e.name),body,actions);
}
function toggleCalendarEvent(id){
  const old=calendarEvents().find(e=>e.id===id);if(!old||linkedSessions(id).length)return;
  if(old.status!=='done'&&old.date>todayISO()){showToast('Cet entraînement est prévu dans le futur.');return;}
  const previous=db.calendarEvents;
  db.calendarEvents=calendarEvents().map(e=>e.id===id?{...e,status:e.status==='done'?'planned':'done',updatedAt:new Date().toISOString()}:e);
  if(!saveDB()){db.calendarEvents=previous;return;}
  closeModal();render();showToast('Calendrier mis à jour.');
}
function deleteCalendarEvent(id){
  if(linkedSessions(id).length||!confirm('Supprimer uniquement cet entraînement du calendrier ?'))return;
  const previous=db.calendarEvents;db.calendarEvents=calendarEvents().filter(e=>e.id!==id);
  if(!saveDB()){db.calendarEvents=previous;return;}
  closeModal();render();showToast('Entraînement supprimé.');
}
function startCalendarWorkout(id){
  const e=calendarEvents().find(e=>e.id===id);
  if(!e||!CALENDAR_LIFT_TYPES.has(e.type)||e.status==='done')return;
  const linked=linkedSessions(id)[0];
  if(linked){openSessionDetail(linked.id);return;}
  closeModal();startNewSession({date:e.date,name:e.name,category:e.type,notes:e.notes,calendarEventId:e.id});
}


function renderHome() {
  const period = periodWeek();
  const week = period.sessions;
  const sets = week.reduce((sum,session)=>sum+sessionSetCount(session),0);
  const records = allRecords().length;
  const latest = [...db.sessions].sort((a,b)=>b.date.localeCompare(a.date)||String(b.updatedAt||'').localeCompare(String(a.updatedAt||''))).slice(0,3);
  const drafts = db.sessions.filter(x=>!isValidatedSession(x)).length;
  return `<div class="dashboard-title"><div><p class="date-line">${new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</p><h1>Accueil</h1></div></div>
    ${nutrition.render()}
    ${renderChrono()}
    ${spotify.renderCard()}
    ${calendarHomeCard()}
    <section class="week-panel"><div class="week-panel-head"><div><h2>Cette semaine</h2><p>${esc(period.label)}</p></div><span class="week-number">${week.length}<small>séance${week.length!==1?'s':''}</small></span></div><div class="week-actions"><button class="btn btn-secondary btn-full" data-action="new-session">Nouvelle séance <span aria-hidden="true">＋</span></button><button class="btn btn-quiet btn-full" data-action="nav-history">Mon historique <span aria-hidden="true">›</span></button></div>${drafts?`<button class="draft-link" data-action="nav-drafts"><span><i></i>${drafts} séance${drafts>1?'s':''} en brouillon</span><span>Voir ›</span></button>`:''}</section>
    <div class="stats-grid dashboard-stats">${statCard('Séries',sets,'Cette semaine')}${statCard('Exercices suivis',records,'Records enregistrés')}${statCard('Séances validées',getValidatedSessions().length,'Depuis le début')}${statCard('Brouillons',drafts,'Non comptabilisés')}</div>
    <div class="section-head"><h2>Muscles cette semaine</h2><button class="section-link" data-action="nav-muscles">Vue 3D ›</button></div>
    <div class="card radar-card">${muscleRadar(effectiveMuscleStats(week),true)}</div>
    <div class="section-head"><h2>Dernières séances</h2><button class="section-link" data-action="nav-history">Tout voir ›</button></div>
    ${latest.length?latest.map(sessionCard).join(''):emptyState('▤','Aucune séance enregistrée','Ton historique apparaîtra ici.','Créer une séance','new-session')}`;
}
function renderSessions() {
  const sorted = [...db.sessions].sort((a,b)=>b.date.localeCompare(a.date)||String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
  const visible = sorted.filter(item=>sessionFilter==='all'||(sessionFilter==='validated'?isValidatedSession(item):!isValidatedSession(item)));
  const period = periodWeek(sessionWeekOffset);
  const sets = period.sessions.reduce((sum,session)=>sum+sessionSetCount(session),0);
  const drafts = sorted.filter(item=>!isValidatedSession(item)).length;
  const filters = [['all','Toutes',sorted.length],['validated','Validées',sorted.length-drafts],['draft','Brouillons',drafts]];
  return `<div class="page-title-row dashboard-title"><div><h1>Mes séances</h1><p class="page-subtitle">Historique et répartition musculaire.</p></div><button class="btn btn-primary" data-action="new-session"><span class="add-symbol">+</span> Séance</button></div>
    <div class="card radar-card sessions-radar"><div class="section-head radar-heading"><h2>Répartition musculaire</h2></div>${periodControl('week',period.label,sessionWeekOffset)}
      <div class="period-stats"><div><strong>${period.sessions.length}</strong><span>Séances validées</span></div><div><strong>${sets}</strong><span>Séries enregistrées</span></div></div>
      ${muscleRadar(effectiveMuscleStats(period.sessions))}
    </div>
    <div class="section-head"><h2>Historique</h2><span class="muted list-count">${visible.length} séance${visible.length!==1?'s':''}</span></div>
    <div class="session-filters" role="group" aria-label="Filtrer les séances">${filters.map(([key,label,count])=>`<button class="filter-chip ${sessionFilter===key?'active':''}" data-action="session-filter" data-filter="${key}" aria-pressed="${sessionFilter===key}">${label}<span>${count}</span></button>`).join('')}</div>
    ${visible.length?visible.map(sessionCard).join(''):emptyState('▤',sessionFilter==='draft'?'Aucun brouillon':sessionFilter==='validated'?'Aucune séance validée':'Aucune séance','Les séances enregistrées apparaîtront ici.',sessionFilter==='all'?'Créer une séance':null,'new-session')}`;
}
// The compact atlas is rendered from the two IRONLOG GLBs, in MUSCLE_VIEW_GROUPS order.
// A single shared image keeps the exercise list independent of WebGL and the network.
function muscleThumbnail(muscle) {
  const idx=MUSCLE_VIEW_GROUPS.findIndex(g=>g.key===muscle || g.sources.includes(muscle));
  if(idx<0) return '';
  const row=Math.floor(idx/6)+(db.anatomyPreference?.model==='female'?2:0);
  return `<span aria-hidden="true" class="muscle-thumb" style="background-position:${idx%6*20}% ${row*100/3}%"></span>`;
}
function renderExercisesList() {
  const host = document.getElementById('exerciseList');
  if (!host) return;
  const query = exerciseQuery.toLocaleLowerCase('fr');
  const exercises = allExercises().filter((exercise) => {
    const matchesText = `${exercise.name} ${exercise.muscle} ${(exercise.secondary||[]).join(' ')} ${exercise.equipment}`.toLocaleLowerCase('fr').includes(query);
    const matchesFilter = exerciseFilter === 'Tous' || exercise.category === exerciseFilter;
    return matchesText && matchesFilter;
  }).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  host.innerHTML = exercises.length ? exercises.map((exercise) => {
    const best = exerciseBest(exercise.id);
    return `<button class="exercise-card" data-action="exercise-detail" data-id="${esc(exercise.id)}" style="width:100%;text-align:left;color:inherit"><span class="exercise-symbol">${exercise.category === 'Salle' ? '⌁' : '↟'}</span><span class="exercise-main"><h3>${esc(exercise.name)}</h3><p>${esc(exercise.muscle)} · ${esc(exercise.category)}${best ? ` · record ${best.weight} kg × ${best.reps}` : ''}</p></span>${muscleThumbnail(exercise.muscle)}<span class="exercise-chevron">›</span></button>`;
  }).join('') : emptyState('⌕', 'Aucun exercice trouvé', 'Essaie un autre mot-clé ou ajoute ton propre exercice.', 'Ajouter un exercice', 'add-exercise');
}
function renderExercises() {
  return `<div class="page-title-row dashboard-title"><div><h1>Exercices</h1><p class="page-subtitle">Le muscle principal apparaît en vert.</p></div><button class="btn btn-primary btn-small" data-action="add-exercise">＋ Ajouter</button></div>
    <label class="search-box"><span>⌕</span><input id="exerciseSearch" type="search" placeholder="Rechercher un exercice ou un muscle…" value="${esc(exerciseQuery)}" autocomplete="off"></label>
    <div class="filter-row"><button class="filter-chip ${exerciseFilter==='Tous'?'active':''}" data-action="exercise-filter" data-filter="Tous">Tous</button><button class="filter-chip ${exerciseFilter==='Salle'?'active':''}" data-action="exercise-filter" data-filter="Salle">Salle</button><button class="filter-chip ${exerciseFilter==='Street workout'?'active':''}" data-action="exercise-filter" data-filter="Street workout">Street workout</button></div>
    <div class="section-head"><h2>Catalogue</h2><span class="muted" style="font-size:10px">${allExercises().length} mouvements</span></div><div id="exerciseList"></div>`;
}
function monthlyExerciseChart(id,period) {
  const daily = new Map();
  for (const session of period.sessions) {
    for (const item of session.exercises.filter(x=>x.exerciseId===id)) {
      if (!item.sets?.length) continue;
      const best = {load:Math.max(...item.sets.map(set=>Number(set.weight)||0)),reps:Math.max(...item.sets.map(set=>Number(set.reps)||0))};
      const day=dateObj(session.date).getDate();
      const old=daily.get(day);
      daily.set(day,old?{load:Math.max(old.load,best.load),reps:Math.max(old.reps,best.reps)}:best);
    }
  }
  const points=[...daily.entries()].sort((a,b)=>a[0]-b[0]);
  if(!points.length) return '<div class="chart-empty">Aucun résultat enregistré pour cet exercice ce mois-ci.</div>';
  const useReps=points.every(([,p])=>p.load===0);
  const unit=useReps?'reps':'kg';
  const values=points.map(([day,p])=>({day,value:useReps?p.reps:p.load}));
  const maxValue=Math.max(...values.map(p=>p.value));
  const step=Math.max(useReps?1:.5,Math.ceil(maxValue/4*2)/2);
  const max=step*4;
  const left=34,right=325,top=13,bottom=151;
  const x=day=>left+(day-1)/(period.days-1)*(right-left);
  const y=value=>bottom-(value/max)*(bottom-top);
  const grid=Array.from({length:5},(_,i)=>{const v=i*step;return `<line x1="${left}" y1="${y(v)}" x2="${right}" y2="${y(v)}" class="chart-grid"/><text x="${left-7}" y="${y(v)+4}" text-anchor="end" class="chart-label">${numFR(v)}</text>`;}).join('');
  const days=[1,8,15,22,period.days];
  const labels=days.map(day=>`<text class="chart-label" x="${x(day)}" y="169" text-anchor="middle">${day}</text>`).join('');
  const line=values.map(p=>`${x(p.day)},${y(p.value)}`).join(' ');
  const dots=values.map(p=>`<circle cx="${x(p.day)}" cy="${y(p.value)}" r="3.5" class="monthly-dot"><title>${p.day} : ${numFR(p.value)} ${unit}</title></circle>`).join('');
  const description=values.map(p=>p.day+': '+numFR(p.value)+' '+unit).join(', ');
  return `<div class="record-chart-summary"><div><span>Dernière valeur</span><strong>${numFR(values.at(-1).value)} <small>${unit}</small></strong></div><div><span>Meilleure valeur du mois</span><strong>${numFR(maxValue)} <small>${unit}</small></strong></div></div><svg class="monthly-linechart" viewBox="0 0 340 180" role="img" aria-label="${esc('Progression '+period.label+' : '+description)}">${grid}${labels}${values.length>1?`<polyline class="monthly-polyline" points="${line}"/>`:''}${dots}</svg><p class="chart-note">${useReps?'Répétitions maximales par jour.':'Charge externe maximale par jour (kg).'} Séances validées uniquement.</p>`;
}
function renderRecords() {
  const records = allRecords();
  const options = [...records].sort((a,b)=>a.name.localeCompare(b.name,'fr'));
  if (!options.some(r=>r.exerciseId===recordExerciseId)) recordExerciseId=options[0]?.exerciseId||'';
  const period = periodMonth(recordMonthOffset);
  return `<div class="dashboard-title"><div><h1>Mes records</h1><p class="page-subtitle">Historique de tes performances enregistrées.</p></div></div>
    <section class="card record-chart-card"><div class="section-head radar-heading"><h2>Évolution mensuelle</h2></div>${periodControl('month',period.label,recordMonthOffset)}
    ${options.length?`<label class="form-label" for="recordExercise">Exercice</label><select class="field" id="recordExercise">${options.map(r=>`<option value="${esc(r.exerciseId)}" ${r.exerciseId===recordExerciseId?'selected':''}>${esc(r.name)}</option>`).join('')}</select>${monthlyExerciseChart(recordExerciseId,period)}`:'<div class="chart-empty">Tes résultats apparaîtront après validation d’une séance.</div>'}</section>
    <div class="section-head"><h2>Records personnels</h2><span class="muted list-count">${records.length} suivis</span></div><div class="card record-list">
    ${records.length?records.map(record=>`<div class="record-row"><div><strong>${esc(record.name)}</strong><small>${esc(record.category)} · ${formatDate(record.date,{day:'numeric',month:'short',year:'numeric'})}</small></div><div class="record-value">${numFR(record.weight)} <small>kg × ${record.reps}</small></div></div>`).join(''):'<p class="muted">Aucun record enregistré.</p>'}</div>
    <details class="card record-history"><summary>Records établis par mois</summary>${monthlyRecordsChart()}</details>
    <p class="chart-note records-note">Le record correspond à la charge externe la plus élevée enregistrée, puis aux répétitions à cette charge. 0 kg correspond à un mouvement sans lest.</p>`;
}
function muscleStatus(value) {
  if (value <= 0) return { key: 'rest', label: 'Au repos', color: RESTING_MUSCLE_COLOR };
  if (value < 2) return { key: 'light', label: 'Léger', color: '#876c30' };
  if (value < 5) return { key: 'moderate', label: 'Modéré', color: '#ffdb30' };
  return { key: 'high', label: 'Élevé', color: '#ff604b' };
}
function muscleViewerValue(groupKey) {
  const group = MUSCLE_VIEW_GROUP_BY_KEY.get(groupKey);
  if (!group) return 0;
  return group.sources.reduce((total, source) => total + (currentWeekMuscleStats[source] || 0), 0);
}
function muscleViewerGroupStatus(groupKey) {
  return muscleStatus(muscleViewerValue(groupKey));
}
function updateMuscleDetail(muscle, entityKey = null) {
  const trackedMuscle = muscle || anatomyMuscleEntities.get(entityKey)?.trackingGroup || null;
  const group = trackedMuscle ? MUSCLE_VIEW_GROUP_BY_KEY.get(trackedMuscle) : null;
  const canonicalKey = group ? `ironlog-group:${group.key}` : entityKey;
  selectedMuscle = group?.key || null;
  selectedAnatomicalStructure = canonicalKey || null;
  const host = document.getElementById('muscleDetail');
  if (!host) return;
  // One canonical entity represents the whole group, even when the 3D source
  // contains many meshes (left/right sides, heads, or anatomical sub-parts).
  const entity = group ? {
    key: canonicalKey,
    label: group.label,
    trackingGroup: group.key,
    meshes: anatomyMuscleEntities.get(canonicalKey)?.meshes || []
  } : null;
  const value = group ? muscleViewerValue(group.key) : 0;
  const status = group ? muscleViewerGroupStatus(group.key) : muscleStatus(0);
  if (!entity) {
    host.innerHTML = `<div class="muscle-detail-empty"><div class="eyebrow">SÉLECTION ANATOMIQUE</div><h2>Choisis un groupe musculaire</h2><p>Touche une zone du modèle ou choisis un groupe dans la liste. Les côtés gauche et droit sont réunis.</p></div>`;
  } else {
    const sourceText = group.sources.join(' + ');
    host.innerHTML = `<div class="muscle-detail-head"><div><div class="eyebrow">GROUPE SÉLECTIONNÉ</div><h2>${esc(group.label)}</h2><p class="muscle-structure-name">Côtés gauche et droit réunis</p></div><span class="muscle-status-pill" style="--muscle-status:${status.key==='rest'?'#aaa8af':status.key==='light'?'#c6a85b':status.color}"><i></i>${status.label}</span></div><div class="muscle-detail-stats"><div><strong>${Number.isInteger(value) ? value : value.toFixed(1)}</strong><span>Séries équivalentes cette semaine</span></div><div><strong>${value > 0 ? 'Oui' : 'Non'}</strong><span>Sollicité depuis lundi</span></div></div><p class="muted muscle-detail-note">Séries comptées pour ce groupe · ${esc(sourceText)}. Une série secondaire compte pour une demi-série.</p>`;
  }
  document.querySelectorAll('[data-muscle-group]').forEach((button) => {
    const active = Boolean(group && button.dataset.muscleGroup === group.key);
    button.classList.toggle('is-selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  muscleViewerRefresh?.();
}

function renderMuscles() {
  currentWeekMuscleStats = effectiveMuscleStats(getWeekSessions());
  muscleViewerStatus = Object.fromEntries(MUSCLE_VIEW_GROUPS.map((group) => [group.key, muscleViewerGroupStatus(group.key)]));
  const worked = MUSCLE_VIEW_GROUPS.filter((group) => muscleViewerValue(group.key) > 0).length;
  return `<h1>Carte musculaire</h1><p class="page-subtitle">Séances validées cette semaine.</p>
    <div class="stats-grid muscle-summary-grid"><div class="stat-card"><div class="stat-label">Groupes sollicités</div><div class="stat-value">${worked}</div><div class="stat-foot">Cette semaine</div></div><div class="stat-card"><div class="stat-label">Groupes cliquables</div><div class="stat-value">${MUSCLE_VIEW_GROUPS.length}</div><div class="stat-foot">Sur le modèle 3D</div></div></div>
    <div class="muscle-legend"><span><i class="legend-dot rest"></i>Repos</span><span><i class="legend-dot light"></i>Léger</span><span><i class="legend-dot moderate"></i>Modéré</span><span><i class="legend-dot high"></i>Élevé</span></div>
    <section class="muscle-model-card ink-card">
      <div class="muscle-model-head"><div><strong>${db.anatomyPreference?.model==='female'?'Femme':'Homme'} · 3D</strong><small>IRONLOG · V45</small></div>
        <div class="ink-controls"><button class="muscle-reset" id="muscleReset" type="button" aria-label="Recentrer la vue" title="Recentrer">↺</button></div>
      </div>
      <div id="muscleViewer" class="muscle-viewer" aria-label="Carte musculaire interactive à 360 degrés"><div class="muscle-viewer-loading">Chargement du modèle…</div></div>
      <div class="muscle-viewer-foot"><span id="muscleOrientation"></span><span>Glisse pour tourner · Touche un muscle</span></div>
    </section>
    <div class="muscle-group-picker-wrap"><div class="muscle-group-picker-title">GROUPES MUSCULAIRES</div><div class="muscle-group-picker" role="group" aria-label="Sélectionner un groupe musculaire">${MUSCLE_VIEW_GROUPS.map((group) => `<button type="button" data-muscle-group="${esc(group.key)}" aria-pressed="false">${esc(group.label)}</button>`).join('')}</div></div>
    <section id="muscleDetail" class="muscle-detail-card" aria-live="polite"></section>
    <p class="chart-note">Volume hebdomadaire en séries équivalentes. Gris au repos, ocre sous 2, jaune de 2 à moins de 5, corail dès 5.</p>`;
}

async function initMuscleViewer() {
  const mount = document.getElementById('muscleViewer');
  if (!mount) return;
  try {
    if (!anatomyImports) anatomyImports=Promise.all([
      import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/libs/meshopt_decoder.module.js')
    ]).catch(error=>{anatomyImports=null;throw error;});
    const [THREE,{GLTFLoader},{MeshoptDecoder}]=await anatomyImports;
    if (!mount.isConnected || currentView!=='muscles') return;
    mountMuscleViewer(THREE,GLTFLoader,MeshoptDecoder);
  } catch(error) {
    if (mount.isConnected) mount.innerHTML='<div class="muscle-viewer-loading">Impossible de charger le visualiseur 3D. Vérifie ta connexion internet.<button class="btn btn-secondary" data-action="retry-muscles">Réessayer</button></div>';
    console.warn('Visualiseur 3D :',error);
  }
}
function mountMuscleViewer(THREE,GLTFLoader,MeshoptDecoder) {
  const mount = document.getElementById('muscleViewer');
  if (!mount) return;
  let disposed = false;
  let animationId = 0;
  let renderer = null;
  let resizeObserver = null;
  let body = null;
  let reset = null;
  const muscleMeshes = [];
  const anatomyMeshes = [];
  const ownedMaterials = [];
  const shell = inkShell(THREE);
  ownedMaterials.push(shell);
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0, lastX = 0, lastY = 0;
  let velocityY = 0, velocityX = 0;
  let modelReady = false;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
  camera.position.set(0, 0.05, 6.6);
  camera.lookAt(0, 0, 0);

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (error) {
    console.warn('WebGL indisponible :', error);
    mount.innerHTML = '<div class="muscle-viewer-loading">Ce téléphone ou ce navigateur ne permet pas de lancer le modèle 3D. Essaie avec Chrome ou Safari à jour.</div>';
    updateMuscleDetail(null, null);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.touchAction = 'none';
  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);

  const loading = document.createElement('div');
  loading.className = 'muscle-viewer-loading viewer-overlay';
  loading.textContent = 'Chargement du modèle…';
  mount.appendChild(loading);

  body = new THREE.Group();
  scene.add(body);

  function updateOrientation() {
    const label = document.getElementById('muscleOrientation');
    if (!label || !body) return;
    const angle = ((body.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const facing = Math.cos(angle);
    label.textContent =
      (facing > .72 ? 'FACE' : facing < -.72 ? 'DOS' : 'PROFIL');
  }

  function refreshColors() {
    requestDraw();
    muscleMeshes.forEach((mesh) => {
      const group = mesh.userData.ironlogMuscle;
      const active = mesh.userData.ironlogSelectable && mesh.userData.ironlogMuscleKey === selectedAnatomicalStructure;
      mesh.material.uniforms.tone.value.set(muscleViewerStatus[group]?.color || RESTING_MUSCLE_COLOR);
      mesh.material.uniforms.focus.value = active ? 1 : 0;
    });
  }
  muscleViewerRefresh = refreshColors;

  function selectFromPointer(event) {
    if (!modelReady) return;
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const fraction = (event.clientX - rect.left) / rect.width;
    pointer.x = fraction * 2 - 1;
    pointer.y = 1 - 2 * (event.clientY - rect.top) / rect.height;
    body.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer,camera);
    const hit = raycaster.intersectObjects(anatomyMeshes, false)[0];
    if (hit?.object.userData.ironlogSelectable && hit.object.userData.ironlogMuscleKey) {
      updateMuscleDetail(hit.object.userData.ironlogMuscle || null, hit.object.userData.ironlogMuscleKey);
    } else if (hit) {
      updateMuscleDetail(null, null);
    }
  }

  const onPointerDown = (event) => {
    dragging = true;
    moved = false;
    startX = lastX = event.clientX;
    startY = lastY = event.clientY;
    velocityY = 0;
    velocityX = 0;
    renderer.domElement.classList.add('is-dragging');
    renderer.domElement.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!dragging || !body) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    if (Math.abs(event.clientX - startX) + Math.abs(event.clientY - startY) > 5) moved = true;
    body.rotation.y += dx * .009;
    body.rotation.x = Math.max(-0.2, Math.min(0.2, body.rotation.x + dy * 0.003));
    velocityY = dx * 0.0008;
    velocityX = dy * 0.00022;
    lastX = event.clientX;
    lastY = event.clientY;
    requestDraw();
  };
  const onPointerUp = (event) => {
    if (!dragging) return;
    dragging = false;
    renderer.domElement.classList.remove('is-dragging');
    try { renderer.domElement.releasePointerCapture?.(event.pointerId); } catch {}
    if (!moved && event.type !== "pointercancel") selectFromPointer(event);
    requestDraw();
  };
  const onWheel = (event) => {
    event.preventDefault();
    requestDraw();
    camera.position.z = THREE.MathUtils.clamp(camera.position.z + event.deltaY * 0.004, 4.3, 9.5);
  };
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointercancel', onPointerUp);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

  const groupButtons = [...document.querySelectorAll('[data-muscle-group]')];
  const onGroupClick = (event) => {
    const button = event.target.closest('[data-muscle-group]');
    const group = button ? MUSCLE_VIEW_GROUP_BY_KEY.get(button.dataset.muscleGroup) : null;
    if (group) updateMuscleDetail(group.key, `ironlog-group:${group.key}`);
  };
  groupButtons.forEach((button) => button.addEventListener('click', onGroupClick));

  reset = document.getElementById('muscleReset');
  const onReset = () => {
    if (!body) return;
    body.rotation.set(0, 0, 0);
    camera.position.set(0, 0.05, 6.6);
    camera.lookAt(0, 0, 0);
    velocityY = 0;
    velocityX = 0;
    requestDraw();
  };
  reset?.addEventListener('click', onReset);

  function resize() {
    if (!renderer) return;
    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    camera.aspect = width / height;
    camera.fov = 2 * Math.atan(Math.tan(33 * Math.PI / 360) * Math.max(1,.486/camera.aspect)) * 180/Math.PI;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    requestDraw();
  }
  resizeObserver = window.ResizeObserver ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(mount);
  if (!resizeObserver) window.addEventListener('resize', resize);
  resize();

  // Redraw only on a change or while inertia is still moving the model.
  function requestDraw() {
    if (!disposed && !animationId) animationId = requestAnimationFrame(animate);
  }
  function animate() {
    animationId = 0;
    if (disposed || !renderer) return;
    if (!dragging && body) {
      body.rotation.y += velocityY;
      body.rotation.x = Math.max(-0.2, Math.min(0.2, body.rotation.x + velocityX));
      velocityY *= 0.94;
      velocityX *= 0.92;
      if (Math.abs(velocityY) < 0.00002) velocityY = 0;
      if (Math.abs(velocityX) < 0.00001) velocityX = 0;
    }
    updateOrientation();
    renderer.render(scene, camera);
    if (!dragging && (velocityX || velocityY)) requestDraw();
  }

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  anatomyMuscleEntities.clear();
  const acceptModel = (gltf) => {
    if (disposed) {
      gltf.scene.traverse((node) => {
        node.geometry?.dispose?.();
        if (Array.isArray(node.material)) node.material.forEach((mat) => mat.dispose?.());
        else node.material?.dispose?.();
      });
      return;
    }

    const anatomicalScene = gltf.scene;
    anatomicalScene.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(anatomicalScene);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const fitScale = 3.63 / Math.max(size.y, 0.001);
    const holder = new THREE.Group();
    holder.add(anatomicalScene);
    holder.scale.setScalar(fitScale);
    holder.position.set(-center.x * fitScale, -center.y * fitScale, -center.z * fitScale);
    body.add(holder);

    // Packed glTF nodes can carry their metadata on a parent.
    const sources = new Set();
    function visit(node, inherited = {}) {
      const meta = { ...inherited, ...node.userData };
      if (!node.isMesh) {
        node.children.forEach(child => visit(child, meta));
        return;
      }
      sources.add(node.material);
      const group = meta.ironlogExplicitGroup || null;
      const key = group && MUSCLE_VIEW_GROUP_BY_KEY.has(group) ? 'ironlog-group:' + group : null;
      node.userData.ironlogMuscle = group;
      node.userData.ironlogMuscleKey = key;
      node.userData.ironlogSelectable = Boolean(key);
      if (key) anatomyMuscleEntities.set(key,{trackingGroup:group,meshes:[node]});
      node.material = inkPanel(THREE);
      ownedMaterials.push(node.material);
      node.add(new THREE.Mesh(node.geometry, shell));
      anatomyMeshes.push(node);
      muscleMeshes.push(node);
    }
    visit(anatomicalScene);
    sources.forEach(material=>material?.dispose());
    modelReady = true;
    loading.remove();
    refreshColors();
    updateMuscleDetail(null, null);
  };
  const onProgress = (progress) => {
    if (disposed || !progress.total) return;
    const percent = Math.min(99, Math.round(progress.loaded / progress.total * 100));
    loading.textContent = `Chargement du corps anatomique… ${percent}%`;
  };
  const onError = (error) => {
    if (disposed) return;
    console.error('Erreur de chargement du modèle anatomique :', error);
    loading.textContent = 'Le modèle anatomique ne peut pas être chargé. Vérifie ta connexion internet puis actualise la page.';
  };
  const useFemale = db.anatomyPreference?.model === 'female';
  loader.load(useFemale ? './iron-F-v37.glb' : './iron-M-v37.glb', gltf => {
    acceptModel(gltf);
  }, onProgress, onError);

  muscleViewerCleanup = () => {
    disposed = true;
    muscleViewerRefresh = null;
    cancelAnimationFrame(animationId);
    resizeObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener('resize', resize);
    renderer?.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer?.domElement.removeEventListener('pointermove', onPointerMove);
    renderer?.domElement.removeEventListener('pointerup', onPointerUp);
    renderer?.domElement.removeEventListener('pointercancel', onPointerUp);
    renderer?.domElement.removeEventListener('wheel', onWheel);
    groupButtons.forEach((button) => button.removeEventListener('click', onGroupClick));
    reset?.removeEventListener('click', onReset);
    for (const mesh of anatomyMeshes) mesh.geometry?.dispose();
    ownedMaterials.forEach((material) => material?.dispose?.());
    renderer?.dispose();
  };
}
function renderHistory() { return renderSessions(); }
function render() {
  if (muscleViewerCleanup) { muscleViewerCleanup(); muscleViewerCleanup = null; }
  const pages = { accueil: renderHome, seances: renderSessions, exercices: renderExercises, records: renderRecords, muscles: renderMuscles, calendrier: renderCalendar, historique: renderHistory };
  app.innerHTML = (pages[currentView] || renderHome)();
  syncChronoUI();
  spotify.afterRender();
  if (currentView === 'exercices') renderExercisesList();
  if (currentView === 'muscles') initMuscleViewer();
  document.querySelectorAll('.nav-item').forEach(button=>{
    const active=button.dataset.view===currentView||(currentView==='historique'&&button.dataset.view==='seances');
    button.classList.toggle('active',active);
    if(active) button.setAttribute('aria-current','page'); else button.removeAttribute('aria-current');
  });
}

function readDraftFromDOM() {
  if (!draft) return;
  document.querySelectorAll('[data-circuit-done]').forEach(el=>{const set=draft.exercises[+el.dataset.exerciseIndex]?.sets[+el.dataset.setIndex];if(set)set.done=el.checked;});
  const name = document.getElementById('draftName');
  const date = document.getElementById('draftDate');
  const category = document.getElementById('draftCategory');
  const notes = document.getElementById('draftNotes');
  if (name) draft.name = name.value;
  if (date) draft.date = date.value;
  if (category) draft.category = category.value;
  if (notes) draft.notes = notes.value;
  document.querySelectorAll('[data-set-input]').forEach((input) => {
    const exerciseIndex = Number(input.dataset.exerciseIndex);
    const setIndex = Number(input.dataset.setIndex);
    const field = input.dataset.setInput;
    const set = draft.exercises[exerciseIndex]?.sets[setIndex];
    if (set) set[field] = input.value;
  });
}
function startNewSession(options = {}) {
  editingSessionId = null;
  draft = { id: `s-${crypto.randomUUID?.() || Date.now()+"-"+Math.random().toString(36).slice(2)}`, name: options.name || 'Séance du jour', date: options.date || todayISO(), category: options.category || 'Salle', notes: options.notes || '', exercises: [], ...(options.calendarEventId ? {calendarEventId:options.calendarEventId} : {}) };
  currentView = 'builder';
  renderBuilder();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function matchesSessionType(exercise, category) {
  return category === 'Mixte' || exercise.category === category;
}
function exerciseOptions(category, selectedId = '') {
  const options = allExercises()
    .filter(exercise => matchesSessionType(exercise, category))
    .sort((a,b) => a.name.localeCompare(b.name, 'fr'))
    .map(exercise => {
      const suffix = category === 'Mixte' ? ' · ' + esc(exercise.category) : '';
      const selected = exercise.id === selectedId ? ' selected' : '';
      return `<option value="${esc(exercise.id)}"${selected}>${esc(exercise.name)}${suffix}</option>`;
    });
  return '<option value="">Choisir un mouvement…</option>' + options.join('');
}
function circuitMode(){return draft?.category==='Street workout' && draft.mode==='circuit';}
function newCircuit(){return {id:crypto.randomUUID?.()||String(Date.now()),rounds:1,restRound:0};}
function circuitPanel(){
 return `<div class="card"><label class="form-label">Mode d’entraînement</label><div class="field-row"><button class="btn ${circuitMode()?'btn-secondary':'btn-primary'}" data-action="mode-normal">Normal</button><button class="btn ${circuitMode()?'btn-primary':'btn-secondary'}" data-action="mode-circuit">Circuit</button></div></div>`;
}
function circuitWeight(item) {
  return Number(String(item.sets[0]?.weight ?? '').trim().replace(',','.'));
}
function circuitExercise(x,i) {
  const set=x.sets[0]||{}, weighted=Boolean(circuitWeight(x)) || x.showWeight;
  return `<div class="builder-exercise il-move">
    <div class="builder-head ex-header"><strong>${esc(x.name)}</strong>
      <div class="il-order">
        <button class="btn btn-secondary" aria-label="Monter" data-action="circuit-up" data-exercise-index="${i}">↑</button>
        <button class="btn btn-secondary" aria-label="Descendre" data-action="circuit-down" data-exercise-index="${i}">↓</button>
        <button class="btn btn-danger" aria-label="Retirer" data-action="remove-exercise" data-exercise-index="${i}">×</button>
      </div>${muscleThumbnail(x.muscle)}
    </div>
    <div class="field-row">
      <label>Répétitions par tour<input class="field" type="number" inputmode="numeric" min="1" placeholder="Reps" aria-label="Répétitions par tour" data-set-input="reps" data-exercise-index="${i}" data-set-index="0" value="${esc(set.reps??'')}"></label>
      ${weighted?`<label>Lest (kg)<input class="field" type="text" inputmode="decimal" maxlength="7" placeholder="Facultatif" aria-label="Lest en kg" data-set-input="weight" data-exercise-index="${i}" data-set-index="0" value="${esc(set.weight||'')}"></label>`:`<button class="btn btn-quiet" data-action="circuit-weight" data-exercise-index="${i}">＋ Lest</button>`}
    </div>
  </div>`;
}
function circuitHTML(c){
 const items=draft.exercises.map((x,i)=>({x,i})).filter(({x})=>x.circuitId===c.id);
 return `<div class="card" style="margin-bottom:12px"><div class="builder-head"><strong>Circuit ${draft.circuits.indexOf(c)+1}</strong><button class="btn btn-danger btn-small" data-action="circuit-delete" data-id="${esc(c.id)}">Retirer</button></div><div class="field-row"><div><label class="form-label">Nombre de tours</label><input class="field" type="number" min="1" max="30" data-circuit-field="rounds" data-id="${esc(c.id)}" value="${c.rounds}"></div><div><label class="form-label">Repos entre tours (s)</label><input class="field" type="number" min="0" max="3600" data-circuit-field="restRound" data-id="${esc(c.id)}" value="${c.restRound}"></div></div>${items.map(({x,i})=>circuitExercise(x,i)).join('')}<div class="add-exercise-row"><select class="field" id="picker-${esc(c.id)}">${exerciseOptions('Street workout')}</select><button class="btn btn-secondary" data-action="circuit-add-exercise" data-id="${esc(c.id)}">Ajouter</button></div></div>`;
}
function changeDraftCategory(category) {
  if (!draft || !CALENDAR_LIFT_TYPES.has(category)) return;
  if(draft.mode==='circuit' && category!=='Street workout'){document.getElementById('draftCategory').value=draft.category;showToast('Passe en mode Normal avant de changer de type.');renderBuilder();return;}
  readDraftFromDOM(); draft.category = category; renderBuilder(); return;
  // Only update the options. Keep the current sets, input focus and scroll position.
  const picker = document.getElementById('exercisePicker');
  if (picker) picker.innerHTML = exerciseOptions(category, picker.value);
}
function renderBuilder() {
  spotify.collapse();
  stopChronoRefresh();
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.remove('active'));
  const options = exerciseOptions(draft.category);
  app.innerHTML = `<div class="page-title-row"><div><div class="eyebrow">${editingSessionId ? 'MODIFIER L’ENTRAÎNEMENT' : 'NOUVEL ENTRAÎNEMENT'}</div><h1>${editingSessionId ? 'Modifier la séance' : 'Créer une séance'}</h1><p class="page-subtitle">${circuitMode()?'Configure les exercices une seule fois, puis indique le nombre de tours.':'Renseigne chaque série au fur et à mesure.'}</p></div><button class="back-btn" data-action="cancel-builder" aria-label="Retour">×</button></div>
    <div class="card"><label class="form-label" for="draftName">Nom de la séance</label><input id="draftName" class="field" maxlength="55" value="${esc(draft.name)}" placeholder="Ex. Haut du corps"><div class="field-row"><div><label class="form-label" for="draftDate">Date</label><input id="draftDate" class="field" type="date" value="${esc(draft.date)}"></div><div><label class="form-label" for="draftCategory">Type</label><select id="draftCategory" class="field"><option ${draft.category==='Salle'?'selected':''}>Salle</option><option ${draft.category==='Street workout'?'selected':''}>Street workout</option><option ${draft.category==='Mixte'?'selected':''}>Mixte</option></select></div></div></div>
    ${draft.category==='Street workout'?circuitPanel():''}
    ${circuitMode()?`${draft.circuits.map(circuitHTML).join('')}<button class="btn btn-secondary btn-full" data-action="circuit-add">＋ Ajouter un circuit</button>`:`<div class="section-head"><h2>Exercices et séries</h2><span class="muted" style="font-size:10px">${draft.exercises.length} ajouté${draft.exercises.length>1?'s':''}</span></div>
    <div id="builderExercises">${draft.exercises.map((item, index) => builderExerciseHTML(item, index)).join('')}</div>
    <div class="add-exercise-panel"><label class="form-label" for="exercisePicker" style="margin-top:0">Ajouter un exercice</label><div class="add-exercise-row"><select class="field" id="exercisePicker">${options}</select><button class="btn btn-secondary" data-action="builder-add">Ajouter</button></div><button class="section-link" data-action="add-exercise" style="margin-top:7px">＋ Créer un exercice personnalisé</button></div>`}
    <label class="form-label" for="draftNotes">Notes (facultatif)</label><textarea id="draftNotes" class="field" placeholder="Sensations, technique, remarques…">${esc(draft.notes)}</textarea>
    <div class="sticky-save"><button class="btn btn-primary btn-full" data-action="save-session">${editingSessionId ? 'Enregistrer les modifications' : 'Enregistrer la séance'}</button></div>`;
}
function builderExerciseHTML(item, index) {
  const sets = item.sets.map((set, setIndex) => `<div class="set-row"><span class="set-number">${setIndex+1}</span><input aria-label="Charge en kg" type="number" min="0" step="0.5" placeholder="kg" value="${esc(set.weight)}" data-set-input="weight" data-exercise-index="${index}" data-set-index="${setIndex}"><input aria-label="Répétitions" type="number" min="0" step="1" placeholder="reps" value="${esc(set.reps)}" data-set-input="reps" data-exercise-index="${index}" data-set-index="${setIndex}"><button class="remove-set" data-action="remove-set" data-exercise-index="${index}" data-set-index="${setIndex}" aria-label="Supprimer la série">×</button></div>`).join('');
  return `<div class="builder-exercise"><div class="builder-head ex-header"><div><strong>${esc(item.name)}</strong><div class="muted" style="font-size:9px;margin-top:3px">${esc(item.muscle)} · ${esc(item.category)}</div></div><button class="btn btn-danger btn-small" data-action="remove-exercise" data-exercise-index="${index}">Retirer</button>${muscleThumbnail(item.muscle)}</div><div class="set-head"><span>Série</span><span>Charge / lest (kg)</span><span>Répétitions</span><span></span></div>${sets}<button class="section-link" data-action="add-set" data-exercise-index="${index}">＋ Ajouter une série</button></div>`;
}
function addExerciseToDraft(id) {
  const exercise = allExercises().find((item) => item.id === id);
  if (!exercise) return;
  if (!matchesSessionType(exercise, draft.category)) {
    showToast('Choisis le type Mixte pour ajouter cet exercice.');
    return;
  }
  if (draft.exercises.some((item) => item.exerciseId === id)) { showToast('Exercice déjà présent dans la séance.'); return; }
  draft.exercises.push({ exerciseId: exercise.id, name: exercise.name, category: exercise.category, muscle: exercise.muscle, secondary: [...(exercise.secondary || [])], sets: [{ weight: '0', reps: '' }, { weight: '0', reps: '' }, { weight: '0', reps: '' }] });
}
function saveSession() {
  readDraftFromDOM();
  const cleanName = (draft.name || '').trim();
  if (!cleanName) { showToast('Ajoute un nom à ta séance.'); return; }
  if (!draft.date) { showToast('Choisis une date.'); return; }
  if(circuitMode() && draft.exercises.some(x=>!Number.isFinite(circuitWeight(x)) || circuitWeight(x)<0)){showToast('Vérifie le lest ou laisse le champ vide.');return;}
  if(circuitMode() && draft.exercises.some(x=>!Number.isInteger(Number(x.sets[0]?.reps)) || !(Number(x.sets[0]?.reps)>0))){showToast('Renseigne les répétitions de chaque exercice.');return;}
  const exercises = draft.exercises.map(item=>({...item,sets:circuitMode()?Array.from({length:draft.circuits.find(c=>c.id===item.circuitId)?.rounds||1},(_,j)=>({weight:circuitWeight(item),reps:Math.floor(Number(item.sets[0].reps)),round:j+1})):item.sets.map(set=>({weight:Math.max(0,Number(set.weight)||0),reps:Math.max(0,Math.floor(Number(set.reps)||0))})).filter(set=>set.reps>0)})).filter(item=>item.sets.length);
  if (!exercises.length) { showToast('Ajoute au moins un exercice avec une série complétée.'); return; }
  const previous = db.sessions.find((item) => item.id === draft.id);
  const session = { id: draft.id, name: cleanName, date: draft.date, category: draft.category, notes: (draft.notes || '').trim(), exercises, ...(circuitMode()?{mode:"circuit",circuitVersion:2,circuits:draft.circuits,circuitPlan:structuredClone(draft.exercises)}:{}), ...(draft.calendarEventId ? {calendarEventId:draft.calendarEventId} : {}), completed: false, createdAt: previous?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
  if (previous) db.sessions = db.sessions.map((item) => item.id === session.id ? session : item);
  else db.sessions.push(session);
  db.sessions.sort((a,b) => b.date.localeCompare(a.date));
  if(session.calendarEventId) db.calendarEvents=calendarEvents().map(e=>e.id===session.calendarEventId?{...e,date:session.date,name:session.name,type:session.category,updatedAt:new Date().toISOString()}:e);
  saveDB();
  const calendarLinked=!!session.calendarEventId;
  draft = null; editingSessionId = null;
  if(calendarLinked){calendarDate=session.date;calendarMonth=session.date.slice(0,7);setView('calendrier');}else setView('seances');
  showToast('Séance enregistrée en brouillon. Valide-la pour actualiser les statistiques.');
}
function openModal(title, body, actions = '') {
  document.querySelector('.toast')?.remove();
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true" aria-label="${String(title).replace(/"/g, '&quot;')}"><div class="modal-top"><h2>${title}</h2><button type="button" class="modal-close" data-action="close-modal" aria-label="Fermer la fenêtre">×</button></div>${body}${actions ? `<div class="modal-actions" style="display:flex;gap:8px;margin-top:16px">${actions}</div>` : ''}</section></div>`;
  // Do not stop click propagation here: the app uses one delegated document
  // click handler for modal buttons (close, delete, add to session, etc.).
  modalRoot.querySelector('.modal-close')?.focus({ preventScroll: true });
}
function closeModal() {
  modalRoot.innerHTML = '';
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modalRoot.querySelector('.modal-backdrop')) closeModal();
});
function openExerciseDetail(id) {
  const exercise = allExercises().find((item) => item.id === id);
  if (!exercise) return;
  const record = exerciseBest(id);
  const history = getValidatedSessions().flatMap((session) => session.exercises.filter((item) => item.exerciseId === id).map((item) => ({ session, item }))).sort((a,b) => b.session.date.localeCompare(a.session.date)).slice(0, 6);
  const secondary = exercise.secondary?.length ? exercise.secondary.join(', ') : 'Aucun renseigné';
  const body = `<div class="ex-focus"><div><span class="pill">${esc(exercise.category)}</span><p style="margin:11px 0 4px">${esc(exercise.type || 'Non précisé')} · ${esc(exercise.equipment || 'Matériel non précisé')}</p></div>${muscleThumbnail(exercise.muscle)}</div><div class="detail-stat-grid"><div class="detail-stat"><span>Muscle principal</span><strong style="font-size:14px">${esc(exercise.muscle)}</strong></div><div class="detail-stat"><span>Record enregistré</span><strong>${record ? `${record.weight} kg` : '—'}</strong></div></div><p><strong style="color:var(--text)">Muscles secondaires :</strong> ${esc(secondary)}</p><div class="section-head"><h3>Progression</h3></div>${exerciseProgressChart(id)}<div class="section-head"><h3>Historique récent</h3></div>${history.length ? history.map(({session,item}) => `<div class="record-row"><div><strong>${formatDate(session.date,{day:'numeric',month:'short',year:'numeric'})}</strong><small>${item.sets.length} série${item.sets.length>1?'s':''}</small></div><div class="record-value" style="font-size:13px">${Math.max(...item.sets.map(s=>s.weight))} kg</div></div>`).join('') : `<p class="muted">Aucune performance enregistrée pour cet exercice.</p>`}`;
  let actions = `<button class="btn btn-primary" data-action="use-exercise" data-id="${esc(id)}">Ajouter à une séance</button>`;
  if (db.customExercises.some((item) => item.id === id)) actions += `<button class="btn btn-danger" data-action="delete-custom-exercise" data-id="${esc(id)}">Supprimer</button>`;
  openModal(esc(exercise.name), body, actions);
}
function editSession(id) {
  const session = db.sessions.find((item) => item.id === id);
  if (!session) return;
  editingSessionId = id;
  draft = { id: session.id, name: session.name, date: session.date, category: session.category, notes: session.notes || '', ...(session.calendarEventId ? {calendarEventId:session.calendarEventId} : {}), exercises: session.exercises.map((item) => ({ ...item, secondary: [...(item.secondary || [])], sets: item.sets.map((set) => ({ weight: String(set.weight ?? 0), reps: String(set.reps ?? '') })) })) };
  if(session.mode==='circuit'){draft.mode='circuit';draft.circuits=structuredClone(session.circuits);draft.exercises=structuredClone(session.circuitPlan||session.exercises);}
  closeModal(); currentView = 'builder'; renderBuilder(); window.scrollTo({ top: 0, behavior: 'instant' });
}
function validateSession(id) {
  const session = db.sessions.find((item) => item.id === id);
  if (!session) return;
  if(session.mode==='circuit' && session.circuitVersion===2){
    const counts={};for(const c of session.circuits){const v=prompt('Tours réalisés — Circuit '+(session.circuits.indexOf(c)+1)+' (sur '+c.rounds+')',String(c.rounds));if(v===null)return;const n=Number(v);if(!Number.isInteger(n)||n<0||n>c.rounds){showToast('Nombre de tours invalide.');return;}counts[c.id]=n;}
    const items=session.circuitPlan.map(x=>({...x,sets:Array.from({length:counts[x.circuitId]||0},(_,j)=>({weight:circuitWeight(x),reps:Math.floor(Number(x.sets[0].reps)),round:j+1}))})).filter(x=>x.sets.length);if(!items.length){showToast('Aucun tour réalisé.');return;}session.exercises=items;
  }
  session.completed = true; session.completedAt = new Date().toISOString(); session.updatedAt = new Date().toISOString();
  saveDB(); closeModal(); render(); showToast('Séance validée : muscles et records actualisés.');
}
function circuitDetailHTML(session) {
  return session.circuits.map((c,ci)=>{
    const items=session.exercises.filter(x=>x.circuitId===c.id);
    const rounds=Math.max(0,...items.map(x=>x.sets.length));
    const seconds=Math.max(0,Number(c.restRound)||0);
    const rest=[Math.floor(seconds/60)?Math.floor(seconds/60)+' min':'',seconds%60?seconds%60+' s':''].filter(Boolean).join(' ');
    return `<div style="margin:12px 0"><strong>Circuit ${ci+1} · ${rounds} tour${rounds!==1?'s':''}</strong>${Array.from({length:rounds},(_,i)=>`<div class="card" style="margin:8px 0;padding:12px"><strong style="color:#ef5555">TOUR ${i+1}</strong>${items.map(x=>{const set=x.sets.find(z=>z.round===i+1)||(!x.sets.some(z=>z.round!=null)?x.sets[i]:null);return set?`<div class="record-row il-round"><span>${esc(x.name)}</span><strong>${set.seconds?esc(set.seconds)+' s':esc(set.reps)+' reps'}${Number(set.weight)>0?' · +'+numFR(set.weight)+' kg':''}</strong>${muscleThumbnail(x.muscle)}</div>`:'';}).join('')}</div>${i<rounds-1&&seconds?`<div class="muted" style="text-align:center;padding:5px">Repos : ${rest}</div>`:''}`).join('')}</div>`;
  }).join('');
}
function openSessionDetail(id) {
  const session = db.sessions.find((item) => item.id === id);
  if (!session) return;
  const validated = isValidatedSession(session);
  const circuitDetail=session.mode==='circuit' && Array.isArray(session.circuits) && session.exercises.every(x=>session.circuits.some(c=>c.id===x.circuitId));
  const body = `<span class="pill">${esc(session.category)} · ${validated ? 'VALIDÉE' : 'BROUILLON'}</span><p>${formatDate(session.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${session.exercises.length} exercice${session.exercises.length>1?'s':''} · ${circuitDetail?session.circuits.reduce((n,c)=>n+Math.max(0,...session.exercises.filter(x=>x.circuitId===c.id).map(x=>x.sets.length)),0)+' tours':sessionSetCount(session)+' séries'}</p>
    ${circuitDetail?circuitDetailHTML(session):session.exercises.map((item) => `<div class="card" style="margin:9px 0;padding:12px"><div class="ex-focus"><div><strong style="font-size:12px">${esc(item.name)}</strong><div class="muted" style="font-size:10px;margin:4px 0 8px">${esc(item.muscle)}</div></div>${muscleThumbnail(item.muscle)}</div>${item.sets.map((set,index) => `<div class="record-row" style="padding:7px 0"><small>Série ${index+1}</small><strong>${set.seconds?`${set.seconds} s`: `${set.weight} kg × ${set.reps}`}</strong></div>`).join('')}</div>`).join('')}
    ${session.notes ? `<p><strong style="color:var(--text)">Notes :</strong> ${esc(session.notes)}</p>` : ''}
    <p class="muted" style="font-size:10px">${validated ? 'Cette séance est prise en compte dans tes statistiques.' : 'Cette séance ne compte pas encore dans les statistiques ni les records.'}</p>`;
  const validateAction = validated ? '' : `<button class="btn btn-primary" data-action="validate-session" data-id="${esc(id)}">Valider la séance ✓</button>`;
  openModal(esc(session.name), body, `${validateAction}<button class="btn btn-secondary" data-action="edit-session" data-id="${esc(id)}">Modifier</button><button class="btn btn-danger" data-action="delete-session" data-id="${esc(id)}">Supprimer</button>`);
}
function openAddExercise() {
  const fixedCategory = draft && ['Salle', 'Street workout'].includes(draft.category);
  const categoryField = fixedCategory
    ? `<input class="field" id="newExCategory" name="category" value="${esc(draft.category)}" readonly>`
    : '<select class="field" id="newExCategory" name="category"><option>Salle</option><option>Street workout</option></select>';
  const body = `<form id="newExerciseForm"><label class="form-label" for="newExName">Nom de l'exercice</label><input class="field" id="newExName" name="name" maxlength="50" required placeholder="Ex. Tractions prise neutre"><div class="field-row"><div><label class="form-label" for="newExCategory">Catégorie</label>${categoryField}</div><div><label class="form-label" for="newExMuscle">Muscle principal</label><select class="field" id="newExMuscle" name="muscle">${MUSCLES.map((muscle) => `<option>${esc(muscle)}</option>`).join('')}</select></div></div><label class="form-label" for="newExSecondary">Muscles secondaires (facultatif)</label><input class="field" id="newExSecondary" name="secondary" placeholder="Ex. Biceps, Avant-bras"><label class="form-label" for="newExEquipment">Matériel (facultatif)</label><input class="field" id="newExEquipment" name="equipment" placeholder="Ex. Barre de traction"><label class="form-label" for="newExType">Objectif (facultatif)</label><select class="field" id="newExType" name="type"><option>Force</option><option>Hypertrophie</option><option>Endurance</option><option>Explosivité</option><option>Gainage</option></select><button class="btn btn-primary btn-full" style="margin-top:16px" type="submit">Enregistrer l'exercice</button></form>`;
  openModal('Ajouter un exercice', body);
}
function cloudPanel() {
  const account = cloud.user;
  const state = cloud.state;
  const conflictCount = (db.syncConflicts || []).length;
  return `<section class="cloud-panel" id="cloudPanel">
    <div class="cloud-heading"><div><h3>Synchronisation cloud</h3><span class="muted">PC et téléphone · même compte</span></div><span class="cloud-badge" id="cloudBadge" data-kind="${esc(state.kind)}">${esc(state.label)}</span></div>
    <p id="cloudDetail" role="status">${esc(state.detail)}</p>
    <p class="muted" id="cloudLast">${state.last ? 'Dernière synchronisation : '+esc(new Date(state.last).toLocaleString('fr-FR')) : 'Aucune synchronisation effectuée.'}</p>
    ${account ? `<p class="cloud-account">${esc(account.email || 'Compte connecté')}</p><button class="btn btn-primary btn-full" data-action="cloud-sync" ${cloud.blocked?'disabled':''}>Synchroniser maintenant</button><button class="btn btn-quiet btn-full cloud-secondary" data-action="cloud-signout">Se déconnecter de cet appareil</button>` :
    `<form id="cloudAuthForm">
      <label class="form-label" for="cloudEmail">Adresse e-mail</label><input class="field" id="cloudEmail" name="email" type="email" autocomplete="email" required placeholder="ton@email.fr">
      <label class="form-label" for="cloudPassword">Mot de passe</label><input class="field" id="cloudPassword" name="password" type="password" autocomplete="current-password" required placeholder="Ton mot de passe">
      <div class="cloud-auth-actions"><button class="btn btn-primary" type="submit" name="mode" value="login">Se connecter</button><button class="btn btn-secondary" type="submit" name="mode" value="signup">Créer un compte</button></div>
      <a class="cloud-forgot-link" href="./reset-password.html">Mot de passe oublié ?</a>
      <p class="muted">Utilise le même compte IRONLOG sur tes deux appareils.</p><p id="cloudAuthMessage" role="status" hidden></p>
    </form>`}
    ${conflictCount ? `<p class="notice">${conflictCount} version(s) alternative(s) conservée(s) dans ta sauvegarde JSON (champ syncConflicts).</p>` : ''}
  </section>`;
}
function refreshCloudStatus(state) {
  const indicator = document.getElementById('cloudStatus');
  if (indicator) {
    indicator.dataset.kind = state.kind;
    indicator.querySelector('span').textContent = state.label;
    indicator.title = state.detail;
  }
  const badge = document.getElementById('cloudBadge');
  if (badge) { badge.textContent = state.label; badge.dataset.kind = state.kind; }
  const detail = document.getElementById('cloudDetail');
  if (detail) detail.textContent = state.detail;
  const last = document.getElementById('cloudLast');
  if (last) last.textContent = state.last ? 'Dernière synchronisation : '+new Date(state.last).toLocaleString('fr-FR') : 'Aucune synchronisation effectuée.';
}
function anatomyChoices() {
  const selected=db.anatomyPreference?.model;
  return `<section class="card" style="margin-bottom:12px"><h3>Modèle anatomique</h3><p class="muted">Choisis la silhouette affichée dans Muscles.</p><div class="field-row">${[['male','Homme'],['female','Femme']].map(([value,label])=>`<button type="button" class="btn ${selected===value?'btn-primary':'btn-secondary'}" data-action="anatomy-choice" data-id="${value}" aria-pressed="${selected===value}">${label}</button>`).join('')}</div></section>`;
}
function promptAnatomy() {
  if (!db.anatomyPreference?.model && !cloud.blocked && !modalRoot.innerHTML && currentView!=='builder') openModal('Choisis ton modèle',anatomyChoices());
}
function openSettings() {
  const body = `${anatomyChoices()}${cloudPanel()}<p class="muted" style="font-size:10px;margin:13px 0 0">Synchronisation automatique à chaque modification enregistrée et chaque minute pendant l’utilisation. Hors connexion, les données restent sur l'appareil et sont synchronisées au retour du réseau.</p>`;
  openModal('Paramètres', body);
}
async function handleCloudAuth(event) {
  event.preventDefault();
  const form = event.target;
  const mode = event.submitter?.value || 'login';
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const message = form.querySelector('#cloudAuthMessage');
  message.hidden = false;
  if (mode === 'signup' && password.length < 8) { message.textContent='Choisis un mot de passe d’au moins 8 caractères.'; return; }
  const buttons = [...form.querySelectorAll('button')]; buttons.forEach(b => b.disabled=true);
  message.textContent='Connexion au cloud…';
  try {
    const result = await cloud.authenticate(mode,email,password);
    message.textContent=result || '';
    if (result) showToast(result);
    form.elements.password.value='';
    if (cloud.user && document.getElementById('cloudPanel')) openSettings();
  } catch (error) { message.textContent=error.message; }
  finally { buttons.forEach(b => b.disabled=false); }
}
async function handleCloudSync() {
  const success = await cloud.sync();
  if (success) showToast('Synchronisation terminée.');
  else showToast(cloud.state.detail);
}
async function handleCloudSignout() {
  if (!confirm('Te déconnecter de cet appareil ? Tes données locales seront conservées.')) return;
  try { await cloud.signOut(); if (document.getElementById('cloudPanel')) openSettings(); showToast('Déconnecté.'); }
  catch (error) { showToast(error.message); }
}
function exportData() {
  const backup = { app: 'IRONLOG', version: 1, exportedAt: new Date().toISOString(), data: db };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = `ironlog-sauvegarde-${todayISO()}.json`;
  document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  showToast('Sauvegarde téléchargée.');
}
function importData(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const imported = parsed.data || parsed;
      if (!Array.isArray(imported.sessions) || !Array.isArray(imported.customExercises) || ('calendarEvents' in imported&&!Array.isArray(imported.calendarEvents)) || ('nutrition' in imported && !validJournal(imported.nutrition))) throw new Error('Format non reconnu');
      if (!confirm('Importer cette sauvegarde et remplacer les données de cet appareil ? Si le compte est synchronisé, les modifications seront aussi envoyées au cloud.')) return;
      const previous=db;
      db = { sessions: imported.sessions, customExercises: imported.customExercises,
        nutrition: imported.nutrition ?? previous.nutrition,
        anatomyPreference: imported.anatomyPreference ?? previous.anatomyPreference, calendarEvents: Array.isArray(imported.calendarEvents)?imported.calendarEvents:[], createdAt: imported.createdAt || new Date().toISOString(), ...(Array.isArray(imported.syncConflicts) ? {syncConflicts:imported.syncConflicts} : {}) };
      if (!saveDB()) { db=previous; return; }
      nutrition.reset(); closeModal(); render(); showToast('Sauvegarde restaurée.');
    } catch (error) { showToast('Fichier invalide ou non reconnu.'); }
  };
  reader.readAsText(file);
}

// Navigation and click actions

document.addEventListener('click', (event) => {
  const nav = event.target.closest('[data-view]');
  if (nav) {
    if (currentView==='builder' && draft && !confirm('Quitter la séance en cours sans enregistrer ?')) return;
    if (currentView==='builder') { draft=null; editingSessionId=null; }
    setView(nav.dataset.view); return;
  }
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const action = control.dataset.action;
  const id = control.dataset.id;
  if (action === 'chrono-toggle') { toggleChrono(); }
  else if (action === 'chrono-reset') { resetChrono(); }
  else if (action === 'calendar-prev') { moveCalendarMonth(-1); }
  else if (action === 'calendar-next') { moveCalendarMonth(1); }
  else if (action === 'calendar-today') { selectCalendarDate(todayISO()); }
  else if (action === 'calendar-day') { selectCalendarDate(control.dataset.date); }
  else if (action === 'calendar-open-date') { selectCalendarDate(control.dataset.date,true); }
  else if (action === 'calendar-plan-today') { selectCalendarDate(todayISO(),true); openCalendarForm(); }
  else if (action === 'calendar-add') { openCalendarForm(); }
  else if (action === 'calendar-detail') { openCalendarDetail(id); }
  else if (action === 'calendar-edit') { openCalendarForm(id); }
  else if (action === 'calendar-toggle') { toggleCalendarEvent(id); }
  else if (action === 'calendar-delete') { deleteCalendarEvent(id); }
  else if (action === 'calendar-start') { startCalendarWorkout(id); }
  else if (action === 'calendar-new-workout') { startNewSession({date:calendarDate}); }
  else if (action === 'new-session') { startNewSession(); }
  else if (action === 'nav-exercises') { setView('exercices'); }
  else if (action === 'nav-muscles') { setView('muscles'); }
  else if (action === 'nav-history') { sessionFilter='all'; setView('seances'); }
  else if (action === 'nav-drafts') { sessionFilter='draft'; setView('seances'); }
  else if (action === 'session-filter') { sessionFilter=control.dataset.filter; render(); }
  else if (action === 'week-prev') { sessionWeekOffset--; render(); }
  else if (action === 'week-next') { sessionWeekOffset=Math.min(0,sessionWeekOffset+1); render(); }
  else if (action === 'month-prev') { recordMonthOffset--; render(); }
  else if (action === 'month-next') { recordMonthOffset=Math.min(0,recordMonthOffset+1); render(); }
  else if (action === 'retry-muscles') { render(); }
  else if (action === 'new-session' || action === 'create-session') { startNewSession(); }
  else if (action === 'exercise-filter') { exerciseFilter = control.dataset.filter; render(); }
  else if (action === 'exercise-detail') { openExerciseDetail(id); }
  else if (action === 'session-detail') { openSessionDetail(id); }
  else if (action === 'edit-session') { editSession(id); }
  else if (action === 'validate-session') { validateSession(id); }
  else if (action === 'add-exercise') { openAddExercise(); }
  else if (action === 'close-modal') { closeModal(); }
  else if (action === 'backdrop-close' && event.target === control) { closeModal(); }
  else if (action === 'settings') { openSettings(); }
  else if (action === 'anatomy-choice' && ['male','female'].includes(id)) {
    if(cloud.blocked){showToast('Compte différent : modification non enregistrée.');return;}
    db.anatomyPreference={model:id,updatedAt:new Date().toISOString()};
    saveDB();
    if(currentView==='muscles'||currentView==='exercices') render();
    if(currentView==='builder' && draft){readDraftFromDOM(); renderBuilder();}
    if(document.getElementById('cloudPanel')) openSettings(); else closeModal();
  }
  else if (action==='mode-circuit'||action==='mode-normal'){
    readDraftFromDOM(); const next=action==='mode-circuit'?'circuit':'normal';
    if((draft.mode||'normal')===next)return;
    if(draft.exercises.length){showToast('Choisis le mode avant d’ajouter des exercices.');return;}
    draft.mode=next;if(next==='circuit')draft.circuits=[newCircuit()];renderBuilder();
  }
  else if(action==='circuit-add'){readDraftFromDOM();draft.circuits.push(newCircuit());renderBuilder();}
  else if(action==='circuit-delete'){readDraftFromDOM();if(!confirm('Retirer ce circuit ?'))return;draft.circuits=draft.circuits.filter(c=>c.id!==id);draft.exercises=draft.exercises.filter(x=>x.circuitId!==id);renderBuilder();}
  else if(action==='circuit-add-exercise'){readDraftFromDOM();const c=draft.circuits.find(c=>c.id===id);const ex=allExercises().find(x=>x.id===document.getElementById('picker-'+id)?.value&&x.category==='Street workout');if(!c||!ex)return;draft.exercises.push({exerciseId:ex.id,name:ex.name,category:ex.category,muscle:ex.muscle,secondary:[...(ex.secondary||[])],circuitId:id,sets:[{weight:0,reps:''}]});renderBuilder();}
  else if(action==='circuit-weight'){
    readDraftFromDOM();
    const i=Number(control.dataset.exerciseIndex);
    draft.exercises[i].showWeight=true;
    renderBuilder();
    document.querySelector(`[data-set-input="weight"][data-exercise-index="${i}"]`)?.focus();
  }
  else if(action==='circuit-up'||action==='circuit-down'){readDraftFromDOM();const i=+control.dataset.exerciseIndex;const x=draft.exercises[i];const indices=draft.exercises.map((e,j)=>e.circuitId===x.circuitId?j:-1).filter(j=>j>=0);const j=indices[indices.indexOf(i)+(action==='circuit-up'?-1:1)];if(j!==undefined)[draft.exercises[i],draft.exercises[j]]=[draft.exercises[j],draft.exercises[i]];renderBuilder();}
  else if (action === 'builder-add') {
    readDraftFromDOM(); const picker = document.getElementById('exercisePicker');
    if (!picker?.value) { showToast('Choisis un exercice.'); return; }
    addExerciseToDraft(picker.value); renderBuilder();
  }
  else if (action === 'add-set') { readDraftFromDOM(); const i = Number(control.dataset.exerciseIndex); draft.exercises[i]?.sets.push({ weight: draft.exercises[i]?.sets.at(-1)?.weight ?? '0', reps: '' }); renderBuilder(); }
  else if (action === 'remove-set') { readDraftFromDOM(); const i = Number(control.dataset.exerciseIndex); const j = Number(control.dataset.setIndex); if (draft.exercises[i]?.sets.length > 1) draft.exercises[i].sets.splice(j,1); renderBuilder(); }
  else if (action === 'remove-exercise') { readDraftFromDOM(); draft.exercises.splice(Number(control.dataset.exerciseIndex),1); renderBuilder(); }
  else if (action === 'cancel-builder') { if (confirm('Abandonner cette séance en cours ?')) { draft = null; editingSessionId = null; setView('seances'); } }
  else if (action === 'save-session') { saveSession(); }
  else if (action === 'use-exercise') {
    const exercise = allExercises().find((item) => item.id === id); closeModal();
    if (!exercise) return;
    if (!draft) startNewSession({category: exercise.category});
    addExerciseToDraft(id); renderBuilder();
  }
  else if (action === 'delete-session') {
    if (confirm('Supprimer définitivement cette séance ?')) { db.sessions = db.sessions.filter((item) => item.id !== id); saveDB(); closeModal(); render(); showToast('Séance supprimée.'); }
  }
  else if (action === 'delete-custom-exercise') {
    if (confirm('Supprimer cet exercice personnalisé de la bibliothèque ? Les séances déjà enregistrées seront conservées.')) { db.customExercises = db.customExercises.filter((item) => item.id !== id); saveDB(); closeModal(); render(); showToast('Exercice supprimé.'); }
  }
  else if (action === 'cloud-sync') { handleCloudSync(); }
  else if (action === 'cloud-signout') { handleCloudSignout(); }
  else if (action === 'export-data') { exportData(); }
  else if (action === 'import-data') { document.getElementById('importFile').click(); }
  else if (action === 'reset-data') {
    if (confirm('Effacer les séances, le calendrier, le journal nutrition et les exercices personnalisés ? Si cet appareil est lié au cloud, les suppressions seront synchronisées. Exporte une sauvegarde avant de continuer.')) { db = emptyDB(); saveDB(); closeModal(); render(); showToast('Données effacées.'); }
  }
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'exerciseSearch') {
    exerciseQuery = event.target.value;
    renderExercisesList();
  }
  if (event.target.matches('[data-set-input]')) {
    const input = event.target;
    const exerciseIndex = Number(input.dataset.exerciseIndex);
    const setIndex = Number(input.dataset.setIndex);
    const field = input.dataset.setInput;
    const set = draft?.exercises[exerciseIndex]?.sets[setIndex];
    if (set) set[field] = input.value;
  }
  if (event.target.id === 'draftName' && draft) draft.name = event.target.value;
  if (event.target.id === 'draftNotes' && draft) draft.notes = event.target.value;
});
document.addEventListener('change', (event) => {
  if (event.target.id === 'calStatus') { const repeat=document.getElementById('calRepeat'); if(repeat){repeat.disabled=event.target.value==='done';if(repeat.disabled)repeat.value='1';} return; }
  if (event.target.id === 'recordExercise') { recordExerciseId=event.target.value; render(); return; }
  if (event.target.id === 'draftDate' && draft) draft.date = event.target.value;
  if(event.target.dataset.circuitField && circuitMode()){
    readDraftFromDOM();const c=draft.circuits.find(c=>c.id===event.target.dataset.id);if(!c)return;const field=event.target.dataset.circuitField;const n=Math.max(field==='rounds'?1:0,Math.min(field==='rounds'?30:3600,Math.floor(Number(event.target.value)||0)));
    c[field]=n;event.target.value=n;return;
  }
  if (event.target.id === 'draftCategory') changeDraftCategory(event.target.value);
  if (event.target.id === 'importFile') { importData(event.target.files?.[0]); event.target.value = ''; }
});
document.addEventListener('submit', (event) => {
  if (event.target.id === 'cloudAuthForm') { handleCloudAuth(event); return; }
  if (event.target.id === 'calendarForm') { saveCalendarForm(event); return; }
  if (event.target.id !== 'newExerciseForm') return;
  event.preventDefault();
  const form = new FormData(event.target);
  const name = String(form.get('name') || '').trim();
  if (!name) return;
  const secondary = String(form.get('secondary') || '').split(',').map((item) => item.trim()).filter((item) => MUSCLES.includes(item));
  const newExercise = { id: `custom-${crypto.randomUUID?.() || Date.now()+"-"+Math.random().toString(36).slice(2)}`, name, category: String(form.get('category')), muscle: String(form.get('muscle')), secondary, equipment: String(form.get('equipment') || 'Non précisé'), type: String(form.get('type') || 'Force'), custom: true };
  if (allExercises().some((item) => item.name.toLocaleLowerCase('fr') === name.toLocaleLowerCase('fr'))) { showToast('Cet exercice existe déjà.'); return; }
  db.customExercises.push(newExercise); saveDB(); closeModal();
  if (draft) { addExerciseToDraft(newExercise.id); renderBuilder(); } else { setView('exercices'); }
  showToast('Exercice ajouté à ta bibliothèque.');
});

const cloud = createCloudSync({
  getData: () => db,
  applyData: (next) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch (error) { showToast('Stockage local saturé : exporte tes données.'); return false; }
    db = next;
    // Do not replace the in-progress builder or destroy typed input during a sync.
    if (currentView !== 'builder') render();
    return true;
  },
  onStatus: refreshCloudStatus,
  onAccount: () => { spotify.ownerChanged(); if (document.getElementById('cloudPanel')) openSettings(); },
  onNotice: showToast
});
const nutrition = createNutrition({
  getEntries: () => db.nutrition ?? [],
  today:todayISO, localISO, formatDate, esc, openModal, closeModal, notify:showToast,
  persist(next) {
    if (cloud.blocked) { showToast('Reconnecte-toi au compte d’origine pour modifier le journal.'); return false; }
    const previous=db.nutrition;
    db.nutrition=next;
    if (saveDB()) return true;
    db.nutrition=previous;
    return false;
  }
});
const spotify = createSpotifyPanel({getOwner:()=>cloud.user?.id||null,notify:showToast});
refreshCloudStatus(cloud.state);
cloud.init().then(async()=>{if(cloud.user&&!cloud.blocked) await cloud.sync(); promptAnatomy();});

document.getElementById('settingsBtn').addEventListener('click', openSettings);
document.addEventListener('visibilitychange', syncChronoUI);
window.addEventListener('pageshow', () => { chrono=loadChrono();syncChronoUI(); });
window.addEventListener('storage', (event) => {
  if(event.key===CHRONO_KEY) {chrono=loadChrono();syncChronoUI();}
});


if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const registerOffline=()=>navigator.serviceWorker.register('./service-worker.js', {updateViaCache:'none'}).catch((error) => console.warn('Service worker non enregistré :', error));
  if (document.readyState==='complete') registerOffline();
  else window.addEventListener('load', registerOffline, {once:true});
}

render();
initIronSelects();
