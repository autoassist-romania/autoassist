// ═══ CV ═══
// VIN valid: 17 caractere alfanumerice, fără literele I, O, Q (conform standardului internațional)
function looksLikeVin(v) {
  const clean = (v||'').replace(/\s/g,'').toUpperCase();
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(clean);
}

// Avertisment live sub câmp, dacă ce s-a scris nu arată a VIN
function cvCheckVinWarn(){
  const v = (document.getElementById('cv-in')||{}).value||'';
  const warn = document.getElementById('cv-vin-warn');
  if(!warn) return;
  warn.style.display = (v.trim() && !looksLikeVin(v)) ? 'block' : 'none';
}

// Arată selectorul "Alege din garaj" doar dacă userul chiar are mașini salvate
function cvToggleCarSelect(){
  const wrap = document.getElementById('cv-car-wrap');
  if(!wrap) return;
  wrap.style.display = (typeof cars !== 'undefined' && cars.length > 0) ? 'block' : 'none';
}

// Completează automat VIN-ul mașinii alese din garaj, dacă îl avem salvat (din scanarea talonului)
function cvAutoFillVin(){
  const carId = (document.getElementById('cv-car')||{}).value;
  const input = document.getElementById('cv-in');
  if(!carId || !input) return;
  const car = (typeof cars !== 'undefined' ? cars : []).find(c => c.id == carId);
  if(car && car.vin){
    input.value = car.vin;
  } else if(car){
    input.value = '';
    showNotification('ℹ️ Nu avem VIN salvat', 'Mașina asta nu are VIN completat în Documente Mașină. Adaugă-l acolo, sau scrie-l manual mai jos.');
  }
  cvCheckVinWarn();
}

function deschideCV(){
  const v=(document.getElementById('cv-in')||{}).value||'';
  const esteVin = looksLikeVin(v);
  // Link real de afiliat Everflow (aprobat de carVertical) — cu VIN dacă îl avem, altfel link general
  const base = v
    ? 'https://www.carvertical.deal/2SK31XT/BQK1ZL/?uid=256&source_id=AFF&sub1=autoassist&sub3='+encodeURIComponent(v)
    : 'https://www.carvertical.deal/2SK31XT/BQK1ZL/?source_id=AFF&sub1=autoassist';
  window.open(base,'_blank');
  if(v.trim() && !esteVin) {
    showNotification('⚠️ Ai nevoie de VIN', 'carVertical caută doar după seria de șasiu (VIN), nu după numărul de înmatriculare. Introdu VIN-ul direct pe pagina care s-a deschis.');
  } else {
    showNotification('🔗 carVertical -20%!','Cod AUTOASSIST aplicat automat prin AutoAssist!');
  }
}
// Deschide carVertical cu numărul deja introdus în secțiunea "Verificare Nr. Înmatr." — atenție: carVertical
// caută doar după VIN, deci un număr de înmatriculare nu se va căuta automat, doar trece ca parametru de tracking
function deschideCVdinNr(){
  const plate = (document.getElementById('verif-plate-input')||{}).value||'';
  if(plate.trim()) {
    showNotification('⚠️ Ai nevoie de VIN', 'carVertical caută doar după seria de șasiu (VIN). Pe pagina care se deschide, introdu VIN-ul mașinii, nu numărul de înmatriculare.');
  }
  const url = plate
    ? 'https://www.carvertical.deal/2SK31XT/BQK1ZL/?uid=256&source_id=AFF&sub1=autoassist&sub3='+encodeURIComponent(plate.replace(/\s/g,'').toUpperCase())
    : 'https://www.carvertical.deal/2SK31XT/BQK1ZL/?source_id=AFF&sub1=autoassist';
  window.open(url,'_blank');
}
// cumpRaport() este definit în core.js

// ═══ VANZARE ═══
// ── Poze anunț: până la 9, redimensionate, prima = principală ──
window._vanzFotos = window._vanzFotos || [];
const VANZ_MAX_FOTO = 9;
function vanzFotosSet(arr){
  window._vanzFotos = (Array.isArray(arr)?arr:[]).filter(Boolean).slice(0,VANZ_MAX_FOTO);
  vanzFotosRender();
}
function vanzFotosRender(){
  const f = window._vanzFotos||[];
  window._vanzFotoData = f[0]||null; // compatibilitate
  const el = document.getElementById('vanz-galerie-garaj');
  if(!el) return;
  if(!f.length){
    el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:14px;font-size:12px;color:var(--t3);border:1px dashed var(--b2);border-radius:10px">Nicio poză adăugată încă. Folosește „Fă poză” sau „Din galerie” mai jos (max '+VANZ_MAX_FOTO+').</div>';
  } else {
    el.innerHTML = f.map((src,i)=>`<div style="position:relative;aspect-ratio:4/3;border-radius:8px;overflow:hidden;border:2px solid ${i===0?'var(--accent)':'var(--b2)'};background:#000">
      <img src="${src}" onclick="vanzFotoMakeMain(${i})" style="width:100%;height:100%;object-fit:cover;cursor:pointer;display:block">
      ${i===0?'<div style="position:absolute;left:4px;bottom:4px;background:var(--accent);color:#fff;font-size:9px;font-weight:800;padding:2px 6px;border-radius:6px">PRINCIPALĂ</div>':''}
      <button type="button" onclick="vanzFotoRemove(${i})" style="position:absolute;top:4px;right:4px;width:34px;height:34px;border-radius:50%;border:none;background:rgba(0,0,0,0.75);color:#fff;font-size:20px;line-height:1;cursor:pointer">×</button>
    </div>`).join('');
  }
  const cnt = document.getElementById('vanz-foto-count');
  if(cnt) cnt.textContent = f.length+' / '+VANZ_MAX_FOTO+' poze';
  const btn = document.getElementById('vanz-foto-btn');
  if(btn) btn.textContent = '🖼️ Din galerie';
}
function vanzFotoRemove(i){ const f=(window._vanzFotos||[]).slice(); f.splice(i,1); vanzFotosSet(f); }
function vanzFotoMakeMain(i){ const f=(window._vanzFotos||[]).slice(); if(i<=0||i>=f.length) return; const [x]=f.splice(i,1); f.unshift(x); vanzFotosSet(f); }
function vanzFotoResize(file){
  return new Promise((res,rej)=>{
    const rd=new FileReader();
    rd.onerror=()=>rej(new Error('citire'));
    rd.onload=e=>{
      const im=new Image();
      im.onerror=()=>rej(new Error('imagine'));
      im.onload=()=>{
        try{
          const M=1280; let w=im.naturalWidth||im.width, h=im.naturalHeight||im.height;
          const k=Math.min(1,M/Math.max(w,h)); w=Math.round(w*k); h=Math.round(h*k);
          const c=document.createElement('canvas'); c.width=w; c.height=h;
          c.getContext('2d').drawImage(im,0,0,w,h);
          res(c.toDataURL('image/jpeg',0.78));
        }catch(err){ rej(err); }
      };
      im.src=e.target.result;
    };
    rd.readAsDataURL(file);
  });
}
async function vanzFotoPreview(input){
  const files=[...(input.files||[])];
  input.value='';
  if(!files.length) return;
  const cur=(window._vanzFotos||[]).slice();
  const loc=VANZ_MAX_FOTO-cur.length;
  if(loc<=0){ if(typeof showNotification==='function') showNotification('Maxim '+VANZ_MAX_FOTO+' poze','Șterge o poză ca să adaugi alta.'); return; }
  const take=files.filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name||'')).slice(0,loc);
  if(files.length>loc && typeof showNotification==='function') showNotification('Maxim '+VANZ_MAX_FOTO+' poze','Am adăugat doar primele '+loc+'.');
  let fail=0;
  for(const f of take){
    try{ cur.push(await vanzFotoResize(f)); }catch(e){ fail++; }
  }
  if(fail && typeof showNotification==='function') showNotification('⚠️ Poză necitită', fail+' poză/poze nu au putut fi citite (format nesuportat). Încearcă JPG sau PNG.');
  vanzFotosSet(cur);
}

function loadVanzCars(){
  const el = document.getElementById('vanz-c');
  if(!el) return;
  if(!cars || !cars.length){
    el.innerHTML = '<div style="text-align:center;padding:24px;color:var(--t3)">Nu ai mașini în garaj. Adaugă o mașină mai întâi.</div>';
    return;
  }
  el.innerHTML = cars.map(c => `
    <div onclick="selectVanzCar(${c.id})" style="display:flex;align-items:center;gap:12px;padding:14px;border:2px solid ${selCarId===c.id?'var(--accent)':'var(--b2)'};border-radius:12px;margin-bottom:10px;cursor:pointer;transition:all 0.2s;background:${selCarId===c.id?'rgba(79,125,255,0.08)':'var(--s2)'}">
      <div style="font-size:28px">🚗</div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:15px">${c.brand||''} ${c.model||''} ${c.year||''}</div>
        <div style="font-size:12px;color:var(--t3)">${c.plate} · ${c.km?c.km.toLocaleString()+' km':'- km'}</div>
      </div>
      <div style="font-size:20px">${selCarId===c.id?'✅':''}</div>
    </div>`).join('');
}

// Mașina curentă din formularul de vânzare (rezistent la tip id / reîncărcarea listei din Supabase)
function vanzCar(){
  let c=cars.find(x=>String(x.id)===String(selCarId));
  const k=window._vanzCarKey;
  if(!c && k) c=cars.find(x=>String(x.id)===String(k.id)) || cars.find(x=>k.plate && x.plate===k.plate);
  if(c){ selCarId=c.id; window._vanzCarKey={id:c.id,plate:c.plate}; }
  return c;
}

function selectVanzCar(id){
  selCarId = (cars.find(x=>String(x.id)===String(id))||{id:id}).id; window._vanzEditId=null; window._vanzLoc=null; try{ var _ng=document.getElementById('vanz-negoc'); if(_ng) _ng.checked=false; }catch(e){}
  const c = cars.find(x=>String(x.id)===String(id));
  if(!c) return;
  window._vanzCarKey={id:c.id,plate:c.plate};
  loadVanzCars();
  document.getElementById('vanz-step1').style.display='none';
  document.getElementById('vanz-step2').style.display='block';
  vanzStep2Init();
  vanzPrefillBrandModel(c);
  const info = document.getElementById('vanz-car-info');
  if(info) info.innerHTML = `<div style="font-weight:700">${c.brand} ${c.model} ${c.year}</div><div style="font-size:12px;color:var(--t3)">${c.plate} · ${c.km?c.km.toLocaleString()+' km':''}${c.fuel?' · '+c.fuel:''}</div>`;
  const titlu = document.getElementById('vanz-titlu');
  if(titlu && !titlu.value) titlu.value = `${c.brand} ${c.model} ${c.year}`;
  // Preia automat pozele din garaj (le poți șterge / adăuga altele)
  vanzFotosSet(Array.isArray(c.fotos)?c.fotos:[]);
  vanzEstimPret();
}

function selectVanzFoto(src) {
  const i=(window._vanzFotos||[]).indexOf(src);
  if(i>0) vanzFotoMakeMain(i);
}

// Precompletează Marcă/Model/An/Km (și pregătește sugestiile de model) când se alege mașina de vândut
function vanzPrefillBrandModel(c){
  if(typeof populateBrandDatalist==='function') populateBrandDatalist('dl-brands-vanz');
  const brandEl = document.getElementById('vanz-brand');
  const modelEl = document.getElementById('vanz-model');
  const anEl = document.getElementById('vanz-an');
  const kmEl = document.getElementById('vanz-km');
  if(brandEl) brandEl.value = c.brand || '';
  if(modelEl) modelEl.value = c.model || '';
  if(anEl) anEl.value = c.year || '';
  if(kmEl) kmEl.value = c.km || '';
  if(typeof updateModelDatalist==='function') updateModelDatalist(c.brand || '', 'dl-models-vanz');
}

