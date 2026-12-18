import {MODELO as M} from './modelo.js';
import {ENDPOINTS} from './config.js';
import {visible_,verificar_,calcular_,semaforo_,etiqueta_,punto_} from './instrumento.js';
import {get,createVault,unlockVault,persist,putDpa,getDpa} from './vault.js';
import {endpoint,preparar,rpc,PROTOCOLO} from './transport.js';

// Release gate: only enable after institutional transport/security acceptance.
// While false, no evaluation payload can leave the device.
const ENABLE_UPLOAD=false;
const APP_BUILD=4, INSTRUMENT_VERSION='0.2';
const $=id=>document.getElementById(id), $el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
let token='',prueba='',user=null,key=null,vault=null,dpa=null,current=null,step=0,busy=false,sessionExp=0,persistQueue=Promise.resolve();
function say(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error)}
function show(view){for(const id of ['access','dashboard','editor'])$(id).hidden=id!==view;window.scrollTo({top:0,behavior:'instant'})}
function connected(){return !!token&&Date.now()<sessionExp}
function versionBlocked(){return !!vault&&((vault.versionPolicy?.minima||0)>APP_BUILD||!!vault.versionPolicy?.instrumento&&vault.versionPolicy.instrumento!==INSTRUMENT_VERSION)}
function network(){const el=$('network');el.textContent=navigator.onLine?'Red disponible':'Sin conexión · Captura local';}
addEventListener('online',network);addEventListener('offline',network);network();
function enableControls(){for(const b of document.querySelectorAll('button'))b.disabled=busy; $('back').disabled=busy||step===0;if(vault){$('new').disabled=busy||versionBlocked()||!dpa||!vault.events.some(e=>e.abierto!==false);$('sync').disabled=busy||versionBlocked();for(const b of $('records').querySelectorAll('button[data-draft]'))b.disabled=busy||versionBlocked()}}
async function task(fn){if(busy)return;busy=true;enableControls();try{await fn()}catch(e){say(e?.message||'No se completó la operación.',true)}finally{busy=false;enableControls()}}
function config(){return {api:endpoint(ENDPOINTS.api).href,login:endpoint(ENDPOINTS.login).href}}
$('api').value=ENDPOINTS.api;$('login').value=ENDPOINTS.login;
function ensureAccount(u){if(!u||typeof u.m!=='string'||!u.m.toLowerCase().endsWith('@gestionderiesgos.gob.ec')||!['EVALUADOR','ADMIN'].includes(u.rol))throw Error('Cuenta institucional no autorizada.');}
function ensureBound(){if(vault&&(!user||vault.owner!==user.m))throw Error('El dispositivo pertenece a otra cuenta. No se pueden enviar sus registros.')}
function saveVault(){
 if(!key||!vault)return Promise.reject(Error('Almacenamiento bloqueado.'));
 const k=key,snapshot=structuredClone(vault);
 const pending=persistQueue.catch(()=>{}).then(()=>persist(k,snapshot));persistQueue=pending;return pending;
}
$('prepare').onclick=()=>task(async()=>{
 const c=config();if(vault&&(c.api!==vault.config.api||c.login!==vault.config.login))throw Error('Las URL no coinciden con la configuración de este dispositivo.');
 const r=await preparar(c.login);prueba=r.prueba;$('openLogin').href=r.url;$('openLogin').hidden=false;say('Abre el acceso institucional, copia el código temporal y vuelve sin recargar.');
});
$('exchange').onclick=()=>task(async()=>{
 if(!prueba)throw Error('Primero prepara la autorización.');
 const c=config(),codigo=$('code').value.trim().toLowerCase();if(!/^[a-f0-9]{64}$/.test(codigo))throw Error('Código temporal inválido.');
 if(vault&&(c.api!==vault.config.api||c.login!==vault.config.login))throw Error('URL distinta de la configuración local.');
 const r=await rpc(c.api,'canjear',{codigo,prueba});ensureAccount(r.usuario);if(vault&&vault.owner!==r.usuario.m)throw Error('No se permite vincular otra cuenta a este almacenamiento.');
 if(typeof r.token!=='string'||!/^[a-f0-9]{64}$/.test(r.token)||!Number.isFinite(r.exp)||r.exp<=Date.now())throw Error('Sesión inválida.');
 user=r.usuario;token=r.token;sessionExp=r.exp;prueba='';$('code').value='';$('openLogin').hidden=true;
 say('Cuenta autorizada. Prepara o desbloquea el almacenamiento local.');
 if(vault){showDashboard();await prepareFieldData();}
});
$('createVault').onclick=()=>task(async()=>{
 if(!connected())throw Error('Primero autoriza tu cuenta institucional en línea.');
 ensureAccount(user);const c=config();vault={owner:user.m,config:c,events:[],records:[],eventUpdated:null};
 try{key=await createVault($('pass').value,vault)}catch(e){vault=null;throw e}finally{$('pass').value=''}
 showDashboard();await prepareFieldData();
});
$('unlock').onclick=()=>task(async()=>{
 const result=await unlockVault($('pass').value);$('pass').value='';
 if(user&&result.value.owner!==user.m)throw Error('La cuenta no coincide con el dispositivo.');
 const fixed=config();if(result.value.config.api!==fixed.api||result.value.config.login!==fixed.login)throw Error('El almacenamiento fue configurado con otras URL; consulte al administrador antes de migrarlo.');
 key=result.key;vault=result.value;dpa=await getDpa(key);
 showDashboard();if(connected()&&navigator.onLine)await prepareFieldData();else say(dpa&&vault.events.length?'Listo para trabajar sin conexión.':'Almacenamiento desbloqueado; completa la preparación en línea antes de salir.');
});
function showDashboard(){
 show('dashboard');renderVersionNotice();$('who').textContent='Dispositivo: '+vault.owner+' · '+(connected()?'Sesión activa':'Sin sesión de servidor');
 $('eventCount').textContent=vault.events.length+' eventos descargados'+(vault.eventUpdated?' · '+new Date(vault.eventUpdated).toLocaleString('es-EC'):'');
 $('dpaStatus').textContent=dpa?'Territorio preparado · '+dpa.length+' componentes':'Territorio pendiente de descargar.';
 $('new').disabled=busy||versionBlocked()||!dpa||!vault.events.some(e=>e.abierto!==false);
 const parent=$('records');parent.replaceChildren();
 if(!connected()){const b=$el('button','Reautorizar sesión');b.className='secondary';b.onclick=()=>{show('access');say('Autoriza la cuenta vinculada. No es necesario recrear el almacenamiento.')};parent.append(b)}
 if(!vault.records.length)parent.append($el('p','No hay evaluaciones locales.'));
 for(const r of vault.records){const card=$el('div');card.className='record';const event=vault.events.find(x=>x.id_evento===r.evento);card.append($el('strong',event?.nombre_evento||'Evento guardado'),$el('p',({draft:'Borrador local',pending:'Pendiente de sincronización',sent:'Recibida por el servidor'})[r.status]||r.status),$el('p',r.receipt?.codigo||'ID local: '+r.id.slice(0,8)), $el('p',new Date(r.inicio).toLocaleString('es-EC')));if(r.lastError)card.append($el('p','Último intento: '+r.lastError));if(r.status==='draft'){const b=$el('button','Continuar evaluación');b.dataset.draft='1';b.disabled=versionBlocked();b.onclick=()=>{if(versionBlocked())return say('Actualiza la aplicación. El borrador se conserva.',true);current=r;step=0;show('editor');render()};card.append(b)}parent.append(card)}
}
async function refreshEvents(){
 if(!connected())throw Error('Reautoriza tu sesión en línea.');
 ensureBound();const r=await rpc(vault.config.api,'eventos',{token});ensureAccount(r.usuario);if(r.usuario.m!==vault.owner)throw Error('Cuenta incompatible.');
 if(!Array.isArray(r.eventos)||r.eventos.some(e=>typeof e.id_evento!=='string'||typeof e.nombre_evento!=='string'))throw Error('Catálogo de eventos inválido.');
 // Preserve event labels for existing offline records without treating closed events as open.
 const fresh=r.eventos.map(e=>({...e,abierto:true}));const seen=new Set(fresh.map(e=>e.id_evento));
 vault.events=[...fresh,...vault.events.filter(e=>!seen.has(e.id_evento)&&vault.records.some(x=>x.evento===e.id_evento)).map(e=>({...e,abierto:false}))];
 vault.eventUpdated=new Date().toISOString();await saveVault();
}
function renderVersionNotice(){
 const p=vault?.versionPolicy,blocked=versionBlocked(),optional=!!p&&p.vigente>APP_BUILD&&!blocked;
 $('versionNotice').hidden=!(blocked||optional);
 $('versionTitle').textContent=blocked?'Actualización obligatoria':'Actualización disponible';
 $('versionMessage').textContent=blocked?'Actualiza la aplicación para iniciar nuevas evaluaciones o sincronizar. Tus borradores y archivos permanecen cifrados. '+(p?.mensaje||''):'Hay una versión más reciente. '+(p?.mensaje||'');
 $('versionInstalled').textContent='Compilación '+APP_BUILD+' · Instrumento '+INSTRUMENT_VERSION;
}
async function checkVersion(){
 const r=await rpc(vault.config.api,'ping');const p=r.version;
 if(r.protocolo!==PROTOCOLO||!p||!Number.isSafeInteger(p.vigente)||!Number.isSafeInteger(p.minima)||p.minima<1||p.minima>p.vigente||typeof p.instrumento!=='string')throw Error('Política de versiones aún no disponible. Se conserva la última política conocida.');
 vault.versionPolicy={vigente:p.vigente,minima:p.minima,instrumento:p.instrumento,mensaje:String(p.mensaje||'').slice(0,240),comprobadaEn:new Date().toISOString()};
 await saveVault();renderVersionNotice();return r;
}
async function prepareFieldData(){
 if(!connected()||!navigator.onLine){showDashboard();say('Sin sesión o conexión. Se conservan los insumos locales.');return;}
 ensureBound();say('Comprobando versión y preparando datos…');const issues=[];
 try{await checkVersion()}catch(e){issues.push('Versión: '+e.message)}
 if(versionBlocked()){showDashboard();say('Actualización obligatoria. No se modificaron los borradores.',true);return;}
 try{await refreshEvents()}catch(e){issues.push('Eventos: '+e.message)}
 try{await refreshDpa()}catch(e){issues.push('Territorio: '+(e.message==='ACCION_NO_PERMITIDA'?'El servidor aún no tiene habilitada la descarga automática. Usa el paquete local o consulta al administrador.':e.message))}
 showDashboard();const ready=!!dpa&&vault.events.some(e=>e.abierto!==false);
 say((ready?'Listo para trabajar sin conexión.':'Preparación pendiente.')+(issues.length?'\n'+issues.join('\n')+'\nLos datos locales anteriores se conservan.': ''),!ready);
}
$('refresh').onclick=()=>task(prepareFieldData);
$('signout').onclick=()=>task(async()=>{
 try{if(connected()&&vault)await rpc(vault.config.api,'salir',{token})}finally{token='';user=null;sessionExp=0;showDashboard();say('Sesión local cerrada. Los borradores permanecen cifrados.')}
});
async function lockVault(){
 await saveVault();key=null;vault=null;dpa=null;current=null;token='';user=null;sessionExp=0;prueba='';
 $('fields').replaceChildren();$('records').replaceChildren();$('event').replaceChildren();$('who').textContent='';$('started').textContent='';$('pass').value='';$('code').value='';$('openLogin').hidden=true;show('access');say('Almacenamiento bloqueado.');
}
$('lock').onclick=()=>task(lockVault);
let lastActivity=Date.now();
for(const name of ['pointerdown','keydown','input','change'])addEventListener(name,()=>lastActivity=Date.now(),{passive:true});
setInterval(()=>{if(vault&&!busy&&Date.now()-lastActivity>10*60*1000)task(lockVault)},30000);

