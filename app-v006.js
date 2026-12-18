import {MODELO as M} from './modelo.js';
import {ENDPOINTS} from './config.js';
import {visible_,verificar_,calcular_,semaforo_,etiqueta_,punto_} from './instrumento.js';
import {get,createVault,unlockVault,persist,putDpa,getDpa} from './vault.js';
import {endpoint,preparar,rpc,PROTOCOLO} from './transport.js';

// Temporary controlled pilot: an explicit individual send AND server PWA_RECEPCION=SI are required.
// Never send records in the background during this test. No real data.
const ENABLE_UPLOAD=true, PILOT_MANUAL_SYNC=true;
const APP_BUILD=6, INSTRUMENT_VERSION='0.2';
const $=id=>document.getElementById(id), $el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
let token='',prueba='',user=null,key=null,vault=null,dpa=null,current=null,step=0,busy=false,sessionExp=0,persistQueue=Promise.resolve();
let hasVault=false,authChallenge='',authUntil=0,installPrompt=null,authChannel=null,callbackMode=false,offlineShellReady=false,serverReception=false;
let statusTimer=null,activeFieldError=null,draftTimer=null;
function say(message,error=false){clearTimeout(statusTimer);$('status').textContent=message;$('status').classList.toggle('error',error);if(message&&!error)statusTimer=setTimeout(()=>{$('status').textContent=''},7000)}
function clearStatus(){say('')}
function clearFieldError(){
 if(activeFieldError){const el=$(activeFieldError.id);if(el){el.classList.remove('invalid-field');const old=el.querySelector('.field-error');if(old)old.remove();for(const c of el.querySelectorAll('[aria-invalid="true"]')){c.removeAttribute('aria-invalid');c.removeAttribute('aria-describedby')}}}
 activeFieldError=null;
}
function displayFieldError(error,focus=false){
 const el=$(error.id);if(!el){say(error.message,true);return}
 el.classList.add('invalid-field');let msg=el.querySelector('.field-error');
 if(!msg){msg=$el('p');msg.className='field-error';msg.id='error-'+error.id;msg.setAttribute('role','alert');el.append(msg)}
 msg.textContent=error.message;
 const controls=el.querySelectorAll('input,select,textarea,button');for(const c of controls){c.setAttribute('aria-invalid','true');c.setAttribute('aria-describedby',msg.id)}
 if(focus){el.scrollIntoView({block:'center',behavior:'smooth'});const first=el.querySelector('input,select,textarea,button');try{first?.focus({preventScroll:true})}catch{}}
}
function fieldFail(id,message,section=step,kind='field'){
 clearFieldError();clearStatus();if(section!==step){step=section;render();scheduleDraftSave()}
 const error={id,message,kind};activeFieldError=error;displayFieldError(error,true);return false;
}
function failQuestion(e){const q=M.f.find(x=>x.i===e.i);const message=q&&e.msg.startsWith(q.label+' • ')?e.msg.slice(q.label.length+3):e.msg;return fieldFail('field-'+e.i,message,e.s,'question')}
function recheckFieldError(){
 if(!activeFieldError||!current)return;
 const e=activeFieldError;let valid=false;
 if(e.kind==='question'){const q=M.f.find(x=>'field-'+x.i===e.id);valid=!q||!visible_(q,current.a)||!verificar_(M,current.a).errors.some(x=>x.i===q.i)}
 else if(e.kind==='event')valid=vault.events.some(x=>x.id_evento===current.evento&&x.abierto!==false);
 else if(e.kind==='geo')valid=false;
 else if(e.kind==='photo')valid=false;
 else if(e.kind==='classification')valid=current.clasConfirmada===true;
 else if(e.kind==='confirm')valid=$('confirmFinal')?.checked===true;
 if(valid)clearFieldError();else displayFieldError(e,false)
}
function scheduleDraftSave(){
 if(!vault||!current||current.status!=='draft')return;
 current.uiStep=step;clearTimeout(draftTimer);
 $('draftStatus').textContent='Guardando…';
 draftTimer=setTimeout(()=>{draftTimer=null;flushDraft().catch(e=>{$('draftStatus').textContent='No se pudo guardar. Reintenta antes de salir.';say(e.message,true)})},700);
}
async function flushDraft(){
 clearTimeout(draftTimer);draftTimer=null;
 if(!vault||!current||current.status!=='draft')return;
 const id=current.id;current.uiStep=step;await saveVault();
 if(current?.id===id&&!draftTimer)$('draftStatus').textContent='Borrador guardado';
}
function currentStep(r){return Number.isInteger(r.uiStep)?Math.min(Math.max(r.uiStep,0),M.sections.length):0}
function subSection(type){const q=M.f.find(x=>x.type===type);return q?.section??step}
function subId(type){const q=M.f.find(x=>x.type===type);return q?'field-'+q.i:'editor'}

