import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
import {MODELO as M} from '../modelo.js';
import {visible_,verificar_,calcular_,semaforo_,punto_} from '../instrumento.js';
import {endpoint} from '../transport.js';
import {derive,seal,unseal} from '../vault.js';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
test('78 campos, 11 secciones, dominios y dependencias coherentes',()=>{
 assert.equal(M.f.length,78);assert.equal(M.sections.length,11);
 const names=new Set(M.f.map(q=>q.n));assert.equal(names.size,78);
 for(const q of M.f){assert.ok(q.section>=0&&q.section<M.sections.length);if(q.list)assert.ok(M.opts[q.list]);for(const group of q.when)for(const [n] of group)assert.ok(names.has(n),n)}
});
test('visibilidad y validación de dominio original',()=>{
 const q=M.f.find(q=>q.n==='de_otros');
 assert.equal(visible_(q,{de_rol:'DE_OTR'}),true);
 assert.equal(visible_(q,{de_rol:'NO_EXISTE'}),false);
 assert.ok(verificar_(M,{de_rol:'NO_EXISTE'},true).errors.some(x=>x.n==='de_rol'));
 assert.ok(verificar_(M,{},false).errors.length>0);
 assert.equal(verificar_(M,{de_nom:'PRUEBA'},true).a.de_nom,'PRUEBA');
});
test('cálculo conserva pesos originales y referencia pg_asl en pg_gtc',()=>{
 const names=['cde_aee','cde_am','cde_fad','cde_efp','ea_dfea','ea_dres','ea_di','pg_pgemt','pg_asl','pg_gtc','et_leasai','et_sba','et_mesa'];
 const raw=Object.fromEntries(names.map(n=>[n,'EFP_SE']));
 const max=calcular_(M,{...raw});assert.equal(max.eva_dns_total,160);
 const v=calcular_(M,{...raw,pg_asl:'EFP_PO',pg_gtc:'EFP_SE'});
 assert.equal(v.pg_gtc_cal,20);assert.equal(v.cde_ecoe_pg_total,48);
 assert.equal(semaforo_(max).faltan,0);
 assert.equal(semaforo_(calcular_(M,{})).faltan,13);
});
function encode(points){let x=0,y=0,s='';for(const [a,b] of points){let xx=Math.round(a*1e7),yy=Math.round(b*1e7);for(let d of [xx-x,yy-y]){let n=d<0?-2*d-1:2*d;while(n>=32){s+=String.fromCharCode((n%32|32)+63);n=Math.floor(n/32)}s+=String.fromCharCode(n+63)}x=xx;y=yy}return s}
test('DPA sintética: asignación única, fuera y solapamiento',()=>{
 const r=encode([[-80,-2],[-79,-2],[-79,-1],[-80,-1],[-80,-2]]);
 const item=[[-80,-2,-79,-1],['09','FICTICIA','0901','FICTICIO','090150','FICTICIA'],[r]];
 assert.equal(punto_([item],-79.5,-1.5,8).dpa_parrpq,'090150');
 assert.throws(()=>punto_([item],-81,-1.5),/asignación/);
 assert.throws(()=>punto_([item,item],-79.5,-1.5),/asignación/);
});
test('transport solo admite HTTPS Apps Script /exec',()=>{
 assert.equal(endpoint('https://script.google.com/macros/s/ABC-123/exec').hostname,'script.google.com');
 assert.equal(endpoint('https://script.google.com/a/macros/gestionderiesgos.gob.ec/s/ABC/exec').hostname,'script.google.com');
 for(const bad of ['http://script.google.com/macros/s/ABC/exec','https://evil.invalid/macros/s/ABC/exec','https://script.google.com/macros/s/ABC/dev','https://script.google.com/macros/s/ABC/exec?token=foo'])assert.throws(()=>endpoint(bad));
});
test('cifrado autenticado y rechazo de contraseña o contexto incorrectos',async()=>{
 const salt=crypto.getRandomValues(new Uint8Array(16)),k=await derive('prueba-larga-123',salt);
 const r=await seal(k,{demo:'ficticio'},'vault');
 assert.deepEqual(await unseal(k,r,'vault'),{demo:'ficticio'});
 await assert.rejects(unseal(k,r,'dpa'));const wrong=await derive('otra-prueba-123',salt);await assert.rejects(unseal(wrong,r,'vault'));
});
test('shell y manifiesto verificables; recepción piloto deshabilitada',()=>{
 const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));assert.equal(manifest.display,'standalone');
 for(const icon of manifest.icons)assert.ok(fs.existsSync(icon.src));
 for(const file of ['app.js','app.css','index.html','modelo.js','instrumento.js','vault.js','transport.js','manifest.webmanifest','icon-192.png','icon-512.png'])assert.ok(fs.readFileSync('sw.js','utf8').includes(file));
 assert.match(fs.readFileSync('app.js','utf8'),/const ENABLE_UPLOAD=false/);
});
