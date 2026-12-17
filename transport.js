export const PROTOCOLO='ATC45-PWA-001';
export function endpoint(input){
 const url=new URL(input.trim());
 if(url.protocol!=='https:'||url.hostname!=='script.google.com'||url.username||url.password||!/^\/(?:a\/macros\/[A-Za-z0-9.-]+\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname)||url.search||url.hash)throw Error('Ingrese una URL /exec de Apps Script válida.');
 return url;
}
export const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
export async function preparar(input){
 const url=endpoint(input),prueba=hex(crypto.getRandomValues(new Uint8Array(32)));
 const challenge=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(prueba))));
 url.searchParams.set('pwa','acceso');url.searchParams.set('challenge',challenge);return {url:url.href,prueba};
}
export async function rpc(input,accion,datos={}){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),45000);
 try{
  const response=await fetch(endpoint(input),{method:'POST',mode:'cors',redirect:'follow',credentials:'omit',cache:'no-store',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({protocolo:PROTOCOLO,accion,...datos}),signal:ctrl.signal});
  if(!response.ok)throw Error('HTTP '+response.status);
  let r;try{r=await response.json()}catch{throw Error('Respuesta no JSON; revise el despliegue.')}
  if(r.ok!==true)throw Error(r.error||'OPERACION_RECHAZADA');
  return r.datos;
 }finally{clearTimeout(timer)}
}
