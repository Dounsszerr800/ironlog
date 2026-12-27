'use strict';

const STORAGE_KEY = 'ironlog-data-v1';
const MUSCLES = ['Pectoraux', 'Dos', 'Épaules', 'Biceps', 'Triceps', 'Quadriceps', 'Ischio-jambiers', 'Fessiers', 'Mollets', 'Abdominaux', 'Lombaires', 'Avant-bras'];

const DEFAULT_EXERCISES = [
  { id: 'bench-press', name: 'Développé couché', category: 'Salle', muscle: 'Pectoraux', secondary: ['Triceps', 'Épaules'], equipment: 'Barre', type: 'Force' },
  { id: 'incline-bench', name: 'Développé incliné haltères', category: 'Salle', muscle: 'Pectoraux', secondary: ['Triceps', 'Épaules'], equipment: 'Haltères', type: 'Hypertrophie' },
  { id: 'push-up', name: 'Pompes', category: 'Street workout', muscle: 'Pectoraux', secondary: ['Triceps', 'Épaules'], equipment: 'Poids du corps', type: 'Endurance' },
  { id: 'weighted-dips', name: 'Dips', category: 'Street workout', muscle: 'Pectoraux', secondary: ['Triceps', 'Épaules'], equipment: 'Barres parallèles', type: 'Force' },
  { id: 'pull-up', name: 'Tractions pronation', category: 'Street workout', muscle: 'Dos', secondary: ['Biceps', 'Avant-bras'], equipment: 'Barre de traction', type: 'Force' },
  { id: 'chin-up', name: 'Tractions supination', category: 'Street workout', muscle: 'Dos', secondary: ['Biceps', 'Avant-bras'], equipment: 'Barre de traction', type: 'Force' },
  { id: 'barbell-row', name: 'Rowing barre', category: 'Salle', muscle: 'Dos', secondary: ['Biceps', 'Avant-bras'], equipment: 'Barre', type: 'Force' },
  { id: 'lat-pulldown', name: 'Tirage vertical', category: 'Salle', muscle: 'Dos', secondary: ['Biceps'], equipment: 'Poulie', type: 'Hypertrophie' },
  { id: 'muscle-up', name: 'Muscle-up', category: 'Street workout', muscle: 'Dos', secondary: ['Épaules', 'Triceps', 'Biceps'], equipment: 'Barre de traction', type: 'Explosivité' },
  { id: 'overhead-press', name: 'Développé militaire', category: 'Salle', muscle: 'Épaules', secondary: ['Triceps'], equipment: 'Barre ou haltères', type: 'Force' },
  { id: 'lateral-raise', name: 'Élévations latérales', category: 'Salle', muscle: 'Épaules', secondary: [], equipment: 'Haltères', type: 'Hypertrophie' },
  { id: 'handstand-pushup', name: 'Pompes en équilibre', category: 'Street workout', muscle: 'Épaules', secondary: ['Triceps'], equipment: 'Poids du corps', type: 'Force' },
  { id: 'biceps-curl', name: 'Curl haltères', category: 'Salle', muscle: 'Biceps', secondary: ['Avant-bras'], equipment: 'Haltères', type: 'Hypertrophie' },
  { id: 'hammer-curl', name: 'Curl marteau', category: 'Salle', muscle: 'Biceps', secondary: ['Avant-bras'], equipment: 'Haltères', type: 'Hypertrophie' },
  { id: 'triceps-pushdown', name: 'Extension triceps poulie', category: 'Salle', muscle: 'Triceps', secondary: [], equipment: 'Poulie', type: 'Hypertrophie' },
  { id: 'squat', name: 'Squat barre', category: 'Salle', muscle: 'Quadriceps', secondary: ['Fessiers', 'Abdominaux'], equipment: 'Barre', type: 'Force' },
  { id: 'bulgarian-squat', name: 'Fente bulgare', category: 'Salle', muscle: 'Quadriceps', secondary: ['Fessiers'], equipment: 'Haltères', type: 'Hypertrophie' },
  { id: 'pistol-squat', name: 'Pistol squat', category: 'Street workout', muscle: 'Quadriceps', secondary: ['Fessiers', 'Abdominaux'], equipment: 'Poids du corps', type: 'Force' },
  { id: 'deadlift', name: 'Soulevé de terre', category: 'Salle', muscle: 'Ischio-jambiers', secondary: ['Fessiers', 'Dos', 'Lombaires', 'Avant-bras'], equipment: 'Barre', type: 'Force' },
  { id: 'leg-curl', name: 'Leg curl', category: 'Salle', muscle: 'Ischio-jambiers', secondary: [], equipment: 'Machine', type: 'Hypertrophie' },
  { id: 'hip-thrust', name: 'Hip thrust', category: 'Salle', muscle: 'Fessiers', secondary: ['Ischio-jambiers'], equipment: 'Barre ou machine', type: 'Hypertrophie' },
  { id: 'calf-raise', name: 'Mollets debout', category: 'Salle', muscle: 'Mollets', secondary: [], equipment: 'Machine ou haltères', type: 'Hypertrophie' },
  { id: 'plank', name: 'Gainage planche', category: 'Street workout', muscle: 'Abdominaux', secondary: ['Épaules'], equipment: 'Poids du corps', type: 'Gainage' },
  { id: 'hanging-knee-raise', name: 'Relevés de genoux suspendu', category: 'Street workout', muscle: 'Abdominaux', secondary: ['Avant-bras'], equipment: 'Barre de traction', type: 'Gainage' },
  { id: 'pallof-press', name: 'Pallof press', category: 'Salle', muscle: 'Abdominaux', secondary: ['Lombaires'], equipment: 'Poulie ou élastique', type: 'Gainage' },
  { id: 'wrist-curl', name: 'Wrist curl', category: 'Salle', muscle: 'Avant-bras', secondary: [], equipment: 'Haltères', type: 'Hypertrophie' }
];

