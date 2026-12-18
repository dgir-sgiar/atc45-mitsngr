// Cifrado local con contraseña independiente de Google. Nunca se persiste la clave. Un token temporal puede guardarse solo dentro del contenido cifrado, con su vencimiento.
const te=new TextEncoder(),td=new TextDecoder();
let db;
export async function openDb(){
 if(db)return db;
 db=await new Promise((resolve,reject)=>{const r=indexedDB.open('atc45-mitsngr-vault',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return db;
}
export async function get(key){
 const d=await openDb();return new Promise((resolve,reject)=>{const r=d.transaction('kv').objectStore('kv').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
}
export async function put(key,value){
 const d=await openDb();return new Promise((resolve,reject)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(value,key);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Almacenamiento cancelado.'))});
}
export async function derive(password,salt){
 if(password.length<12)throw Error('La contraseña local requiere al menos 12 caracteres.');
 const base=await crypto.subtle.importKey('raw',te.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function seal(key,value,label){
 const iv=crypto.getRandomValues(new Uint8Array(12));const bytes=te.encode(JSON.stringify(value));
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(label)},key,bytes);return {iv,data};
}
export async function unseal(key,record,label){
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv,additionalData:te.encode(label)},key,record.data);return JSON.parse(td.decode(data));
}
export async function createVault(password,initial){
 if(await get('salt'))throw Error('Ya existe almacenamiento local. Desbloquéalo; no se sobrescribirá.');
 const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive(password,salt),encrypted=await seal(key,initial,'vault');
 const d=await openDb();await new Promise((resolve,reject)=>{const t=d.transaction('kv','readwrite'),s=t.objectStore('kv');s.add(salt,'salt');s.add(encrypted,'vault');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Almacenamiento cancelado.'))});return key;
}
export async function unlockVault(password){
 const salt=await get('salt'),record=await get('vault');if(!salt||!record)throw Error('No existe almacenamiento preparado.');
 const key=await derive(password,salt);let value;try{value=await unseal(key,record,'vault')}catch{throw Error('Contraseña incorrecta o almacenamiento dañado.')}
 return {key,value};
}
export async function persist(key,value){await put('vault',await seal(key,value,'vault'))}
export async function putDpa(key,data){await put('dpa',await seal(key,data,'dpa'))}
export async function getDpa(key){const r=await get('dpa');return r?unseal(key,r,'dpa'):null}
