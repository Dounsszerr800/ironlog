// Password recovery uses the official Supabase email link. No recovery token
// or password is put in IRONLOG workout storage, Supabase's data table or logs.
export const RESET_URL = 'https://dounsszerr800.github.io/ironlog/reset-password.html';
export function isRecoveryRedirect(hash='',search='') {
  return new URLSearchParams(hash.replace(/^#/,'')).get('type')==='recovery' ||
    new URLSearchParams(search.replace(/^\?/, '')).get('type')==='recovery';
}
export function readRecoveryLink(hash='',search='') {
  const params=new URLSearchParams(hash.replace(/^#/,''));
  const query=new URLSearchParams(search.replace(/^\?/, ''));
  if(params.has('error')||params.has('error_code')||query.has('error')||query.has('error_code'))return {kind:'invalid'};
  if(params.get('type')==='recovery'){
    const access=params.get('access_token'),refresh=params.get('refresh_token');
    if(access&&refresh&&params.getAll('access_token').length===1&&params.getAll('refresh_token').length===1)
      return {kind:'recovery',access_token:access,refresh_token:refresh};
    return {kind:'invalid'};
  }
  if(params.has('access_token')||params.has('refresh_token')||query.has('code')||query.has('token_hash')||query.has('access_token')||query.get('type')==='recovery')return {kind:'invalid'};
  return {kind:'request'};
}
export async function sendRecoveryEmail(auth,email) {
  const clean=String(email||'').trim();
  if(!clean||clean.length>254||!/^[^\s@]+@[^\s@]+$/.test(clean))throw new Error('Indique une adresse e-mail valide.');
  // The target matches the exact allowlisted redirect URL in Supabase.
  const {error}=await auth.resetPasswordForEmail(clean,{redirectTo:RESET_URL});
  if(error) {
    // Don't reveal whether any email address belongs to an account.
    if(error.status===429||error.code==='over_email_send_rate_limit'||error.code==='over_request_rate_limit')throw new Error('Trop de demandes. Réessaie dans quelques minutes.');
    if(error.status>=500 || error.code==='email_address_not_authorized')throw new Error('Envoi momentanément indisponible. Réessaie plus tard ou contacte le responsable d’IRONLOG.');
    // Other address-specific errors deliberately have the same generic response.
  }
  return 'Si cette adresse est associée à un compte et que l’envoi des e-mails est disponible, un lien de réinitialisation te sera envoyé. Vérifie aussi les indésirables.';
}
export async function verifyRecovery(auth,link) {
  if(link.kind!=='recovery')throw new Error('Lien expiré ou non valide. Demande un nouveau lien.');
  const result=await auth.setSession({access_token:link.access_token,refresh_token:link.refresh_token});
  if(result.error||!result.data?.session?.user?.id)throw new Error('Lien expiré ou non valide. Demande un nouveau lien.');
  const response=await auth.getUser();
  if(response.error||response.data?.user?.id!==result.data.session.user.id)throw new Error('Impossible de vérifier le lien. Demande un nouveau lien.');
  return response.data.user.id;
}
export async function changeRecoveryPassword(auth,verifiedId,password,confirmation) {
  if(!verifiedId)throw new Error('Demande un lien valide avant de changer ton mot de passe.');
  if(typeof password!=='string'||password.length<8)throw new Error('Choisis un mot de passe d’au moins 8 caractères.');
  if(password!==confirmation)throw new Error('Les mots de passe ne correspondent pas.');
  const current=await auth.getUser();
  if(current.error||current.data?.user?.id!==verifiedId)throw new Error('Lien expiré. Demande un nouveau lien.');
  const {error}=await auth.updateUser({password});
  if(error){
    if(error.status===401||error.code==='session_not_found'||error.code==='session_expired')throw new Error('Lien expiré. Demande un nouveau lien.');
    if(error.code==='same_password')throw new Error('Choisis un nouveau mot de passe différent de l’ancien.');
    if(error.code==='weak_password')throw new Error('Choisis un mot de passe plus solide.');
    if(error.status===429)throw new Error('Trop de demandes. Réessaie dans quelques minutes.');
    throw new Error('Le mot de passe n’a pas pu être changé. Réessaie ou demande un nouveau lien.');
  }
  // The credential has changed. Close only this isolated recovery session.
  try {await auth.signOut({scope:'local'});} catch {}
}
