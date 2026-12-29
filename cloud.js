import { validJournal } from './nutrition.js?v=45';
// IRONLOG V19 — personal cloud sync, using authenticated Supabase RLS.
const URL = 'https://fuydbcamgfaawiukleen.supabase.co';
const KEY = 'sb_publishable_o-KXhnpurGOrPVKa9DIORA_BIF6WfNb';
const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
const META_KEY = 'ironlog-cloud-v19';
const clone = value => JSON.parse(JSON.stringify(value));
const empty = () => ({ sessions: [], customExercises: [], calendarEvents: [], nutrition: [] });

// JSONB may reorder object keys, so compare canonical JSON, not insertion order.
export function canonical(value) {
  if (value === undefined) return 'undefined';
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
}
const equal = (a, b) => canonical(a) === canonical(b);
const byId = list => new Map((list || []).map(x => [x.id, x]));
const hash = text => {
  let h = 2166136261;
  for (let i=0; i<text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
function mergeList(key, base, local, remote, conflicts) {
  const b = byId(base), l = byId(local), r = byId(remote);
  const ids = [...new Set([...l.keys(), ...r.keys(), ...b.keys()])].sort();
  const result = [];
  for (const id of ids) {
    const before = b.get(id), left = l.get(id), right = r.get(id);
    let winner;
    if (equal(left, right)) winner = left;
    else if (equal(left, before)) winner = right;
    else if (equal(right, before)) winner = left;
    else {
      // If a deletion races with an edit, keep the edited item.
      // For concurrent edits keep the newer item and retain the other in the backup.
      if (!left || !right) winner = left || right;
      else {
        const lt = Date.parse(left.updatedAt || left.createdAt || '') || 0;
        const rt = Date.parse(right.updatedAt || right.createdAt || '') || 0;
        winner = lt >= rt ? left : right;
        const other = winner === left ? right : left;
        const conflictId = key + ':' + id + ':' + hash(canonical(other));
        conflicts.set(conflictId, { id: conflictId, collection: key, itemId: id, alternate: other });
      }
    }
    if (winner !== undefined) result.push(winner);
  }
  return result;
}
export function normalizeRemote(value) {
  if (value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0) return empty();
  if (!value || !Array.isArray(value.sessions) || !Array.isArray(value.customExercises)) throw new Error('Données cloud non reconnues : aucune donnée écrasée.');
  if ('nutrition' in value && !validJournal(value.nutrition)) throw new Error('Journal cloud non reconnu. Données locales conservées.');
  if ('calendarEvents' in value && !Array.isArray(value.calendarEvents)) throw new Error('Calendrier cloud non reconnu : aucun écrasement.');
  for (const list of [value.sessions,value.customExercises,...(Array.isArray(value.calendarEvents)?[value.calendarEvents]:[])]) {
    const seen = new Set();
    for (const item of list) {
      if (!item || typeof item.id !== 'string' || seen.has(item.id)) throw new Error('Données cloud non reconnues : aucun écrasement.');
      seen.add(item.id);
    }
  }
  return value;
}
export function mergeDB(base, local, remote) {
  const conflicts = new Map([...(base.syncConflicts || []), ...(remote.syncConflicts || []), ...(local.syncConflicts || [])].map(x => [x.id, x]));
  const sessions = mergeList('sessions', base.sessions, local.sessions, remote.sessions, conflicts)
    .sort((a,b) => String(b.date).localeCompare(String(a.date)) || a.id.localeCompare(b.id));
  const customExercises = mergeList('customExercises', base.customExercises, local.customExercises, remote.customExercises, conflicts);
  const createdAt = [base.createdAt, local.createdAt, remote.createdAt].filter(Boolean).sort()[0] || new Date().toISOString();
  // Older clients omit the calendar field. Absence is not a deletion.
  const calendarBase = base.calendarEvents || [];
  const calendarEvents = mergeList('calendarEvents', calendarBase, local.calendarEvents ?? calendarBase, remote.calendarEvents ?? calendarBase, conflicts)
    .sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.start||'').localeCompare(String(b.start||''))||a.id.localeCompare(b.id));
  // A pre-V45 device may omit nutrition. Only an explicit array can delete entries.
  const baseline = base.nutrition ?? [];
  const nutrition = mergeList('nutrition', baseline, local.nutrition ?? baseline, remote.nutrition ?? baseline, conflicts);
  const result = { sessions, customExercises, calendarEvents, nutrition, createdAt };
  const validPreference=p=>p&&['male','female'].includes(p.model);
  const preferences=[base.anatomyPreference,remote.anatomyPreference,local.anatomyPreference].filter(validPreference).sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
  if(preferences.length) result.anatomyPreference=preferences[0];
  if (conflicts.size) result.syncConflicts = [...conflicts.values()].sort((a,b) => a.id.localeCompare(b.id));
  return result;
}
let scriptPromise;
function loadSDK() {
  if (globalThis.supabase?.createClient) return Promise.resolve(globalThis.supabase);
  if (!scriptPromise) scriptPromise = new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = SDK; script.async = true;
    const timeout = setTimeout(() => { script.remove(); reject(new Error('Connexion au service cloud impossible.')); }, 15000);
    script.onload = () => { clearTimeout(timeout); globalThis.supabase?.createClient ? resolve(globalThis.supabase) : reject(new Error('Service cloud indisponible.')); };
    script.onerror = () => { clearTimeout(timeout); script.remove(); reject(new Error('Service cloud indisponible.')); };
    document.head.appendChild(script);
  }).catch(error => { scriptPromise = null; throw error; });
  return scriptPromise;
}
// Password reset uses a separate, in-memory Auth client. It cannot bind an
// IRONLOG cloud account or persist a recovery session into the training app.
export async function createPasswordRecoveryClient() {
  const sdk = await loadSDK();
  return sdk.createClient(URL, KEY, {auth:{
    persistSession:false, autoRefreshToken:false, detectSessionInUrl:false,
    storageKey:'ironlog-password-recovery-v27', flowType:'implicit'
  }});
}
function readMeta() {
  try {
    const data = JSON.parse(localStorage.getItem(META_KEY) || 'null');
    return data && typeof data === 'object' ? data : {};
  } catch { return {}; }
}
function friendly(error) {
  const message = String(error?.message || error || '');
  if (/invalid login credentials/i.test(message)) return 'E-mail ou mot de passe incorrect.';
  if (/email not confirmed/i.test(message)) return 'Confirme ton e-mail, puis reconnecte-toi.';
  if (/rate limit|too many requests/i.test(message)) return 'Trop de demandes. Réessaie dans quelques minutes.';
  if (/already registered|already exists/i.test(message)) return 'Ce compte existe déjà. Essaie de te connecter.';
  if (/fetch|network|timeout/i.test(message)) return 'Connexion au cloud indisponible. Les données locales sont conservées.';
  return message || 'Erreur cloud. Les données locales sont conservées.';
}