function emptyDB() { return { sessions: [], customExercises: [], createdAt: new Date().toISOString() }; }
function loadDB() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (parsed && Array.isArray(parsed.sessions) && Array.isArray(parsed.customExercises)) return parsed;
  } catch (error) { console.warn('Données IRONLOG illisibles :', error); }
  return emptyDB();
}
let db = loadDB();
let currentView = 'accueil';
let exerciseQuery = '';
let exerciseFilter = 'Tous';
let draft = null;
let toastTimer = null;

const app = document.getElementById('app');
const modalRoot = document.getElementById('modalRoot');

function saveDB() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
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
function getWeekSessions() { return db.sessions.filter((session) => isThisWeek(session.date)); }
function sessionSetCount(session) { return session.exercises.reduce((total, item) => total + item.sets.length, 0); }
function sessionVolume(session) {
  return session.exercises.reduce((total, item) => total + item.sets.reduce((sum, set) => sum + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0), 0);
}
function effectiveMuscleStats(sessions) {
  const totals = Object.fromEntries(MUSCLES.map((muscle) => [muscle, 0]));
  sessions.forEach((session) => session.exercises.forEach((item) => {
    const count = item.sets.length;
    if (totals[item.muscle] !== undefined) totals[item.muscle] += count;
    (item.secondary || []).forEach((muscle) => { if (totals[muscle] !== undefined) totals[muscle] += count * 0.5; });
  }));
  return totals;
}
function allRecords() {
  const records = new Map();
  db.sessions.forEach((session) => session.exercises.forEach((item) => {
    item.sets.forEach((set) => {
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
function totalWorkoutsThisWeek() { return getWeekSessions().length; }
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; document.body.appendChild(toast); }
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast?.remove(), 2600);
}
function setView(view) {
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
  return `<button class="session-card" data-action="session-detail" data-id="${esc(session.id)}" style="width:100%;text-align:left;color:inherit">
    <span class="session-date"><strong>${dateObj(session.date).getDate()}</strong><span>${dateObj(session.date).toLocaleDateString('fr-FR',{month:'short'})}</span></span>
    <span class="session-info"><h3>${esc(session.name)}</h3><p>${esc(session.category)} · ${exCount} exercice${exCount>1?'s':''} · ${sessionSetCount(session)} séries</p></span>
    <span class="session-arrow">›</span>
  </button>`;
}
function muscleBars(stats) {
  const entries = Object.entries(stats).filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return `<p class="muted" style="font-size:12px;margin:0">Tes muscles travaillés apparaîtront ici après ta première séance.</p>`;
  const max = Math.max(...entries.map((entry) => entry[1]));
  return `<div class="muscle-list">${entries.slice(0, 7).map(([name, value]) => `<div class="muscle-row"><span class="muscle-name">${esc(name)}</span><div class="progress-track"><div class="progress-fill" style="width:${Math.max(4, value / max * 100)}%"></div></div><span class="muscle-count">${Number.isInteger(value) ? value : value.toFixed(1)}</span></div>`).join('')}</div>`;
}
function renderHome() {
  const week = getWeekSessions();
  const sets = week.reduce((sum, session) => sum + sessionSetCount(session), 0);
  const records = allRecords().length;
  const latest = [...db.sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const stats = effectiveMuscleStats(week);
  return `<div class="eyebrow">TON CARNET D'ENTRAÎNEMENT</div>
    <h1>On passe<br>au travail.</h1>
    <p class="page-subtitle">Salle et street workout, tout au même endroit.</p>
    <section class="hero-card"><div class="eyebrow">IRONLOG · PERSONNEL</div><h2>Chaque série compte.<br>Chaque progrès reste.</h2><p>Enregistre tes séances, suis tes records et garde un œil sur ta semaine.</p><div class="hero-actions"><button class="btn btn-primary" data-action="new-session">＋ Nouvelle séance</button><button class="btn btn-secondary" data-action="nav-exercises">Voir les exercices</button></div></section>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-label">Séances · semaine</div><div class="stat-value">${week.length}</div><div class="stat-foot">Depuis lundi</div></div>
      <div class="stat-card"><div class="stat-label">Séries · semaine</div><div class="stat-value">${sets}</div><div class="stat-foot">Séries enregistrées</div></div>
      <div class="stat-card"><div class="stat-label">Records suivis</div><div class="stat-value">${records}</div><div class="stat-foot">Exercices avec résultat</div></div>
      <div class="stat-card"><div class="stat-label">Séances au total</div><div class="stat-value">${db.sessions.length}</div><div class="stat-foot">Dans ton historique</div></div>
    </div>
    <div class="section-head"><h2>Muscles cette semaine</h2><button class="section-link" data-action="nav-muscles">Détails →</button></div>
    <div class="card">${muscleBars(stats)}<p class="muted" style="font-size:9px;margin:13px 0 0">Les séries principales comptent 1 et les muscles secondaires 0,5. Indicateur estimatif.</p></div>
    <div class="section-head"><h2>Dernières séances</h2><button class="section-link" data-action="nav-history">Tout voir →</button></div>
    ${latest.length ? latest.map(sessionCard).join('') : emptyState('▤', 'Aucune séance pour le moment', 'Enregistre ta première séance pour commencer ton historique.', 'Créer ma première séance', 'new-session')}
    <div class="notice" style="margin-top:17px">Tes données d'entraînement sont enregistrées sur cet appareil. Pense à faire un export depuis les paramètres pour garder une sauvegarde.</div>`;
}
function renderSessions() {
  const sorted = [...db.sessions].sort((a, b) => b.date.localeCompare(a.date));
  return `<div class="eyebrow">ENTRAÎNEMENT</div><div class="page-title-row"><div><h1>Mes séances</h1><p class="page-subtitle">Crée et retrouve tes entraînements.</p></div><button class="btn btn-primary btn-small" data-action="new-session">＋ Ajouter</button></div>
    <div class="stats-grid"><div class="stat-card"><div class="stat-label">Cette semaine</div><div class="stat-value">${totalWorkoutsThisWeek()}</div><div class="stat-foot">Séances</div></div><div class="stat-card"><div class="stat-label">Au total</div><div class="stat-value">${db.sessions.length}</div><div class="stat-foot">Séances enregistrées</div></div></div>
    <div class="section-head"><h2>Historique</h2><span class="muted" style="font-size:10px">${sorted.length} séance${sorted.length>1?'s':''}</span></div>
    ${sorted.length ? sorted.map(sessionCard).join('') : emptyState('▤', 'Ton historique est vide', 'Tes séances enregistrées apparaîtront ici.', 'Créer une séance', 'new-session')}`;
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
    return `<button class="exercise-card" data-action="exercise-detail" data-id="${esc(exercise.id)}" style="width:100%;text-align:left;color:inherit"><span class="exercise-symbol">${exercise.category === 'Salle' ? '⌁' : '↟'}</span><span class="exercise-main"><h3>${esc(exercise.name)}</h3><p>${esc(exercise.muscle)} · ${esc(exercise.category)}${best ? ` · record ${best.weight} kg × ${best.reps}` : ''}</p></span><span class="exercise-chevron">›</span></button>`;
  }).join('') : emptyState('⌕', 'Aucun exercice trouvé', 'Essaie un autre mot-clé ou ajoute ton propre exercice.', 'Ajouter un exercice', 'add-exercise');
}
function renderExercises() {
  return `<div class="eyebrow">BIBLIOTHÈQUE</div><div class="page-title-row"><div><h1>Exercices</h1><p class="page-subtitle">Tes mouvements de salle et de street.</p></div><button class="btn btn-primary btn-small" data-action="add-exercise">＋ Ajouter</button></div>
    <label class="search-box"><span>⌕</span><input id="exerciseSearch" type="search" placeholder="Rechercher un exercice ou un muscle…" value="${esc(exerciseQuery)}" autocomplete="off"></label>
    <div class="filter-row"><button class="filter-chip ${exerciseFilter==='Tous'?'active':''}" data-action="exercise-filter" data-filter="Tous">Tous</button><button class="filter-chip ${exerciseFilter==='Salle'?'active':''}" data-action="exercise-filter" data-filter="Salle">Salle</button><button class="filter-chip ${exerciseFilter==='Street workout'?'active':''}" data-action="exercise-filter" data-filter="Street workout">Street workout</button></div>
    <div class="section-head"><h2>Catalogue</h2><span class="muted" style="font-size:10px">${allExercises().length} mouvements</span></div><div id="exerciseList"></div>`;
}
function renderRecords() {
  const records = allRecords();
  const top = records.slice(0, 6);
  return `<div class="eyebrow">PERFORMANCES</div><h1>Mes records</h1><p class="page-subtitle">Tes meilleures séries enregistrées par exercice.</p>
    <div class="card"><div class="section-head" style="margin:0 0 7px"><h2>Records personnels</h2><span class="pill">${records.length} suivis</span></div>
    ${top.length ? top.map((record) => `<div class="record-row"><div><strong>${esc(record.name)}</strong><small>${esc(record.category)} · ${formatDate(record.date, {day:'numeric',month:'short',year:'numeric'})}</small></div><div class="record-value">${record.weight} kg <span style="color:var(--muted);font-size:10px">× ${record.reps}</span></div></div>`).join('') : `<p class="muted" style="font-size:12px">Tes records apparaîtront dès que tu auras enregistré des séries.</p>`}</div>
    <div class="notice" style="margin-top:13px">Le record affiché est ta charge externe la plus élevée enregistrée, puis le plus grand nombre de répétitions à cette charge. Pour les exercices au poids du corps, indique le lest ajouté (0 kg si aucun lest).</div>
    ${records.length > 6 ? `<div class="section-head"><h2>Tous les records</h2></div><div class="card">${records.slice(6).map((record) => `<div class="record-row"><div><strong>${esc(record.name)}</strong><small>${formatDate(record.date)}</small></div><div class="record-value">${record.weight} kg × ${record.reps}</div></div>`).join('')}</div>` : ''}`;
}
function renderMuscles() {
  const weekStats = effectiveMuscleStats(getWeekSessions());
  const allStats = effectiveMuscleStats(db.sessions);
  const worked = Object.entries(weekStats).filter(([, value]) => value > 0).length;
  const max = Math.max(1, ...Object.values(weekStats));
  return `<div class="eyebrow">RÉPARTITION</div><h1>Suivi musculaire</h1><p class="page-subtitle">Les groupes sollicités dans tes séances.</p>
    <div class="stats-grid"><div class="stat-card"><div class="stat-label">Groupes sollicités</div><div class="stat-value">${worked}</div><div class="stat-foot">Cette semaine</div></div><div class="stat-card"><div class="stat-label">Groupes disponibles</div><div class="stat-value">${MUSCLES.length}</div><div class="stat-foot">Dans le suivi</div></div></div>
    <div class="section-head"><h2>Cette semaine</h2><span class="pill">Depuis lundi</span></div>
    <div class="card"><div class="muscle-list">${MUSCLES.map((muscle) => { const val = weekStats[muscle]; return `<div class="muscle-row"><span class="muscle-name">${esc(muscle)}</span><div class="progress-track"><div class="progress-fill" style="width:${val ? Math.max(4,val/max*100) : 0}%"></div></div><span class="muscle-count">${val ? (Number.isInteger(val)?val:val.toFixed(1)) : '—'}</span></div>`; }).join('')}</div></div>
    <div class="section-head"><h2>Depuis le début</h2></div><div class="card">${muscleBars(allStats)}<p class="muted" style="font-size:9px;margin:13px 0 0">Cumul indicatif de séries principales et secondaires (pondération 0,5 pour un muscle secondaire).</p></div>
    <div class="notice" style="margin-top:13px">Ce suivi est une estimation à partir des muscles associés à chaque exercice dans ta bibliothèque. Tu peux modifier les muscles d'un exercice personnalisé lors de sa création.</div>`;
}
function renderHistory() { return renderSessions(); }
function render() {
  const pages = { accueil: renderHome, seances: renderSessions, exercices: renderExercises, records: renderRecords, muscles: renderMuscles, historique: renderHistory };
  app.innerHTML = (pages[currentView] || renderHome)();
  if (currentView === 'exercices') renderExercisesList();
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === currentView || (currentView === 'historique' && button.dataset.view === 'seances')));
}

