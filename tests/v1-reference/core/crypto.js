const enc=new TextEncoder(),dec=new TextDecoder();
export const ITER=600000;
export const random=n=>crypto.getRandomValues(new Uint8Array(n));
export const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
export const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const aes=(raw,use)=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,use);
export const dataKey=raw=>aes(raw,['encrypt','decrypt']);
export async function seal(key,bytes,aad){
  const iv=random(12);
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(aad)},key,bytes);
  return {iv:b64(iv),data:b64(new Uint8Array(data))};
}
export async function open(key,box,aad){
  return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(box.iv),additionalData:enc.encode(aad)},key,unb64(box.data)));
}
export const sealJson=(key,value,aad)=>seal(key,enc.encode(JSON.stringify(value)),aad);
export const openJson=async(key,box,aad)=>JSON.parse(dec.decode(await open(key,box,aad)));
export async function passKey(phrase,salt,iterations=ITER){
  const base=await crypto.subtle.importKey('raw',enc.encode(phrase.normalize('NFC').trim()),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const clean=code=>code.toUpperCase().replace(/[^A-Z0-9]/g,'');
export function newRecoveryCode(){
  return Array.from(random(28),b=>ABC[b&31]).join('').match(/.{4}/g).join('-');
}
export async function recoveryKey(code,salt){
  const base=await crypto.subtle.importKey('raw',enc.encode(clean(code)),'HKDF',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:enc.encode('ourlife-recovery')},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
