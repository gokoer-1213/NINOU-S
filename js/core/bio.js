// Déverrouillage par Face ID / Touch ID : clé d'accès (WebAuthn) avec extension PRF.
import * as C from './crypto.js';
export const supported=()=>!!(window.PublicKeyCredential&&navigator.credentials);
const prfOf=cred=>{const r=cred.getClientExtensionResults().prf?.results?.first;return r?new Uint8Array(r):null};
// Aucun await avant create/get : Safari exige que l'appel suive directement le toucher
export async function register(){
  const salt=C.random(32);
  const cred=await navigator.credentials.create({publicKey:{
    challenge:C.random(32),rp:{name:'Our Life'},user:{id:C.random(16),name:'Our Life',displayName:'Our Life'},
    pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
    authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'preferred',userVerification:'required'},
    extensions:{prf:{eval:{first:salt}}},timeout:60000}});
  return {id:C.b64(new Uint8Array(cred.rawId)),salt:C.b64(salt),secret:prfOf(cred)};
}
export async function secretFor(entry){
  const cred=await navigator.credentials.get({publicKey:{
    challenge:C.random(32),allowCredentials:[{type:'public-key',id:C.unb64(entry.id),transports:['internal']}],
    userVerification:'required',extensions:{prf:{eval:{first:C.unb64(entry.salt)}}},timeout:60000}});
  const secret=prfOf(cred);
  if(!secret)throw Error('Cet appareil ne permet pas d’utiliser Face ID ici. Gardez la phrase secrète.');
  return secret;
}
async function wrapKey(secret){
  const base=await crypto.subtle.importKey('raw',secret,'HKDF',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(),info:new TextEncoder().encode('ourlife-bio')},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function protect(secret,raw,entry,vault){
  return {id:entry.id,salt:entry.salt,vault,box:await C.seal(await wrapKey(secret),raw,'bio|'+vault)};
}
export async function release(secret,entry){
  return C.open(await wrapKey(secret),entry.box,'bio|'+entry.vault);
}
