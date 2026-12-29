import {isRecoveryRedirect} from './recovery-flow.js?v=27';
// Defensive fallback if Supabase uses the site root instead of the exact
// recovery URL: don't initialize the regular cloud session with recovery tokens.
if(isRecoveryRedirect(location.hash,location.search)){
  location.replace('./reset-password.html'+location.search+location.hash);
}else{
  import('./app.js?v=45');
}