async function openVanz(id){
  const c=cars.find(x=>String(x.id)===String(id));
  if(!c)return;
  window._vanzCarKey={id:c.id,plate:c.plate};
  goTo('vanzare');
  try{ await vanzLoadLista(); }catch(e){}
  selCarId=c.id; window._vanzEditId=null; window._vanzLoc=null;
  // Dacă mașina are deja anunț activ sau în așteptare → deschide modificarea lui
  const ex=(window._vanzLista||[]).find(x=>x.plate===c.plate && (x.status==='activ'||x.status==='in_asteptare'));
  if(ex){ vanzEditeaza(ex.id); return; }
  document.getElementById('vanz-step1').style.display='none';
  document.getElementById('vanz-step2').style.display='block';
  document.getElementById('vanz-step3').style.display='none';
  vanzStep2Init();
  loadVanzCars();
  vanzPrefillBrandModel(c);
  vanzFotosSet(Array.isArray(c.fotos)?c.fotos:[]);
  vanzEstimPret();
}

function vanzBack(){
  window._vanzEditId=null;
  document.getElementById('vanz-step1').style.display='block';
  document.getElementById('vanz-step2').style.display='none';
  document.getElementById('vanz-step3').style.display='none';
}

// Apel AI prin functia Edge "asistent" (cheia Anthropic/Gemini ramane pe server)
async function vanzAI(prompt, system, maxTokens){
  const res = await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent', {
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':await aaAuthHeader()},
    body: JSON.stringify({ messages:[{role:'user',content:prompt}], system: system, max_tokens: maxTokens||600 })
  });
  const data = await res.json();
  if(data.error) throw new Error(data.error);
  return (data.reply||'').trim();
}

// Cache + debounce: estimarea nu depinde de pretul scris, deci apelam AI-ul o singura data per masina
window._vanzEstCache = window._vanzEstCache || {};
let _vanzEstTimer = null;
function vanzEstimPret(){
  clearTimeout(_vanzEstTimer);
  _vanzEstTimer = setTimeout(_vanzEstimPretRun, 600);
}
async function _vanzEstimPretRun(){
  const c=vanzCar();
  if(!c||!c.year)return;
  const hint=document.getElementById('vanz-pret-hint');
  const cacheKey=[c.brand,c.model,c.year,c.km,c.fuel].join('|');
  if(window._vanzEstCache[cacheKey]){ if(hint) hint.textContent=window._vanzEstCache[cacheKey]; return; }
  const age=new Date().getFullYear()-parseInt(c.year);
  const km=c.km||80000;
  // Estimare de rezerva, FARA numere aleatoare (deterministica)
  let base;
  if(age>10)base=5000; else if(age>7)base=7500; else if(age>4)base=11000; else base=17000;
  if(km>150000)base*=0.75; else if(km>100000)base*=0.85;
  base=Math.round(base/100)*100;
  const fallback=()=>{ if(hint) hint.textContent='💡 Estimare orientativă: '+base.toLocaleString()+' - '+Math.round(base*1.2/100)*100+' EUR (calcul simplu după vârstă și km)'; };
  if(hint) hint.textContent='⏳ Se estimează prețul de piață...';
  try{
    const reply = await vanzAI(
      'Estimează prețul de piață actual în România (anunțuri second-hand, EUR) pentru: '+(c.brand||'')+' '+(c.model||'')+', an '+c.year+', '+km+' km, combustibil '+(c.fuel||'necunoscut')+'. Răspunde DOAR cu JSON valid de forma {"min":0,"max":0} cu numere întregi în EUR, fără alt text.',
      'Ești un evaluator auto pentru piața second-hand din România. Răspunzi doar cu JSON valid.',
      120
    );
    const m=reply.match(/\{[\s\S]*?\}/);
    const j=m?JSON.parse(m[0]):null;
    if(j && j.min>500 && j.max>=j.min && j.max<500000){
      const txtAI='💡 Estimare AI: '+Math.round(j.min).toLocaleString()+' - '+Math.round(j.max).toLocaleString()+' EUR (orientativ, verifică și anunțuri similare)';
      window._vanzEstCache[cacheKey]=txtAI;
      if(hint) hint.textContent=txtAI;
    } else fallback();
  }catch(e){ fallback(); }
}

function vanzDotariVal(){
  const l=[...document.querySelectorAll('#vanz-dotari input:checked')].map(x=>x.value);
  const alte=(document.getElementById('vanz-dotari-alte')?.value||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);
  alte.forEach(x=>{ if(!l.some(y=>y.toLowerCase()===x.toLowerCase())) l.push(x); });
  return l.join(', ');
}
function vanzDotariSet(txt){
  const dot=String(txt||'').split(',').map(x=>x.trim()).filter(Boolean);
  const boxes=[...document.querySelectorAll('#vanz-dotari input')];
  const known=boxes.map(i=>i.value);
  boxes.forEach(i=>{ i.checked=dot.includes(i.value); });
  const alte=document.getElementById('vanz-dotari-alte');
  if(alte) alte.value=dot.filter(x=>!known.includes(x)).join(', ');
}

async function vanzGenDesc(){
  const c=vanzCar();
  if(!c)return;
  const ta=document.getElementById('vanz-desc');
  const dotari=vanzDotariVal();
  const pret=document.getElementById('vanz-pret').value;
  ta.value='✨ Se generează descrierea cu AI...';
  ta.disabled=true;
  try{
    const prompt=`Generează un anunț de vânzare profesional și atractiv în română pentru:
Mașină: ${c.brand||'Auto'} ${c.model||''} ${c.year||''}
Kilometraj: ${c.km?c.km.toLocaleString()+' km':'necunoscut'}
Combustibil: ${c.fuel||'Benzină'}
Dotări: ${dotari||'standard'}
Preț: ${pret?pret+' EUR':'negociabil'}
Număr înmatriculare: ${c.plate}

Anunțul să fie de 150-200 cuvinte, să evidențieze punctele forte, să sune natural și să inspire încredere. Nu include date de contact. Nu inventa dotări sau istoric care nu sunt menționate.`;
    const txt=await vanzAI(prompt,'Ești un copywriter pentru anunțuri auto din România. Scrii corect gramatical, natural, fără exagerări.',700);
    if(!txt) throw new Error('empty');
    ta.value=txt;
  }catch(e){
    const why=(e&&e.message&&e.message!=='empty')?e.message:'AI-ul nu a răspuns.';
    if(typeof showNotification==='function') showNotification('⚠️ Generarea cu AI a eșuat',why+' Am pus o descriere simplă — o poți edita.');
    ta.value=`${c.brand||'Autoturism'} ${c.model||''} ${c.year||''} spre vânzare, ${c.km?c.km.toLocaleString()+' km':''}, stare foarte bună. ${dotari?'Dotări: '+dotari+'.':''} Preț ${pret?pret+' EUR':'negociabil'}. Serios, fără vicii ascunse.`;
  }
  ta.disabled=false;
}


