export function visible_(q,a){
 return q.when.every(group=>group.some(([n,v])=>Array.isArray(a[n])?a[n].includes(v):a[n]===v));
}
export function verificar_(M,raw,partial=false){
 const a={},errors=[];
 for(const q of M.f){
  if(!visible_(q,a)||['note','image','geopoint'].includes(q.type))continue;
  let v=raw[q.n],multi=q.type==='select_multiple';
  if(multi)v=Array.isArray(v)?[...new Set(v)]:[];
  else v=String(v??'').trim();
  let error='';
  if(!v.length){if(q.req&&!partial)error='Complete este campo.'}
  else if(q.list && !(multi?v:[v]).every(x=>typeof x==='string'&&Object.prototype.hasOwnProperty.call(M.opts[q.list],x)))error='Opción no válida.';
  else if(q.rx&&!new RegExp(q.rx).test(v))error=q.msg||'Revise el formato.';
  else if(q.len&&v.length>q.len)error='Máximo '+q.len+' caracteres.';
  else if(q.type==='integer'&&(!/^\d+$/.test(v)||!Number.isSafeInteger(+v)))error='Ingrese un entero no negativo.';
  else if(v.length>5000)error='Texto demasiado extenso.';
  if(error)errors.push({i:q.i,n:q.n,s:q.section,msg:q.label+' • '+error});
  a[q.n]=v
 }
 return {a,errors}
}
export function calcular_(M,a){
 for(const [n,[key,val]] of Object.entries(M.flags))a[n]=a[key]?.includes(val)?1:0;
 const groups=[
 ['est',['cde_aee','cde_am','cde_fad','cde_efp'],[20,35,10,35]],
 ['ea',['ea_dfea','ea_dres','ea_di'],[60,20,20]],
 ['pg',['pg_pgemt','pg_asl','pg_gtc'],[35,35,30]],
 ['et',['et_leasai','et_sba','et_mesa'],[60,20,20]]];
 for(const [code,keys,weights] of groups){
  // Réplica literal del XLSForm: pg_gtc_cal referencia pg_asl; omisiones puntúan 0.
  // No interpretar ausencia de dato como ausencia de daño; revisar respuestas originales.
  const points=keys.map(k=>a[k+'_cal']=({EFP_NI:0,EFP_PO:20,EFP_MO:80,EFP_SE:100})[a[k==='pg_gtc'?'pg_asl':k]]??0);
  a['cde_ecoe_'+code+'_total']=points.reduce((t,v,i)=>t+v*weights[i],0)/100;
 }
 // Ponderaciones heredadas suman 160%; no normalizar ni usar para clasificar ocupación.
 a.eva_dns_total=a.cde_ecoe_est_total*0.8+a.cde_ecoe_ea_total*0.15+a.cde_ecoe_pg_total*0.5+a.cde_ecoe_et_total*0.15;
 return a;
}
export function semaforo_(a){
 const fields=['cde_aee','cde_am','cde_fad','cde_efp','ea_dfea','ea_dres','ea_di','pg_pgemt','pg_asl','pg_gtc','et_leasai','et_sba','et_mesa'];
 const faltan=fields.filter(k=>!['EFP_NI','EFP_PO','EFP_MO','EFP_SE'].includes(a[k])).length;
 if(a.eva_dns_total==null||a.eva_dns_total===''||!Number.isFinite(Number(a.eva_dns_total)))return {faltan,code:'',total:null};
 const total=Math.round(Number(a.eva_dns_total)*1e8)/1e8;
 return {faltan,total,code:total<30?'US_PERMITIDO':total<=70?'US_RESTRINGIDO':'US_PROHIBIDO'};
}
export function etiqueta_(q,v,M){
 if(!q.list)return String(v??'');
 return (Array.isArray(v)?v:[v]).map(x=>M.opts[q.list][x]||'').join(', ')
}
export function ring_(str) {
 const pts=[];let pos=0,x=0,y=0;
 function diff(){let n=0,k=0,v;do{v=str.charCodeAt(pos++)-63;n+=(v&31)*2**k;k+=5}while(v>=32);return n%2?-(n+1)/2:n/2}
 while(pos<str.length){x+=diff();y+=diff();pts.push([x/1e7,y/1e7])}
 return pts
}
export function punto_(data,x,y,prec=0){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x < -93||x > -74||y < -6||y > 2)throw Error('Revise longitud y latitud de Ecuador en WGS 84.');
 const tol=Math.max(3,prec+2), scale=111000, hits=[];let edge=false;
 for(const [[w,s,e,n],codes,rings] of data){
  if(x<w-tol/109000||x>e+tol/109000||y<s-tol/109000||y>n+tol/109000)continue;
  let inside=false;
  for(const r of rings){
   const pts=ring_(r);
   for(let j=1;j<pts.length;j++){
    const [a,b]=pts[j-1],[c,d]=pts[j],u=c-a,v=d-b;
    if((b>y)!=(d>y)&&x<a+u*(y-b)/v)inside=!inside;
    const t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
    if(((a+t*u-x)**2+(b+t*v-y)**2)*scale*scale<=tol*tol)edge=true;
   }
  }
  if(inside)hits.push({codes,rings})
 }
 if(hits.length!==1)throw Error('Punto sin asignación territorial única. Revise la captura o solicite verificación SIG.');
 const {codes,rings}=hits[0];
 const [dpa_provin,dpa_despro,dpa_canton,dpa_descan,dpa_parrpq,dpa_despar]=codes;
 return {dpa_provin,dpa_despro,dpa_canton,dpa_descan,dpa_parrpq,dpa_despar,estado_dpa:edge||/ISLA$|ZONA EN ESTUDIO/.test(codes.join('|'))?'REVISAR':'PRELIMINAR',rings}
}

