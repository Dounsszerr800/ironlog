import {makeAuthorization,vaultGet,vaultPut,vaultDelete,tokenKey,refreshToken,SpotifyError} from './spotify-auth.js?v=24';
const POLL_MS=12000;
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const openSpotify='https://open.spotify.com/';
const clock=ms=>{const s=Math.floor(Math.max(0,ms||0)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function safeURL(raw,hosts){
  try{const u=new URL(raw);return u.protocol==='https:'&&hosts.includes(u.hostname)&&!u.username&&!u.password&&!u.port?u.href:'';}catch{return '';}
}
export function normalizePlayback(data,now=Date.now()){
  if(!data)return null;
  const item=data.item;
  const duration=Math.max(0,Number(item?.duration_ms)||0);
  const title=String(item?.name||'').slice(0,240);
  const artists=(Array.isArray(item?.artists)?item.artists.map(a=>a.name).filter(Boolean).join(', '):item?.show?.name)||'';
  const art=safeURL(item?.album?.images?.[1]?.url||item?.album?.images?.[0]?.url||item?.images?.[0]?.url,['i.scdn.co','image-cdn-ak.spotifycdn.com','image-cdn-fa.spotifycdn.com','mosaic.scdn.co']);
  const url=safeURL(item?.external_urls?.spotify,['open.spotify.com'])||openSpotify;
  return {title,artists:String(artists).slice(0,300),art,url,duration,progress:Math.min(duration,Math.max(0,Number(data.progress_ms)||0)),playing:data.is_playing===true,active:!!data.device,restricted:data.device?.is_restricted===true,disallows:data.actions?.disallows||{},at:now,ad:data.currently_playing_type==='ad'};
}
export function positionAt(p,now=Date.now()){
  if(!p)return 0;
  return Math.min(p.duration,p.progress+(p.playing?Math.max(0,now-p.at):0));
}
export function commandAllowed(p,name){
  if(!p||!p.active||p.restricted||p.ad)return false;
  const key={previous:'skipping_prev',next:'skipping_next',play:'resuming',pause:'pausing',seek:'seeking'}[name];
  return !!key&&!p.disallows[key]&&(name!=='seek'||p.duration>0);
}
export function commandRequest(action,position){
  const paths={play:['PUT','play'],pause:['PUT','pause'],previous:['POST','previous'],next:['POST','next'],seek:['PUT','seek?position_ms='+Math.max(0,Math.floor(position||0))]};
  if(!paths[action])throw new Error('Commande inconnue.');
  return paths[action];
}
export async function playerRequest(access,path='',method='GET'){
  const url='https://api.spotify.com/v1/me/player'+(path?'/'+path:'');
  const response=await fetch(url,{method,headers:{Authorization:'Bearer '+access},cache:'no-store',credentials:'omit'});
  if(!response.ok){
    const retry=Number(response.headers.get('Retry-After'));
    throw new SpotifyError(response.status,'',Number.isFinite(retry)&&retry>0?retry:60);
  }
  if(response.status===204||method!=='GET')return null;
  return response.json();
}
const icons={
  previous:'<path d="M7 5v14M19 5 9 12l10 7z"/>',
  next:'<path d="M17 5v14M5 5l10 7-10 7z"/>',
  play:'<path d="M9 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8 5h3v14H8zM15 5h3v14h-3z" fill="currentColor" stroke="none"/>',
  note:'<path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3h3m11 1a3 3 0 1 1-3-3h3"/>',
  refresh:'<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>'
};
const icon=name=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
// Local-only, encrypted authorization scoped to the signed-in IRONLOG account.
export function createSpotifyPanel({getOwner,notify=()=>{}}){
  let owner=null,epoch=0,token=null,playback=null,loading=false,linking=false,busy=false,restricted=false,consent=false;
  let message='',pollTimer=0,tickTimer=0,requesting=null,refreshing=null,backoff=0,seekPreview=null,commandPending=false;
  const element=id=>document.getElementById(id);
  const visible=()=>!!element('spotifyHomeControls')&&!document.hidden;
  function stopTimers(){clearTimeout(pollTimer);clearInterval(tickTimer);pollTimer=tickTimer=0;}
  function statusText(){return token?'Connecté':loading?'Chargement…':'Non connecté';}
  function controls(){
    if(!owner)return '<p class="spotify-caption">Connecte-toi à ton compte IRONLOG dans les paramètres pour associer Spotify.</p>';
    if(!token){
      return '<div class="spotify-connect"><p>Contrôle la musique de ton application Spotify sans quitter IRONLOG.</p><label class="spotify-consent"><input type="checkbox" id="spotifyConsent" '+(consent?'checked':'')+' '+(linking||loading?'disabled':'')+'><span>J’accepte les <a href="./spotify-confidentialite.html" target="_blank" rel="noopener">conditions et la confidentialité Spotify d’IRONLOG</a>.</span></label><button type="button" class="btn spotify-connect-btn btn-full" data-action="spotify-connect" '+(!consent||linking||loading?'disabled':'')+'>'+(linking?'Connexion en cours…':'Connecter Spotify')+'</button></div><p class="spotify-caption">Les commandes nécessitent Spotify Premium et un compte autorisé.</p>'+(message?'<p class="spotify-message" role="status">'+escapeHTML(message)+'</p>':'');
    }
    const p=playback;
    const enabled=action=>!busy&&!restricted&&commandAllowed(p,action);
    const playAction=p?.playing?'pause':'play';
    const title=p?.ad?'Publicité Spotify':p?.title||'Aucune lecture active';
    const artist=p?.artists||(p?.ad?'Les commandes suivent les règles de Spotify':'Lance un titre dans Spotify');
    const art=p?.art?'<a class="spotify-art" href="'+escapeHTML(p.url)+'" target="_blank" rel="noopener noreferrer"><img src="'+escapeHTML(p.art)+'" alt="Pochette du titre" referrerpolicy="no-referrer"></a>':'<div class="spotify-art spotify-art-empty">'+icon('note')+'</div>';
    const progress=positionAt(p);
    const duration=p?.duration||0;
    const actionButton=(action,label,primary=false)=>'<button type="button" class="spotify-control'+(primary?' spotify-play':'')+'" data-action="spotify-'+action+'" aria-label="'+label+'" title="'+label+'" '+(enabled(action)?'':'disabled')+'>'+icon(action)+'</button>';
    return '<div class="spotify-track">'+art+'<div class="spotify-track-info"><a class="spotify-track-title" href="'+escapeHTML(p?.url||openSpotify)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(title)+'</a><div class="spotify-artist">'+escapeHTML(artist)+'</div></div><a class="spotify-open" href="'+openSpotify+'" target="_blank" rel="noopener noreferrer" aria-label="Ouvrir Spotify" title="Ouvrir Spotify">↗</a></div>'+
      '<div class="spotify-timeline"><span id="spotifyElapsed">'+clock(progress)+'</span><input id="spotifyProgress" type="range" min="0" max="'+Math.max(1,duration)+'" step="1000" value="'+Math.floor(progress)+'" aria-label="Position de lecture" '+(enabled('seek')?'':'disabled')+'><span>'+clock(duration)+'</span></div>'+
      '<div class="spotify-controls">'+actionButton('previous','Titre précédent')+actionButton(playAction,p?.playing?'Mettre en pause':'Reprendre',true)+actionButton('next','Titre suivant')+'</div>'+
      '<div class="spotify-footer"><button type="button" data-action="spotify-refresh" class="spotify-link" '+(busy?'disabled':'')+'>Actualiser</button><button type="button" data-action="spotify-disconnect" class="spotify-link">Déconnecter</button></div>'+
      (message?'<p class="spotify-message" role="status">'+escapeHTML(message)+'</p>':'');
  }
  function renderCard(){
    return '<section class="card spotify-card" aria-labelledby="spotifyHeading"><div class="spotify-heading"><h2 id="spotifyHeading"><span class="spotify-symbol">'+icon('note')+'</span> Spotify</h2><span id="spotifyStatus" class="spotify-tag" data-connected="'+!!token+'">'+statusText()+'</span></div><div id="spotifyHomeControls">'+controls()+'</div></section>';
  }
  function update(){
    const host=element('spotifyHomeControls');
    // Keep an active progress drag stable even if a background poll finishes.
    if(host&&seekPreview===null)host.innerHTML=controls();
    const status=element('spotifyStatus');
    if(status){status.textContent=statusText();status.dataset.connected=String(!!token);}
  }
  function tick(){
    const slider=element('spotifyProgress'),elapsed=element('spotifyElapsed');
    if(!slider||!elapsed)return;
    const value=seekPreview??positionAt(playback);
    if(seekPreview===null)slider.value=String(Math.floor(value));
    slider.style.setProperty('--spotify-progress',((playback?.duration?value/playback.duration:0)*100)+'%');
    elapsed.textContent=clock(value);
  }
  function schedule(delay=POLL_MS){
    clearTimeout(pollTimer);pollTimer=0;
    if(token&&visible()&&!restricted){pollTimer=setTimeout(()=>poll(),Math.max(delay,backoff-Date.now(),0));}
  }
  function afterRender(){
    if(!visible()){stopTimers();return;}
    tick();clearInterval(tickTimer);tickTimer=token?setInterval(tick,250):0;
    if(token&&!requesting&&!busy)schedule(playback?Math.max(0,POLL_MS-(Date.now()-playback.at)):0);
  }
  async function loadOwner(next){
    const generation=++epoch;
    stopTimers();owner=next;token=null;playback=null;restricted=false;consent=false;busy=false;linking=false;message='';requesting=null;refreshing=null;backoff=0;seekPreview=null;commandPending=false;
    loading=!!owner;update();
    if(!owner)return;
    try{
      const stored=await vaultGet(tokenKey(owner));
      if(generation!==epoch)return;
      token=stored?.access&&stored?.refresh?stored:null;
    }catch{if(generation===epoch)message='Stockage Spotify inaccessible sur ce navigateur.';}
    finally{if(generation===epoch){loading=false;update();afterRender();}}
  }
  function ownerChanged(){const next=getOwner()||null;if(next!==owner)void loadOwner(next);}
  async function getAccess(generation,force=false){
    if(generation!==epoch||!token)throw new SpotifyError(401,'changed');
    if(!force&&token.expires>Date.now()+30000)return token.access;
    if(!refreshing){
      const old=token,oldOwner=owner;
      const task=(async()=>{
        const updated=await refreshToken(old);
        if(generation!==epoch)throw new SpotifyError(401,'changed');
        await vaultPut(tokenKey(oldOwner),updated);
        if(generation!==epoch)throw new SpotifyError(401,'changed');
        token=updated;return token.access;
      })();
      refreshing=task;
      task.finally(()=>{if(refreshing===task)refreshing=null;}).catch(()=>{});
    }
    return refreshing;
  }
  async function request(generation,path='',method='GET'){
    const access=await getAccess(generation);
    if(generation!==epoch)throw new SpotifyError(401,'changed');
    try{return await playerRequest(access,path,method);}
    catch(e){
      if(e.status!==401||generation!==epoch)throw e;
      const next=await getAccess(generation,true);
      if(generation!==epoch)throw new SpotifyError(401,'changed');
      return playerRequest(next,path,method);
    }
  }
  async function handleError(e,generation,command=false){
    if(generation!==epoch)return;
    if(e.status===401||e.reason==='invalid_grant'){
      const oldOwner=owner;
      token=null;playback=null;consent=false;stopTimers();
      message='Connexion expirée. Reconnecte Spotify.';
      try{await vaultDelete(tokenKey(oldOwner));}catch{message+=' Impossible de supprimer le jeton local.';}
    }else if(e.status===403){
      message=command?'Commande non autorisée : Spotify Premium, compte autorisé et appareil compatible nécessaires.':'Accès refusé par Spotify. Vérifie que ton compte est autorisé.';
      restricted=true;
    }else if(e.status===404){playback=null;message='Ouvre Spotify et démarre une musique.';}
    else if(e.status===429){backoff=Date.now()+Math.max(1,e.retryAfter||60)*1000;message='Limite Spotify atteinte. Nouvelle tentative après un délai.';}
    else{message='Spotify indisponible. Vérifie ta connexion Internet.';if(playback){playback={...playback,progress:positionAt(playback),playing:false,active:false};}}
    if(command)notify(message);
  }
  async function poll(force=false){
    if(!token||!visible()||busy||commandPending||requesting||Date.now()<backoff)return;
    if(restricted&&!force)return;
    const generation=epoch;
    const task=(async()=>{
      try{
        const data=await request(generation);
        if(generation!==epoch)return;
        playback=normalizePlayback(data);
        restricted=false;message=playback?.active?'':'Ouvre Spotify et démarre un titre.';
      }catch(e){await handleError(e,generation);}
      finally{if(generation===epoch){update();tick();}}
    })();
    requesting=task;
    try{await task;}finally{if(requesting===task){requesting=null;schedule();}}
  }
  async function command(action,position){
    if(busy||restricted||commandPending||!commandAllowed(playback,action)||Date.now()<backoff)return;
    const generation=epoch;
    commandPending=true;
    clearTimeout(pollTimer);
    // Let an existing read finish first, so an old snapshot cannot overwrite the command.
    if(requesting)await requesting;
    if(generation!==epoch)return;
    commandPending=false;
    if(restricted||!commandAllowed(playback,action)||Date.now()<backoff)return;
    busy=true;update();
    try{
      const [method,path]=commandRequest(action,position);
      await request(generation,path,method);
      if(generation!==epoch)return;
      await new Promise(resolve=>setTimeout(resolve,650));
      if(generation!==epoch)return;
      playback=normalizePlayback(await request(generation));
      message=playback?.active?'':'Ouvre Spotify et démarre un titre.';
    }catch(e){await handleError(e,generation,true);}
    finally{if(generation===epoch){busy=false;update();tick();schedule();}}
  }
  async function connect(){
    ownerChanged();
    if(!owner||!consent||loading||linking)return;
    if(!navigator.onLine){notify('Connexion Internet nécessaire.');return;}
    const generation=epoch;
    linking=true;message='';update();
    try{
      const url=await makeAuthorization(owner);
      if(generation===epoch)location.assign(url);
    }catch{if(generation===epoch){linking=false;message='Connexion impossible : stockage sécurisé ou navigateur indisponible.';update();}}
  }
  async function disconnect(){
    const oldOwner=owner,oldRefresh=refreshing,oldRequest=requesting;
    const generation=++epoch;
    stopTimers();token=null;playback=null;restricted=false;consent=false;busy=false;linking=false;commandPending=false;seekPreview=null;requesting=null;refreshing=null;backoff=0;loading=true;message='';update();
    try{
      // Wait out any in-flight token refresh before deleting its result.
      await Promise.allSettled([oldRefresh,oldRequest].filter(Boolean));
      await vaultDelete(tokenKey(oldOwner));
      if(generation===epoch){message='Spotify déconnecté de cet appareil.';notify(message);}
    }catch{if(generation===epoch)message='Impossible de supprimer la connexion locale. Réessaie.';}
    finally{if(generation===epoch){loading=false;update();}}
  }
  document.addEventListener('change',e=>{
    if(e.target.id==='spotifyConsent'){consent=e.target.checked;const b=document.querySelector('[data-action="spotify-connect"]');if(b)b.disabled=!consent||loading||linking;}
    if(e.target.id==='spotifyProgress'){const value=Number(e.target.value);seekPreview=null;void command('seek',Math.min(playback?.duration||0,value));}
  });
  document.addEventListener('input',e=>{if(e.target.id==='spotifyProgress'){seekPreview=Number(e.target.value);tick();}});
  document.addEventListener('pointercancel',e=>{if(e.target.id==='spotifyProgress'){seekPreview=null;update();tick();}});
  document.addEventListener('focusout',e=>{if(e.target.id==='spotifyProgress'&&seekPreview!==null){seekPreview=null;update();tick();}});
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-action]');if(!button||button.disabled)return;
    const action=button.dataset.action;
    if(action==='spotify-connect')void connect();
    else if(action==='spotify-disconnect')void disconnect();
    else if(action==='spotify-refresh')void poll(true);
    else if(['spotify-play','spotify-pause','spotify-previous','spotify-next'].includes(action))void command(action.slice(8));
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopTimers();seekPreview=null;}else{ownerChanged();afterRender();void poll();}});
  window.addEventListener('online',()=>{ownerChanged();void poll();});
  window.addEventListener('pageshow',()=>{ownerChanged();afterRender();void poll();});
  ownerChanged();
  return {renderCard,ownerChanged,afterRender,collapse:()=>{seekPreview=null;stopTimers();}};
}