function readDraftFromDOM() {
  if (!draft) return;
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
function startNewSession() {
  draft = { id: `s-${Date.now()}`, name: 'Séance du jour', date: todayISO(), category: 'Salle', notes: '', exercises: [] };
  currentView = 'builder';
  renderBuilder();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function renderBuilder() {
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.remove('active'));
  const options = allExercises().sort((a,b) => a.name.localeCompare(b.name,'fr')).map((exercise) => `<option value="${esc(exercise.id)}">${esc(exercise.name)} · ${esc(exercise.category)}</option>`).join('');
  app.innerHTML = `<div class="page-title-row"><div><div class="eyebrow">NOUVEL ENTRAÎNEMENT</div><h1>Créer une séance</h1><p class="page-subtitle">Renseigne chaque série au fur et à mesure.</p></div><button class="back-btn" data-action="cancel-builder" aria-label="Retour">×</button></div>
    <div class="card"><label class="form-label" for="draftName">Nom de la séance</label><input id="draftName" class="field" maxlength="55" value="${esc(draft.name)}" placeholder="Ex. Haut du corps"><div class="field-row"><div><label class="form-label" for="draftDate">Date</label><input id="draftDate" class="field" type="date" value="${esc(draft.date)}"></div><div><label class="form-label" for="draftCategory">Type</label><select id="draftCategory" class="field"><option ${draft.category==='Salle'?'selected':''}>Salle</option><option ${draft.category==='Street workout'?'selected':''}>Street workout</option><option ${draft.category==='Mixte'?'selected':''}>Mixte</option></select></div></div></div>
    <div class="section-head"><h2>Exercices et séries</h2><span class="muted" style="font-size:10px">${draft.exercises.length} ajouté${draft.exercises.length>1?'s':''}</span></div>
    <div id="builderExercises">${draft.exercises.map((item, index) => builderExerciseHTML(item, index)).join('')}</div>
    <div class="add-exercise-panel"><label class="form-label" for="exercisePicker" style="margin-top:0">Ajouter un exercice</label><div class="add-exercise-row"><select class="field" id="exercisePicker"><option value="">Choisir un mouvement…</option>${options}</select><button class="btn btn-secondary" data-action="builder-add">Ajouter</button></div><button class="section-link" data-action="add-exercise" style="margin-top:7px">＋ Créer un exercice personnalisé</button></div>
    <label class="form-label" for="draftNotes">Notes (facultatif)</label><textarea id="draftNotes" class="field" placeholder="Sensations, technique, remarques…">${esc(draft.notes)}</textarea>
    <div class="sticky-save"><button class="btn btn-primary btn-full" data-action="save-session">Enregistrer la séance ✓</button></div>`;
}
function builderExerciseHTML(item, index) {
  const sets = item.sets.map((set, setIndex) => `<div class="set-row"><span class="set-number">${setIndex+1}</span><input aria-label="Charge en kg" type="number" min="0" step="0.5" placeholder="kg" value="${esc(set.weight)}" data-set-input="weight" data-exercise-index="${index}" data-set-index="${setIndex}"><input aria-label="Répétitions" type="number" min="0" step="1" placeholder="reps" value="${esc(set.reps)}" data-set-input="reps" data-exercise-index="${index}" data-set-index="${setIndex}"><button class="remove-set" data-action="remove-set" data-exercise-index="${index}" data-set-index="${setIndex}" aria-label="Supprimer la série">×</button></div>`).join('');
  return `<div class="builder-exercise"><div class="builder-head"><div><strong>${esc(item.name)}</strong><div class="muted" style="font-size:9px;margin-top:3px">${esc(item.muscle)} · ${esc(item.category)}</div></div><button class="btn btn-danger btn-small" data-action="remove-exercise" data-exercise-index="${index}">Retirer</button></div><div class="set-head"><span>Série</span><span>Charge / lest (kg)</span><span>Répétitions</span><span></span></div>${sets}<button class="section-link" data-action="add-set" data-exercise-index="${index}">＋ Ajouter une série</button></div>`;
}
function addExerciseToDraft(id) {
  const exercise = allExercises().find((item) => item.id === id);
  if (!exercise) return;
  if (draft.exercises.some((item) => item.exerciseId === id)) { showToast('Exercice déjà présent dans la séance.'); return; }
  draft.exercises.push({ exerciseId: exercise.id, name: exercise.name, category: exercise.category, muscle: exercise.muscle, secondary: [...(exercise.secondary || [])], sets: [{ weight: '0', reps: '' }, { weight: '0', reps: '' }, { weight: '0', reps: '' }] });
}
function saveSession() {
  readDraftFromDOM();
  const cleanName = (draft.name || '').trim();
  if (!cleanName) { showToast('Ajoute un nom à ta séance.'); return; }
  if (!draft.date) { showToast('Choisis une date.'); return; }
  const exercises = draft.exercises.map((item) => ({ ...item, sets: item.sets.map((set) => ({ weight: Math.max(0, Number(set.weight) || 0), reps: Math.max(0, Math.floor(Number(set.reps) || 0)) })).filter((set) => set.reps > 0) })).filter((item) => item.sets.length);
  if (!exercises.length) { showToast('Ajoute au moins un exercice avec une série complétée.'); return; }
  const session = { id: draft.id, name: cleanName, date: draft.date, category: draft.category, notes: (draft.notes || '').trim(), exercises, createdAt: new Date().toISOString() };
  db.sessions.push(session);
  db.sessions.sort((a,b) => b.date.localeCompare(a.date));
  saveDB();
  draft = null;
  setView('seances');
  showToast('Séance enregistrée.');
}
function openModal(title, body, actions = '') {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true"><div class="modal-top"><h2>${title}</h2><button class="modal-close" data-action="close-modal" aria-label="Fermer">×</button></div>${body}${actions ? `<div style="display:flex;gap:8px;margin-top:16px">${actions}</div>` : ''}</section></div>`;
  modalRoot.querySelector('.modal')?.addEventListener('click', (event) => event.stopPropagation());
}
function closeModal() { modalRoot.innerHTML = ''; }
function openExerciseDetail(id) {
  const exercise = allExercises().find((item) => item.id === id);
  if (!exercise) return;
  const record = exerciseBest(id);
  const history = db.sessions.flatMap((session) => session.exercises.filter((item) => item.exerciseId === id).map((item) => ({ session, item }))).sort((a,b) => b.session.date.localeCompare(a.session.date)).slice(0, 6);
  const secondary = exercise.secondary?.length ? exercise.secondary.join(', ') : 'Aucun renseigné';
  const body = `<span class="pill">${esc(exercise.category)}</span><p style="margin:11px 0 4px">${esc(exercise.type || 'Non précisé')} · ${esc(exercise.equipment || 'Matériel non précisé')}</p><div class="detail-stat-grid"><div class="detail-stat"><span>Muscle principal</span><strong style="font-size:14px">${esc(exercise.muscle)}</strong></div><div class="detail-stat"><span>Record enregistré</span><strong>${record ? `${record.weight} kg` : '—'}</strong></div></div><p><strong style="color:var(--text)">Muscles secondaires :</strong> ${esc(secondary)}</p><div class="section-head"><h3>Historique</h3></div>${history.length ? history.map(({session,item}) => `<div class="record-row"><div><strong>${formatDate(session.date,{day:'numeric',month:'short',year:'numeric'})}</strong><small>${item.sets.length} série${item.sets.length>1?'s':''}</small></div><div class="record-value" style="font-size:13px">${Math.max(...item.sets.map(s=>s.weight))} kg</div></div>`).join('') : `<p class="muted">Aucune performance enregistrée pour cet exercice.</p>`}`;
  let actions = `<button class="btn btn-primary" data-action="use-exercise" data-id="${esc(id)}">Ajouter à une séance</button>`;
  if (db.customExercises.some((item) => item.id === id)) actions += `<button class="btn btn-danger" data-action="delete-custom-exercise" data-id="${esc(id)}">Supprimer</button>`;
  openModal(esc(exercise.name), body, actions);
}
function openSessionDetail(id) {
  const session = db.sessions.find((item) => item.id === id);
  if (!session) return;
  const body = `<span class="pill">${esc(session.category)}</span><p>${formatDate(session.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${session.exercises.length} exercice${session.exercises.length>1?'s':''} · ${sessionSetCount(session)} séries</p>
    ${session.exercises.map((item) => `<div class="card" style="margin:9px 0;padding:12px"><strong style="font-size:12px">${esc(item.name)}</strong><div class="muted" style="font-size:10px;margin:4px 0 8px">${esc(item.muscle)}</div>${item.sets.map((set,index) => `<div class="record-row" style="padding:7px 0"><small>Série ${index+1}</small><strong>${set.weight} kg × ${set.reps}</strong></div>`).join('')}</div>`).join('')}
    ${session.notes ? `<p><strong style="color:var(--text)">Notes :</strong> ${esc(session.notes)}</p>` : ''}`;
  openModal(esc(session.name), body, `<button class="btn btn-danger" data-action="delete-session" data-id="${esc(id)}">Supprimer la séance</button>`);
}
function openAddExercise() {
  const body = `<form id="newExerciseForm"><label class="form-label" for="newExName">Nom de l'exercice</label><input class="field" id="newExName" name="name" maxlength="50" required placeholder="Ex. Tractions prise neutre"><div class="field-row"><div><label class="form-label" for="newExCategory">Catégorie</label><select class="field" id="newExCategory" name="category"><option>Salle</option><option>Street workout</option></select></div><div><label class="form-label" for="newExMuscle">Muscle principal</label><select class="field" id="newExMuscle" name="muscle">${MUSCLES.map((muscle) => `<option>${esc(muscle)}</option>`).join('')}</select></div></div><label class="form-label" for="newExSecondary">Muscles secondaires (facultatif)</label><input class="field" id="newExSecondary" name="secondary" placeholder="Ex. Biceps, Avant-bras"><label class="form-label" for="newExEquipment">Matériel (facultatif)</label><input class="field" id="newExEquipment" name="equipment" placeholder="Ex. Barre de traction"><label class="form-label" for="newExType">Objectif (facultatif)</label><select class="field" id="newExType" name="type"><option>Force</option><option>Hypertrophie</option><option>Endurance</option><option>Explosivité</option><option>Gainage</option></select><button class="btn btn-primary btn-full" style="margin-top:16px" type="submit">Enregistrer l'exercice</button></form>`;
  openModal('Ajouter un exercice', body);
}
function openSettings() {
  const body = `<div class="settings-list"><button class="settings-row" data-action="export-data"><span><strong>Exporter mes données</strong><small>Télécharger une sauvegarde JSON.</small></span><span>↓</span></button><button class="settings-row" data-action="import-data"><span><strong>Importer une sauvegarde</strong><small>Restaurer un fichier JSON IRONLOG.</small></span><span>↑</span></button><div class="settings-row"><span><strong>Stockage</strong><small>Enregistré localement sur cet appareil.</small></span><span class="pill">LOCAL</span></div><button class="settings-row" data-action="reset-data"><span><strong style="color:#ff858b">Effacer mes données</strong><small>Supprimer séances et exercices personnalisés.</small></span><span>×</span></button></div><p class="muted" style="font-size:10px;margin:13px 0 0">L'application ne possède pas encore de compte ni de synchronisation entre appareils. Ne supprime pas les données du navigateur sans avoir exporté une sauvegarde.</p>`;
  openModal('Paramètres', body);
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
      if (!Array.isArray(imported.sessions) || !Array.isArray(imported.customExercises)) throw new Error('Format non reconnu');
      if (!confirm('Importer cette sauvegarde et remplacer les données présentes sur cet appareil ?')) return;
      db = { sessions: imported.sessions, customExercises: imported.customExercises, createdAt: imported.createdAt || new Date().toISOString() };
      saveDB(); closeModal(); render(); showToast('Sauvegarde restaurée.');
    } catch (error) { showToast('Fichier invalide ou non reconnu.'); }
  };
  reader.readAsText(file);
}

