import {createPasswordRecoveryClient} from './cloud.js?v=27';
import {readRecoveryLink,sendRecoveryEmail,verifyRecovery,changeRecoveryPassword} from './recovery-flow.js?v=27';
const $=id=>document.getElementById(id);
const requestForm=$('recoveryRequest'),changeForm=$('recoveryChange'),retry=$('recoveryRetry'),status=$('recoveryStatus');
let link=readRecoveryLink(location.hash,location.search);
let client=null,verifiedId=null,busy=false;
function message(text,kind='info') {status.hidden=!text;status.textContent=text;status.dataset.kind=kind;}
function displayRequest(){
  $('recoveryHeading').textContent='Mot de passe oublié ?';
  $('recoveryIntro').textContent='Saisis l’adresse e-mail de ton compte pour recevoir un lien sécurisé.';
  requestForm.hidden=false;changeForm.hidden=true;retry.hidden=true;
}
function displayChange(){
  $('recoveryHeading').textContent='Nouveau mot de passe';
  $('recoveryIntro').textContent='Choisis ton nouveau mot de passe. Tes séances et tes records restent inchangés.';
  requestForm.hidden=true;changeForm.hidden=false;retry.hidden=false;
}
function setBusy(form,value) {
  busy=value;
  for(const node of form.querySelectorAll('button,input'))node.disabled=value;
}
async function getClient(){
  if(!client)client=await createPasswordRecoveryClient();
  return client;
}
function clearLink(){
  // Remove temporary credentials from the browser address before retrieving
  // the SDK and sending any API request. Never send them to IRONLOG's database.
  if(location.hash||location.search)history.replaceState(null,'',location.pathname);
}
clearLink();
requestForm.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const email=requestForm.elements.email.value;
  setBusy(requestForm,true);message('Envoi de la demande…');
  try {
    const sdk=await getClient();
    message(await sendRecoveryEmail(sdk.auth,email),'success');
  }catch(e){message(e.message||'La demande a échoué. Vérifie ta connexion.','error');}
  finally{setBusy(requestForm,false);}
});
changeForm.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||!verifiedId)return;
  const pw=changeForm.elements.password.value,confirmation=changeForm.elements.confirmation.value;
  setBusy(changeForm,true);message('Mise à jour sécurisée…');
  try{
    await changeRecoveryPassword(client.auth,verifiedId,pw,confirmation);
    verifiedId=null;changeForm.reset();changeForm.hidden=true;retry.hidden=true;
    $('recoveryHeading').textContent='Mot de passe modifié';
    $('recoveryIntro').textContent='Connecte-toi à IRONLOG avec ton nouveau mot de passe.';
    message('Ton mot de passe a bien été modifié. Tes données d’entraînement n’ont pas été modifiées.','success');
  }catch(e){message(e.message||'La mise à jour a échoué. Réessaie.','error');}
  finally{setBusy(changeForm,false);}
});
$('showPassword').addEventListener('change',e=>{
  const type=e.target.checked?'text':'password';
  $('newPassword').type=type;$('confirmPassword').type=type;
});
async function init(){
  if(link.kind==='request'){displayRequest();message('');return;}
  if(link.kind==='invalid'){link=null;displayRequest();message('Lien non valide ou expiré. Demande un nouveau lien.','error');return;}
  $('recoveryHeading').textContent='Vérification du lien';
  $('recoveryIntro').textContent='Nous vérifions ton lien de réinitialisation.';
  message('Connexion sécurisée…');
  try{
    const sdk=await getClient();
    verifiedId=await verifyRecovery(sdk.auth,link);
    displayChange();message('');
  }catch{
    displayRequest();message('Lien expiré, invalide ou connexion indisponible. Demande un nouveau lien.','error');
  }finally{link=null;}
}
void init();