function show(view){if($(view).hidden)clearStatus();if(view!=='editor')clearFieldError();for(const id of ['access','dashboard','editor'])$(id).hidden=id!==view;window.scrollTo({top:0,behavior:'instant'})}
function connected(){return !!token&&Date.now()<sessionExp}
function versionBlocked(){return !!vault&&((vault.versionPolicy?.minima||0)>APP_BUILD||!!vault.versionPolicy?.instrumento&&vault.versionPolicy.instrumento!==INSTRUMENT_VERSION)}
function network(){const el=$('network');el.textContent=navigator.onLine?'Red disponible':'Sin señal · Trabajo local';}
addEventListener('online',network);addEventListener('offline',network);network();
function enableControls(){for(const b of document.querySelectorAll('button'))b.disabled=busy; $('back').disabled=busy||step===0;if(vault){$('new').disabled=busy||versionBlocked()||vault.accessBlocked===true||!installedApp()||!dpa||!vault.events.some(e=>e.abierto!==false);$('sync').disabled=busy||versionBlocked()||vault.accessBlocked===true||!connected()||!navigator.onLine||!ENABLE_UPLOAD||!serverReception;for(const b of $('records').querySelectorAll('button[data-send]'))b.disabled=busy||versionBlocked()||vault.accessBlocked===true||!connected()||!navigator.onLine||!ENABLE_UPLOAD||!serverReception;for(const b of $('records').querySelectorAll('button[data-draft]'))b.disabled=busy||versionBlocked()||vault.accessBlocked===true}}
async function task(fn){if(busy)return;clearStatus();busy=true;enableControls();try{await fn()}catch(e){say(e?.message||'No se completó la operación.',true)}finally{busy=false;lastActivity=Date.now();enableControls()}}
function config(){return {api:endpoint(ENDPOINTS.api).href,login:endpoint(ENDPOINTS.login).href}}
$('api').value=ENDPOINTS.api;$('login').value=ENDPOINTS.login;
function ensureAccount(u){if(!u||typeof u.m!=='string'||!u.m.toLowerCase().endsWith('@gestionderiesgos.gob.ec')||!['EVALUADOR','ADMIN'].includes(u.rol))throw Error('Cuenta institucional no autorizada.');}
function ensureBound(){if(vault&&(!user||vault.owner!==user.m))throw Error('El dispositivo pertenece a otra cuenta. No se pueden enviar sus registros.')}
function saveVault(){
 if(!key||!vault)return Promise.reject(Error('Almacenamiento bloqueado.'));
 const k=key,snapshot=structuredClone(vault);
 const pending=persistQueue.catch(()=>{}).then(()=>persist(k,snapshot));persistQueue=pending;return pending;
}
const hex64=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const AUTH_CHANNEL='atc45-auth-return-v1';
function phase(name){if(name!=='local'){$('showPass').checked=false;$('pass').type='password'}show('access');for(const n of ['install','welcome','auth','local','return','preparing'])$(n+'Phase').hidden=n!==name}
function installedApp(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function accessHome(){
 if(vault){showDashboard();return}
 if(hasVault){phase('local');$('localEyebrow').textContent='Acceso seguro';$('localTitle').textContent='Desbloquea tu aplicación';$('localIntro').textContent='Tus datos de campo están protegidos en este dispositivo.';$('passHint').textContent='Usa tu contraseña local, no la de Google.';$('createVault').hidden=true;$('unlock').hidden=false;}
 else if(installedApp())phase('welcome');else{phase('install');installHints()}
}
function setupLocal(){
 phase('local');$('localEyebrow').textContent='Configuración única';$('localTitle').textContent='Protege tus evaluaciones';
 $('localIntro').textContent='Cuenta verificada: '+user.m;
 $('passHint').textContent='Crea una contraseña local de al menos 12 caracteres. Guárdala de forma segura: si la pierdes, no podremos recuperar los borradores de este dispositivo.';
 $('createVault').hidden=false;$('unlock').hidden=true;$('pass').focus();
}
function installHints(){
 const installed=installedApp();
 const hint=$('installHelp');
 if(installed){hint.hidden=true;$('install').hidden=true;return}hint.hidden=false;$('backRecovery').hidden=!vault;
 if(installPrompt){hint.textContent='Pulsa Instalar ATC-45 y confirma la instalación.';$('install').hidden=false;return;}$('install').hidden=true;
 if(/iPhone|iPad|iPod/i.test(navigator.userAgent)){hint.hidden=false;hint.textContent='Para instalar: abre en Safari, toca Compartir y Añadir a pantalla de inicio.'}
 else if(/Android/i.test(navigator.userAgent)){hint.textContent='Abre este enlace en Chrome (no en Gmail), toca ⋮ y selecciona Instalar aplicación o Añadir a pantalla de inicio.'}else hint.textContent='Abre el enlace en un navegador compatible con la instalación de aplicaciones web.'
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installHints()});
addEventListener('appinstalled',()=>{installPrompt=null;$('install').hidden=true;$('installHelp').textContent='Instalación completada. Abre ATC-45 desde su icono.'});
$('install').onclick=()=>task(async()=>{if(!installPrompt)return;const p=installPrompt;installPrompt=null;await p.prompt();const result=await p.userChoice;if(result.outcome==='accepted'){$('install').hidden=true;$('installHelp').textContent='Abre ATC-45 desde su icono en la pantalla de inicio.'}else installHints()});
$('installRecovery').onclick=()=>{phase('install');installHints();$('installAfter').textContent='Instala y abre ATC-45 desde su icono. Conserva los registros anteriores hasta comprobar su recepción.'};
$('backRecovery').onclick=()=>{if(vault)showDashboard()};
$('copyInstall').onclick=()=>task(async()=>{const link=new URL('./',location.href).href;try{await navigator.clipboard.writeText(link);say('Enlace copiado. Abre Chrome o Safari y pégalo en la barra de direcciones.')}catch{$('installLink').hidden=false;$('installLink').value=link;$('installLink').focus();$('installLink').select();say('Copia el enlace seleccionado y ábrelo en Chrome o Safari.')}});