// ═══ ANUNȚURI SIMILARE (popup — formularul rămâne completat) ═══
function _vanzSlug(t){ return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
async function vanzSimilare(){
  const c=vanzCar()||{};
  const g=id=>(document.getElementById(id)?.value||'').trim();
  const brand=g('vanz-brand')||c.brand||'', model=g('vanz-model')||c.model||'';
  const an=Number(g('vanz-an')||c.year)||0;
  if(!brand){ if(typeof showNotification==='function') showNotification('Alege mașina','Selectează mai întâi mașina pe care o vinzi.'); return; }
  document.getElementById('mo-similare')?.remove();
  document.body.insertAdjacentHTML('beforeend',`<div id="mo-similare" style="position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:10000;overflow-y:auto;padding:20px 16px" onclick="if(event.target===this)this.remove()"><div style="background:var(--s1);border:1px solid var(--b2);border-radius:20px;max-width:620px;margin:0 auto;padding:22px;position:relative" onclick="event.stopPropagation()"><button onclick="document.getElementById('mo-similare').remove()" style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.1);border:none;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:18px">×</button>
    <div style="font-size:20px;font-weight:900;margin-bottom:4px">🔎 Anunțuri similare</div>
    <div style="font-size:12px;color:var(--t3);margin-bottom:14px">${_rEsc(brand+' '+model+(an?' · '+an:''))} — formularul tău rămâne completat în spate.</div>
    <div id="similare-ai" style="font-size:13px;color:var(--t3)">Se caută în AutoAssist Market...</div>

  </div></div>`);
  const box=document.getElementById('similare-ai');
  try{
    let q=supabaseClient.from('listings').select('id,brand,model,year,km,pret,judet,localitate,combustibil,user_id').eq('status','activ').ilike('brand',brand);
    if(model) q=q.ilike('model',model);
    if(an) q=q.gte('year',an-3).lte('year',an+3);
    const {data,error}=await q.order('created_at',{ascending:false}).limit(12);
    if(error) throw error;
    const me=(typeof currentUser!=='undefined'&&currentUser&&currentUser.id)?String(currentUser.id):'';
    const L=(data||[]).filter(x=>String(x.user_id)!==me);
    if(!L.length){ box.innerHTML='Încă nu sunt anunțuri similare în AutoAssist Market. Ești printre primii — prețul tău ajută la formarea pieței.'; return; }
    const pr=L.map(x=>Number(x.pret)).filter(Boolean).sort((a,b)=>a-b);
    const med=pr.length?pr[Math.floor(pr.length/2)]:0;
    box.innerHTML=(pr.length?`<div style="font-size:13px;margin-bottom:10px">Prețuri în AutoAssist Market: <strong>${pr[0].toLocaleString('ro-RO')} – ${pr[pr.length-1].toLocaleString('ro-RO')} EUR</strong> · median <strong>${med.toLocaleString('ro-RO')} EUR</strong></div>`:'')+
      L.map(x=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 12px;background:var(--s2);border-radius:10px;margin-bottom:6px;font-size:13px"><div><strong>${_rEsc(x.brand||'')} ${_rEsc(x.model||'')} ${x.year||''}</strong><div style="font-size:11px;color:var(--t3)">${x.km?Number(x.km).toLocaleString('ro-RO')+' km':''}${x.combustibil?' · '+_rEsc(x.combustibil):''}${x.localitate||x.judet?' · '+_rEsc(x.localitate||x.judet):''}</div></div><div style="font-weight:800;color:var(--gold);white-space:nowrap">${x.pret?Number(x.pret).toLocaleString('ro-RO')+' EUR':'-'}</div></div>`).join('');
  }catch(e){ box.innerHTML='Nu am putut încărca anunțurile din AutoAssist Market acum.'; }
}

// ═══ PACHETE ANUNȚ: Start / Plus / Pro ═══
const VANZ_PACHETE = {
  start:{nume:'Start', pret:25, premium:15, desc:'Anunț activ 30 de zile'},
  plus:{nume:'Plus', pret:39, premium:25, desc:'30 de zile + reactualizare automată la 3 zile (urcă în listă)'},
  pro:{nume:'Pro', pret:59, premium:39, desc:'⭐ Promovat: badge + loc fix în capul listei + reactualizare zilnică'}
};
let _vanzPachet = 'start';
function vanzEstePrem(){ return (typeof isPremium==='function') && isPremium(); }
function vanzPretPachet(k){
  const p = VANZ_PACHETE[k]||VANZ_PACHETE.start;
  return vanzEstePrem() ? p.premium : p.pret;
}
function vanzPachetCards(sel, fn, gratisStart){
  const prem = vanzEstePrem();
  return Object.keys(VANZ_PACHETE).map(k=>{
    const p=VANZ_PACHETE[k], on=sel===k;
    const gratis = gratisStart && prem && k==='start';
    return `<div onclick="${fn}('${k}')" style="cursor:pointer;border:2px solid ${on?'var(--gold)':'rgba(255,255,255,0.1)'};background:${on?'rgba(255,200,60,0.08)':'rgba(255,255,255,0.03)'};border-radius:12px;padding:11px 13px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px">
      <div><div style="font-size:14px;font-weight:800">${k==='pro'?'⭐ ':''}${p.nume}</div><div style="font-size:11px;color:var(--t3);margin-top:2px">${p.desc}</div></div>
      <div style="text-align:right;white-space:nowrap"><div style="font-size:16px;font-weight:800;color:var(--gold)">${prem?p.premium:p.pret} RON</div>
      ${gratis?'<div style="font-size:10px;color:var(--green);font-weight:700">primul din an GRATUIT</div>':(!prem?`<div style="font-size:10px;color:var(--t3)">Premium: ${p.premium} RON</div>`:'')}</div>
    </div>`;
  }).join('');
}
function vanzSetPachet(k){ if(VANZ_PACHETE[k]){ _vanzPachet=k; vanzRenderPachete(); } }
function vanzRenderPachete(){
  const el=document.getElementById('vanz-tarif-block'); if(!el) return;
  el.style.cssText='border-radius:12px;padding:0;margin-top:8px';
  const btn=document.getElementById('vanz-publica-btn');
  if(window._vanzEditId){
    const pk=window._vanzEditPachet||'start';
    el.innerHTML=`<div style="font-size:12px;color:var(--t2);padding:12px;background:rgba(79,125,255,0.08);border:1px solid rgba(79,125,255,0.2);border-radius:12px">✏️ Modifici un anunț existent — pachetul rămâne <strong>${(VANZ_PACHETE[pk]||VANZ_PACHETE.start).nume}</strong>, iar modificările nu costă nimic.</div>`;
    if(btn) btn.textContent='💾 Salvează modificările';
    return;
  }
  if(btn) btn.textContent='🚀 Publică Anunțul Acum';
  el.innerHTML = `<div style="font-size:12px;font-weight:700;color:var(--t2);margin-bottom:8px">📦 Alege pachetul anunțului</div>` + vanzPachetCards(_vanzPachet,'vanzSetPachet',true);
}

// ═══ HARTĂ LOCAȚIE (Leaflet + OpenStreetMap, fără cheie API) ═══
function aaLoadLeaflet(){
  if(window.L && window.L.map) return Promise.resolve(window.L);
  if(window._aaLeafletP) return window._aaLeafletP;
  window._aaLeafletP = new Promise((res,rej)=>{
    const css=document.createElement('link'); css.rel='stylesheet'; css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    css.integrity='sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='; css.crossOrigin=''; document.head.appendChild(css);
    const sc=document.createElement('script'); sc.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    sc.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='; sc.crossOrigin='';
    sc.onload=()=>res(window.L); sc.onerror=()=>{ window._aaLeafletP=null; rej(new Error('leaflet')); };
    document.head.appendChild(sc);
  });
  return window._aaLeafletP;
}
async function vanzGeocode(q){
  try{
    const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ro&q='+encodeURIComponent(q));
    const j=await r.json();
    return j&&j[0] ? {lat:parseFloat(j[0].lat), lng:parseFloat(j[0].lon)} : null;
  }catch(e){ return null; }
}
let _vanzMap=null, _vanzMarker=null;
function vanzPunePin(lat,lng,zoom){
  window._vanzLoc={lat,lng};
  if(!_vanzMap||!window.L) return;
  if(!_vanzMarker){
    _vanzMarker=L.marker([lat,lng],{draggable:true}).addTo(_vanzMap);
    _vanzMarker.on('dragend',()=>{ const p=_vanzMarker.getLatLng(); window._vanzLoc={lat:p.lat,lng:p.lng}; });
  } else _vanzMarker.setLatLng([lat,lng]);
  if(zoom) _vanzMap.setView([lat,lng],zoom);
}
async function vanzInitMap(){
  const el=document.getElementById('vanz-map'); if(!el) return;
  try{
    const L=await aaLoadLeaflet();
    if(_vanzMap){ _vanzMap.remove(); _vanzMap=null; _vanzMarker=null; }
    const loc=window._vanzLoc;
    _vanzMap=L.map(el).setView(loc?[loc.lat,loc.lng]:[45.9432,24.9668], loc?14:6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(_vanzMap);
    _vanzMap.on('click',e=>vanzPunePin(e.latlng.lat,e.latlng.lng));
    if(loc) vanzPunePin(loc.lat,loc.lng);
    setTimeout(()=>_vanzMap&&_vanzMap.invalidateSize(),200);
  }catch(e){
    el.innerHTML='<div style="padding:16px;font-size:12px;color:var(--t3)">Harta nu s-a putut încărca. Completează județul și localitatea — anunțul se publică și fără hartă.</div>';
  }
}
async function vanzGeocodeLoc(){
  const loc=(document.getElementById('vanz-localitate')?.value||'').trim();
  const j=document.getElementById('vanz-judet')?.value||'';
  if(!loc) return;
  const g=await vanzGeocode(`${loc}, ${j?j+', ':''}România`);
  if(g) vanzPunePin(g.lat,g.lng,14);
}
async function vanzUpdateLocalitati(){
  const j=document.getElementById('vanz-judet')?.value||'';
  if(!j||!_vanzMap) return;
  const g=await vanzGeocode(`județul ${j}, România`);
  if(g && !window._vanzLoc) _vanzMap.setView([g.lat,g.lng],9);
}
function vanzStep2Init(){ vanzRenderPachete(); vanzInitMap(); vanzFotosRender(); }

// ═══ MODIFICĂ ANUNȚ ═══
function vanzEditeaza(id){
  const a=(window._vanzLista||[]).find(x=>String(x.id)===String(id)); if(!a) return;
  const c=cars.find(x=>x.plate===a.plate) || vanzCar() || cars[0];
  if(c){ selCarId=c.id; window._vanzCarKey={id:c.id,plate:c.plate}; }
  window._vanzEditId=a.id; window._vanzEditPachet=a.pachet||'start';
  document.getElementById('vanz-step1').style.display='none';
  document.getElementById('vanz-step3').style.display='none';
  document.getElementById('vanz-step2').style.display='block';
  const setv=(i,v)=>{const e=document.getElementById(i); if(e) e.value=(v==null?'':v);};
  if(c){ vanzPrefillBrandModel(c); const info=document.getElementById('vanz-car-info'); if(info) info.innerHTML=`<div style="font-weight:700">${a.brand||''} ${a.model||''} ${a.year||''}</div><div style="font-size:12px;color:var(--t3)">${a.plate||''}</div>`; }
  setv('vanz-brand',a.brand); setv('vanz-model',a.model); setv('vanz-an',a.year); setv('vanz-km',a.km);
  setv('vanz-culoare',a.culoare); setv('vanz-combustibil',a.combustibil); setv('vanz-cutie',a.cutie_viteze); setv('vanz-caroserie',a.caroserie);
  setv('vanz-motor',a.motor_cm3); setv('vanz-putere',a.putere_cp); setv('vanz-locuri',a.locuri); setv('vanz-vin',a.vin);
  try{ var _ng2=document.getElementById('vanz-negoc'); if(_ng2) _ng2.checked=!!a.negociabil; }catch(e){}
  setv('vanz-pret',a.pret); setv('vanz-desc',a.descriere); setv('vanz-tel',a.tel); setv('vanz-judet',a.judet);
  setv('vanz-localitate',a.localitate); setv('vanz-indicatii',a.indicatii);
  vanzDotariSet(a.dotari);
  vanzFotosSet((a.fotos&&a.fotos.length)?a.fotos:(a.foto?[a.foto]:[]));
  window._vanzLoc=(a.lat&&a.lng)?{lat:a.lat,lng:a.lng}:null;
  vanzStep2Init();
  window.scrollTo({top:0,behavior:'smooth'});
}


// ═══ PRELUNGIRE / PROMOVARE anunț ACTIV (30 zile noi de la plată, fără cumul, pachet ales) ═══
let _extId=null, _extPk='start';
const _VANZ_RANK={start:1,plus:2,pro:3};
// Countdown zile rămase (anunț activ / promovare)
window.aaZileRam=function(iso){ if(!iso) return null; var d=Math.ceil((Date.parse(iso)-Date.now())/86400000); return isNaN(d)?null:Math.max(0,d); };
window.aaCountdown=function(a){
  if(!a||a.status!=='activ'||!a.expires_at) return '';
  var z=aaZileRam(a.expires_at); if(z===null) return '';
  var col=z<=3?'#ff6b6b':z<=7?'#f5a742':'#00e89a';
  var txt=(z===0?'expiră azi':z===1?'mai are 1 zi':'mai are '+z+(z>=20?' de':'')+' zile');
  var promo='';
  if(a.promo_active&&a.promo_until){ var p=aaZileRam(a.promo_until); if(p!==null) promo='<span style="background:rgba(245,197,66,.16);color:#f5c542;font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;margin-left:6px">⭐ Promovat încă '+p+(p===1?' zi':(p>=20?' de zile':' zile'))+'</span>'; }
  return '<span style="background:'+col+'22;color:'+col+';font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px">⏳ '+txt+'</span>'+promo;
};

function vanzExtindeOpen(id){
  const a=(window._vanzLista||[]).find(x=>String(x.id)===String(id));
  if(!a) return;
  if(a.status==='expirat'){ vanzReinnoieste(id); return; }
  if(a.status!=='activ'){ if(typeof showNotification==='function') showNotification('Anunț în așteptare','Plătește mai întâi publicarea anunțului.'); return; }
  _extId=id; _extPk=a.pachet||'start';
  if(typeof currentUser!=='undefined' && currentUser && currentUser.app_metadata && currentUser.app_metadata.partner===true){ vanzPartnerExtOpen(a); return; }
  vanzExtRender(a);
}
// Cont Partener: prelungirea la 90 de zile e gratuită; promovarea e plătită, separat
function vanzPartnerExtOpen(a){
  document.getElementById('mo-pext')?.remove();
  const titlu=`${a.brand||''} ${a.model||''} ${a.year||''}`.trim();
  const exp=a.expires_at?new Date(a.expires_at).toLocaleDateString('ro-RO'):'';
  document.body.insertAdjacentHTML('beforeend',`
  <div id="mo-pext" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)document.getElementById('mo-pext').remove()">
    <div style="background:var(--s1);border:1px solid var(--b2);border-radius:18px;max-width:440px;width:100%;padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <div style="font-size:17px;font-weight:800">🔄 Prelungește anunțul</div>
        <button onclick="document.getElementById('mo-pext').remove()" style="background:none;border:none;color:var(--t3);font-size:22px;cursor:pointer">×</button>
      </div>
      <div style="font-size:12px;color:var(--t3);margin-bottom:14px">${_rEsc(titlu)}${exp?' — activ până pe '+exp:''}</div>
      <button class="btn btn-primary btn-full" onclick="vanzPartnerExtGo('${a.id}')" style="padding:13px;font-size:14px">✅ Prelungește gratuit cu 90 de zile</button>
      <div style="font-size:11px;color:var(--t3);margin:6px 0 14px">Prelungirea la 90 de zile este gratuită în contul Partener. Noua valabilitate se numără de azi.</div>
      <button class="btn btn-ghost btn-full" onclick="document.getElementById('mo-pext').remove();_extId='${a.id}';_extPk='${a.pachet||'start'}';vanzExtRender((window._vanzLista||[]).find(x=>String(x.id)==='${a.id}'))" style="padding:11px;font-size:13px">⭐ Promovare anunț (plătită, la prețul din platformă)</button>
    </div>
  </div>`);
}
async function vanzPartnerExtGo(id){
  if(!(supabaseClient && currentUser)) return;
  const pr=await supabaseClient.rpc('partner_extend_listing',{p_id:String(id)});
  if(pr.error||!pr.data){ showNotification('⚠️ Eroare','Nu am putut prelungi anunțul: '+((pr.error&&pr.error.message)||'')); return; }
  document.getElementById('mo-pext')?.remove();
  await vanzLoadLista();
  showNotification('✅ Anunț prelungit','Prelungire gratuită: încă 90 de zile de azi.');
}
function vanzExtPick(k){ _extPk=k; vanzExtRender((window._vanzLista||[]).find(x=>String(x.id)===String(_extId))); }
function vanzExtRender(a){
  document.getElementById('mo-ext')?.remove();
  const cur=_VANZ_RANK[a.pachet||'start']||1;
  const titlu=`${a.brand||''} ${a.model||''} ${a.year||''}`.trim();
  const exp=a.expires_at?new Date(a.expires_at).toLocaleDateString('ro-RO'):'';
  const prem=vanzEstePrem();
  const cards=Object.keys(VANZ_PACHETE).filter(k=>_VANZ_RANK[k]>=cur).map(k=>{
    const p=VANZ_PACHETE[k], on=_extPk===k, same=_VANZ_RANK[k]===cur;
    return `<div onclick="vanzExtPick('${k}')" style="cursor:pointer;border:2px solid ${on?'var(--gold)':'rgba(255,255,255,0.1)'};background:${on?'rgba(255,200,60,0.08)':'rgba(255,255,255,0.03)'};border-radius:12px;padding:11px 13px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px">
      <div><div style="font-size:14px;font-weight:800">${k==='pro'?'⭐ ':''}${p.nume}${same?' <span style="font-size:10px;color:var(--t3);font-weight:600">(pachetul tău)</span>':''}</div><div style="font-size:11px;color:var(--t3);margin-top:2px">${p.desc}</div></div>
      <div style="font-size:16px;font-weight:800;color:var(--gold);white-space:nowrap">${prem?p.premium:p.pret} RON</div></div>`;
  }).join('');
  document.body.insertAdjacentHTML('beforeend',`
  <div id="mo-ext" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)vanzExtClose()">
    <div style="background:var(--s1);border:1px solid var(--b2);border-radius:18px;max-width:440px;width:100%;padding:20px;max-height:92vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <div style="font-size:17px;font-weight:800">⭐ Prelungește / Promovează</div>
        <button onclick="vanzExtClose()" style="background:none;border:none;color:var(--t3);font-size:22px;cursor:pointer">×</button>
      </div>
      <div style="font-size:12px;color:var(--t3);margin-bottom:14px">${_rEsc(titlu)}${exp?' — activ până pe '+exp:''}. Plata începe o perioadă nouă de <strong>30 de zile de azi</strong> (zilele rămase nu se adaugă), iar anunțul rămâne vizibil tot timpul.</div>
      ${cards}
      <button class="btn btn-primary btn-full" onclick="vanzExtGo()" style="margin-top:6px;padding:13px;font-size:14px">💳 Plătește ${vanzPretPachet(_extPk)} RON</button>
      <button class="btn btn-ghost btn-full" onclick="vanzExtClose()" style="margin-top:8px">Renunț</button>
    </div>
  </div>`);
}
function vanzExtClose(){ document.getElementById('mo-ext')?.remove(); }
function vanzExtGo(){
  const id=_extId, pk=_extPk;
  if(typeof billingListingUpgrade==='function') billingListingUpgrade(id,pk);
}
// Link din email / notificare: ?go=vanzare&a=renew&car=<id anunț>
async function vanzDeepRenew(id){
  try{ await vanzLoadLista(); }catch(e){}
  const a=(window._vanzLista||[]).find(x=>String(x.id)===String(id));
  if(!a) return;
  if(a.status==='expirat') vanzReinnoieste(id); else vanzExtindeOpen(id);
}

// ═══ REÎNNOIRE (fereastră) ═══
let _renewId=null, _renewPk='start';
function vanzReinnoieste(id){
  const a=(window._vanzLista||[]).find(x=>String(x.id)===String(id));
  _renewId=id; _renewPk=(a&&a.pachet)||'start';
  if(typeof currentUser!=='undefined' && currentUser && currentUser.app_metadata && currentUser.app_metadata.partner===true){ vanzRenewGo(); return; }
  vanzRenewRender(a);
}
function vanzRenewPick(k){ _renewPk=k; vanzRenewRender((window._vanzLista||[]).find(x=>String(x.id)===String(_renewId))); }
function vanzRenewRender(a){
  document.getElementById('mo-renew')?.remove();
  const titlu=a?`${a.brand||''} ${a.model||''} ${a.year||''}`:'anunțul tău';
  document.body.insertAdjacentHTML('beforeend',`
  <div id="mo-renew" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)vanzRenewClose()">
    <div style="background:var(--s1);border:1px solid var(--b2);border-radius:18px;max-width:440px;width:100%;padding:20px;max-height:92vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <div style="font-size:17px;font-weight:800">🔄 Reînnoiește anunțul</div>
        <button onclick="vanzRenewClose()" style="background:none;border:none;color:var(--t3);font-size:22px;cursor:pointer">×</button>
      </div>
      <div style="font-size:12px;color:var(--t3);margin-bottom:14px">${titlu} — alege pachetul pentru încă 30 de zile.</div>
      ${vanzPachetCards(_renewPk,'vanzRenewPick',false)}
      <button class="btn btn-primary btn-full" onclick="vanzRenewGo()" style="margin-top:6px;padding:13px;font-size:14px">💳 Plătește ${vanzPretPachet(_renewPk)} RON și reactivează</button>
      <button class="btn btn-ghost btn-full" onclick="vanzRenewClose()" style="margin-top:8px">Renunț</button>
    </div>
  </div>`);
}
function vanzRenewClose(){ document.getElementById('mo-renew')?.remove(); }
async function vanzRenewGo(){
  const id=_renewId, pachet=_renewPk;
  if(!(supabaseClient && currentUser)) return;
  if(currentUser.app_metadata && currentUser.app_metadata.partner===true){
    const pr=await supabaseClient.rpc('partner_reactivate_listing',{p_id:String(id)});
    if(pr.error||!pr.data){ showNotification('⚠️ Eroare','Nu am putut reactiva anunțul: '+((pr.error&&pr.error.message)||'')); return; }
    vanzRenewClose(); await vanzLoadLista(); showNotification('✅ Anunț reactivat','Contul Partener: reactivare gratuită, încă 90 de zile.'); return;
  }
  const {error} = await supabaseClient.from('listings').update({status:'in_asteptare', pachet}).eq('id',id).eq('user_id',currentUser.id);
  if(error){ showNotification('⚠️ Eroare', 'Nu am putut reînnoi anunțul: '+error.message); return; }
  vanzRenewClose();
  await vanzLoadLista();
  vanzPlateste(id);
}

// Titlul din pasul 3 se potrivește cu starea reală (în așteptare plată / modificat / publicat)
function vanzStep3Title(txt,color,emoji){
  const info=document.getElementById('vanz-confirm-info'); if(!info) return;
  const t=info.previousElementSibling; if(t){ t.textContent=txt; t.style.color=color||'var(--green)'; const e=t.previousElementSibling; if(e&&emoji) e.textContent=emoji; }
}

async function vanzPublica(){
  const c=vanzCar();
  if(!c)return;
  const pret=document.getElementById('vanz-pret').value;
  const desc=document.getElementById('vanz-desc').value;
  const tel=document.getElementById('vanz-tel').value;
  const judet=document.getElementById('vanz-judet').value;
  if(!pret){alert('Te rugăm să introduci prețul!');return;}
  if(!desc||desc.length<20){alert('Te rugăm să generezi sau să scrii o descriere!');return;}
  if(!tel){alert('Te rugăm să introduci numărul de telefon!');return;}

  const dotari=vanzDotariVal();
  const brand = document.getElementById('vanz-brand')?.value || c.brand;
  const model = document.getElementById('vanz-model')?.value || c.model;
  const an = document.getElementById('vanz-an')?.value ? Number(document.getElementById('vanz-an').value) : c.year;
  const km = document.getElementById('vanz-km')?.value ? Number(document.getElementById('vanz-km').value) : c.km;
  const titlu=`${brand||'Auto'} ${model||''} ${an||''} - ${km?km.toLocaleString()+' km':''} - ${pret} EUR`;

  // Detalii mașină — culese din formular, ca să funcționeze filtrele din AutoAssist Market
  const culoare = document.getElementById('vanz-culoare')?.value || null;
  const combustibil = document.getElementById('vanz-combustibil')?.value || null;
  const cutie_viteze = document.getElementById('vanz-cutie')?.value || null;
  const caroserie = document.getElementById('vanz-caroserie')?.value || null;
  const motor_cm3 = document.getElementById('vanz-motor')?.value ? Number(document.getElementById('vanz-motor').value) : null;
  const putere_cp = document.getElementById('vanz-putere')?.value ? Number(document.getElementById('vanz-putere').value) : null;
  const locuri = document.getElementById('vanz-locuri')?.value ? Number(document.getElementById('vanz-locuri').value) : null;
  const vin = document.getElementById('vanz-vin')?.value || null;
  const fotosArr = (window._vanzFotos||[]).filter(Boolean);
  const fotos = fotosArr.length ? fotosArr : null;
  const localitate = (document.getElementById('vanz-localitate')?.value||'').trim() || null;
  const indicatii = (document.getElementById('vanz-indicatii')?.value||'').trim() || null;
  if(!window._vanzLoc && (localitate||judet)){
    const g = await vanzGeocode(`${localitate?localitate+', ':''}${judet}, România`);
    if(g) window._vanzLoc = g;
  }
  // coordonate rotunjite (~100 m): se afișează doar o zonă aproximativă, nu adresa exactă
  const lat = window._vanzLoc ? Math.round(window._vanzLoc.lat*1000)/1000 : null;
  const lng = window._vanzLoc ? Math.round(window._vanzLoc.lng*1000)/1000 : null;

  const anunt={
    user_id: currentUser?.id || 'anonim',
    plate:c.plate, brand, model, year:an, km,
    pret: Number(pret), negociabil: !!(document.getElementById('vanz-negoc')&&document.getElementById('vanz-negoc').checked), descriere:desc, tel, judet, localitate, indicatii, lat, lng, dotari,
    culoare, combustibil, cutie_viteze, caroserie, motor_cm3, putere_cp, locuri, vin,
    data:new Date().toLocaleDateString('ro-RO'),
    status:'activ',
    pachet:_vanzPachet,
    foto:fotosArr[0]||null,
    fotos,
    created_at: new Date().toISOString()
  };

  // Raport AutoAssist atașat anunțului (gratuit acum)
  const _rOn=document.getElementById('vanz-raport-on');
  anunt.raport = ((!_rOn || _rOn.checked) && vanzRaportPoateFi()) ? vanzBuildRaport(c, km) : null;

  // Modificare anunț existent: se actualizează, fără plată nouă și fără a atinge pachetul/starea
  if(window._vanzEditId){
    const upd={...anunt}; ['user_id','status','pachet','created_at','data'].forEach(k=>delete upd[k]);
    let err=null;
    if(supabaseClient && currentUser){
      let r=await supabaseClient.from('listings').update(upd).eq('id',window._vanzEditId).eq('user_id',currentUser.id);
      if(r.error && /raport/i.test(r.error.message||'')){ delete upd.raport; r=await supabaseClient.from('listings').update(upd).eq('id',window._vanzEditId).eq('user_id',currentUser.id); }
      err=r.error;
    }
    if(err){ showNotification('⚠️ Eroare','Nu am putut salva modificările: '+err.message); return; }
    window._vanzEditId=null;
    document.getElementById('vanz-step2').style.display='none';
    document.getElementById('vanz-step3').style.display='block';
    vanzStep3Title('Modificări salvate!','var(--green)','✅');
    document.getElementById('vanz-confirm-info').innerHTML=`<strong>${titlu}</strong><br><span style="color:var(--green)">✅ Modificările au fost salvate</span>`;
    document.getElementById('vanz-links').innerHTML=`<button class="btn btn-primary btn-sm btn-full" onclick="vanzBack();vanzLoadLista()">📋 Înapoi la anunțurile mele</button>`;
    vanzLoadLista();
    return;
  }
  // Salveaza in Supabase (serverul decide: gratuit pentru Premium / in_asteptare pana la plata)
  let saved = null;
  if(supabaseClient && currentUser){
    try {
      let {data, error} = await supabaseClient.from('listings').insert([anunt]).select().single();
      if(error && /negociabil/i.test(error.message||'')){ const a3={...anunt}; delete a3.negociabil; ({data, error} = await supabaseClient.from('listings').insert([a3]).select().single()); }
      if(error && /raport/i.test(error.message||'')){ const a2={...anunt}; delete a2.raport; ({data, error} = await supabaseClient.from('listings').insert([a2]).select().single()); }
      if(error) {
        console.error('Supabase listings error:', error);
        showNotification('⚠️ Avertisment', 'Anunțul a fost salvat local dar nu în cloud: ' + error.message);
      } else { saved = data; }
    } catch(e){ console.error('Supabase save error:', e); }
  } else if(!currentUser) {
    showNotification('⚠️ Neautentificat', 'Anunțul e salvat local. Loghează-te pentru a-l publica în cloud.');
  }
  // Salveaza si local ca backup
  const anunturi=JSON.parse(localStorage.getItem('vanz_anunturi')||'[]');
  anunturi.push({...anunt, id: saved ? saved.id : Date.now(), status: saved ? saved.status : anunt.status});
  localStorage.setItem('vanz_anunturi',JSON.stringify(anunturi));

  document.getElementById('vanz-step2').style.display='none';
  document.getElementById('vanz-step3').style.display='block';

  // Anunț care cere plată: se publică automat după confirmarea plății
  if(saved && saved.status==='in_asteptare'){
    const prem = (typeof isPremium==='function') && isPremium();
    vanzStep3Title('Anunț salvat — mai e un pas: plata','var(--gold)','💳');
    document.getElementById('vanz-confirm-info').innerHTML=`
      <strong>${titlu}</strong><br>
      📍 ${judet} · 📞 ${tel}<br>
      <span style="color:var(--gold)">Salvat — se publică după plată</span>`;
    document.getElementById('vanz-links').innerHTML=`
      <div style="background:linear-gradient(135deg,rgba(255,200,60,0.12),rgba(255,200,60,0.04));border:1px solid rgba(255,200,60,0.35);border-radius:14px;padding:18px">
        <div style="font-size:15px;font-weight:800;color:var(--gold);margin-bottom:6px">💳 Ultimul pas: plata anunțului</div>
        <div style="font-size:12px;color:var(--t2);margin-bottom:12px">Pachet <strong>${(VANZ_PACHETE[saved.pachet]||VANZ_PACHETE.start).nume}</strong>${saved.pachet==='start'&&prem?' — ai folosit anunțul gratuit din acest an':''}.
          Anunțul tău devine vizibil imediat după plată și rămâne activ 30 de zile.</div>
        <button class="btn btn-primary btn-sm btn-full" onclick="vanzPlateste('${saved.id}')">💳 Plătește ${vanzPretPachet(saved.pachet)} RON și publică</button>
      </div>`;
    vanzLoadLista();
    loadDashVanzari();
    return;
  }
  vanzStep3Title('Anunț publicat cu succes!','var(--green)','🎉');
  document.getElementById('vanz-confirm-info').innerHTML=`
    <strong>${titlu}</strong><br>
    📍 ${judet} · 📞 ${tel}<br>
    <span style="color:var(--gold)">${saved && saved.pay_kind==='gratis_premium' ? 'Anunț gratuit — beneficiu Premium (30 de zile)' : (saved && saved.pay_kind==='gratis_invitatie' ? 'Anunț gratuit — recompensă pentru invitații (30 de zile)' : 'Anunț activ')}</span>`;

  // Badge documente verificate
  const hasRCA = c.docs?.rca && new Date(c.docs.rca) > new Date();
  const hasITP = c.docs?.itp && new Date(c.docs.itp) > new Date();
  const hasVIN = c.vin;
  const badges = [
    hasRCA ? '🛡️ RCA Valid' : null,
    hasITP ? '🔬 ITP Valid' : null,
    hasVIN ? '🔍 VIN Verificabil' : null,
  ].filter(Boolean);

  document.getElementById('vanz-links').innerHTML=`
    <div style="display:flex;flex-direction:column;gap:12px">
      <div style="background:linear-gradient(135deg,rgba(0,232,154,0.12),rgba(0,232,154,0.04));border:1px solid rgba(0,232,154,0.3);border-radius:14px;padding:18px">
        <div style="font-size:15px;font-weight:800;color:var(--green);margin-bottom:6px">✅ Anunț publicat pe AutoAssist!</div>
        <div style="font-size:12px;color:var(--t2);margin-bottom:12px">Anunțul tău este activ și vizibil pentru toți utilizatorii AutoAssist România.</div>
        ${badges.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${badges.map(b=>`<span style="background:rgba(0,232,154,0.15);color:var(--green);font-size:11px;font-weight:700;padding:4px 10px;border-radius:20px;border:1px solid rgba(0,232,154,0.3)">${b}</span>`).join('')}</div>` : ''}
        <div style="font-size:11px;color:var(--t3)">💡 Anunțurile cu documente verificate primesc de 3x mai multe contacte</div>
      </div>

      <div style="background:var(--s2);border:1px solid var(--b2);border-radius:14px;padding:16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:8px">📋 Copiază anunțul</div>
        <div style="font-size:12px;color:var(--t2);margin-bottom:10px">Poți distribui anunțul oriunde vrei — WhatsApp, Facebook, prieteni.</div>
        <button class="btn btn-ghost btn-sm btn-full" onclick="copyVanzText()">📋 Copiază textul anunțului</button>
      </div>

      <div style="background:var(--s2);border:1px solid var(--b2);border-radius:14px;padding:16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:4px">👁️ Vizualizează anunțul</div>
        <div style="font-size:12px;color:var(--t2);margin-bottom:10px">Vezi cum arată anunțul tău, cu butoane de modificare și ștergere.</div>
        <button class="btn btn-primary btn-sm btn-full" onclick="vanzVeziAnunt('${saved&&saved.id?saved.id:''}')">👁️ Previzualizează anunțul</button>
        <div style="font-size:12px;color:var(--t2);margin:12px 0 8px">Vezi-l în AutoAssist Market, printre toate anunțurile, așa cum îl văd clienții.</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="flex:1" onclick="piataMineOpen(false)">🚗 AutoAssist Market</button><button class="btn btn-ghost btn-sm" style="flex:1" onclick="piataMineOpen(true)">📋 Anunțurile mele</button></div>
      </div>
    </div>`;

  window._vanzTextAnunt = titlu+'\n\n'+desc+'\n\nDotări: '+dotari+'\nPreț: '+pret+' EUR\nTelefon: '+tel+'\nJudețul: '+judet+'\n\nVăzut pe AutoAssist.ro — platforma de management auto';
  if(navigator.clipboard) navigator.clipboard.writeText(window._vanzTextAnunt).catch(()=>{});

  vanzLoadLista();
  loadDashVanzari();
}

function copyVanzText() {
  const text = window._vanzTextAnunt || '';
  if(navigator.clipboard) {
    navigator.clipboard.writeText(text).then(()=>showNotification('✅ Copiat!','Textul anunțului a fost copiat în clipboard.')).catch(()=>{});
  }
}

async function vanzVeziAnunt(id){
  let a=(window._vanzLista||[]).find(x=>String(x.id)===String(id));
  if(!a && supabaseClient && currentUser){
    try{
      let q=supabaseClient.from('listings').select('*').eq('user_id',currentUser.id);
      q = id ? q.eq('id',id) : q.order('created_at',{ascending:false}).limit(1);
      const {data}=await q; a=(data&&data[0])||null;
    }catch(e){}
  }
  if(!a){ if(typeof showNotification==='function') showNotification('Anunț negăsit','Nu am putut încărca anunțul. Încearcă din lista „Anunțurile mele”.'); return; }
  showAnuntModal(a,{owner:true});
}

// AutoAssist Market: toate anunțurile sau doar ale mele
window._piataMine=false;
function piataMineOpen(mine){
  window._piataMine=!!mine; window._piataKeep=true;
  goTo('piata');
  setTimeout(piataMineSync,50);
}
function piataMineToggle(){ window._piataMine=!window._piataMine; piataMineSync(); piataLoad(true); }
function piataMineSync(){
  const b=document.getElementById('piata-mine-btn'); if(!b) return;
  b.textContent=window._piataMine?'🌍 Toate anunțurile':'📋 Anunțurile mele';
  b.className='btn btn-sm '+(window._piataMine?'btn-primary':'btn-ghost');
  const sub=document.querySelector('#sec-piata .ps'); if(sub) sub.textContent=window._piataMine?'Anunțurile tale, așa cum le văd clienții':'Toate anunțurile active de pe AutoAssist';
}

function vanzNouAnunt(){
  vanzFotosSet([]);
  const fi=document.getElementById('vanz-foto-input');if(fi)fi.value='';
  document.getElementById('vanz-step1').style.display='block';
  document.getElementById('vanz-step2').style.display='none';
  document.getElementById('vanz-step3').style.display='none';
  loadVanzCars();
}

async function vanzLoadLista(){
  const el=document.getElementById('vanz-lista');
  const statActiv=document.getElementById('vanz-stat-activ');
  const statTotal=document.getElementById('vanz-stat-total');

  let anunturi=[]; let _sbOk2=false;
  if(supabaseClient && currentUser){
    try {
      const {data,error}=await supabaseClient
        .from('listings')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at',{ascending:false});
      if(!error && data){ anunturi=data; _sbOk2=true; }
    } catch(e){}
  }
  // Fallback localStorage — doar dacă serverul nu a răspuns (offline / neautentificat)
  if(!_sbOk2 && !anunturi.length){
    anunturi=JSON.parse(localStorage.getItem('vanz_anunturi')||'[]');
  }

  window._vanzLista=anunturi;
  try{ if(typeof rVanzC==='function') rVanzC(); }catch(e){}
  if(statActiv)statActiv.textContent=anunturi.filter(a=>a.status==='activ').length;
  if(statTotal)statTotal.textContent=anunturi.length;

  if(!anunturi.length){el.innerHTML='<div style="text-align:center;padding:24px;color:var(--t3);font-size:13px">Nu ai anunțuri active momentan.</div>';return;}
  el.innerHTML=anunturi.map(a=>`
    <div style="border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:12px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:6px">
        <div style="font-size:13px;font-weight:700">${a.brand||''} ${a.model||''} ${a.year||''}</div>
        ${a.status==='in_asteptare'
          ? '<span style="background:rgba(255,200,60,0.15);color:var(--gold);font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px">ÎN AȘTEPTARE PLATĂ</span>'
          : a.status==='vandut'
          ? '<span style="background:rgba(220,38,38,0.18);color:#ff6b6b;font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px">✅ VÂNDUTĂ</span>'
          : a.status==='expirat'
          ? '<span style="background:rgba(255,59,59,0.12);color:#ff3b3b;font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px">EXPIRAT</span>'
          : `<span style="background:rgba(0,232,154,0.15);color:var(--green);font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px">${a.promo_active?'⭐ PROMOVAT':'ACTIV'}</span>`}
      </div>
      <div style="font-size:12px;color:var(--t2)">${a.plate||''} · ${a.km?Number(a.km).toLocaleString()+' km':''}</div>
      <div style="font-size:13px;font-weight:800;color:var(--gold);margin-top:4px">${a.pret} EUR</div>
      <div style="font-size:11px;color:var(--t3);margin-top:2px">📍 ${a.judet||'România'} · ${a.data||''}${a.status==='activ'&&a.expires_at?` · expiră ${new Date(a.expires_at).toLocaleDateString('ro-RO')}`:''}</div><div style="margin-top:5px">${aaCountdown(a)}${a.status==='activ'&&(a.pachet==='plus'||a.pachet==='pro')?` · 🔄 reactualizat de ${a.bump_count||0}×`:''}</div>
      ${a.status==='activ'?`<div class="ad-stats" data-id="${a.id}" style="margin-top:8px"></div>`:''}
      <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
        ${a.status==='expirat' ? `<button onclick="vanzReinnoieste('${a.id}')" style="flex:1 1 100%;font-size:12px;font-weight:800;padding:8px;background:rgba(0,232,154,0.15);color:var(--green);border:none;border-radius:8px;cursor:pointer">${(currentUser&&currentUser.app_metadata&&currentUser.app_metadata.partner===true)?'🔄 Prelungește gratuit (90 de zile)':'🔄 Reînnoiește anunțul'}</button>` : ''}
        ${a.status==='activ' ? `<button onclick="vanzVandutOpen('${a.id}')" style="flex:1 1 100%;font-size:12px;font-weight:800;padding:8px;background:rgba(220,38,38,0.13);color:#ff6b6b;border:none;border-radius:8px;cursor:pointer">✅ Marchează ca vândută</button>` : ''}
        ${a.status==='in_asteptare' ? `<button onclick="vanzPlateste('${a.id}')" style="flex:1 1 100%;font-size:12px;font-weight:800;padding:8px;background:rgba(255,200,60,0.15);color:var(--gold);border:none;border-radius:8px;cursor:pointer">💳 Plătește și publică</button>` : ''}
        ${a.status==='activ' ? `<button onclick="vanzExtindeOpen('${a.id}')" style="flex:1 1 100%;font-size:12px;font-weight:800;padding:8px;background:rgba(255,200,60,0.15);color:var(--gold);border:none;border-radius:8px;cursor:pointer">${a.pachet==='pro'?'🔄 Prelungește anunțul':'⭐ Prelungește / Promovează'}</button>` : ''}
        <button onclick="showAnuntModal((window._vanzLista||[]).find(x=>String(x.id)==='${a.id}'),{owner:true})" style="flex:1;font-size:11px;font-weight:700;padding:6px;background:rgba(255,255,255,0.06);color:var(--t2);border:none;border-radius:6px;cursor:pointer">👁️ Vezi</button>
        ${a.status==='vandut'?'':`<button onclick="vanzEditeaza('${a.id}')" style="flex:1;font-size:11px;font-weight:700;padding:6px;background:rgba(79,125,255,0.12);color:var(--accent);border:none;border-radius:6px;cursor:pointer">✏️ Modifică</button>`}
        <button onclick="vanzSterge('${a.id}')" style="flex:1;font-size:11px;font-weight:700;padding:6px;background:rgba(255,59,59,0.1);color:#ff3b3b;border:none;border-radius:6px;cursor:pointer">🗑️ Șterge</button>
      </div>
    </div>`).join('');
  if(typeof adFillStats==='function') adFillStats();
}

function vanzPlateste(id){
  if(typeof BILLING_LIVE!=='undefined' && !BILLING_LIVE){
    if(typeof showSoon==='function') showSoon('Plata anunțului','Plata online se activează în curând. Anunțul tău e salvat și se publică imediat după plată.');
    return;
  }
  if(typeof billingListingCheckout==='function') billingListingCheckout(id);
}

async function vanzStergeDo(id){
  if(supabaseClient && currentUser){
    try { await supabaseClient.from('listings').delete().eq('id',id).eq('user_id',currentUser.id); } catch(e){}
  }
  let anunturi=JSON.parse(localStorage.getItem('vanz_anunturi')||'[]');
  anunturi=anunturi.filter(a=>String(a.id)!==String(id));
  localStorage.setItem('vanz_anunturi',JSON.stringify(anunturi));
  vanzLoadLista();
  loadDashVanzari();
}

/* Ștergerea unui anunț = „Ce s-a întâmplat?” + rating + părere (ajunge în panoul admin → statistică) */
function _fbEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function vanzFeedbackOpen(a, id, note){
  a=a||{}; document.getElementById('vanz-fb')?.remove();
  window._fb={id:id,a:a,outcome:'',rating:0};
  const titlu=_fbEsc(((a.brand||'')+' '+(a.model||'')+' '+(a.year||'')).trim()||'Anunțul tău');
  const opt=(k,t)=>`<button type="button" data-o="${k}" onclick="vanzFbOutcome('${k}')" style="width:100%;text-align:left;padding:12px 14px;margin-bottom:8px;border-radius:12px;border:1.5px solid var(--b2);background:var(--s2);color:var(--t1);font-weight:700;font-size:14px;cursor:pointer">${t}</button>`;
  document.body.insertAdjacentHTML('beforeend',`<div id="vanz-fb" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:99990;display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto">
    <div style="background:var(--s1);border:1px solid var(--b2);border-radius:18px;max-width:460px;width:100%;margin:auto;padding:18px">
      <div style="font-size:18px;font-weight:900;margin-bottom:2px">Ce s-a întâmplat cu anunțul?</div>
      <div style="font-size:13px;color:var(--t3);margin-bottom:${note?'6':'14'}px">${titlu}${a.pret?' · '+_fbEsc(Number(a.pret).toLocaleString('ro-RO'))+' EUR':''}</div>
      ${note?`<div style="font-size:12px;color:var(--gold);margin-bottom:12px">${_fbEsc(note)}</div>`:''}
      ${opt('vandut_autoassist','✅ Am vândut mașina prin AutoAssist')}
      ${opt('vandut_altundeva','🤝 Am vândut-o în altă parte')}
      ${opt('nevandut','↩️ Nu am vândut, retrag anunțul')}
      <div style="font-size:13px;font-weight:700;margin:12px 0 6px">Cum ți s-a părut AutoAssist?</div>
      <div id="vanz-fb-stars" style="display:flex;gap:6px;margin-bottom:12px">${[1,2,3,4,5].map(n=>`<button type="button" onclick="vanzFbRate(${n})" data-s="${n}" style="font-size:30px;line-height:1;background:none;border:none;cursor:pointer;color:var(--t3);padding:2px">★</button>`).join('')}</div>
      <textarea id="vanz-fb-txt" maxlength="1000" rows="3" class="fi" placeholder="Ce a mers bine și ce putem face mai bine? (opțional)" style="width:100%;resize:vertical"></textarea>
      <button id="vanz-fb-go" type="button" onclick="vanzFbSubmit()" class="btn btn-primary btn-full" style="margin-top:12px;opacity:.5">Trimite și șterge anunțul</button>
      <button type="button" onclick="vanzFbSkip()" class="btn btn-ghost btn-full" style="margin-top:8px">Doar șterge anunțul, fără părere</button>
      <button type="button" onclick="document.getElementById('vanz-fb')?.remove()" style="display:block;margin:10px auto 0;background:none;border:none;color:var(--t3);font-size:12px;cursor:pointer;text-decoration:underline">Anulează, păstrez anunțul</button>
    </div></div>`);
}
function vanzFbOutcome(k){
  window._fb.outcome=k;
  document.querySelectorAll('#vanz-fb [data-o]').forEach(b=>{ const on=b.dataset.o===k; b.style.borderColor=on?'var(--gold)':'var(--b2)'; b.style.background=on?'rgba(240,180,41,0.12)':'var(--s2)'; });
  const g=document.getElementById('vanz-fb-go'); if(g) g.style.opacity='1';
}
function vanzFbRate(n){
  window._fb.rating=n;
  document.querySelectorAll('#vanz-fb-stars [data-s]').forEach(b=>{ b.style.color=(+b.dataset.s<=n)?'#f0b429':'var(--t3)'; });
}
async function vanzFbSubmit(){
  const f=window._fb||{}; if(!f.outcome){ showNotification('Alege ce s-a întâmplat','Selectează una dintre cele 3 variante.'); return; }
  const a=f.a||{}, txt=(document.getElementById('vanz-fb-txt')?.value||'').trim();
  if(supabaseClient && currentUser){
    try{
      const zile=a.created_at?Math.max(0,Math.round((Date.now()-new Date(a.created_at))/864e5)):null;
      await supabaseClient.from('listing_feedback').insert({user_id:currentUser.id,listing_id:String(f.id||''),outcome:f.outcome,rating:f.rating||null,comment:txt||null,brand:a.brand||null,model:a.model||null,year:a.year?Number(a.year):null,pret:a.pret?Number(a.pret):null,zile_active:zile,pachet:a.pachet||null});
    }catch(e){ console.warn('feedback',e); }
  }
  document.getElementById('vanz-fb')?.remove();
  await vanzStergeDo(f.id);
  showNotification('Mulțumim! 🙏','Părerea ta ne ajută să facem AutoAssist mai bun.');
}
async function vanzFbSkip(){
  const f=window._fb||{}; document.getElementById('vanz-fb')?.remove(); await vanzStergeDo(f.id);
}
function vanzSterge(id){
  const a=(window._vanzLista||[]).find(x=>String(x.id)===String(id))||{};
  if(a.status==='vandut'){ if(confirm('Ștergi definitiv anunțul vândut?')) vanzStergeDo(id); return; }
  vanzFeedbackOpen(a,id);
}
// ═══ MARCHEAZĂ CA VÂNDUTĂ: anunțul se dezactivează, rămâne 2 zile cu banner „VÂNDUT” pentru toți (inclusiv la favorite) ═══
function vanzVandutOpen(id){
  const a=(window._vanzLista||[]).find(x=>String(x.id)===String(id))||{};
  document.getElementById('mo-vandut')?.remove();
  const titlu=_fbEsc(((a.brand||'')+' '+(a.model||'')+' '+(a.year||'')).trim()||'Anunțul tău');
  document.body.insertAdjacentHTML('beforeend',`<div id="mo-vandut" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)this.remove()">
    <div style="background:var(--s1);border:1px solid var(--b2);border-radius:18px;max-width:440px;width:100%;padding:20px">
      <div style="font-size:18px;font-weight:900;margin-bottom:4px">✅ Mașina a fost vândută?</div>
      <div style="font-size:13px;color:var(--t3);margin-bottom:10px">${titlu}</div>
      <div style="font-size:12px;color:var(--t2);margin-bottom:14px">Anunțul se dezactivează și rămâne 2 zile cu banner „VÂNDUT”, inclusiv la cei care l-au salvat la favorite. După 2 zile dispare din pagina publică.</div>
      <button onclick="vanzVandutGo('${id}','vandut_autoassist')" style="width:100%;text-align:left;padding:12px 14px;margin-bottom:8px;border-radius:12px;border:1.5px solid var(--b2);background:var(--s2);color:var(--t1);font-weight:700;font-size:14px;cursor:pointer">✅ Vândută prin AutoAssist</button>
      <button onclick="vanzVandutGo('${id}','vandut_altundeva')" style="width:100%;text-align:left;padding:12px 14px;margin-bottom:8px;border-radius:12px;border:1.5px solid var(--b2);background:var(--s2);color:var(--t1);font-weight:700;font-size:14px;cursor:pointer">🤝 Vândută în altă parte</button>
      <button onclick="document.getElementById('mo-vandut').remove()" class="btn btn-ghost btn-full" style="margin-top:4px">Renunț</button>
    </div></div>`);
}
async function vanzVandutGo(id,outcome){
  if(!(supabaseClient&&currentUser)) return;
  const a=(window._vanzLista||[]).find(x=>String(x.id)===String(id))||{};
  const r=await supabaseClient.rpc('listing_mark_sold',{p_id:String(id)});
  if(r.error||!r.data){ showNotification('⚠️ Eroare','Nu am putut marca anunțul ca vândut: '+((r.error&&r.error.message)||'')); return; }
  try{
    const zile=a.created_at?Math.max(0,Math.round((Date.now()-new Date(a.created_at))/864e5)):null;
    await supabaseClient.from('listing_feedback').insert({user_id:currentUser.id,listing_id:String(id),outcome:outcome,brand:a.brand||null,model:a.model||null,year:a.year?Number(a.year):null,pret:a.pret?Number(a.pret):null,zile_active:zile,pachet:a.pachet||null});
  }catch(e){}
  document.getElementById('mo-vandut')?.remove();
  await vanzLoadLista();
  showNotification('✅ Marcat ca vândut','Anunțul rămâne 2 zile cu banner „VÂNDUT”, apoi dispare din pagina publică.');
}

// ═══ PIAȚA AUTO — pagină separată, cu căutare, filtre și toate anunțurile active ═══
let _piataOffset = 0;
let _piataSearchTimer = null;
const PIATA_PAGE_SIZE = 24;

function piataToggleFiltre(){
  const panel = document.getElementById('piata-filtre-panel');
  if(!panel) return;
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}

function piataResetFiltre(){
  ['piata-f-brand','piata-f-model','piata-f-caroserie','piata-f-combustibil','piata-f-cutie','piata-f-pretmin','piata-f-pretmax','piata-f-anmin','piata-f-anmax','piata-f-kmmin','piata-f-kmmax','piata-f-motormin','piata-f-motormax','piata-f-puteremin','piata-f-puteremax','piata-f-culoare','piata-f-judet'].forEach(id=>{
    const el = document.getElementById(id); if(el) el.value = '';
  });
  const sort = document.getElementById('piata-f-sort'); if(sort) sort.value = 'recent';
  const search = document.getElementById('piata-search'); if(search) search.value = '';
  piataLoad(true);
}

function piataSearchDebounce(){
  clearTimeout(_piataSearchTimer);
  _piataSearchTimer = setTimeout(()=>piataLoad(true), 400);
}

// Marca și modelul din filtre — lista completă (aceeași ca la Garaj/Vânzare), nu doar ce e deja postat
function piataPopulateBrands(){
  const sel = document.getElementById('piata-f-brand');
  if(!sel || sel.options.length > 1) return; // deja populat
  Object.keys(CAR_BRANDS_MODELS).sort().forEach(b => sel.innerHTML += `<option value="${b}">${b}</option>`);
}

// Modelele disponibile depind de marca aleasă (ca la OLX) — se reactualizează la schimbarea mărcii
function piataPopulateModels(){
  const brandSel = document.getElementById('piata-f-brand');
  const modelSel = document.getElementById('piata-f-model');
  if(!modelSel) return;
  modelSel.innerHTML = '<option value="">Toate</option>';
  const brand = brandSel?.value || '';
  const modele = brand ? (CAR_BRANDS_MODELS[brand] || []) : Object.values(CAR_BRANDS_MODELS).flat().sort();
  [...new Set(modele)].forEach(m => modelSel.innerHTML += `<option value="${m}">${m}</option>`);
}

async function piataLoad(reset){
  const grid = document.getElementById('piata-lista');
  const moreBtn = document.getElementById('piata-mai-multe');
  const countEl = document.getElementById('piata-count');
  if(!grid) return;

  if(reset){
    _piataOffset = 0;
    window._piataRezultate = [];
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--t3)">Se încarcă...</div>`;
  }

  const q = (document.getElementById('piata-search')?.value||'').trim();
  const brand = document.getElementById('piata-f-brand')?.value||'';
  const model = document.getElementById('piata-f-model')?.value||'';
  const caroserie = document.getElementById('piata-f-caroserie')?.value||'';
  const combustibil = document.getElementById('piata-f-combustibil')?.value||'';
  const cutie = document.getElementById('piata-f-cutie')?.value||'';
  const pretMin = document.getElementById('piata-f-pretmin')?.value;
  const pretMax = document.getElementById('piata-f-pretmax')?.value;
  const anMin = document.getElementById('piata-f-anmin')?.value;
  const anMax = document.getElementById('piata-f-anmax')?.value;
  const kmMin = document.getElementById('piata-f-kmmin')?.value;
  const kmMax = document.getElementById('piata-f-kmmax')?.value;
  const motorMin = document.getElementById('piata-f-motormin')?.value;
  const motorMax = document.getElementById('piata-f-motormax')?.value;
  const putereMin = document.getElementById('piata-f-puteremin')?.value;
  const putereMax = document.getElementById('piata-f-puteremax')?.value;
  const culoare = (document.getElementById('piata-f-culoare')?.value||'').trim();
  const judet = document.getElementById('piata-f-judet')?.value||'';
  const sort = document.getElementById('piata-f-sort')?.value||'recent';

  let rezultate = [];
  let totalCount = null;

  if(typeof supabaseClient !== 'undefined'){
    try {
      let query = supabaseClient.from('listings').select('*', { count: 'exact' }).in('status',['activ','vandut']).order('status',{ ascending: true });
      if(window._piataMine && typeof currentUser!=='undefined' && currentUser) query = query.eq('user_id', currentUser.id);
      if(q) query = query.or(`brand.ilike.%${q}%,model.ilike.%${q}%`);
      if(brand) query = query.eq('brand', brand);
      if(model) query = query.eq('model', model);
      if(caroserie) query = query.eq('caroserie', caroserie);
      if(combustibil) query = query.eq('combustibil', combustibil);
      if(cutie) query = query.eq('cutie_viteze', cutie);
      if(pretMin) query = query.gte('pret', Number(pretMin));
      if(pretMax) query = query.lte('pret', Number(pretMax));
      if(anMin) query = query.gte('year', Number(anMin));
      if(anMax) query = query.lte('year', Number(anMax));
      if(kmMin) query = query.gte('km', Number(kmMin));
      if(kmMax) query = query.lte('km', Number(kmMax));
      if(motorMin) query = query.gte('motor_cm3', Number(motorMin));
      if(motorMax) query = query.lte('motor_cm3', Number(motorMax));
      if(putereMin) query = query.gte('putere_cp', Number(putereMin));
      if(putereMax) query = query.lte('putere_cp', Number(putereMax));
      if(culoare) query = query.ilike('culoare', `%${culoare}%`);
      if(judet) query = query.eq('judet', judet);

      if(sort==='pret_asc') query = query.order('pret', { ascending: true });
      else if(sort==='pret_desc') query = query.order('pret', { ascending: false });
      else if(sort==='km_asc') query = query.order('km', { ascending: true });
      else if(sort==='an_desc') query = query.order('year', { ascending: false });
      else query = query.order('promo_active', { ascending: false }).order('bumped_at', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false });

      query = query.range(_piataOffset, _piataOffset + PIATA_PAGE_SIZE - 1);

      const { data, count, error } = await query;
      if(!error && data) { rezultate = data; totalCount = count; }
    } catch(e) { console.error('Eroare piata:', e); }
  }

  // Fallback local — doar la prima încărcare, dacă Supabase e indisponibil (fără filtrare avansată)
  if(!rezultate.length && _piataOffset === 0 && typeof supabaseClient === 'undefined'){
    rezultate = JSON.parse(localStorage.getItem('vanz_anunturi')||'[]').filter(a=>a.status==='activ');
  }

  if(reset) grid.innerHTML = '';

  if(!rezultate.length && _piataOffset === 0 && !window._piataRezultate.length){
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--t3)">
      <div style="font-size:40px;margin-bottom:10px">🔍</div>
      <div style="font-size:14px;font-weight:600">Niciun anunț găsit</div>
      <div style="font-size:12px;margin-top:4px">Încearcă alte filtre sau caută altceva</div>
    </div>`;
    if(moreBtn) moreBtn.style.display = 'none';
    if(countEl) countEl.textContent = '';
    return;
  }

  const startIdx = window._piataRezultate.length;
  window._piataRezultate = window._piataRezultate.concat(rezultate);

  const carEmojis={'Dacia':'🚗','Renault':'🚙','BMW':'🏎️','Mercedes':'🏎️','Volkswagen':'🚗','Audi':'🏎️','Toyota':'🚙','Ford':'🚗','Opel':'🚗','Peugeot':'🚗','Skoda':'🚗','Hyundai':'🚙','Kia':'🚙','Seat':'🚗','Fiat':'🚗'};

  const _zi=(d)=>{ if(!d) return ''; const t=new Date(d); if(isNaN(t)) return ''; const now=new Date(); const same=t.toDateString()===now.toDateString(); const y=new Date(now-86400000).toDateString()===t.toDateString(); const hm=t.toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'}); return same?'azi la '+hm:(y?'ieri la '+hm:t.toLocaleDateString('ro-RO',{day:'numeric',month:'long',year:'numeric'})); };
  grid.innerHTML += rezultate.map((a, i) => {
    const idx = startIdx + i;
    const emoji = carEmojis[a.brand] || '🚗';
    const esteAlMeu = a.user_id === currentUser?.id;
    const foto = (a.fotos&&a.fotos[0])||a.foto||'';
    const nFoto = (a.fotos&&a.fotos.filter(Boolean).length)||(foto?1:0);
    const loc = [a.localitate,a.judet].filter(Boolean).join(', ') || 'România';
    const reakt = a.bumped_at && a.pachet && a.pachet!=='start' ? 'Reactualizat '+_zi(a.bumped_at) : _zi(a.created_at);
    const chips = [a.year, a.km?Number(a.km).toLocaleString('ro-RO')+' km':'', a.combustibil, a.cutie_viteze, a.caroserie, (a.motor_cm3?a.motor_cm3+' cm³':'') ].filter(Boolean);
    const titlu = _rEsc(((a.brand||'')+' '+(a.model||'')+' '+(a.year||'')).trim());
    return `<div class="piata-row" onclick="showAnuntModal(window._piataRezultate[${idx}])" style="display:flex;gap:0;background:rgba(255,255,255,0.04);border:1px solid ${a.promo_active?'rgba(245,197,66,0.55)':'rgba(255,255,255,0.08)'};border-radius:12px;overflow:hidden;cursor:pointer;transition:background .15s" onmouseover="this.style.background='rgba(255,255,255,0.07)'" onmouseout="this.style.background='rgba(255,255,255,0.04)'">
      <div class="piata-row-img" style="width:210px;min-height:150px;flex-shrink:0;background:linear-gradient(135deg,rgba(79,125,255,0.12),rgba(200,150,12,0.08));display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
        ${foto?`<img src="${foto}" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`:`<div style="font-size:54px">${emoji}</div>`}
        ${a.status==='vandut'&&typeof aaSoldBanner==='function'?aaSoldBanner(20):''}
        ${(a.id&&!esteAlMeu&&typeof favHeartHtml==='function')?`<div style="position:absolute;top:8px;right:8px;z-index:2">${favHeartHtml(a.id,34)}</div>`:''}
        ${nFoto>1?`<div style="position:absolute;bottom:8px;left:8px;background:rgba(0,0,0,0.7);color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:8px">📷 ${nFoto}</div>`:''}
      </div>
      <div style="flex:1;min-width:0;padding:12px 16px;display:flex;flex-direction:column;justify-content:space-between;gap:6px">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start">
          <div style="min-width:0">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:4px">
              ${a.promo_active?`<span style="background:linear-gradient(135deg,#f5c542,#e0a100);color:#1a1200;font-size:10px;font-weight:800;padding:2px 8px;border-radius:10px">⭐ PROMOVAT</span>`:''}
              ${esteAlMeu?`<span style="background:rgba(79,125,255,0.9);color:#fff;font-size:10px;font-weight:800;padding:2px 8px;border-radius:10px">AL MEU</span>`:''}
              <span style="background:rgba(255,255,255,0.08);color:var(--t2);font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px">Utilizat</span>
            </div>
            <div style="font-size:16px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${titlu}</div>
          </div>
          <div style="text-align:right;flex-shrink:0"><div style="font-size:19px;font-weight:900;color:var(--gold);white-space:nowrap">${Number(a.pret).toLocaleString('ro-RO')} €</div>${a.negociabil?'<div style="font-size:11px;font-weight:700;color:var(--green);text-align:right">🤝 Negociabil</div>':''}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${chips.map(c=>`<span style="font-size:11px;color:var(--t2);background:rgba(255,255,255,0.06);border-radius:6px;padding:3px 8px">${_rEsc(c)}</span>`).join('')}</div>
        <div style="font-size:11px;color:var(--t3)">📍 ${_rEsc(loc)}${reakt?' · '+reakt:''}</div>
      </div>
    </div>`;
  }).join('');

  _piataOffset += rezultate.length;
  if(countEl && totalCount !== null) countEl.textContent = `${window._piataRezultate.length} din ${totalCount} anunțuri`;
  if(moreBtn) moreBtn.style.display = (totalCount !== null && window._piataRezultate.length < totalCount) ? 'inline-block' : 'none';

  if(typeof piataSimilarLoad==='function') piataSimilarLoad();
  if(typeof favLoadIds==='function' && !window._favLoaded){ window._favLoaded=true; favLoadIds(); }
  piataPopulateBrands();
  if(document.getElementById('piata-f-model')?.options.length <= 1) piataPopulateModels();
}



// ═══ RAPORT AUTOASSIST pentru anunț ═══
// Momentan GRATUIT. Ca să-l faci cu plată mai târziu: pune RAPORT_PRET_RON > 0 și leagă plata în vanzRaportPoateFi().
const RAPORT_PRET_RON = 0;
function vanzRaportPoateFi(){ return RAPORT_PRET_RON === 0 || vanzEstePrem(); }

function _rEsc(x){ return String(x==null?'':x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function _rDate(d){ const p=String(d||'').slice(0,10).split('-'); return p.length===3&&p[0].length===4?p[2]+'.'+p[1]+'.'+p[0]:_rEsc(d||''); }

// Construiește raportul (snapshot) din datele mașinii din aplicație. NU include numărul de înmatriculare, costuri, facturi sau observații private.
function vanzBuildRaport(c, kmDeclarat){
  const azi=new Date().toISOString().slice(0,10);
  const doc=(k)=>{ const d=c.docs&&c.docs[k]; if(!d) return null; return {exp:String(d).slice(0,10), valid:String(d).slice(0,10)>=azi}; };
  let mnt=[], fuel=[];
  try{ mnt=JSON.parse(localStorage.getItem('mnt_'+c.id)||'[]'); }catch(e){}
  try{ fuel=JSON.parse(localStorage.getItem('fuel_'+c.id)||'[]'); }catch(e){}
  mnt=(Array.isArray(mnt)?mnt:[]).filter(m=>m&&m.tip&&m.data);
  fuel=(Array.isArray(fuel)?fuel:[]).filter(f=>f&&f.data&&Number(f.km)>0&&Number(f.litri)>0);
  mnt.sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const service=mnt.slice(0,80).map(m=>({data:String(m.data).slice(0,10),tip:String(m.tip).slice(0,60),km:m.km?Number(m.km):null,furnizor:m.furnizor?String(m.furnizor).slice(0,60):null,detalii:m.detalii?String(m.detalii).slice(0,600):null,factura:!!m.factura}));

  // Ultima intervenție per tip
  const ultimele={}; mnt.forEach(m=>{ if(!ultimele[m.tip]) ultimele[m.tip]={data:String(m.data).slice(0,10),km:m.km?Number(m.km):null}; });

  // Consum mediu (metoda plin-la-plin)
  const fa=fuel.slice().sort((a,b)=>Number(a.km)-Number(b.km));
  let litri=0,km=0,seg=0,prevFull=null,acc=0;
  fa.forEach(f=>{
    if(prevFull!==null){ acc+=Number(f.litri); }
    if(f.plin!==false){
      if(prevFull!==null && Number(f.km)>prevFull){ litri+=acc; km+=Number(f.km)-prevFull; seg++; }
      prevFull=Number(f.km); acc=0;
    }
  });
  let consum=null;
  if(seg>=1 && km>=200){ const v2=litri/km*100; if(v2>=2&&v2<=40) consum=Math.round(v2*10)/10; }

  // Consistența kilometrajului în timp (service + alimentări)
  const pts=[]; mnt.forEach(m=>{ if(m.km) pts.push([String(m.data).slice(0,10),Number(m.km)]); });
  fuel.forEach(f=>pts.push([String(f.data).slice(0,10),Number(f.km)]));
  pts.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]);
  let anomalie=false; for(let i=1;i<pts.length;i++){ if(pts[i][1]<pts[i-1][1]-100){ anomalie=true; break; } }
  const kmMax=pts.length?Math.max(...pts.map(p=>p[1])):null;

  const datesAll=[...mnt.map(m=>String(m.data).slice(0,10)),...fuel.map(f=>String(f.data).slice(0,10))].sort();
  return {
    v:1, generat:new Date().toISOString(),
    km_declarat: kmDeclarat?Number(kmDeclarat):(c.km?Number(c.km):null),
    km_max_inregistrat:kmMax,
    km_consistent: pts.length>=2 ? !anomalie : null,
    puncte_km: pts.length,
    documente:{rca:doc('rca'),itp:doc('itp'),rov:doc('rov'),ext:doc('ext'),trz:doc('trz')},
    service, ultimele,
    combustibil: fuel.length?{alimentari:fuel.length,consum_mediu:consum}:null,
    de_la: datesAll.length?datesAll[0]:null
  };
}

function vanzRaportHtml(r, titlu){
  if(!r||typeof r!=='object') return '<div style="padding:20px;color:var(--t3)">Raport indisponibil.</div>';
  const sec=(t,body)=>`<div style="margin-bottom:16px"><div style="font-size:12px;font-weight:700;color:var(--t3);letter-spacing:1px;margin-bottom:8px">${t}</div>${body}</div>`;
  const docRow=(ic,nume,d)=>{
    if(!d||!d.exp) return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--b2);font-size:13px"><span>${ic} ${nume}</span><span style="color:var(--t3)">nedeclarat</span></div>`;
    const ok=!!d.valid; return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--b2);font-size:13px"><span>${ic} ${nume}</span><span style="font-weight:700;color:${ok?'var(--green)':'var(--red)'}">${ok?'✓ valabil până la ':'✗ expirat la '}${_rDate(d.exp)}</span></div>`;
  };
  const D=r.documente||{};
  let h='';
  const kmTxt=r.km_consistent===true?'<span style="color:var(--green);font-weight:700">✓ Kilometraj consecvent în istoricul înregistrat</span>':r.km_consistent===false?'<span style="color:var(--amber);font-weight:700">⚠️ Kilometrajul înregistrat nu crește constant — cere explicații vânzătorului</span>':'<span style="color:var(--t3)">Prea puține înregistrări pentru o verificare a kilometrajului</span>';
  h+=sec('🛣️ KILOMETRAJ',`<div style="font-size:13px;line-height:1.7">${r.km_declarat?'Declarat de vânzător: <strong>'+Number(r.km_declarat).toLocaleString('ro-RO')+' km</strong><br>':''}${r.km_max_inregistrat?'Cel mai mare km înregistrat în aplicație: <strong>'+Number(r.km_max_inregistrat).toLocaleString('ro-RO')+' km</strong><br>':''}${kmTxt}</div>`);
  h+=sec('📄 DOCUMENTE',docRow('🛡️','RCA',D.rca)+docRow('🔬','ITP',D.itp)+docRow('🛣️','Rovinietă',D.rov)+docRow('🧯','Extinctor',D.ext)+docRow('🏥','Trusă medicală',D.trz));
  const sv=Array.isArray(r.service)?r.service:[];
  const svRow=m=>`<div style="padding:8px 0;border-bottom:1px solid var(--b2);font-size:13px"><div style="display:flex;justify-content:space-between;gap:8px"><strong>${_rEsc(m.tip)}</strong><span style="color:var(--t3);white-space:nowrap">${_rDate(m.data)}</span></div><div style="font-size:12px;color:var(--t2)">${m.km?Number(m.km).toLocaleString('ro-RO')+' km':''}${m.km&&m.furnizor?' · ':''}${_rEsc(m.furnizor||'')}</div>${m.detalii?`<div style="font-size:12px;color:var(--t2);white-space:pre-line;margin-top:3px">${_rEsc(m.detalii)}</div>`:''}${m.factura?`<div style="font-size:11px;color:var(--green);margin-top:3px">🧾 Factură păstrată de vânzător — o poți cere la vizionare</div>`:''}</div>`;
  h+=sec('🔧 ISTORIC SERVICE COMPLET ('+sv.length+')',sv.length?sv.map(svRow).join(''):'<div style="font-size:13px;color:var(--t3)">Vânzătorul nu a înregistrat intervenții de service în aplicație.</div>');
  const cb=r.combustibil;
  if(cb && cb.consum_mediu) h+=sec('⛽ CONSUM',`<div style="font-size:13px">Consum mediu real: <strong>${Number(cb.consum_mediu).toLocaleString('ro-RO')} L/100 km</strong> <span style="color:var(--t3)">(calculat din alimentările vânzătorului)</span></div>`);
  h+=`<div style="font-size:11px;color:var(--t3);line-height:1.6;padding:10px 12px;background:var(--s2);border-radius:10px">ℹ️ Raport generat din datele introduse de vânzător în AutoAssist la ${_rDate(r.generat)}. Informațiile sunt declarate de proprietar și <strong>nu sunt verificate de AutoAssist</strong>. Pentru istoric verificat (km reali, accidente) folosește un raport carVertical.</div>`;
  return `<div style="font-size:20px;font-weight:900;margin-bottom:4px">📋 Raport AutoAssist</div><div style="font-size:12px;color:var(--t3);margin-bottom:16px">${_rEsc(titlu||'')}</div>${h}`;
}

