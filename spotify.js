// Official Spotify embeds only. IRONLOG stores links, never audio, credentials,
// tokens, or Spotify playback data. Playback stays within Spotify's own player.
const TYPES = new Set(['playlist','album','track']);
const ID = /^[A-Za-z0-9]{22}$/;
const BASE_KEY = 'ironlog-spotify-v1:';
const LIMIT = 20;
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const kindLabel = type => ({playlist:'Playlist',album:'Album',track:'Titre'}[type] || 'Spotify');
const itemKey = item => item.type+':'+item.id;
const valid = item => !!item && TYPES.has(item.type) && typeof item.id==='string' && ID.test(item.id);

// Accept an official share URL or the equivalent Spotify URI. Ignore share
// tracking parameters. Reject arbitrary hosts and do not resolve short links.
export function parseSpotifyLink(value) {
  const raw=String(value||'').trim();
  if (!raw || raw.length>700) return null;
  const uri=raw.match(/^spotify:(playlist|album|track):([A-Za-z0-9]{22})$/);
  if(uri) return {type:uri[1],id:uri[2]};
  try {
    const url=new URL(raw);
    if(url.protocol!=='https:' || url.hostname!=='open.spotify.com' || url.username || url.password || url.port) return null;
    const parts=url.pathname.split('/').filter(Boolean);
    if(/^intl-[a-z]{2}(?:-[a-z]{2})?$/i.test(parts[0]||'')) parts.shift();
    if(parts[0]==='embed') parts.shift();
    if(parts.length!==2 || !TYPES.has(parts[0]) || !ID.test(parts[1])) return null;
    return {type:parts[0],id:parts[1]};
  } catch {return null;}
}
export function spotifyUrl(item,embed=false) {
  if(!valid(item)) throw new Error('Lien Spotify non valide.');
  return 'https://open.spotify.com/'+(embed?'embed/':'')+item.type+'/'+item.id;
}
export function normalizeSpotifyLibrary(value) {
  const items=[];
  const seen=new Set();
  for(const item of Array.isArray(value?.items)?value.items:[]) {
    if(!valid(item)||seen.has(itemKey(item))) continue;
    const label=typeof item.label==='string'?item.label.trim().slice(0,55):'';
    const clean={type:item.type,id:item.id,label:label||kindLabel(item.type)+' '+(items.length+1)};
    items.push(clean);seen.add(itemKey(clean));
    if(items.length>=LIMIT)break;
  }
  const selected=items.find(item=>itemKey(item)===value?.selected);
  return {items,selected:selected?itemKey(selected):items[0]?itemKey(items[0]):null};
}
function load(owner) {
  try {return normalizeSpotifyLibrary(JSON.parse(localStorage.getItem(BASE_KEY+encodeURIComponent(owner))||'null'));}
  catch {return normalizeSpotifyLibrary(null);}
}
export function createSpotifyPanel({getOwner, notify=()=>{}}) {
  let owner=String(getOwner()||'local');
  let library=load(owner);
  let current=null;
  let collapsed=false;
  const selected=()=>library.items.find(item=>itemKey(item)===library.selected)||null;
  const element=id=>document.getElementById(id);
  function save() {
    try {localStorage.setItem(BASE_KEY+encodeURIComponent(owner),JSON.stringify(library));}
    catch {notify('Lien conservé pour cette utilisation ; stockage local indisponible.');}
  }
  function controls() {
    const item=selected();
    const form=`<form id="spotifyAddForm" class="spotify-form">
      <label class="form-label" for="spotifyLink">Lien Spotify</label>
      <input id="spotifyLink" name="link" class="field" type="text" inputmode="url" autocomplete="off" maxlength="700" placeholder="https://open.spotify.com/playlist/…" required>
      <label class="form-label" for="spotifyLabel">Nom (facultatif)</label>
      <input id="spotifyLabel" name="label" class="field" type="text" maxlength="55" placeholder="Ma playlist">
      <button type="submit" class="btn btn-primary btn-full spotify-add">Ajouter et ouvrir</button>
      <p class="spotify-message muted">Dans Spotify : Partager → Copier le lien.</p>
    </form>`;
    if(!item) return form;
    const alreadyOpen=current&&itemKey(current)===itemKey(item);
    return `<label class="form-label" for="spotifySelect">Mes liens Spotify</label>
      <select class="field" id="spotifySelect">${library.items.map(entry=>`<option value="${escapeHTML(itemKey(entry))}" ${itemKey(entry)===library.selected?'selected':''}>${escapeHTML(entry.label)}</option>`).join('')}</select>
      <div class="spotify-action-row">
        <button type="button" class="btn btn-primary" data-action="spotify-open">${alreadyOpen?'Afficher le lecteur':'Ouvrir le lecteur'}</button>
        <a class="btn btn-secondary" href="${spotifyUrl(item)}" target="_blank" rel="noopener noreferrer">Ouvrir Spotify ↗</a>
      </div>
      <div class="spotify-manage"><details class="spotify-add-details"><summary>＋ Ajouter un lien</summary>${form}</details><button type="button" class="section-link" data-action="spotify-remove">Retirer</button></div>`;
  }
  function refreshHome() {
    const host=element('spotifyHomeControls');
    if(host) host.innerHTML=controls();
  }
  function renderCard() {
    return `<section class="card spotify-card" aria-labelledby="spotifyHeading">
      <div class="spotify-heading"><h2 id="spotifyHeading"><span class="spotify-symbol" aria-hidden="true">♫</span> Spotify</h2><span class="spotify-tag">Lecteur officiel</span></div>
      <div id="spotifyHomeControls">${controls()}</div>
      <p class="spotify-caption">Spotify gère la connexion, la lecture et les limites de ton compte. Les liens sont conservés sur cet appareil.</p>
    </section>`;
  }
  function updateDock() {
    const dock=element('spotifyDock');
    if(!dock)return;
    dock.hidden=!current;
    dock.classList.toggle('is-collapsed',collapsed&&!!current);
    document.body.classList.toggle('spotify-player-open',!!current);
    const name=element('spotifyDockName');
    if(name)name.textContent=current?.label||'Lecteur';
    const button=element('spotifyDockToggle');
    if(button){button.textContent=collapsed?'Afficher':'Réduire';button.setAttribute('aria-expanded',String(!collapsed));}
    const body=element('spotifyDockBody');
    if(body){if(collapsed)body.setAttribute('inert','');else body.removeAttribute('inert');}
    const external=element('spotifyDockExternal');
    if(external){if(current)external.href=spotifyUrl(current);else external.removeAttribute('href');}
  }
  function closePlayer() {
    const host=element('spotifyFrameHost');
    if(host)host.replaceChildren();
    current=null;collapsed=false;updateDock();
  }
  function openPlayer(item=selected()) {
    if(!valid(item)){notify('Ajoute d’abord un lien Spotify.');return false;}
    const same=current&&itemKey(current)===itemKey(item);
    if(!same&&typeof navigator!=='undefined'&&navigator.onLine===false){notify('Le lecteur Spotify nécessite Internet.');return false;}
    const host=element('spotifyFrameHost');
    if(!host)return false;
    if(!same){
      const frame=document.createElement('iframe');
      frame.title='Lecteur officiel Spotify';
      frame.src=spotifyUrl(item,true);
      frame.width='100%';
      frame.height='352';
      // Spotify's documented permissions preserve its supported playback
      // experience; no media is requested or played by IRONLOG itself.
      frame.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      frame.setAttribute('allowfullscreen','');
      frame.referrerPolicy='strict-origin-when-cross-origin';
      host.replaceChildren(frame);
    }
    current={...item};collapsed=false;updateDock();refreshHome();
    return true;
  }
  function collapse() {
    if(current&&!collapsed){collapsed=true;updateDock();}
  }
  function ownerChanged() {
    const next=String(getOwner()||'local');
    if(next===owner)return;
    closePlayer();owner=next;library=load(owner);refreshHome();
  }
  function add(raw,label) {
    ownerChanged();
    const parsed=parseSpotifyLink(raw);
    if(!parsed){notify('Copie un lien complet open.spotify.com de playlist, album ou titre.');return false;}
    const k=itemKey(parsed);
    let item=library.items.find(entry=>itemKey(entry)===k);
    const cleanLabel=String(label||'').trim().slice(0,55);
    if(item){if(cleanLabel)item.label=cleanLabel;}
    else {
      if(library.items.length>=LIMIT){notify('Tu peux enregistrer 20 liens. Retire un lien avant d’en ajouter un autre.');return false;}
      item={...parsed,label:cleanLabel||kindLabel(parsed.type)+' '+(library.items.length+1)};
      library.items.push(item);
    }
    library.selected=k;save();refreshHome();
    openPlayer(item);
    return true;
  }
  document.addEventListener('submit',event=>{
    if(event.target.id!=='spotifyAddForm')return;
    event.preventDefault();
    add(event.target.elements.link.value,event.target.elements.label.value);
  });
  document.addEventListener('change',event=>{
    if(event.target.id!=='spotifySelect')return;
    ownerChanged();
    if(library.items.some(item=>itemKey(item)===event.target.value)){
      library.selected=event.target.value;save();refreshHome();
    }
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-action]');
    if(!button)return;
    const action=button.dataset.action;
    if(action==='spotify-open'){ownerChanged();openPlayer();}
    else if(action==='spotify-dock-toggle'&&current){collapsed=!collapsed;updateDock();}
    else if(action==='spotify-close'){closePlayer();refreshHome();}
    else if(action==='spotify-remove'){
      ownerChanged();const item=selected();if(!item)return;
      if(current&&itemKey(current)===itemKey(item))closePlayer();
      library.items=library.items.filter(entry=>itemKey(entry)!==itemKey(item));
      library.selected=library.items[0]?itemKey(library.items[0]):null;
      save();refreshHome();
    }
  });
  return {renderCard,ownerChanged,collapse};
}
