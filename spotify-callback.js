import {takeAuthorization,exchangeCode,vaultPut,tokenKey} from './spotify-auth.js?v=24';
const params=new URLSearchParams(location.search);
const code=params.get('code'),state=params.get('state'),error=params.get('error');
history.replaceState(null,'',location.pathname);
const status=document.getElementById('callbackStatus');
try {
  const pending=await takeAuthorization(state);
  if(error||!code)throw new Error('Connexion annulée ou refusée. Tu peux réessayer depuis IRONLOG.');
  const token=await exchangeCode(code,pending.verifier);
  await vaultPut(tokenKey(pending.owner),token);
  status.textContent='Compte Spotify connecté. Retour à IRONLOG…';
  location.replace('./');
} catch(e) {
  status.textContent=e.status?'Spotify a refusé la connexion. Vérifie que le compte est autorisé et que l’adresse de redirection est exacte.':(e.message||'La connexion a échoué. Réessaie depuis IRONLOG.');
}