function vanzRaportOpen(r, titlu){
  document.getElementById('mo-raport')?.remove();
  document.body.insertAdjacentHTML('beforeend',`<div id="mo-raport" style="position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:10000;overflow-y:auto;padding:20px 16px" onclick="if(event.target===this)this.remove()"><div style="background:var(--s1);border:1px solid var(--b2);border-radius:20px;max-width:620px;margin:0 auto;padding:22px;position:relative" onclick="event.stopPropagation()"><button onclick="document.getElementById('mo-raport').remove()" style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.1);border:none;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:18px">×</button>${vanzRaportHtml(r,titlu)}</div></div>`);
}

// Previzualizare pentru vânzător (butonul din formular)
function vanzRaportPreview(){
  const c=vanzCar();
  if(!c){ if(typeof showNotification==='function') showNotification('Alege mașina','Selectează mai întâi mașina pe care o vinzi.'); return; }
  const kmEl=document.getElementById('vanz-km');
  const r=vanzBuildRaport(c, kmEl&&kmEl.value?kmEl.value:c.km);
  vanzRaportOpen(r, (c.brand||'')+' '+(c.model||'')+' '+(c.year||''));
}
// compatibilitate cu butonul vechi
function vanzAdaugaRaportService(){ vanzRaportPreview(); }

// Buton din anunț (cumpărător)
function anuntVeziRaport(){
  const a=window._anuntCur; if(!a||!a.raport) return;
  vanzRaportOpen(a.raport,(a.brand||'')+' '+(a.model||'')+' '+(a.year||''));
}
