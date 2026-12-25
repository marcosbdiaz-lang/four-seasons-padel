/* V228 · Despacho del presidente: CARGAR VÍDEOS.
   Publica los directos de la jornada (título, descripción y miniatura) a través del
   Apps Script "4SP - VÍDEOS YOUTUBE". El PIN se envía en cada petición y no se guarda. */
(function(){'use strict';
const API=window.FS_VIDEOS_API_V228||'https://script.google.com/macros/s/AKfycbzCO4odOrPyKVNDzkv1NJ2ud3hFjPvhEMtW5sd8lBisbJ2ULhgp95L7HAY2NQPivBXy7Q/exec';
const RUTA='miniaturas/';
const ESTACION={
  'OTOÑO':{img:'otono.jpg',banda:['#7a2c05','#e2701a','#7a2c05'],brillo:'#ffb15c'},
  'INVIERNO':{img:'invierno.jpg',banda:['#0b3f86','#4db4f5','#0b3f86'],brillo:'#bfe6ff'},
  'PRIMAVERA':{img:'primavera.jpg',banda:['#1f5a1c','#5cb53c','#1f5a1c'],brillo:'#ffc4de'},
  'VERANO':{img:'verano.jpg',banda:['#9a4a00','#f7a51c','#9a4a00'],brillo:'#ffe08a'}
};
const cargar=src=>new Promise((ok,mal)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>mal(Error('No se pudo cargar '+src));i.src=src;});
let fuente=null;
function tipografia(){return fuente||(fuente=new FontFace('FSMini','url('+RUTA+'montserrat-black-italic.woff2)').load().then(f=>{document.fonts.add(f);}));}

/** Dibuja una miniatura 1280×720 de la estación, el año y la pista. */
async function miniatura(estacion,anio,pista,final){
  const e=ESTACION[estacion];if(!e)throw Error('Estación desconocida: '+estacion);
  const [fondo,logo]=await Promise.all([cargar(RUTA+e.img),cargar(RUTA+'logo.jpg'),tipografia()]);
  const c=document.createElement('canvas');c.width=1280;c.height=720;const x=c.getContext('2d');
  x.drawImage(fondo,0,0);
  let g=x.createLinearGradient(0,0,1280,0);g.addColorStop(0,'rgba(3,7,14,.12)');g.addColorStop(.45,'rgba(3,7,14,.42)');g.addColorStop(1,'rgba(3,7,14,.5)');
  x.fillStyle=g;x.fillRect(0,0,1280,720);
  /* Logo */
  x.save();x.shadowColor=e.brillo;x.shadowBlur=46;x.fillStyle='#000';x.beginPath();x.arc(290,350,256,0,7);x.fill();x.restore();
  x.save();x.beginPath();x.arc(290,350,256,0,7);x.clip();x.drawImage(logo,290-284,350-284,568,568);x.restore();
  x.lineWidth=7;x.strokeStyle='#e9bd55';x.beginPath();x.arc(290,350,256,0,7);x.stroke();
  /* Textos */
  const cx=905;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';
  const oro=(y,h)=>{const d=x.createLinearGradient(0,y-h,0,y);d.addColorStop(0,'#fff3b8');d.addColorStop(.45,'#f5c343');d.addColorStop(1,'#c47c10');return d;};
  const texto=(t,y,tam,max,relleno,borde)=>{
    let s=tam;do{x.font='900 '+s+'px FSMini';s-=2;}while(x.measureText(t).width>max&&s>20);
    x.save();x.shadowColor='rgba(0,0,0,.85)';x.shadowBlur=16;x.shadowOffsetY=6;x.lineWidth=borde;x.strokeStyle='#05080d';x.strokeText(t,cx,y);x.restore();
    x.fillStyle=relleno;x.fillText(t,cx,y);
  };
  texto('LIGA FOUR SEASONS',122,66,670,'#fff',12);
  texto('PÁDEL',296,190,670,oro(296,140),18);
  const banda=(y,h,w,cols)=>{const d=x.createLinearGradient(cx-w/2,0,cx+w/2,0);cols.forEach((k,i)=>d.addColorStop(i/(cols.length-1),k));
    x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=18;x.fillStyle=d;x.beginPath();x.moveTo(cx-w/2+26,y);x.lineTo(cx+w/2,y);x.lineTo(cx+w/2-26,y+h);x.lineTo(cx-w/2,y+h);x.closePath();x.fill();x.restore();
    x.lineWidth=3;x.strokeStyle=e.brillo;x.stroke();};
  banda(332,120,650,e.banda);
  texto(estacion,425,96,570,'#fff',10);
  texto((final?'FASE FINAL · ':'')+'AÑO '+anio,530,62,650,oro(530,46),10);
  banda(566,96,430,['#05080d','#141a22','#05080d']);
  texto('PISTA '+pista,637,68,360,oro(637,50),6);
  return c;
}
window.FS_MINIATURA_V228=miniatura;

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=document.createElement('style');css.textContent=`
#fsVid{background:#111b26;color:#e3edf8;border:1px solid #8e7847;border-radius:12px;width:min(560px,calc(100% - 24px));max-height:88vh;overflow:auto;padding:18px;box-sizing:border-box;letter-spacing:normal;font-size:14px;line-height:1.45;text-align:left}
#fsVid::backdrop{background:rgba(0,0,0,.72)}#fsVid h3{margin:0 0 8px;color:#e6c97b;font-size:18px}#fsVid p{margin:0 0 10px}
#fsVid input,#fsVid select{width:100%;box-sizing:border-box;min-height:42px;padding:9px;border:1px solid #607188;border-radius:6px;background:#1a2937;color:#fff;font-size:16px}
#fsVid .bot{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#fsVid .bot button{min-height:38px;font-size:12px}
#fsVid .v{border:1px solid #33465a;border-radius:9px;padding:11px;margin:10px 0;background:#0d1620}#fsVid .v b{color:#fff}#fsVid .v a{color:#f0c75e}
#fsVid .v img,#fsVid .v canvas{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:6px;margin-top:9px}#fsVid .t{font-size:12.5px;color:#b9c8d8;margin-top:8px;overflow-wrap:anywhere}
#fsVid .r{font-weight:700;margin-top:8px}#fsVid .ok{color:#7fe0a3}#fsVid .mal{color:#ffb0a6}#fsVid .nota{font-size:12.5px;color:#b9c8d8}`;
document.head.appendChild(css);
const dlg=document.createElement('dialog');dlg.id='fsVid';dlg.setAttribute('aria-labelledby','fsVidT');document.body.appendChild(dlg);
let pin='',trabajando=false,videos=[];
dlg.addEventListener('cancel',e=>{if(trabajando)e.preventDefault();});
dlg.addEventListener('close',()=>{pin='';videos=[];dlg.innerHTML='';});

async function llamar(cuerpo){
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),180000);
  try{
    const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...cuerpo,pin}),signal:ctl.signal});
    const d=await r.json();if(!d.ok)throw Error(d.error||'Error desconocido');return d;
  }catch(e){throw e.name==='AbortError'?Error('YouTube tarda demasiado. Comprueba el canal antes de repetir.'):e instanceof SyntaxError||e instanceof TypeError?Error('No hay respuesta del servicio de vídeos. Vuelve a intentarlo.'):e;}
  finally{clearTimeout(t);}
}
function pantallaPin(msg){
  dlg.innerHTML=`<h3 id="fsVidT">Cargar vídeos · Presidente</h3><p>Pone título, descripción y miniatura a los directos de la jornada y los hace públicos en YouTube.</p>
  <form><label for="fsVidPin">PIN PRESIDENTE</label><input id="fsVidPin" type="password" autocomplete="off" required maxlength="128">
  <div class="bot"><button class="fsNewRoundButtonV216" type="submit">BUSCAR DIRECTOS</button><button class="fsNewRoundButtonV216" type="button" data-x>CERRAR</button></div></form><p class="r ${msg?'mal':''}" role="status">${esc(msg||'')}</p>`;
  const f=dlg.querySelector('form'),i=f.querySelector('input'),b=f.querySelector('[type=submit]'),s=dlg.querySelector('[role=status]');
  dlg.querySelector('[data-x]').onclick=()=>dlg.close();i.focus();
  f.onsubmit=async ev=>{ev.preventDefault();if(b.disabled)return;pin=i.value;i.value='';b.disabled=true;s.className='r';s.textContent='Comprobando PIN y buscando directos…';
    try{const d=await llamar({accion:'listar'});if(!dlg.open)return;videos=d.videos;pantallaLista();}
    catch(e){pin='';if(dlg.open)pantallaPin(e.message);}};
}
const dur=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+' h ':'')+m+' min';};
const hora=i=>new Date(i).toLocaleString('es-ES',{timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const esFinal=v=>v.jornada.tipo!=='regular';
function pantallaLista(){
  const pend=videos.filter(v=>v.estado==='pendiente'),pub=videos.filter(v=>v.estado==='publicado'&&v.jornada&&v.pista);
  const tarjeta=v=>{
    const j=v.jornada,p=v.estado==='pendiente';
    const cab=`<b>${esc(j?(esFinal(v)?'FASE FINAL':'JORNADA '+j.jornada)+' · '+j.estacion+' · AÑO '+j.anio:'Sin jornada en esa fecha')}</b><br>${esc(hora(v.inicio))} · ${esc(dur(v.segundos))} · <a href="https://www.youtube.com/watch?v=${esc(v.id)}&t=1500s" target="_blank" rel="noopener">ver vídeo ↗</a>`;
    if(!j)return`<div class="v">${cab}<div class="t">No se puede preparar: ninguna jornada tiene la fecha de este directo.</div></div>`;
    const sel=p?`<select data-id="${esc(v.id)}" aria-label="Pista del directo de ${esc(hora(v.inicio))}"><option value="">No tocar este vídeo</option><option value="1">Es la PISTA 1</option><option value="2">Es la PISTA 2</option></select>`
      :`<select data-id="${esc(v.id)}" aria-label="Miniatura del vídeo"><option value="">Dejarlo como está</option><option value="${esc(v.pista)}">Volver a poner la miniatura · PISTA ${esc(v.pista)}</option></select>`;
    return`<div class="v" data-v="${esc(v.id)}">${cab}<div style="margin-top:9px">${sel}</div><div class="t"></div><div data-m></div><div class="r" role="status"></div></div>`;};
  dlg.innerHTML=`<h3 id="fsVidT">Cargar vídeos · Presidente</h3>
  ${pend.length?`<p>Indica qué pista es cada directo. <span class="nota">Truco: en la 2 se ve la puerta naranja al fondo; en la 1, la máquina de bebidas a la izquierda.</span></p>${pend.map(tarjeta).join('')}`:'<p>No hay directos pendientes de publicar.</p>'}
  ${pub.length?`<details ${pend.length?'':'open'}><summary style="cursor:pointer;color:#e6c97b">Ya publicados (${pub.length})</summary>${pub.map(tarjeta).join('')}</details>`:''}
  <div class="bot"><button class="fsNewRoundButtonV216" type="button" data-ok disabled>APLICAR</button><button class="fsNewRoundButtonV216" type="button" data-x>CERRAR</button></div>`;
  dlg.querySelector('[data-x]').onclick=()=>{if(!trabajando)dlg.close();};
  const ok=dlg.querySelector('[data-ok]'),sels=[...dlg.querySelectorAll('select')];
  const elegidos=()=>sels.filter(s=>s.value&&!s.disabled).map(s=>({s,v:videos.find(v=>v.id===s.dataset.id),pista:+s.value}));
  sels.forEach(s=>s.onchange=async()=>{
    const v=videos.find(q=>q.id===s.dataset.id),caja=s.closest('.v'),t=caja.querySelector('.t'),m=caja.querySelector('[data-m]'),r=caja.querySelector('.r');
    ok.disabled=!elegidos().length;t.textContent='';m.innerHTML='';r.textContent='';r.className='r';if(!s.value)return;
    const p=s.value,o=v.opciones[p];if(v.estado==='pendiente')t.textContent=o.titulo;
    try{
      if(o.miniaturaDe){m.innerHTML=`<img alt="Miniatura de la pista ${esc(p)}" src="https://i.ytimg.com/vi/${esc(o.miniaturaDe)}/maxresdefault.jpg">`;}
      else{const c=await miniatura(v.jornada.estacion,v.jornada.anio,p,esFinal(v));if(s.value===p){m.innerHTML='';c.setAttribute('role','img');c.setAttribute('aria-label','Miniatura nueva de la pista '+p);m.appendChild(c);}}
    }catch(e){r.className='r mal';r.textContent=e.message;}
  });
  ok.onclick=async()=>{
    const l=elegidos();if(!l.length||trabajando)return;
    const claves=l.filter(e=>e.v.estado==='pendiente').map(e=>e.v.jornada.hoja+'|'+e.pista);
    if(new Set(claves).size!==claves.length){alert('Has puesto la misma pista a dos vídeos de la misma jornada.');return;}
    const n=claves.length;
    if(!confirm((n?'Se harán PÚBLICOS '+n+' vídeo(s).':'')+(l.length>n?(n?'\n':'')+'Se cambiará la miniatura de '+(l.length-n)+' vídeo(s) ya publicado(s).':'')+'\n¿Continuar?'))return;
    trabajando=true;ok.disabled=true;sels.forEach(s=>s.disabled=true);
    for(const e of l){
      const r=e.s.closest('.v').querySelector('.r');r.className='r';r.textContent='Trabajando… no cierres esta ventana.';
      try{
        const cuerpo={accion:'publicar',id:e.v.id,pista:e.pista};
        if(!e.v.opciones[e.pista].miniaturaDe)cuerpo.miniatura=(await miniatura(e.v.jornada.estacion,e.v.jornada.anio,e.pista,esFinal(e.v))).toDataURL('image/jpeg',.9).split(',')[1];
        const d=await llamar(cuerpo);
        e.s.dataset.hecho='1';r.className='r ok';r.textContent=d.soloMiniatura?'✅ Miniatura cambiada.':'✅ Publicado con su miniatura.'+(d.indice?' Saldrá en la web en un par de minutos.':' En la web saldrá mañana por la mañana.');
      }catch(x){r.className='r mal';r.textContent='⚠️ '+x.message;}
    }
    trabajando=false;sels.forEach(s=>s.disabled=!!s.dataset.hecho);ok.disabled=!elegidos().length;
  };
}
window.FS_VIDEOS_ABRIR_V228=()=>{if(dlg.open)return;pantallaPin('');dlg.showModal();dlg.querySelector('input').focus();};
})();