function resetAuth(){prueba='';authChallenge='';authUntil=0;$('code').value='';$('openLogin').hidden=true;$('codeFallback').open=false}
function launchAuth(){
 if(busy)return;if(!installedApp()&&!vault){phase('install');installHints();return}if(!navigator.onLine){say('Conéctate a Internet para verificar tu cuenta.',true);return}
 // Open synchronously from the tap; keep the app alive. Never send proof to Google.
 let popup=null;try{popup=window.open('about:blank','_blank');if(popup)popup.opener=null}catch{}
 task(async()=>{
  try{
   resetAuth();const c=config();if(vault&&(c.api!==vault.config.api||c.login!==vault.config.login))throw Error('Configuración local incompatible.');
   const r=await preparar(c.login);prueba=r.prueba;authChallenge=new URL(r.url).searchParams.get('challenge');authUntil=Date.now()+5*60*1000;
   const url=new URL(r.url);url.searchParams.set('retorno','1');$('openLogin').href=url.href;$('openLogin').hidden=false;
   phase('auth');say('');
   if(popup){try{popup.location.replace(url.href);$('openLogin').textContent='Volver a abrir acceso institucional'}catch{try{popup.close()}catch{}}}
  }catch(e){try{popup?.close()}catch{};throw e}
 });
}
$('prepare').onclick=launchAuth;
$('cancelAuth').onclick=()=>{resetAuth();accessHome();say('')};
function storeSession(){
 if(!vault)return;
 if(connected()&&user?.m===vault.owner)vault.session={token,exp:sessionExp,usuario:{m:user.m,rol:user.rol}};
 else delete vault.session;
}
function restoreSession(){
 const x=vault?.session;if(!x)return false;
 try{ensureAccount(x.usuario);if(x.usuario.m!==vault.owner||!hex64(x.token)||!Number.isFinite(x.exp)||x.exp<=Date.now())throw Error('Sesión vencida');
  token=x.token;user=x.usuario;sessionExp=x.exp;return true;
 }catch{delete vault.session;return false}
}
async function exchangeCode(codigo,challenge){
 if(!prueba||Date.now()>authUntil)throw Error('La autorización venció. Regresa e inicia nuevamente.');
 if(!hex64(codigo)||challenge&&challenge!==authChallenge)throw Error('Código de autorización inválido.');
 const c=config(),expected=authChallenge;
 if(vault&&(c.api!==vault.config.api||c.login!==vault.config.login))throw Error('Configuración local incompatible.');
 const r=await rpc(c.api,'canjear',{codigo,prueba});ensureAccount(r.usuario);
 if(vault&&vault.owner!==r.usuario.m)throw Error('Esta cuenta no corresponde al dispositivo. Usa la cuenta vinculada.');
 if(!hex64(r.token)||!Number.isFinite(r.exp)||r.exp<=Date.now())throw Error('Sesión inválida.');
 user=r.usuario;token=r.token;sessionExp=r.exp;resetAuth();
 // Notify only the explicitly confirmed return tab; never broadcast the session token.
 authChannel?.postMessage({type:'accepted',challenge:expected});
 say('Cuenta verificada.');
 if(vault){delete vault.accessBlocked;storeSession();await saveVault();showDashboard();await prepareFieldData();}
 else if(hasVault){accessHome();}
 else setupLocal();
}
$('exchange').onclick=()=>task(()=>exchangeCode($('code').value.trim().toLowerCase()));
$('code').addEventListener('input',()=>{const code=$('code').value.trim().toLowerCase();if(hex64(code)&&!busy)task(()=>exchangeCode(code))});
try{authChannel=new BroadcastChannel(AUTH_CHANNEL)}catch{}
if(authChannel)authChannel.onmessage=e=>{
 const m=e.data;if(!callbackMode&&m?.type==='return'&&hex64(m.codigo)&&m.challenge===authChallenge&&prueba&&!busy&&Date.now()<authUntil)task(()=>exchangeCode(m.codigo,m.challenge))
};
function handleReturn(){
 const params=new URLSearchParams(location.hash.slice(1));const codigo=params.get('atc45'),challenge=params.get('challenge');
 if(!params.has('atc45'))return false;
 // Strip secrets from browser history immediately. Fragments are not sent in HTTP requests.
 history.replaceState(null,'',location.pathname+location.search);
 callbackMode=true;phase('return');$('returnCode').value=hex64(codigo)?codigo:'';
 if(!hex64(codigo)||!hex64(challenge)){$('returnTitle').textContent='Autorización inválida';$('returnInfo').textContent='Regresa a ATC-45 e inicia de nuevo.';return true}
 let done=false;const send=()=>authChannel?.postMessage({type:'return',codigo,challenge});
 if(authChannel){authChannel.onmessage=e=>{if(e.data?.type==='accepted'&&e.data.challenge===challenge){done=true;clearInterval(timer);$('returnCode').value='';$('returnFallback').hidden=true;$('returnTitle').textContent='Cuenta verificada';$('returnInfo').textContent='Ya puedes regresar a ATC-45.';try{window.close()}catch{}}}}
 send();const timer=setInterval(send,700);setTimeout(()=>{clearInterval(timer);if(!done){$('returnTitle').textContent='Regresa a ATC-45';$('returnInfo').textContent='Este navegador no pudo regresar automáticamente. Copia el código y pégalo en la aplicación original.';$('returnFallback').hidden=false}},5500);
 $('copyReturn').onclick=()=>task(async()=>{try{await navigator.clipboard.writeText($('returnCode').value);say('Código copiado. Regresa a ATC-45.')}catch{$('returnCode').focus();$('returnCode').select();say('Selecciona y copia el código.')}});
 return true;
}
$('createVault').onclick=()=>task(async()=>{
 if(!installedApp())throw Error('Instala y abre ATC-45 desde su icono.');
 if(!connected())throw Error('Primero verifica tu cuenta institucional.');
 ensureAccount(user);const c=config();vault={owner:user.m,config:c,events:[],records:[],eventUpdated:null};storeSession();
 try{key=await createVault($('pass').value,vault);hasVault=true}catch(e){vault=null;throw e}finally{$('pass').value=''}
 phase('preparing');await prepareFieldData();
});
$('unlock').onclick=()=>task(async()=>{
 let result;try{result=await unlockVault($('pass').value)}finally{$('pass').value=''}
 if(user&&result.value.owner!==user.m)throw Error('La cuenta no corresponde al dispositivo.');
 const fixed=config();if(result.value.config.api!==fixed.api||result.value.config.login!==fixed.login)throw Error('Configuración local incompatible; consulta al administrador.');
 key=result.key;vault=result.value;dpa=await getDpa(key);
 if(connected()&&user?.m===vault.owner)storeSession();else restoreSession();
 if(vault.session&& !connected())delete vault.session;
 await saveVault();
 if(navigator.onLine){phase('preparing');await prepareFieldData();}
 else{showDashboard();say(dpa&&vault.events.some(e=>e.abierto!==false)?'Listo para trabajar.':'Conéctate a Internet para descargar los datos de campo.');}
});
$('showPass').onchange=()=>{$('pass').type=$('showPass').checked?'text':'password'};
$('pass').addEventListener('input',()=>clearStatus());
$('pass').addEventListener('keydown',e=>{if(e.key==='Enter'&&!busy){e.preventDefault();($('createVault').hidden?$('unlock'):$('createVault')).click()}});
function showDashboard(){
 show('dashboard');renderVersionNotice();$('who').textContent=vault.owner;
 const ready=!!dpa&&vault.events.some(e=>e.abierto!==false),blocked=versionBlocked()||vault.accessBlocked===true;
 $('readyBadge').textContent=vault.accessBlocked?'Acceso suspendido · Registros protegidos':versionBlocked()?'Actualización requerida':ready?(navigator.onLine?'Listo para evaluar':'Listo para evaluar · Sin señal'):'Preparación de datos pendiente';
 $('readyBadge').classList.toggle('warn',!ready||blocked);
 if(ready&&!blocked&&!offlineShellReady){$('readyBadge').textContent+=' · Apertura offline aún no verificada';$('readyBadge').classList.toggle('warn',true)}
 for(const [id,st] of [['draftCount','draft'],['pendingCount','pending'],['sentCount','sent']])$(id).textContent=vault.records.filter(r=>r.status===st).length;
 const pending=vault.records.some(r=>r.status==='pending');
 $('new').hidden=!installedApp();$('browserRecovery').hidden=installedApp();
 $('sync').hidden=true;
 $('syncInfo').textContent=pending?(!navigator.onLine?'Registros protegidos. Conéctate para enviarlos.':!connected()?'Verifica tu cuenta para enviar.':!serverReception?'Recepción del piloto cerrada. Consulta al administrador o actualiza los datos.':'Recepción de prueba habilitada. Envía individualmente solo la ficha ficticia.'):'';
  $('eventCount').textContent=vault.events.length+' eventos descargados'+(vault.eventUpdated?' · '+new Date(vault.eventUpdated).toLocaleString('es-EC'):'');
 $('dpaStatus').textContent=dpa?'Territorio preparado · '+dpa.length+' componentes':'Territorio pendiente de descargar.';
 $('new').disabled=busy||versionBlocked()||vault.accessBlocked===true||!installedApp()||!dpa||!vault.events.some(e=>e.abierto!==false);
 const parent=$('records');parent.replaceChildren();
 if(navigator.onLine&&(!connected()||vault.accessBlocked)){const b=$el('button','Verificar cuenta institucional');b.className='secondary';b.onclick=launchAuth;parent.append(b)}
 if(!vault.records.length)parent.append($el('p','No hay evaluaciones locales.'));
 for(const r of vault.records){const card=$el('div');card.className='record';const event=vault.events.find(x=>x.id_evento===r.evento);card.append($el('strong',event?.nombre_evento||'Evento guardado'),$el('p',({draft:'Borrador local',pending:'Pendiente de sincronización',sent:'Recibida por el servidor'})[r.status]||r.status),$el('p',r.receipt?.codigo||'ID local: '+r.id.slice(0,8)), $el('p',new Date(r.inicio).toLocaleString('es-EC')));if(r.lastError)card.append($el('p','Último intento: '+r.lastError));if(r.status==='draft'){const b=$el('button','Continuar evaluación');b.dataset.draft='1';b.disabled=versionBlocked()||vault.accessBlocked===true;b.onclick=()=>{if(versionBlocked()||vault.accessBlocked)return say('Actualiza la aplicación. El borrador se conserva.',true);current=r;step=currentStep(r);clearFieldError();show('editor');render();$('draftStatus').textContent='Borrador recuperado'};card.append(b)}if(r.status==='pending'){const b=$el('button','Enviar ficha de prueba');b.dataset.send='1';b.disabled=busy||!serverReception||!connected()||!navigator.onLine||versionBlocked()||vault.accessBlocked===true;b.onclick=()=>{if(!confirm('¿Confirmas que esta evaluación contiene únicamente datos ficticios y deseas enviarla a la base piloto?'))return;task(()=>synchronize(r.id))};card.append(b)}parent.append(card)}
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
 serverReception=false;const r=await rpc(vault.config.api,'ping');const p=r.version;
 if(r.protocolo!==PROTOCOLO||!p||!Number.isSafeInteger(p.vigente)||!Number.isSafeInteger(p.minima)||p.minima<1||p.minima>p.vigente||typeof p.instrumento!=='string')throw Error('Política de versiones aún no disponible. Se conserva la última política conocida.');
 serverReception=r.recepcion===true;vault.versionPolicy={vigente:p.vigente,minima:p.minima,instrumento:p.instrumento,mensaje:String(p.mensaje||'').slice(0,240),comprobadaEn:new Date().toISOString()};
 await saveVault();renderVersionNotice();return r;
}
async function prepareFieldData(){
 if(!navigator.onLine){showDashboard();return}
 say('Comprobando actualizaciones y preparando datos…');const issues=[];
 try{await checkVersion()}catch(e){if(e.message==='PWA_DESHABILITADA'){vault.accessBlocked=true;token='';user=null;sessionExp=0;storeSession();await saveVault();showDashboard();say('Acceso temporalmente deshabilitado por el administrador.',true);return;}issues.push('Actualización: '+e.message)}
 if(versionBlocked()){showDashboard();say('Actualización obligatoria. Tus borradores están protegidos.',true);return}
 if(!connected()){showDashboard();say('Verifica tu cuenta para actualizar datos de campo. Los datos guardados se conservan.',false);return}
 ensureBound();
 try{await refreshEvents();delete vault.accessBlocked;await saveVault()}catch(e){
  if(e.message==='CUENTA_NO_AUTORIZADA'||e.message==='PWA_DESHABILITADA'||e.message==='Cuenta incompatible.'){
   vault.accessBlocked=true;token='';user=null;sessionExp=0;storeSession();await saveVault();showDashboard();say('Tu cuenta ya no está autorizada. Consulta al administrador. Los registros locales se conservan.',true);return;
  }
  if(['SESION_CADUCADA','SESION_REQUERIDA'].includes(e.message)){
   token='';user=null;sessionExp=0;storeSession();await saveVault();showDashboard();say('Tu sesión venció. Verifica tu cuenta para actualizar o sincronizar.',true);return;
  }
  issues.push('Eventos: '+e.message)
 }
 try{await refreshDpa()}catch(e){
  if(e.message==='CUENTA_NO_AUTORIZADA'||e.message==='PWA_DESHABILITADA'){vault.accessBlocked=true;token='';user=null;sessionExp=0;storeSession();await saveVault();showDashboard();say('Acceso suspendido. Los datos se conservan.',true);return;}
  if(['SESION_CADUCADA','SESION_REQUERIDA'].includes(e.message)){token='';user=null;sessionExp=0;storeSession();await saveVault();showDashboard();say('Verifica tu cuenta para completar la preparación.',true);return;}
  issues.push('Territorio: '+e.message)
 }
 showDashboard();const ready=!!dpa&&vault.events.some(e=>e.abierto!==false);
 say((ready?'Datos de campo preparados.':'No hay eventos abiertos o falta descargar el territorio.')+(issues.length?'\n'+issues.join('\n')+'\nLos datos anteriores se conservan.':''),!ready);
 if(ENABLE_UPLOAD&&!PILOT_MANUAL_SYNC&&ready&&connected()&&!vault.accessBlocked&&vault.records.some(r=>r.status==='pending'))await synchronize();
}
$('refresh').onclick=()=>task(prepareFieldData);
$('signout').onclick=()=>task(async()=>{
 let revoked=false;try{if(connected()&&vault&&navigator.onLine){await rpc(vault.config.api,'salir',{token});revoked=true}}finally{token='';user=null;sessionExp=0;storeSession();await saveVault();await lockVault();say(revoked?'Sesión cerrada. Los datos se conservan cifrados.':'Sesión local cerrada. Los datos se conservan cifrados; la sesión remota expira según su plazo.')}
});
async function lockVault(){
 await flushDraft();storeSession();await saveVault();key=null;vault=null;dpa=null;current=null;token='';user=null;sessionExp=0;resetAuth();
 $('fields').replaceChildren();$('records').replaceChildren();$('event').replaceChildren();$('who').textContent='';$('started').textContent='';$('pass').value='';accessHome();say('');
}
$('lock').onclick=()=>task(lockVault);
let lastActivity=Date.now();
for(const name of ['pointerdown','touchstart','touchmove','scroll','keydown','input','change'])addEventListener(name,()=>lastActivity=Date.now(),{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&vault&&current)flushDraft().catch(()=>{$('draftStatus').textContent='No se pudo guardar. Reintenta antes de salir.'})});
setInterval(()=>{const editing=!!current&&!$('editor').hidden,limit=(editing?30:10)*60*1000;if(vault&&!busy&&Date.now()-lastActivity>limit)task(lockVault)},30000);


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
 if(!installedApp())throw Error('Para nuevas evaluaciones, instala ATC-45 y ábrela desde su icono.');
 if(connected()&&navigator.onLine){try{await checkVersion()}catch(e){say(e.message,true);if(!vault.versionPolicy)throw e;}}
 if(vault.accessBlocked)throw Error('Tu acceso está suspendido. Consulta al administrador.');
 if(versionBlocked())throw Error('Actualiza la aplicación antes de comenzar una nueva evaluación.');
 if(!vault.events.some(e=>e.abierto!==false))throw Error('No hay eventos abiertos descargados.');
 if(!dpa)throw Error('Importa el paquete territorial oficial antes de iniciar.');
 const inicio=new Date().toISOString();current={id:crypto.randomUUID(),req:null,inicio,fechaInspeccion:inicio,evento:'',a:{},geo:null,fotos:[],clasConfirmada:false,status:'draft',v:'',versionApp:APP_BUILD,versionInstrumento:INSTRUMENT_VERSION};vault.records.push(current);step=0;current.uiStep=0;await flushDraft();show('editor');render();$('draftStatus').textContent='Borrador guardado';
});
function update(n,v){
 current.a[n]=v;
 if(n==='clas_eva'||M.f.some(q=>q.n===n&&q.list==='list_califi'))current.clasConfirmada=false;
 // Remove now-invisible answers and dependents, exactly in instrument order.
 for(const q of M.f)if(!visible_(q,current.a))delete current.a[q.n];
 scheduleDraftSave();recheckFieldError();
}
function field(q){
 const box=$el('div');box.className='field';box.id='field-'+q.i;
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
 const gps=$el('button','Capturar GPS (<15 m)');gps.onclick=()=>task(async()=>{try{
  if(!navigator.geolocation)throw Error('GPS no disponible en este dispositivo.');
  const p=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,()=>reject(Error('No se obtuvo ubicación. Verifica los permisos del dispositivo.')),{enableHighAccuracy:true,timeout:20000,maximumAge:0}));
  const {longitude:x,latitude:y,accuracy:prec,altitude:z}=p.coords;if(!Number.isFinite(prec)||prec<0||prec>=15)throw Error('Precisión GPS '+Math.round(prec)+' m. Intenta nuevamente hasta obtener menos de 15 m.');
  const g={x,y,prec,metodo:'GPS'};if(Number.isFinite(z))g.z=z;g.ubicacionLocal=territory(g);current.geo=g;await flushDraft();if(activeFieldError?.kind==='geo')clearFieldError();render();}catch(e){fieldFail(subId('geopoint'),e.message,step,'geo')}
 });box.append(gps);
 const longitude=$el('input'),latitude=$el('input');longitude.type=latitude.type='text';longitude.inputMode=latitude.inputMode='decimal';longitude.placeholder='Longitud (ej. -79.9)';latitude.placeholder='Latitud (ej. -2.1)';longitude.setAttribute('aria-label','Longitud manual');latitude.setAttribute('aria-label','Latitud manual');longitude.value=current.geo?.x??'';latitude.value=current.geo?.y??'';
 const manual=$el('button','Confirmar coordenadas manuales (requiere revisión)');manual.className='secondary';manual.onclick=()=>task(async()=>{try{if(!longitude.value.trim()||!latitude.value.trim())throw Error('Ingrese ambas coordenadas.');const g={x:Number(longitude.value),y:Number(latitude.value),metodo:'MANUAL'};g.ubicacionLocal=territory(g);current.geo=g;await flushDraft();if(activeFieldError?.kind==='geo')clearFieldError();render();}catch(e){fieldFail(subId('geopoint'),e.message,step,'geo')}});box.append(longitude,latitude,manual);return box;
}
function photoControl(){
 const box=$el('div');box.append($el('strong','Evidencias: una o dos fotografías JPEG/PNG, hasta 5 MB cada una.'));
 for(const [i,p] of current.fotos.entries()){const image=$el('img');image.className='photo';image.alt='Fotografía '+(i+1);image.src='data:'+p.mime+';base64,'+p.data;const remove=$el('button','Quitar fotografía '+(i+1));remove.className='secondary';remove.onclick=()=>{current.fotos.splice(i,1);scheduleDraftSave();recheckFieldError();render()};box.append(image,remove)}
 if(current.fotos.length<2){const f=$el('input');f.type='file';f.accept='image/jpeg,image/png';f.setAttribute('capture','environment');f.multiple=true;f.onchange=()=>task(async()=>{try{const list=[...f.files];if(current.fotos.length+list.length>2)throw Error('Máximo dos fotografías.');const staged=[];for(const file of list){if(file.size>5000000||!['image/jpeg','image/png'].includes(file.type))throw Error('Use una fotografía JPEG o PNG de máximo 5 MB.');const arr=new Uint8Array(await file.arrayBuffer());const jpg=arr.length>=4&&arr[0]===255&&arr[1]===216&&arr[2]===255&&arr.at(-2)===255&&arr.at(-1)===217,png=arr.length>=8&&arr.slice(0,8).join(',')==='137,80,78,71,13,10,26,10';if(file.type==='image/jpeg'&&!jpg||file.type==='image/png'&&!png)throw Error('Contenido de imagen inválido.');const data=await new Promise((res,rej)=>{const reader=new FileReader();reader.onload=()=>res(String(reader.result).split(',')[1]);reader.onerror=()=>rej(reader.error);reader.readAsDataURL(file)});staged.push({data,mime:file.type,nombre:file.name})}current.fotos.push(...staged);await flushDraft();if(activeFieldError?.kind==='photo')clearFieldError();render();}catch(e){fieldFail(subId('image'),e.message,step,'photo')}});box.append(f)}
 return box;
}
function render(){
 $('sectionTitle').textContent=step===M.sections.length?'Revisión y confirmación':M.sections[step];
 $('stepNumber').textContent=(step+1)+' / '+(M.sections.length+1);$('progress').max=M.sections.length+1;$('progress').value=step+1;
 $('started').textContent='Fecha y hora de inspección: '+new Date(current.fechaInspeccion).toLocaleString('es-EC')+' · Hora del dispositivo';
 const event=$('event');event.replaceChildren();const empty=$el('option','Seleccionar evento');empty.value='';event.append(empty);
 for(const e of vault.events){if(e.abierto===false&&e.id_evento!==current.evento)continue;const o=$el('option',e.nombre_evento+(e.abierto===false?' (cerrado)':''));o.value=e.id_evento;event.append(o)}event.value=current.evento;event.onchange=()=>{current.evento=event.value;scheduleDraftSave();recheckFieldError()};
 const panel=$('fields');panel.replaceChildren();
 if(step===M.sections.length){
  const result=verificar_(M,current.a),calc=calcular_(M,{...result.a});const sem=semaforo_(calc);
  panel.append($el('p','Resultado numérico heredado: '+sem.total+'. Ponderaciones originales suman 160%; no sustituye la clasificación confirmada por el evaluador.'));const dl=$el('dl');dl.className='summary';
  for(const q of M.f)if(visible_(q,result.a)&&!['note','image','geopoint'].includes(q.type)){dl.append($el('dt',q.label),$el('dd',etiqueta_(q,result.a[q.n],M)||'—'))}
  panel.append(dl,$el('p','Ubicación: '+(current.geo?.ubicacionLocal||'pendiente')),$el('p','Fotografías: '+current.fotos.length));
  const confirm=$el('label'),check=$el('input');confirm.id='finalConfirmWrap';check.type='checkbox';check.id='confirmFinal';check.onchange=()=>recheckFieldError();confirm.append(check,$el('span',' Confirmo la revisión de los datos y la clasificación.'));panel.append(confirm);
 }else {
  for(const q of M.f.filter(q=>q.section===step&&visible_(q,current.a)))panel.append(field(q));
  if(M.sections[step]==='Clasificación'){const calc=semaforo_(calcular_(M,{...verificar_(M,current.a,true).a}));panel.append($el('p','Puntaje heredado: '+calc.total+' · Respuestas de daño pendientes: '+calc.faltan+'. No equivale a una decisión de habitabilidad validada.'));const l=$el('label'),c=$el('input');l.id='classificationWrap';c.type='checkbox';c.checked=current.clasConfirmada;c.onchange=()=>{current.clasConfirmada=c.checked&&Object.hasOwn(M.opts.list_clas_eva,current.a.clas_eva||'');scheduleDraftSave();recheckFieldError()};l.append(c,$el('span',' Confirmo expresamente la clasificación seleccionada.'));panel.append(l)}
 }
 $('back').disabled=step===0;$('next').textContent=step===M.sections.length?'Guardar evaluación':'Siguiente';recheckFieldError();
}
function validateFinal(){
 if(!vault.events.some(e=>e.id_evento===current.evento&&e.abierto!==false)){fieldFail('eventWrap','Seleccione un evento abierto descargado.',step,'event');return null}
 const {a,errors}=verificar_(M,current.a);if(errors.length){failQuestion(errors[0]);return null}
 if(!current.geo){fieldFail(subId('geopoint'),'Falta la ubicación.',subSection('geopoint'),'geo');return null}
 try{territory(current.geo)}catch(e){fieldFail(subId('geopoint'),e.message,subSection('geopoint'),'geo');return null}
 if(current.fotos.length<1||current.fotos.length>2){fieldFail(subId('image'),'Adjunte una o dos fotografías.',subSection('image'),'photo');return null}
 if(!current.clasConfirmada||!Object.hasOwn(M.opts.list_clas_eva,a.clas_eva||'')){fieldFail('classificationWrap','Confirma la clasificación en su sección.',M.sections.indexOf('Clasificación'),'classification');return null}
 if(!$('confirmFinal')?.checked){fieldFail('finalConfirmWrap','Confirma la revisión final.',step,'confirm');return null}
 return a;
}
$('back').onclick=()=>task(async()=>{clearFieldError();if(step>0)step--;await flushDraft();render();window.scrollTo({top:0,behavior:'instant'})});
$('next').onclick=()=>task(async()=>{
 if(!current.evento){fieldFail('eventWrap','Selecciona un evento.',step,'event');return}
 if(step<M.sections.length){const result=verificar_(M,current.a);const err=result.errors.find(e=>e.s===step);if(err){failQuestion(err);return}clearFieldError();step++;await flushDraft();render();window.scrollTo({top:0,behavior:'instant'});return}
 if(versionBlocked())throw Error('Actualiza la aplicación antes de finalizar. Guarda el borrador.');
 const a=validateFinal();if(!a)return;clearFieldError();await flushDraft();const geo={...current.geo};delete geo.ubicacionLocal;
 // Freeze the exact payload for retries. Server idempotency depends on identical content and req.
 current.req=crypto.randomUUID();current.payload={id:current.id,req:current.req,v:current.v,inicio:current.inicio,fechaInspeccion:current.fechaInspeccion,evento:current.evento,a,geo,fotos:structuredClone(current.fotos),borrador:false,acepto:true,clasConfirmada:true};
 current.status='pending';try{await saveVault()}catch(e){current.status='draft';delete current.payload;current.req=null;throw e}
 current=null;showDashboard();say('Evaluación guardada y pendiente. No se ha enviado al servidor.');
 if(ENABLE_UPLOAD&&!PILOT_MANUAL_SYNC&&connected()&&navigator.onLine&&!vault.accessBlocked)await synchronize();
});
$('save').onclick=()=>task(async()=>{await flushDraft();current=null;showDashboard();say('Borrador cifrado guardado.')});
async function synchronize(id){
 if(!ENABLE_UPLOAD)throw Error('Recepción deshabilitada.');
 if(PILOT_MANUAL_SYNC&&(!id||!vault.records.some(r=>r.id===id&&r.status==='pending')))throw Error('Selecciona una ficha pendiente de prueba.');
 if(!connected()||!navigator.onLine)throw Error('Se requiere conexión y sesión institucional activa.');ensureBound();
 const ping=await checkVersion();if(versionBlocked())throw Error('Actualización obligatoria. Los pendientes se conservan.');if(ping.recepcion!==true){showDashboard();throw Error('El servidor no admite recepción.');}
 for(const item of vault.records.filter(r=>r.status==='pending'&&(!id||r.id===id))){
  try{const result=await rpc(vault.config.api,'guardar',{token,registro:item.payload,versionApp:APP_BUILD,versionInstrumento:item.versionInstrumento||INSTRUMENT_VERSION});if(result.id!==item.id||result.estado!=='RECIBIDO'||!result.codigo)throw Error('Respuesta de recepción no reconocida.');item.receipt=result;item.status='sent';delete item.lastError;await saveVault()}
  catch(e){item.lastError=e.message;await saveVault();break}
 }showDashboard();const row=vault.records.find(r=>r.id===id);say(row?.status==='sent'?'Ficha recibida por el servidor. Código: '+row.receipt.codigo:'No se confirmó la recepción. La ficha se conserva; revisa el último intento.',row?.status!=='sent');
}
$('sync').onclick=()=>say('Selecciona una ficha pendiente de prueba.');
let swRegistration=null;
async function probeShell(){
 try{
  if(!navigator.serviceWorker?.controller||!('caches' in window))return;
  const response=await new Promise(resolve=>{const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();resolve(null)},900);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type:'ATC45_BUILD'},[ch.port2])});
  offlineShellReady=response?.build===APP_BUILD&&await caches.has('atc45-mitsngr-dev-006');
  if(vault&&!busy&&!$('dashboard').hidden){showDashboard();enableControls()}
 }catch{offlineShellReady=false}
}
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('controllerchange',probeShell);
 navigator.serviceWorker.register('./sw.js').then(async r=>{
  swRegistration=r;
  // The new shell is already loaded. Activate its own waiting worker only at a safe access screen.
  const activate=()=>{if(!vault&&r.waiting)r.waiting.postMessage({type:'ATC45_SKIP_WAITING'})};
  activate();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')activate()})});
  await navigator.serviceWorker.ready;await probeShell();
 }).catch(()=>say('No se pudo verificar la apertura sin señal. Comprueba la instalación antes de salir a campo.',true));
}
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
addEventListener('online',()=>{if(vault&&!busy&&!$('dashboard').hidden)task(prepareFieldData)});
addEventListener('offline',()=>{if(vault&&!busy&&!$('dashboard').hidden){showDashboard();enableControls()}});

(async()=>{if(handleReturn())return;try{hasVault=!!(await get('salt'));accessHome();installHints();}catch(e){say('No se pudo abrir el almacenamiento local. '+e.message,true)}})();