async function parseDpa(file,gzip){
 if(file.size>40*1024*1024)throw Error('Paquete supera 40 MB.');
 let bytes=file.stream();
 if(gzip){if(typeof DecompressionStream!=='function')throw Error('Este navegador requiere el paquete JSON descomprimido.');bytes=bytes.pipeThrough(new DecompressionStream('gzip'))}
 const reader=bytes.getReader();let total=0,parts=[];for(;;){const r=await reader.read();if(r.done)break;total+=r.value.length;if(total>180*1024*1024){await reader.cancel();throw Error('Paquete territorial demasiado grande.')}parts.push(r.value)}
 const raw=await new Blob(parts).text();parts=[];const data=JSON.parse(raw);
 if(!Array.isArray(data)||!data.length||data.length>15000||!data.every(r=>Array.isArray(r)&&r.length===3&&Array.isArray(r[0])&&r[0].length===4&&r[0].every(Number.isFinite)&&Array.isArray(r[1])&&r[1].length===6&&Array.isArray(r[2])&&r[2].length&&r[2].every(x=>typeof x==='string')))throw Error('Estructura territorial no reconocida.');
 return data;
}
async function refreshDpa(){
 const info=await rpc(vault.config.api,'dpa_info',{token,version:dpa?vault.dpaVersion||'':''});
 if(info.unchanged===true){if(!dpa||info.version!==vault.dpaVersion)throw Error('Versión territorial local no coincide.');return;}
 if(!Number.isSafeInteger(info.size)||info.size<1||info.size>40*1024*1024||info.chunkSize!==3*1024*1024||typeof info.version!=='string'||!/^\d+-\d+$/.test(info.version)||!/^[a-f0-9]{64}$/.test(info.sha256))throw Error('Metadatos territoriales inválidos.');
 const bytes=new Uint8Array(info.size);
 for(let offset=0;offset<info.size;offset+=info.chunkSize){
  say('Descargando territorio… '+Math.round(offset/info.size*100)+'%');
  const r=await rpc(vault.config.api,'dpa_chunk',{token,version:info.version,offset});
  const n=Math.min(info.chunkSize,info.size-offset);
  if(r.version!==info.version||r.offset!==offset||r.length!==n||typeof r.data!=='string'||r.data.length!==Math.ceil(n/3)*4)throw Error('Fragmento territorial inválido.');
  const binary=atob(r.data);if(binary.length!==n)throw Error('Longitud de fragmento incorrecta.');
  for(let j=0;j<n;j++)bytes[offset+j]=binary.charCodeAt(j);
 }
 say('Verificando integridad territorial…');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==info.sha256)throw Error('No coincide la huella territorial; no se reemplazó el paquete.');
 const data=await parseDpa(new Blob([bytes]),true);
 // Persist first; if a later save fails, future preparation safely revalidates the version.
 await putDpa(key,data);dpa=data;vault.dpaVersion=info.version;await saveVault();
}
$('dpa').onchange=()=>task(async()=>{
 const file=$('dpa').files[0];if(!file)return;
 const data=await parseDpa(file,file.name.toLowerCase().endsWith('.gz'));
 await putDpa(key,data);dpa=data;delete vault.dpaVersion;await saveVault();$('dpa').value='';showDashboard();say('Paquete territorial local cifrado; el servidor verificará la asignación definitiva.');
});
$('new').onclick=()=>task(async()=>{
 if(connected()&&navigator.onLine){try{await checkVersion()}catch(e){say(e.message,true);if(!vault.versionPolicy)throw e;}}
 if(versionBlocked())throw Error('Actualiza la aplicación antes de comenzar una nueva evaluación.');
 if(!vault.events.some(e=>e.abierto!==false))throw Error('No hay eventos abiertos descargados.');
 if(!dpa)throw Error('Importa el paquete territorial oficial antes de iniciar.');
 const inicio=new Date().toISOString();current={id:crypto.randomUUID(),req:null,inicio,fechaInspeccion:inicio,evento:'',a:{},geo:null,fotos:[],clasConfirmada:false,status:'draft',v:'',versionApp:APP_BUILD,versionInstrumento:INSTRUMENT_VERSION};vault.records.push(current);step=0;await saveVault();show('editor');render();say('Evaluación local iniciada.');
});
function update(n,v){
 current.a[n]=v;
 if(n==='clas_eva'||M.f.some(q=>q.n===n&&q.list==='list_califi'))current.clasConfirmada=false;
 // Remove now-invisible answers and dependents, exactly in instrument order.
 for(const q of M.f)if(!visible_(q,current.a))delete current.a[q.n];
}
function field(q){
 const box=$el('div');box.className='field';
 if(q.type==='note'){box.append($el('p',q.label));return box}
 if(q.type==='geopoint'){box.append(geoControl());return box}
 if(q.type==='image'){box.append(photoControl());return box}
 const title=$el('label',q.label+(q.req?' *':''));title.htmlFor='f'+q.i;box.append(title);
 let el;
 if(q.type==='select_one'){el=$el('select');const opt=$el('option','Seleccione');opt.value='';el.append(opt);for(const [k,v] of Object.entries(M.opts[q.list]||{})){const o=$el('option',v);o.value=k;el.append(o)}el.value=current.a[q.n]||'';el.onchange=()=>{update(q.n,el.value);render()}}
 else if(q.type==='select_multiple'){el=$el('div');el.className='choices';el.setAttribute('role','group');el.setAttribute('aria-label',q.label);for(const [k,v] of Object.entries(M.opts[q.list]||{})){const l=$el('label'),i=$el('input');i.type='checkbox';i.value=k;i.checked=(current.a[q.n]||[]).includes(k);i.onchange=()=>{const values=[...el.querySelectorAll('input:checked')].map(x=>x.value);update(q.n,values);render()};l.append(i,$el('span',v));el.append(l)}}
 else {el=$el('input');el.type='text';if(q.type==='integer'||q.rx.includes('[0-9]'))el.inputMode='numeric';el.value=current.a[q.n]||'';if(q.len)el.maxLength=q.len;el.oninput=()=>update(q.n,el.value)}
 el.id='f'+q.i;box.append(el);if(q.hint)box.append($el('small',q.hint));return box;
}
function territory(p){
 if(!dpa)throw Error('Falta el paquete territorial.');
 const r=punto_(dpa,p.x,p.y,p.metodo==='GPS'?p.prec:0);if(p.metodo==='MANUAL')r.estado_dpa='REVISAR';
 return [r.dpa_despro,r.dpa_descan,r.dpa_despar,r.estado_dpa].join(' / ');
}
function geoControl(){
 const box=$el('div'),label=$el('strong','Ubicación WGS 84');box.append(label);
 const info=$el('p',current.geo?current.geo.x+', '+current.geo.y+' · '+(current.geo.ubicacionLocal||''):'Sin ubicación');box.append(info);
 const gps=$el('button','Capturar GPS (<15 m)');gps.onclick=()=>task(async()=>{
  if(!navigator.geolocation)throw Error('GPS no disponible en este dispositivo.');
  const p=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,()=>reject(Error('No se obtuvo ubicación. Verifica los permisos del dispositivo.')),{enableHighAccuracy:true,timeout:20000,maximumAge:0}));
  const {longitude:x,latitude:y,accuracy:prec,altitude:z}=p.coords;if(!Number.isFinite(prec)||prec<0||prec>=15)throw Error('Precisión GPS '+Math.round(prec)+' m. Intenta nuevamente hasta obtener menos de 15 m.');
  const g={x,y,prec,metodo:'GPS'};if(Number.isFinite(z))g.z=z;g.ubicacionLocal=territory(g);current.geo=g;render();say('Ubicación capturada.');
 });box.append(gps);
 const longitude=$el('input'),latitude=$el('input');longitude.type=latitude.type='text';longitude.inputMode=latitude.inputMode='decimal';longitude.placeholder='Longitud (ej. -79.9)';latitude.placeholder='Latitud (ej. -2.1)';longitude.setAttribute('aria-label','Longitud manual');latitude.setAttribute('aria-label','Latitud manual');longitude.value=current.geo?.x??'';latitude.value=current.geo?.y??'';
 const manual=$el('button','Confirmar coordenadas manuales (requiere revisión)');manual.className='secondary';manual.onclick=()=>task(async()=>{if(!longitude.value.trim()||!latitude.value.trim())throw Error('Ingrese ambas coordenadas.');const g={x:Number(longitude.value),y:Number(latitude.value),metodo:'MANUAL'};g.ubicacionLocal=territory(g);current.geo=g;render();say('Ubicación manual confirmada; requiere revisión territorial.')});box.append(longitude,latitude,manual);return box;
}
function photoControl(){
 const box=$el('div');box.append($el('strong','Evidencias: una o dos fotografías JPEG/PNG, hasta 5 MB cada una.'));
 for(const [i,p] of current.fotos.entries()){const image=$el('img');image.className='photo';image.alt='Fotografía '+(i+1);image.src='data:'+p.mime+';base64,'+p.data;const remove=$el('button','Quitar fotografía '+(i+1));remove.className='secondary';remove.onclick=()=>{current.fotos.splice(i,1);render()};box.append(image,remove)}
 if(current.fotos.length<2){const f=$el('input');f.type='file';f.accept='image/jpeg,image/png';f.setAttribute('capture','environment');f.multiple=true;f.onchange=()=>task(async()=>{const list=[...f.files];if(current.fotos.length+list.length>2)throw Error('Máximo dos fotografías.');const staged=[];for(const file of list){if(file.size>5000000||!['image/jpeg','image/png'].includes(file.type))throw Error('Use una fotografía JPEG o PNG de máximo 5 MB.');const arr=new Uint8Array(await file.arrayBuffer());const jpg=arr.length>=4&&arr[0]===255&&arr[1]===216&&arr[2]===255&&arr.at(-2)===255&&arr.at(-1)===217,png=arr.length>=8&&arr.slice(0,8).join(',')==='137,80,78,71,13,10,26,10';if(file.type==='image/jpeg'&&!jpg||file.type==='image/png'&&!png)throw Error('Contenido de imagen inválido.');const data=await new Promise((res,rej)=>{const reader=new FileReader();reader.onload=()=>res(String(reader.result).split(',')[1]);reader.onerror=()=>rej(reader.error);reader.readAsDataURL(file)});staged.push({data,mime:file.type,nombre:file.name})}current.fotos.push(...staged);render();say('Fotografías preparadas; guarda el borrador para conservarlas.')});box.append(f)}
 return box;
}
function render(){
 $('sectionTitle').textContent=step===M.sections.length?'Revisión y confirmación':M.sections[step];
 $('stepNumber').textContent=(step+1)+' / '+(M.sections.length+1);$('progress').max=M.sections.length+1;$('progress').value=step+1;
 $('started').textContent='Fecha y hora de inspección: '+new Date(current.fechaInspeccion).toLocaleString('es-EC')+' · Hora del dispositivo';
 const event=$('event');event.replaceChildren();const empty=$el('option','Seleccionar evento');empty.value='';event.append(empty);
 for(const e of vault.events){if(e.abierto===false&&e.id_evento!==current.evento)continue;const o=$el('option',e.nombre_evento+(e.abierto===false?' (cerrado)':''));o.value=e.id_evento;event.append(o)}event.value=current.evento;event.onchange=()=>{current.evento=event.value};
 const panel=$('fields');panel.replaceChildren();
 if(step===M.sections.length){
  const result=verificar_(M,current.a),calc=calcular_(M,{...result.a});const sem=semaforo_(calc);
  panel.append($el('p','Resultado numérico heredado: '+sem.total+'. Ponderaciones originales suman 160%; no sustituye la clasificación confirmada por el evaluador.'));const dl=$el('dl');dl.className='summary';
  for(const q of M.f)if(visible_(q,result.a)&&!['note','image','geopoint'].includes(q.type)){dl.append($el('dt',q.label),$el('dd',etiqueta_(q,result.a[q.n],M)||'—'))}
  panel.append(dl,$el('p','Ubicación: '+(current.geo?.ubicacionLocal||'pendiente')),$el('p','Fotografías: '+current.fotos.length));
  const confirm=$el('label'),check=$el('input');check.type='checkbox';check.id='confirmFinal';confirm.append(check,$el('span',' Confirmo la revisión de los datos y la clasificación.'));panel.append(confirm);
 }else {
  for(const q of M.f.filter(q=>q.section===step&&visible_(q,current.a)))panel.append(field(q));
  if(M.sections[step]==='Clasificación'){const calc=semaforo_(calcular_(M,{...verificar_(M,current.a,true).a}));panel.append($el('p','Puntaje heredado: '+calc.total+' · Respuestas de daño pendientes: '+calc.faltan+'. No equivale a una decisión de habitabilidad validada.'));const l=$el('label'),c=$el('input');c.type='checkbox';c.checked=current.clasConfirmada;c.onchange=()=>current.clasConfirmada=c.checked&&Object.hasOwn(M.opts.list_clas_eva,current.a.clas_eva||'');l.append(c,$el('span',' Confirmo expresamente la clasificación seleccionada.'));panel.append(l)}
 }
 $('back').disabled=step===0;$('next').textContent=step===M.sections.length?'Guardar como pendiente':'Siguiente';
}
function validateFinal(){
 if(!vault.events.some(e=>e.id_evento===current.evento&&e.abierto!==false))throw Error('Seleccione un evento abierto descargado.');
 const {a,errors}=verificar_(M,current.a);if(errors.length){step=errors[0].s;render();throw Error(errors[0].msg)}
 if(!current.geo)throw Error('Falta la ubicación.');territory(current.geo);
 if(current.fotos.length<1||current.fotos.length>2)throw Error('Adjunte una o dos fotografías.');
 if(!current.clasConfirmada||!Object.hasOwn(M.opts.list_clas_eva,a.clas_eva||''))throw Error('Confirma la clasificación en su sección.');
 if(!$('confirmFinal')?.checked)throw Error('Confirma la revisión final.');
 return a;
}
$('back').onclick=()=>task(async()=>{await saveVault();if(step>0)step--;render()});
$('next').onclick=()=>task(async()=>{
 if(!current.evento)throw Error('Selecciona un evento.');
 if(step<M.sections.length){const result=verificar_(M,current.a);const err=result.errors.find(e=>e.s===step);if(err)throw Error(err.msg);await saveVault();step++;render();window.scrollTo({top:0,behavior:'instant'});return}
 if(versionBlocked())throw Error('Actualiza la aplicación antes de finalizar. Guarda el borrador.');
 const a=validateFinal(),geo={...current.geo};delete geo.ubicacionLocal;
 // Freeze the exact payload for retries. Server idempotency depends on identical content and req.
 current.req=crypto.randomUUID();current.payload={id:current.id,req:current.req,v:current.v,inicio:current.inicio,fechaInspeccion:current.fechaInspeccion,evento:current.evento,a,geo,fotos:structuredClone(current.fotos),borrador:false,acepto:true,clasConfirmada:true};
 current.status='pending';try{await saveVault()}catch(e){current.status='draft';delete current.payload;current.req=null;throw e}
 current=null;showDashboard();say('Evaluación guardada y pendiente. No se ha enviado al servidor.');
});
$('save').onclick=()=>task(async()=>{await saveVault();current=null;showDashboard();say('Borrador cifrado guardado.')});
$('sync').onclick=()=>task(async()=>{
 if(!ENABLE_UPLOAD)throw Error('Recepción deshabilitada en esta versión de desarrollo. Los registros continúan cifrados y pendientes.');
 if(!connected()||!navigator.onLine)throw Error('Se requiere conexión y sesión institucional activa.');ensureBound();
 const ping=await checkVersion();if(versionBlocked())throw Error('Actualización obligatoria. Los pendientes se conservan.');if(ping.recepcion!==true)throw Error('El servidor no admite recepción.');
 for(const item of vault.records.filter(r=>r.status==='pending')){
  try{const result=await rpc(vault.config.api,'guardar',{token,registro:item.payload,versionApp:APP_BUILD,versionInstrumento:item.versionInstrumento||INSTRUMENT_VERSION});if(result.id!==item.id||result.estado!=='RECIBIDO'||!result.codigo)throw Error('Respuesta de recepción no reconocida.');item.receipt=result;item.status='sent';delete item.lastError;await saveVault()}
  catch(e){item.lastError=e.message;await saveVault();break}
 }showDashboard();say('Sincronización finalizada. Revisa el estado de cada registro.');
});
let swRegistration=null;
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(r=>{swRegistration=r}).catch(()=>say('El navegador no pudo habilitar el uso offline.',true));
$('versionUpdate').onclick=()=>task(async()=>{
 if(!navigator.onLine)throw Error('Conecta a internet para actualizar. Los datos locales se conservan.');
 if(vault)await saveVault();
 if(!swRegistration){location.reload();return;}
 say('Buscando una versión nueva…');
 await swRegistration.update();
 const waiting=swRegistration.waiting;
 if(waiting){
  navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
  waiting.postMessage({type:'ATC45_SKIP_WAITING'});
  setTimeout(()=>location.reload(),8000);return;
 }
 if(swRegistration.installing){
  const worker=swRegistration.installing;
  await new Promise(resolve=>{const t=setTimeout(resolve,10000);worker.addEventListener('statechange',()=>{if(['installed','activated','redundant'].includes(worker.state)){clearTimeout(t);resolve()}})});
  if(swRegistration.waiting){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});swRegistration.waiting.postMessage({type:'ATC45_SKIP_WAITING'});setTimeout(()=>location.reload(),8000);return;}
 }
 location.reload();
});
addEventListener('online',()=>{if(vault&&connected()&&!busy&&!$('dashboard').hidden)task(async()=>{await checkVersion();showDashboard();if(versionBlocked())say('Actualización obligatoria. Los datos locales se conservan.',true)})});

(async()=>{try{$('createVault').hidden=!!(await get('salt'));}catch(e){say('No se pudo abrir el almacenamiento local. '+e.message,true)}})();