// The provided callbacks keep app state and local storage as the source for offline edits.
export function createCloudSync({getData, applyData, onStatus, onAccount, onNotice}) {
  let client, connecting, user = null, meta = readMeta();
  let active = null, timer = null, pending = false;
  let generation = 0, authBusy = false;
  let state = { label: 'LOCAL', kind: 'local', detail: 'Connecte-toi pour synchroniser tes appareils.', last: meta.last || null };
  function status(label, kind, detail) {
    state = {label, kind, detail, last: meta.last || null};
    onStatus?.(state);
  }
  function persistMeta(next) {
    // The app may receive the same object as the merged result. Keep an independent
    // baseline so editing it locally cannot also rewrite our last synced snapshot.
    const snapshot = JSON.stringify(next);
    localStorage.setItem(META_KEY, snapshot);
    meta = JSON.parse(snapshot);
  }
  function bindUser(session) {
    const next = session?.user || null;
    const changed = user?.id !== next?.id;
    user = next;
    if (changed) generation++;
    if (!user) {
      clearTimeout(timer);
      status('LOCAL', 'local', 'Non connecté. Données conservées sur cet appareil.');
    } else if (meta.owner && meta.owner !== user.id) {
      status('AUTRE COMPTE', 'error', 'Les données locales sont liées à un autre compte IRONLOG. Reconnecte-toi avec le compte d’origine.');
    } else {
      try {
        if (!meta.owner) persistMeta({owner:user.id, baseline:null, last:null});
        if (changed || state.kind !== 'ok') { status('EN ATTENTE','pending','Synchronisation en attente.'); schedule(0); }
      } catch(error) { status('ERREUR','error','Stockage local indisponible. Aucune donnée envoyée.'); }
    }
    if (changed) onAccount?.();
  }
  async function connect() {
    if (client) return client;
    if (!connecting) connecting = (async () => {
      const sdk = await loadSDK();
      const c = sdk.createClient(URL, KEY, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      client = c;
      c.auth.onAuthStateChange((_event, session) => {
        // Avoid awaiting Supabase methods from inside an auth callback.
        setTimeout(() => bindUser(session), 0);
      });
      const {data,error} = await c.auth.getSession();
      if (error) throw error;
      bindUser(data.session);
      return c;
    })().catch(error => { connecting = null; client = null; throw error; });
    return connecting;
  }
  function schedule(delay=400) {
    clearTimeout(timer);
    if (!user || meta.owner !== user.id) return;
    if (!navigator.onLine) { status('HORS LIGNE','offline','Modifications conservées sur cet appareil.'); return; }
    timer = setTimeout(() => { sync(); }, delay);
  }
  function localChanged() {
    if (!user) return;
    status('EN ATTENTE','pending','Modifications enregistrées sur cet appareil.');
    schedule();
  }
  async function sync() {
    if (active) { pending = true; return active; }
    if (!user || meta.owner !== user.id) return false;
    if (!navigator.onLine) { status('HORS LIGNE','offline','Modifications conservées sur cet appareil.'); return false; }
    const uid = user.id, stamp = generation;
    const valid = () => user?.id === uid && generation === stamp;
    active = (async () => {
      try {
        status('SYNC…','pending','Synchronisation en cours…');
        const c = await connect();
        for (let attempt=0; attempt<4; attempt++) {
          const {data:row,error} = await c.from('ironlog_data').select('data,updated_at').eq('user_id',uid).maybeSingle();
          if (!valid()) return false;
          if (error) throw error;
          const local = clone(getData());
          const remote = row ? normalizeRemote(row.data) : empty();
          const base = meta.baseline || empty();
          const merged = mergeDB(base, local, remote);
          if (!row || !equal(merged,remote)) {
            const nextDate = new Date(Math.max(Date.now(), (Date.parse(row?.updated_at) || 0) + 1)).toISOString();
            const payload = {data:merged,updated_at:nextDate};
            const response = row
              ? await c.from('ironlog_data').update(payload).eq('user_id',uid).eq('updated_at',row.updated_at).select('updated_at')
              : await c.from('ironlog_data').insert({user_id:uid,...payload}).select('updated_at');
            if (!valid()) return false;
            if (response.error?.code === '23505' && !row) continue;
            if (response.error) throw response.error;
            if (!response.data?.length) continue; // Someone saved since the read, re-read.
          }
          if (!valid()) return false;
          // Reconcile edits made on this device while a network request was running.
          const current = clone(getData());
          const final = equal(current, local) ? merged : mergeDB(local,current,merged);
          if (!equal(final,current) && !applyData(final)) throw new Error('Stockage local saturé. Exporte ta sauvegarde.');
          const changedDuringSync = !equal(final,merged);
          persistMeta({owner:uid, baseline:merged, last:new Date().toISOString()});
          if ((merged.syncConflicts || []).length > (local.syncConflicts || []).length) onNotice?.('Modification simultanée : une version a été conservée dans la sauvegarde JSON.');
          if (changedDuringSync) { pending = true; status('EN ATTENTE','pending','Une modification récente doit encore être envoyée.'); }
          else status('SYNCHRONISÉ','ok','Données à jour sur le cloud.');
          return !changedDuringSync;
        }
        throw new Error('Modification simultanée. Nouvelle tentative automatique dans une minute.');
      } catch (error) {
        if (valid()) status(navigator.onLine?'ERREUR':'HORS LIGNE',navigator.onLine?'error':'offline',friendly(error));
        return false;
      }
    })();
    try { return await active; }
    finally { active = null; if (pending) { pending = false; schedule(350); } }
  }
  async function init() {
    if (!navigator.onLine) { status('HORS LIGNE','offline','Données locales disponibles.'); return; }
    try { await connect(); } catch(error) { status('LOCAL','error',friendly(error)); }
  }
  async function authenticate(mode,email,password) {
    if (authBusy) return;
    authBusy = true;
    try {
      const c = await connect();
      const response = mode === 'signup'
        ? await c.auth.signUp({email,password,options:{emailRedirectTo:'https://dounsszerr800.github.io/ironlog/'}})
        : await c.auth.signInWithPassword({email,password});
      if (response.error) throw response.error;
      if (response.data.session) { bindUser(response.data.session); return 'Connexion réussie.'; }
      return 'Vérifie ta boîte mail et confirme ton compte, puis connecte-toi.';
    } catch (error) { throw new Error(friendly(error)); }
    finally { authBusy = false; }
  }
  async function signOut() {
    if (!client || !user) return;
    // Keep local data; other devices remain signed in.
    const {error} = await client.auth.signOut({scope:'local'});
    if (error) throw new Error(friendly(error));
    bindUser(null);
  }
  window.addEventListener('online', () => { if (user) schedule(0); else init(); });
  window.addEventListener('offline', () => status('HORS LIGNE','offline','Données conservées sur cet appareil.'));
  window.addEventListener('focus', () => { if (user) schedule(0); else if (!client) init(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && user) schedule(0); });
  setInterval(() => { if (!document.hidden) { if (user) schedule(0); else if (!client && navigator.onLine) init(); } },60000);
  return {init, sync, localChanged, authenticate, signOut, get state(){return state;}, get user(){return user;}, get blocked(){return !!(user && meta.owner && meta.owner !== user.id);}};
}