// Navigation and click actions

document.addEventListener('click', (event) => {
  const nav = event.target.closest('[data-view]');
  if (nav) { setView(nav.dataset.view); return; }
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const action = control.dataset.action;
  const id = control.dataset.id;
  if (action === 'new-session') { startNewSession(); }
  else if (action === 'nav-exercises') { setView('exercices'); }
  else if (action === 'nav-muscles') { setView('muscles'); }
  else if (action === 'nav-history') { setView('historique'); }
  else if (action === 'new-session' || action === 'create-session') { startNewSession(); }
  else if (action === 'exercise-filter') { exerciseFilter = control.dataset.filter; render(); }
  else if (action === 'exercise-detail') { openExerciseDetail(id); }
  else if (action === 'session-detail') { openSessionDetail(id); }
  else if (action === 'add-exercise') { openAddExercise(); }
  else if (action === 'close-modal') { closeModal(); }
  else if (action === 'backdrop-close' && event.target === control) { closeModal(); }
  else if (action === 'settings') { openSettings(); }
  else if (action === 'builder-add') {
    readDraftFromDOM(); const picker = document.getElementById('exercisePicker');
    if (!picker?.value) { showToast('Choisis un exercice.'); return; }
    addExerciseToDraft(picker.value); renderBuilder();
  }
  else if (action === 'add-set') { readDraftFromDOM(); const i = Number(control.dataset.exerciseIndex); draft.exercises[i]?.sets.push({ weight: draft.exercises[i]?.sets.at(-1)?.weight ?? '0', reps: '' }); renderBuilder(); }
  else if (action === 'remove-set') { readDraftFromDOM(); const i = Number(control.dataset.exerciseIndex); const j = Number(control.dataset.setIndex); if (draft.exercises[i]?.sets.length > 1) draft.exercises[i].sets.splice(j,1); renderBuilder(); }
  else if (action === 'remove-exercise') { readDraftFromDOM(); draft.exercises.splice(Number(control.dataset.exerciseIndex),1); renderBuilder(); }
  else if (action === 'cancel-builder') { if (confirm('Abandonner cette séance en cours ?')) { draft = null; setView('seances'); } }
  else if (action === 'save-session') { saveSession(); }
  else if (action === 'use-exercise') {
    const exercise = allExercises().find((item) => item.id === id); closeModal();
    if (!draft) { startNewSession(); }
    addExerciseToDraft(id); renderBuilder();
  }
  else if (action === 'delete-session') {
    if (confirm('Supprimer définitivement cette séance ?')) { db.sessions = db.sessions.filter((item) => item.id !== id); saveDB(); closeModal(); render(); showToast('Séance supprimée.'); }
  }
  else if (action === 'delete-custom-exercise') {
    if (confirm('Supprimer cet exercice personnalisé de la bibliothèque ? Les séances déjà enregistrées seront conservées.')) { db.customExercises = db.customExercises.filter((item) => item.id !== id); saveDB(); closeModal(); render(); showToast('Exercice supprimé.'); }
  }
  else if (action === 'export-data') { exportData(); }
  else if (action === 'import-data') { document.getElementById('importFile').click(); }
  else if (action === 'reset-data') {
    if (confirm('Effacer toutes les séances et tous les exercices personnalisés de cet appareil ? Cette action est irréversible sans sauvegarde.')) { db = emptyDB(); saveDB(); closeModal(); render(); showToast('Données effacées.'); }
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
  if (event.target.id === 'draftDate' && draft) draft.date = event.target.value;
  if (event.target.id === 'draftCategory' && draft) draft.category = event.target.value;
  if (event.target.id === 'importFile') { importData(event.target.files?.[0]); event.target.value = ''; }
});
document.addEventListener('submit', (event) => {
  if (event.target.id !== 'newExerciseForm') return;
  event.preventDefault();
  const form = new FormData(event.target);
  const name = String(form.get('name') || '').trim();
  if (!name) return;
  const secondary = String(form.get('secondary') || '').split(',').map((item) => item.trim()).filter((item) => MUSCLES.includes(item));
  const newExercise = { id: `custom-${Date.now()}`, name, category: String(form.get('category')), muscle: String(form.get('muscle')), secondary, equipment: String(form.get('equipment') || 'Non précisé'), type: String(form.get('type') || 'Force'), custom: true };
  if (allExercises().some((item) => item.name.toLocaleLowerCase('fr') === name.toLocaleLowerCase('fr'))) { showToast('Cet exercice existe déjà.'); return; }
  db.customExercises.push(newExercise); saveDB(); closeModal();
  if (draft) { addExerciseToDraft(newExercise.id); renderBuilder(); } else { setView('exercices'); }
  showToast('Exercice ajouté à ta bibliothèque.');
});

document.getElementById('settingsBtn').addEventListener('click', openSettings);

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch((error) => console.warn('Service worker non enregistré :', error)));
}

render();
