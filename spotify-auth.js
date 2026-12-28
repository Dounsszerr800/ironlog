// Browser OAuth 2.0 Authorization Code with PKCE. No client secret is needed.
export const CLIENT_ID = '96ca88ea6b8d4d3a889dfe309e3b1167';
export const REDIRECT_URI = 'https://dounsszerr800.github.io/ironlog/spotify-callback.html';
export const SCOPES = 'user-read-playback-state user-modify-playback-state';
const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const DB_NAME = 'ironlog-spotify-auth-v1';
const STORE = 'vault';
const encoder = new TextEncoder();
const decoder = new TextDecoder();
let dbPromise, keyPromise;
const bytes = n=>crypto.getRandomValues(new Uint8Array(n));
export function base64url(data) {
  return btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function openDB() {
  if(!dbPromise) dbPromise = new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB_NAME,1);
    req.onupgradeneeded=()=>req.result.createObjectStore(STORE);
    req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();dbPromise=null;keyPromise=null;};resolve(req.result);};
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(new Error('Stockage Spotify occupé.'));
  }).catch(e=>{dbPromise=null;throw e;});
  return dbPromise;
}
async function operation(method,key,value) {
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,method==='get'?'readonly':'readwrite');
    const store=tx.objectStore(STORE);
    const req=method==='get'||method==='delete'?store[method](key):store[method](value,key);
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error||req.error||new Error('Stockage indisponible.'));
    tx.onerror=()=>reject(tx.error||req.error);
  });
}
async function encryptionKey() {
  if(!keyPromise) keyPromise=(async()=>{
    const existing=await operation('get','key');
    if(existing)return existing;
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    try {await operation('add','key',key);return key;}
    catch(e){const winner=await operation('get','key');if(winner)return winner;throw e;}
  })().catch(e=>{keyPromise=null;throw e;});
  return keyPromise;
}
export async function vaultPut(key,value) {
  const iv=bytes(12);
  const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(key)},await encryptionKey(),encoder.encode(JSON.stringify(value)));
  await operation('put',key,{iv,sealed});
}
export async function vaultGet(key) {
  const record=await operation('get',key);
  if(!record)return null;
  const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv,additionalData:encoder.encode(key)},await encryptionKey(),record.sealed);
  return JSON.parse(decoder.decode(clear));
}
export async function vaultDelete(key) {await operation('delete',key);}
export const tokenKey=owner=>'token:'+String(owner);
export async function makeAuthorization(owner) {
  const verifier=base64url(bytes(64)),state=base64url(bytes(32));
  const challenge=base64url(await crypto.subtle.digest('SHA-256',encoder.encode(verifier)));
  // Only one pending authorization per browser; a newer attempt supersedes it.
  await vaultPut('pending',{state,verifier,owner:String(owner),time:Date.now()});
  return 'https://accounts.spotify.com/authorize?'+new URLSearchParams({
    response_type:'code',client_id:CLIENT_ID,redirect_uri:REDIRECT_URI,scope:SCOPES,
    code_challenge_method:'S256',code_challenge:challenge,state,show_dialog:'true'
  });
}
export async function takeAuthorization(state) {
  const pending=await vaultGet('pending');
  if(!pending || !state || state!==pending.state || Date.now()-pending.time>15*60*1000)
    throw new Error('Connexion expirée ou non reconnue. Retourne dans IRONLOG et recommence depuis le même navigateur.');
  await vaultDelete('pending');
  return pending;
}
export class SpotifyError extends Error {
  constructor(status,reason='',retryAfter=0){super('Spotify : '+status);this.status=status;this.reason=reason;this.retryAfter=retryAfter;}
}
async function tokenRequest(params) {
  const response=await fetch(TOKEN_URL,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({...params,client_id:CLIENT_ID}),cache:'no-store',credentials:'omit'});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new SpotifyError(response.status,data.error||'',Number(response.headers.get('Retry-After'))||60);
  if(typeof data.access_token!=='string'||!Number.isFinite(Number(data.expires_in)))throw new Error('Réponse Spotify invalide.');
  return data;
}
function normalizeToken(data,previous={}) {
  return {access:data.access_token,refresh:data.refresh_token||previous.refresh||'',expires:Date.now()+Number(data.expires_in)*1000,scope:data.scope??previous.scope??SCOPES};
}
export async function exchangeCode(code,verifier) {
  return normalizeToken(await tokenRequest({grant_type:'authorization_code',code,code_verifier:verifier,redirect_uri:REDIRECT_URI}));
}
export async function refreshToken(token) {
  if(!token?.refresh)throw new SpotifyError(401,'invalid_grant');
  return normalizeToken(await tokenRequest({grant_type:'refresh_token',refresh_token:token.refresh}),token);
}
