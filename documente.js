// ═══ CALCULATOR COSTURI ═══
function prefillCostCar() {
  const sel = document.getElementById('cost-car');
  const car = cars.find(c => c.id == sel.value);
  if(!car) return;
}

// ═══ DOCUMENTE PERSONALE ═══
function docTab(tab) {
  ['buletin','permis','talon','altele'].forEach(t => {
    const panel = document.getElementById('docpanel-'+t);
    const btn = document.getElementById('doctab-'+t);
    if(panel) panel.style.display = t === tab ? 'block' : 'none';
    if(btn) {
      btn.style.background = t === tab ? 'var(--accent)' : 'var(--s2)';
      btn.style.color = t === tab ? '#fff' : 'var(--t1)';
    }
  });
}

function processDoc(type, input) {
  const file = input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    const dataUrl = e.target.result;
    // Arată preview
    const img = document.getElementById(type+'-img');
    const prev = document.getElementById(type+'-preview');
    if(img && prev) { img.src = dataUrl; prev.style.display = 'block'; }
    // Salvează poza în localStorage
    try { localStorage.setItem('doc_img_'+type, await _docResize(dataUrl,1800)); } catch(e) {}
    // Încearcă extragere date cu Claude Vision
    var _mode=(window._docScan&&window._docScan[type])||'auto'; try{ delete window._docScan[type]; }catch(e){}
    if(_mode==='manual'){
      _docDiag(type,'✅ Poza a fost înlocuită. Datele au rămas neschimbate — modifică-le manual mai jos și apasă <b>Salvează</b>.',true);
      try{ _docSaveSilent(type); }catch(e){}
    } else {
      if(_mode==='auto-replace'){ (_DOC_FIELDS[type]||[]).forEach(function(id){ var el=document.getElementById(id); if(el) el.value=''; }); }
      await extractDocData(type, dataUrl);
    }
    try{ loadDocData(type); renderDocCards(); }catch(e){}
  };
  reader.readAsDataURL(file);
}

function _docNorm(t){ return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim(); }
function _docDate(v,last){
  if(!v) return '';
  v=String(v).trim();
  if(/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  var m=v.match(/(\d{1,2})\s*[.\/-]\s*(\d{1,2})\s*[.\/-]\s*(\d{4}|\d{2})/g);
  if(!m) return '';
  var p=(last?m[m.length-1]:m[0]).match(/(\d{1,2})\s*[.\/-]\s*(\d{1,2})\s*[.\/-]\s*(\d{4}|\d{2})/);
  var y=p[3].length===2?'20'+p[3]:p[3];
  return y+'-'+('0'+p[2]).slice(-2)+'-'+('0'+p[1]).slice(-2);
}
var _DOC_JUDETE={AB:'Alba',AR:'Arad',AG:'Argeș',BC:'Bacău',BH:'Bihor',BN:'Bistrița-Năsăud',BT:'Botoșani',BV:'Brașov',BR:'Brăila',B:'București',BZ:'Buzău',CS:'Caraș-Severin',CL:'Călărași',CJ:'Cluj',CT:'Constanța',CV:'Covasna',DB:'Dâmbovița',DJ:'Dolj',GL:'Galați',GR:'Giurgiu',GJ:'Gorj',HR:'Harghita',HD:'Hunedoara',IL:'Ialomița',IS:'Iași',IF:'Ilfov',MM:'Maramureș',MH:'Mehedinți',MS:'Mureș',NT:'Neamț',OT:'Olt',PH:'Prahova',SM:'Satu Mare',SJ:'Sălaj',SB:'Sibiu',SV:'Suceava',TR:'Teleorman',TM:'Timiș',TL:'Tulcea',VS:'Vaslui',VL:'Vâlcea',VN:'Vrancea'};
function _docSelect(el,val){
  if(!el||!val) return false;
  var raw=String(val).trim(), up=raw.toUpperCase().replace(/[^A-Z]/g,'');
  var want=_DOC_JUDETE[up]?_DOC_JUDETE[up]:raw, n=_docNorm(want);
  if(!n) return false;
  for(var i=0;i<el.options.length;i++){ var o=el.options[i], on=_docNorm(o.value||o.text); if(on===n){ el.value=o.value||o.text; return true; } }
  for(var j=0;j<el.options.length;j++){ var o2=el.options[j], on2=_docNorm(o2.value||o2.text); if(on2 && (on2.indexOf(n)===0||n.indexOf(on2)===0)){ el.value=o2.value||o2.text; return true; } }
  return false;
}
// Micșorează poza (max 1600px, JPEG) ca să nu depășească limita AI și să încapă în browser; PDF-urile trec neschimbate
function _docResize(dataUrl,maxPx){
  return new Promise(function(res){
    if(!/^data:image\//.test(dataUrl)) return res(dataUrl);
    var im=new Image();
    im.onload=function(){
      try{
        var w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,maxPx/Math.max(w,h));
        var c=document.createElement('canvas'); c.width=Math.round(w*k); c.height=Math.round(h*k);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        res(c.toDataURL('image/jpeg',0.85));
      }catch(e){ res(dataUrl); }
    };
    im.onerror=function(){ res(dataUrl); };
    im.src=dataUrl;
  });
}

function _docDiag(type,html,ok){
  try{
    var dg=document.getElementById('ocr-diag-'+type);
    if(!html){ if(dg) dg.remove(); return; }
    if(!dg){ var pv=document.getElementById(type+'-preview'); if(!pv) return; dg=document.createElement('div'); dg.id='ocr-diag-'+type; pv.parentNode.insertBefore(dg,pv.nextSibling); }
    dg.style.cssText='margin:10px 0;padding:14px 16px;border-radius:12px;font-size:14px;font-weight:600;color:var(--t1);line-height:1.5;word-break:break-word;'+(ok?'background:rgba(79,125,255,0.18);border:2px solid rgba(79,125,255,0.7)':'background:rgba(255,170,0,0.12);border:2px solid rgba(255,170,0,0.6);font-weight:500;font-size:13px');
    dg.innerHTML=html;
    if(ok){ try{ dg.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){} }
  }catch(e){}
}
async function docRescan(type){
  var img=localStorage.getItem('doc_img_'+type);
  if(!img){ showNotification('⚠️','Nu există poză salvată. Încarcă mai întâi documentul.'); return; }
  if(!/^data:image\//.test(img)){ _docDiag(type,'⚠️ Scanarea AI merge doar pe poze (JPG/PNG), nu pe PDF. Completează manual.'); return; }
  await extractDocData(type,img);
  try{ renderDocCards(); }catch(e){}
}

async function extractDocData(type, imageDataUrl) {
  _docDiag(type,'<span style="display:inline-block;animation:aaspin 1s linear infinite">⏳</span> Se citesc datele din document… poți aștepta 5–15 secunde',true);
  try{ return await _extractDocDataInner(type, imageDataUrl); }
  catch(e){
    console.warn('OCR doc excepție:', e);
    _docDiag(type,_docFriendlyFail(type,String(e&&e.message||e)));
  }
}


/* ═══ Verificare tip document: dacă poza nu e documentul cerut, nu completăm nimic ═══ */
var _DOC_WHAT={buletin:'o carte de identitate românească (buletin)',permis:'un permis de conducere',talon:'un certificat de înmatriculare (talon) auto',rovinieta:'o rovinietă (dovadă de plată rovinietă) din România'};
function _docGate(type){ return _DOC_WHAT[type]?(' VERIFICARE OBLIGATORIE: mai întâi stabilește dacă imaginea conține chiar '+_DOC_WHAT[type]+'. Dacă NU (alt document, alt obiect, ecran, laptop, perete, poză neclară etc.), returnează DOAR {"valid":false,"gasit":"ce vezi, maxim 6 cuvinte"}. Dacă DA, adaugă în JSON câmpul "valid":true.'):''; }
function _docNotMsg(type,o){ return 'Aceasta nu pare '+(_DOC_WHAT[type]||'documentul cerut')+'.'+(o&&o.gasit?' Am văzut: <b>'+String(o.gasit).replace(/[<>&]/g,'')+'</b>.':'')+' Nu am completat nimic.'; }
function _docReject(type,o){
  try{ localStorage.removeItem('doc_img_'+type); }catch(e){}
  try{ var img=document.getElementById(type+'-img'), prev=document.getElementById(type+'-preview'); if(img) img.src=''; if(prev) prev.style.display='none'; var a=document.getElementById('doc-actions-'+type); if(a) a.remove(); }catch(e){}
  try{ _docDiag(type,'❌ <b>'+_docNotMsg(type,o)+'</b> Am șters poza greșită. Fă poza documentului corect.<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" onclick="docWizard(\''+type+'\',{scan:true})">📷 Refă pozele</button></div>',false); }catch(e){}
  try{ showNotification('❌ Nu e documentul cerut', 'Poza nu conține '+(_DOC_WHAT[type]||'documentul')+'. Am șters-o; încearcă din nou.'); }catch(e){}
  try{ renderDocCards(); }catch(e){}
}
async function _extractDocDataInner(type, imageDataUrl) {
  const _arr = Array.isArray(imageDataUrl)?imageDataUrl:[imageDataUrl];
  const _blocks = [];
  for(const u of _arr){ const sm=await _docResize(u,1600); _blocks.push({type:'image',source:{type:'base64',media_type:sm.split(';')[0].split(':')[1],data:sm.split(',')[1]}}); }
  const ctx = 'Utilizatorul își încarcă propriul document în aplicația AutoAssist, ca formularele lui să fie completate automat. Transcrie exact textul tipărit pe document. Dacă un câmp nu se vede clar, pune "" pentru el. '+(_blocks.length>1?'Primești DOUĂ poze (fața și verso) ale aceluiași document: combină informațiile din ambele. ':'');
  const prompts = {
    buletin: ctx+'Document: carte de identitate românească. Returnează JSON: { "familie": "numele de familie, exact din rubrica Nume/Nom/Last name de pe FAȚA cărții (NU din banda MRZ de jos, NU include IDROU sau alte prefixe)", "prenume": "prenumele, exact din rubrica Prenume/Prénom/First name (poate fi compus, ex: Nicolae-Cătălin)", "nume": "NUME Prenume (ex: Popescu Ion)", "cnp": "cele 13 cifre de lângă eticheta CNP de pe FAȚA buletinului (începe cu 1-8), NU din banda MRZ de jos", "dob": "YYYY-MM-DD (din CNP sau din document)", "serie": "seria și numărul, ex: DD 939887", "adresa": "strada, număr, bloc, scară, etaj, apartament (fără localitate)", "oras": "localitatea/orașul domiciliului, ex: Găești", "judet": "județul domiciliului (cod sau nume)", "exp": "data de expirare YYYY-MM-DD (ultima dată din câmpul Valabilitate)", "mrz2": "a doua linie din banda MRZ de jos (șirul cu <), transcrisă exact, caracter cu caracter" }. Păstrează exact literele și cifrele din adresă (ex: sc.C6 rămâne C6, nu 06). Răspunde DOAR cu JSON valid.',
    permis: ctx+'Document: permis de conducere românesc (fața: câmpurile 1-5; verso: tabelul categoriilor cu câmpurile 9, 10, 11, 12). Returnează JSON: { "nr": "numărul permisului (câmpul 5)", "data": "data eliberării YYYY-MM-DD (câmpul 4a)", "exp": "data expirării YYYY-MM-DD (câmpul 4b)", "elib": "autoritatea emitentă (câmpul 4c)", "cats": [ { "cat": "categoria, ex: B", "data": "data de la care e valabilă categoria YYYY-MM-DD (câmpul 10)", "exp": "data expirării categoriei YYYY-MM-DD (câmpul 11)", "restr": "restricții/mențiuni (câmpul 12) sau \"\"" } ] }. Include în "cats" TOATE categoriile care apar scrise pe permis (și cele fără date). Răspunde DOAR cu JSON valid.',
    talon: ctx+'Document: certificat de înmatriculare (talon) românesc. Returnează JSON: { "nr": "număr de înmatriculare (A)", "vin": "serie șasiu (E)", "marca": "(D.1)", "model": "(D.3)", "an": "anul fabricației", "cmc": "capacitate cilindrică (P.1)", "kw": "putere kW (P.2)", "combustibil": "Benzină / Motorină / Hibrid / Electric / GPL", "culoare": "(R)" }. Răspunde DOAR cu JSON valid.'
  };
  if(!prompts[type]) return;
  const token = await aaAuthHeader();
  async function ask(text){
    const res = await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent', {
      method:'POST', headers:{'Content-Type':'application/json','Authorization':token},
      body: JSON.stringify({ model:'claude-sonnet-4-5', max_tokens:1400,
        system:'Ești un sistem OCR pentru documente românești. Returnezi DOAR JSON valid, fără explicații.',
        messages:[{role:'user',content:_blocks.concat([{type:'text',text:text}])}] })
    });
    const data = await res.json();
    if(data.error) throw new Error(typeof data.error==='string'?data.error:(data.error.message||'eroare server'));
    let reply = data.reply || '';
    if(!reply && Array.isArray(data.content)) reply = data.content.map(b=>b.type==='text'?b.text:'').join('');
    return reply;
  }
  let lastReply='', lastErr='';
  for(let attempt=0; attempt<2; attempt++){
    try{
      lastReply = await ask((attempt===0 ? prompts[type] : prompts[type]+' Este o transcriere de text pentru completarea unui formular, nu identificarea persoanei. Completează tot ce poți citi.')+_docGate(type));
      const jm = lastReply.replace(/```json|```/g,'').match(/\{[\s\S]*\}/);
      if(!jm){ lastErr='răspuns fără date'; continue; }
      let _obj = JSON.parse(jm[0]);
      if(_obj.valid===false){ _docReject(type,_obj); return; }
      if(type==='buletin'){ try{ _obj = await _docFixBuletin(_obj,_arr); }catch(e){} }
      const n = fillDocFields(type, _obj);
      if((type==='buletin'||type==='permis'||type==='talon') && n<2){
        (_DOC_FIELDS[type]||[]).forEach(function(id){ var el=document.getElementById(id); if(el) el.value=''; });
        if(type==='permis'){ window._permCats=[]; try{permCatsRender();}catch(e){} }
        lastErr='am putut citi prea puține date — poza nu pare '+(_DOC_WHAT[type]||'documentul'); continue;
      }
      if(n>0){
        try{ var dg0=document.getElementById('ocr-diag-'+type); if(dg0) dg0.remove(); }catch(e){}
        try{ _docSaveSilent(type); }catch(e){}
        showNotification('✅ Date extrase!', 'Am completat '+n+' câmpuri. Verifică și corectează dacă e necesar.');
        try{ renderDocCards(); }catch(e){}
        return;
      }
      lastErr='nu am găsit date citibile';
    }catch(e){ lastErr=String(e.message||e); if(/autentific|limit/i.test(lastErr)) break; }
  }
  console.warn('OCR doc eșuat:', lastErr, lastReply.slice(0,200));
  try{
    var dg=document.getElementById('ocr-diag-'+type);
    if(!dg){ var pv=document.getElementById(type+'-preview'); if(pv){ dg=document.createElement('div'); dg.id='ocr-diag-'+type; dg.style.cssText='margin:8px 0;padding:10px 12px;border-radius:10px;background:rgba(255,170,0,0.1);border:1px solid rgba(255,170,0,0.35);font-size:12px;color:var(--t2);line-height:1.5;word-break:break-word'; pv.parentNode.insertBefore(dg,pv.nextSibling); } }
    _docDiag(type,_docFriendlyFail(type,lastErr),false);
  }catch(e){}
  showNotification('💡 Completare manuală', 'Nu am putut citi datele din poză. Refă poza sau completează manual.');
}

function fillDocFields(type, data) {
  const ids = {
    buletin: { 'bul-nume':'nume','bul-cnp':'cnp','bul-serie':'serie','bul-adresa':'adresa','bul-oras':'oras' },
    permis:  { 'perm-nr':'nr','perm-cat':'categorii','perm-elib':'elib' },
    talon:   { 'tal-nr':'nr','tal-vin':'vin','tal-marca':'marca','tal-model':'model','tal-an':'an','tal-cmc':'cmc','tal-kw':'kw','tal-culoare':'culoare' }
  }[type] || {};
  const dates = {
    buletin: { 'bul-dob':['dob',false], 'bul-exp':['exp',true] },
    permis:  { 'perm-data':['data',false], 'perm-exp':['exp',true] },
    talon:   {}
  }[type] || {};
  if(type==='buletin' && data.cnp){
    var c=String(data.cnp).replace(/\D/g,''), okc=false;
    if(c.length===13 && /^[1-8]/.test(c)){ var w=[2,7,9,1,4,6,3,5,8,2,7,9], sm=0; for(var i=0;i<12;i++) sm+=w[i]*(+c[i]); var r=sm%11; if(r===10) r=1; okc=(r===+c[12]); }
    if(okc){ data.cnp=c; } else { delete data.cnp; window._docCnpBad=true; try{ showNotification('⚠️ CNP necitit corect','Scrie CNP-ul manual, nu am reușit să-l citesc sigur din poză.'); }catch(e){} }
  }
  if(type==='permis' && Array.isArray(data.cats)){
    window._permCats=data.cats.filter(function(c){return c&&String(c.cat||'').trim();}).map(function(c){ return {cat:String(c.cat).trim().toUpperCase(),data:_docDate(c.data,false),exp:_docDate(c.exp,true),restr:String(c.restr||'').trim()}; }).filter(function(c){return c.data||c.exp;});
    if(window._permCats.length){ data.categorii=window._permCats.map(function(c){return c.cat;}).join(', '); }
    try{ permCatsRender(); }catch(e){}
  }
  let n=0;
  Object.entries(ids).forEach(([id,k])=>{ const el=document.getElementById(id); let v=data[k]; if(el && v!==undefined && v!==null && String(v).trim()){ el.value=String(v).trim(); n++; } });
  Object.entries(dates).forEach(([id,[k,last]])=>{ const el=document.getElementById(id); const v=_docDate(data[k],last); if(el && v){ el.value=v; n++; } });
  if(type==='buletin' && data.judet){ if(_docSelect(document.getElementById('bul-judet'),data.judet)) n++; }
  if(type==='talon' && data.combustibil){
    const el=document.getElementById('tal-comb'), c=_docNorm(data.combustibil);
    if(el){ const map=c.indexOf('motorin')>=0||c.indexOf('diesel')>=0?'motorin':c.indexOf('benzin')>=0||c.indexOf('petrol')>=0?'benzin':c.indexOf('hibrid')>=0||c.indexOf('hybrid')>=0?'hibrid':c.indexOf('electric')>=0?'electric':c.indexOf('gpl')>=0||c.indexOf('lpg')>=0?'gpl':c;
      for(let o of el.options){ if(_docNorm(o.value||o.text).indexOf(map)===0){ el.value=o.value||o.text; n++; break; } } }
  }
  if(type==='permis' && window._permCats && window._permCats.length) n+=window._permCats.length;
  return n;
}

function saveDocDate(type) {
  const fields = {
    buletin: ['bul-nume','bul-cnp','bul-dob','bul-serie','bul-adresa','bul-oras','bul-judet','bul-exp'],
    permis:  ['perm-nr','perm-data','perm-exp','perm-cat','perm-elib'],
    talon:   ['tal-nr','tal-vin','tal-marca','tal-model','tal-an','tal-cmc','tal-kw','tal-comb','tal-culoare'],
  };
  const data = {};
  (fields[type]||[]).forEach(id => {
    const el = document.getElementById(id);
    if(el) data[id] = el.value;
  });
  if(type==='permis') data['perm-cats']=window._permCats||[];
  localStorage.setItem('docdate_'+type, JSON.stringify(data));
  const status = document.getElementById(type.substring(0,3)+'-status') || document.getElementById('tal-status') || document.getElementById('perm-status') || document.getElementById('bul-status');
  if(status) {
    status.style.display = 'block';
    status.style.background = 'rgba(0,232,154,0.1)';
    status.style.color = 'var(--green)';
    status.textContent = '✅ Date salvate cu succes!';
    setTimeout(() => status.style.display='none', 3000);
  }
  showNotification('✅ Salvat!', 'Datele din '+type+' sunt stocate și vor fi folosite la completarea automată.');
}

function loadDocData(type) {
  const saved = JSON.parse(localStorage.getItem('docdate_'+type)||'{}');
  if(type==='permis'){ window._permCats=Array.isArray(saved['perm-cats'])?saved['perm-cats'].filter(function(c){return c&&(c.data||c.exp);}):[]; try{ permCatsRender(); }catch(e){} }
  Object.entries(saved).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if(el && val && typeof val==='string') el.value = val;
  });
  const img = localStorage.getItem('doc_img_'+type);
  if(img) {
    const imgEl = document.getElementById(type+'-img');
    const prev = document.getElementById(type+'-preview');
    if(imgEl && prev) {
      imgEl.src = img;
      prev.style.display = 'block';
      // Adaug butoane Vezi + Descarcă dacă nu există deja
      if(!document.getElementById('doc-actions-'+type)) {
        const actEl = document.createElement('div');
        actEl.id = 'doc-actions-'+type;
        actEl.style.cssText = 'display:flex;gap:8px;margin-top:8px;justify-content:center;flex-wrap:wrap';
        actEl.innerHTML = `
          <button onclick="docRescan('${type}')" style="background:rgba(176,124,255,0.12);border:1px solid rgba(176,124,255,0.4);color:#b07cff;border-radius:8px;padding:7px 16px;cursor:pointer;font-size:12px;font-weight:700">🔍 Scanează datele</button>
          <button onclick="viewDocImg('${type}')" style="background:rgba(79,125,255,0.1);border:1px solid rgba(79,125,255,0.3);color:var(--accent);border-radius:8px;padding:7px 16px;cursor:pointer;font-size:12px;font-weight:700">👁️ Vizualizează</button>
          <button onclick="downloadDocImg('${type}')" style="background:rgba(0,232,154,0.1);border:1px solid rgba(0,232,154,0.3);color:var(--green);border-radius:8px;padding:7px 16px;cursor:pointer;font-size:12px;font-weight:700">⬇️ Descarcă</button>
          <button onclick="docReplace('${type}')" style="background:rgba(240,180,41,0.1);border:1px solid rgba(240,180,41,0.35);color:var(--gold);border-radius:8px;padding:7px 16px;cursor:pointer;font-size:12px;font-weight:700">🔄 Înlocuiește</button>
          <button onclick="docPhotoDelete('${type}')" style="background:rgba(255,59,59,0.1);border:1px solid rgba(255,59,59,0.3);color:var(--red);border-radius:8px;padding:7px 16px;cursor:pointer;font-size:12px;font-weight:700">🗑️ Șterge</button>`;
        prev.appendChild(actEl);
      }
    }
  }
}

function viewDocImg(type) {
  const img = localStorage.getItem('doc_img_'+type);
  if(!img) return;
  const names = {buletin:'Buletin/CI', permis:'Permis Auto', talon:'Talon Mașină'};
  document.getElementById('doc-viewer-modal')?.remove();
  const isPdf = img.startsWith('data:application/pdf');
  document.body.insertAdjacentHTML('beforeend', `
    <div id="doc-viewer-modal" style="position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)this.remove()">
      <div style="background:var(--s1);border:1px solid var(--b2);border-radius:16px;max-width:700px;width:100%;max-height:90vh;display:flex;flex-direction:column;overflow:hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:16px;border-bottom:1px solid var(--b2)">
          <div style="font-weight:700">📄 ${names[type]||type}</div>
          <div style="display:flex;gap:8px">
            <button onclick="downloadDocImg('${type}')" style="background:rgba(0,232,154,0.1);border:1px solid rgba(0,232,154,0.3);color:var(--green);border-radius:8px;padding:6px 14px;cursor:pointer;font-size:12px;font-weight:700">⬇️ Descarcă</button>
            <button onclick="document.getElementById('doc-viewer-modal').remove()" style="background:none;border:none;color:var(--t3);cursor:pointer;font-size:22px">×</button>
          </div>
        </div>
        <div style="flex:1;overflow:auto;padding:16px;display:flex;align-items:center;justify-content:center;background:#111">
          ${isPdf
            ? `<iframe src="${img}" style="width:100%;height:70vh;border:none;border-radius:8px"></iframe>`
            : `<img src="${img}" style="max-width:100%;max-height:70vh;object-fit:contain;border-radius:8px">`}
        </div>
      </div>
    </div>`);
}

function downloadDocImg(type) {
  const img = localStorage.getItem('doc_img_'+type);
  if(!img) return;
  const names = {buletin:'buletin', permis:'permis', talon:'talon'};
  const ext = img.startsWith('data:application/pdf') ? '.pdf' : '.jpg';
  const a = document.createElement('a');
  a.href = img;
  a.download = (names[type]||type) + ext;
  a.click();
}

function deleteDocImg(type) {
  if(!confirm('Ștergi documentul scanat?')) return;
  localStorage.removeItem('doc_img_'+type);
  const imgEl = document.getElementById(type+'-img');
  const prev = document.getElementById(type+'-preview');
  if(imgEl) imgEl.src = '';
  if(prev) prev.style.display = 'none';
  document.getElementById('doc-actions-'+type)?.remove();
}

function addCarFromTalon() {
  const nr = document.getElementById('tal-nr')?.value?.trim().toUpperCase().replace(/\s/g,'');
  const vin = document.getElementById('tal-vin')?.value?.trim();
  const marca = document.getElementById('tal-marca')?.value?.trim();
  const model = document.getElementById('tal-model')?.value?.trim();
  const an = document.getElementById('tal-an')?.value?.trim();
  if(!nr) { showNotification('⚠️','Completează numărul de înmatriculare.'); return; }
  // Pre-completează formularul de adăugare mașină
  openM('add-car');
  setTimeout(() => {
    const plEl = document.getElementById('m-pl');
    const brEl = document.getElementById('m-br');
    const moEl = document.getElementById('m-mo');
    const yrEl = document.getElementById('m-yr');
    if(plEl) { plEl.value = nr; autoFill('m-pl','m-inf'); }
    if(brEl && marca) brEl.value = marca;
    if(moEl && model) moEl.value = model;
    // anul fabricației se completează manual (nu apare în talon)
  }, 300);
  showNotification('🚗 Date completate!', 'Verifică și adaugă mașina în garaj.');
}

// Funcție globală pentru auto-completare din documente personale
// Returnează DOAR datele permise pentru contextul specificat
function getDatePersonale(context) {
  const buletin = JSON.parse(localStorage.getItem('docdate_buletin')||'{}');
  const permis = JSON.parse(localStorage.getItem('docdate_permis')||'{}');
  const talon = JSON.parse(localStorage.getItem('docdate_talon')||'{}');

  // RCA — date proprietar cerute legal de asigurător
  if(context === 'rca') return {
    nume: buletin['bul-nume'] || '',
    adresa: buletin['bul-adresa'] || '',
    oras: buletin['bul-oras'] || '',
    judet: buletin['bul-judet'] || '',
    cnp: buletin['bul-cnp'] || '',
    permisNr: permis['perm-nr'] || '',
  };

  // ITP — doar nume și contact pentru programare
  if(context === 'itp') return {
    nume: buletin['bul-nume'] || '',
    judet: buletin['bul-judet'] || '',
  };

  // Profil — nume și județ
  if(context === 'profil') return {
    nume: buletin['bul-nume'] || '',
    judet: buletin['bul-judet'] || '',
  };

  // Talon — date vehicul (nu date personale)
  if(context === 'talon') return {
    nr: talon['tal-nr'] || '',
    vin: talon['tal-vin'] || '',
    marca: talon['tal-marca'] || '',
    model: talon['tal-model'] || '',
    an: talon['tal-an'] || '',
  };

  // Default — nimic (protecție implicită)
  return {};
}

function _altDiag(html,ok){
  try{
    var g=document.getElementById('altdoc-cam'); if(!g) return; var box=document.getElementById('altdoc-diag');
    if(!html){ if(box) box.remove(); return; }
    if(!box){ box=document.createElement('div'); box.id='altdoc-diag'; g.parentNode.parentNode.insertBefore(box,g.parentNode.nextSibling); }
    box.style.cssText='margin:0 0 12px;padding:14px 16px;border-radius:12px;font-size:14px;font-weight:600;line-height:1.5;color:#fff;'+(ok?'background:#1f3a8a;border:2px solid #7fa6ff':'background:#7a4a00;border:2px solid #ffc447');
    box.innerHTML=html;
  }catch(e){}
}
async function _aiOcrJson(dataUrl,prompt){
  const small=await _docResize(dataUrl,1600), base64=small.split(',')[1], mt=small.split(';')[0].split(':')[1], token=await aaAuthHeader();
  const res=await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent',{method:'POST',headers:{'Content-Type':'application/json','Authorization':token},
    body:JSON.stringify({model:'claude-sonnet-4-5',max_tokens:500,system:'Ești un sistem OCR pentru documente românești. Returnezi DOAR JSON valid, fără explicații.',
      messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:mt,data:base64}},{type:'text',text:'Utilizatorul își încarcă propriul document în AutoAssist ca să-l ai organizat. Transcrie exact textul tipărit. Dacă nu se vede clar pune "". '+prompt}]}]})});
  const j=await res.json(); if(j.error) throw new Error(typeof j.error==='string'?j.error:(j.error.message||'eroare server'));
  const m=String(j.reply||'').replace(/```json|```/g,'').match(/\{[\s\S]*\}/); if(!m) throw new Error('răspuns fără date');
  return JSON.parse(m[0]);
}
const _ALT_TIPURI=['Asigurare CASCO','Poliță RCA','Fișă ITP','Contract vânzare-cumpărare','Factură service','Garanție','Altele'];
async function scanAltDoc(id,dataUrl,mode,autoTip){
  const rov=(mode==='Rovinietă');
  _altDiag('<span style="display:inline-block;animation:aaspin 1s linear infinite">⏳</span> Se citește documentul… poți aștepta 5–15 secunde',true);
  try{
    const o=await _aiOcrJson(dataUrl, rov
      ? _docGate('rovinieta')+' Document: rovinietă (taxă de drum) din România. Returnează JSON: { "nr": "număr de înmatriculare", "start": "data de început YYYY-MM-DD", "exp": "data expirării YYYY-MM-DD", "categorie": "categoria vehiculului" }. Răspunde DOAR cu JSON valid.'
      : 'Returnează JSON: { "tip": "una dintre: '+_ALT_TIPURI.join(' | ')+'", "exp": "data până la care e valabil YYYY-MM-DD sau \"\"", "desc": "descriere scurtă, max 70 caractere: emitent, număr, mașină" }. Răspunde DOAR cu JSON valid.');
    if(rov && o.valid===false){ _altDiag('❌ <b>'+_docNotMsg('rovinieta',o)+'</b> Poza rămâne salvată; o poți șterge din listă.'); return; }
    const list=JSON.parse(localStorage.getItem('altdocs')||'[]'), d=list.find(x=>x.id===id); if(!d) return;
    let n=0;
    const dt=_docDate(o.exp,true); if(dt && !d.exp){ d.exp=dt; n++; }
    if(rov){ const desc=[o.nr,o.categorie?('cat. '+o.categorie):''].filter(Boolean).join(' · '); if(desc && !d.desc){ d.desc=desc; n++; } }
    else{ if(autoTip && o.tip && _ALT_TIPURI.indexOf(o.tip)>=0){ d.tip=o.tip; n++; } if(o.desc && !d.desc){ d.desc=String(o.desc).slice(0,90); n++; } }
    localStorage.setItem('altdocs',JSON.stringify(list)); renderAltDocs(); try{ renderDocCards(); }catch(e){}
    if(n){ _altDiag(''); showNotification('✅ Date extrase!','Am completat '+n+' câmpuri'+(dt?' (valabil până la '+new Date(dt).toLocaleDateString('ro-RO')+')':'')+'. Verifică-le în listă.'); }
    else _altDiag('⚠️ <b>Nu am putut citi datele din poză.</b> Documentul e salvat. Încearcă o poză mai clară, de aproape, cu lumină bună, sau completează manual.');
  }catch(e){ _altDiag('⚠️ <b>Nu am putut citi datele.</b> '+(/fetch|network|Failed|internet/i.test(String(e&&e.message||e))?'Verifică conexiunea la internet și încearcă din nou.':'Documentul e salvat; îl poți completa manual.')); }
}
function _altCtx(){
  const sel = document.getElementById('altdoc-tip')?.value || '__auto';
  const mode = window._altMode || null, autoTip = !mode && sel==='__auto';
  return { mode, autoTip, tip: mode || (autoTip ? 'Altele' : sel), exp: document.getElementById('altdoc-exp')?.value || '', desc: document.getElementById('altdoc-desc')?.value || '' };
}
async function _altSave(fileName, mime, data, c){
  const isImg = /^data:image\//.test(data);
  if(isImg){ try{ data = await _docResize(data,1800); }catch(x){} }
  const id = Date.now() + Math.random();
  const list = JSON.parse(localStorage.getItem('altdocs')||'[]');
  list.unshift({ id, tip:c.tip, exp:c.exp, desc:c.desc, name:fileName, type: isImg?'image/jpeg':mime, data });
  try{ localStorage.setItem('altdocs', JSON.stringify(list)); }
  catch(x){ showNotification('⚠️ Memorie plină','Documentul nu a încăput în browser. Șterge un document vechi.'); return; }
  renderAltDocs(); try{ renderDocCards(); }catch(x){}
  if(isImg) scanAltDoc(id, data, c.mode, c.autoTip);
  else _altDiag('ℹ️ PDF-urile nu se scanează automat. Documentul e salvat; completează valabilitatea manual dacă vrei alertă.',true);
}
function altCamWizard(){
  const c=_altCtx();
  docWizard(c.mode?'rovinieta':'altele',{finish:async function(imgs){ await _altSave('poza-'+Date.now()+'.jpg','image/jpeg',imgs[0],c); }});
}
function addAltDoc(input) {
  const files = Array.from(input.files);
  if(!files.length) return;
  const c=_altCtx();
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => { _altSave(file.name, file.type, e.target.result, c); };
    reader.readAsDataURL(file);
  });
  input.value = '';
}

function renderAltDocs() {
  const el = document.getElementById('altdoc-list');
  if(!el) return;
  const list = JSON.parse(localStorage.getItem('altdocs')||'[]').filter(d => window._altMode ? d.tip===window._altMode : d.tip!=='Rovinietă');
  if(!list.length) { el.innerHTML = '<div class="empty"><div class="ei">'+(window._altMode?'🛣️':'📁')+'</div><p>Niciun document adăugat.</p></div>'; return; }
  el.innerHTML = list.map(d => {
    const isPdf = d.type==='application/pdf' || d.name?.endsWith('.pdf');
    const isImg = d.type?.startsWith('image/');
    const icon = isPdf ? '📋' : isImg ? '🖼️' : '📄';
    const expColor = d.exp ? (new Date(d.exp) < new Date() ? 'var(--red)' : new Date(d.exp) < new Date(Date.now()+30*864e5) ? 'var(--amber)' : 'var(--green)') : 'var(--t3)';
    return `<div style="background:var(--s2);border:1px solid var(--b2);border-radius:12px;padding:14px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:start;gap:10px">
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;font-size:14px;margin-bottom:4px">${icon} ${d.tip}</div>
          <div style="font-size:11px;color:var(--t3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${d.name}</div>
          ${d.exp?`<div style="font-size:11px;color:${expColor};margin-top:3px">📅 Valabil până: ${d.exp}</div>`:''}
          ${d.desc?`<div style="font-size:11px;color:var(--t3);margin-top:2px">${d.desc}</div>`:''}
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          ${d.data?`<button onclick="viewAltDoc(${JSON.stringify(d.id)})" style="background:rgba(79,125,255,0.1);border:1px solid rgba(79,125,255,0.3);color:var(--accent);border-radius:8px;padding:6px 10px;cursor:pointer;font-size:12px;font-weight:700">👁️ Vezi</button>
          <button onclick="downloadAltDoc(${JSON.stringify(d.id)})" style="background:rgba(0,232,154,0.1);border:1px solid rgba(0,232,154,0.3);color:var(--green);border-radius:8px;padding:6px 10px;cursor:pointer;font-size:12px;font-weight:700">⬇️</button>`:''}
          <button onclick="delAltDoc(${JSON.stringify(d.id)})" style="background:rgba(255,59,59,0.1);border:1px solid rgba(255,59,59,0.3);color:var(--red);border-radius:8px;padding:6px 10px;cursor:pointer;font-size:12px;font-weight:700">🗑</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function viewAltDoc(id) {
  const list = JSON.parse(localStorage.getItem('altdocs')||'[]');
  const d = list.find(x=>x.id==id);
  if(!d||!d.data) return;
  const isPdf = d.type==='application/pdf'||d.name?.endsWith('.pdf');
  const isImg = d.type?.startsWith('image/');
  document.getElementById('doc-viewer-modal')?.remove();
  const html = `<div id="doc-viewer-modal" style="position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)this.remove()">
    <div style="background:var(--s1);border:1px solid var(--b2);border-radius:16px;max-width:700px;width:100%;max-height:90vh;display:flex;flex-direction:column;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:16px;border-bottom:1px solid var(--b2)">
        <div style="font-weight:700;font-size:15px">📄 ${d.tip} — ${d.name}</div>
        <div style="display:flex;gap:8px">
          <button onclick="downloadAltDoc('${d.id}')" style="background:rgba(0,232,154,0.1);border:1px solid rgba(0,232,154,0.3);color:var(--green);border-radius:8px;padding:6px 14px;cursor:pointer;font-size:12px;font-weight:700">⬇️ Descarcă</button>
          <button onclick="document.getElementById('doc-viewer-modal').remove()" style="background:none;border:none;color:var(--t3);cursor:pointer;font-size:22px">×</button>
        </div>
      </div>
      <div style="flex:1;overflow:auto;padding:16px;display:flex;align-items:center;justify-content:center">
        ${isPdf
          ? `<iframe src="${d.data}" style="width:100%;height:70vh;border:none;border-radius:8px"></iframe>`
          : isImg
            ? `<img src="${d.data}" style="max-width:100%;max-height:70vh;object-fit:contain;border-radius:8px">`
            : `<div style="text-align:center;color:var(--t3)"><div style="font-size:48px;margin-bottom:12px">📄</div><div>Previzualizare indisponibilă pentru acest tip de fișier.</div><button onclick="downloadAltDoc('${d.id}')" class="btn btn-primary btn-sm" style="margin-top:12px">⬇️ Descarcă fișierul</button></div>`
        }
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

function downloadAltDoc(id) {
  const list = JSON.parse(localStorage.getItem('altdocs')||'[]');
  const d = list.find(x=>x.id==id);
  if(!d||!d.data) return;
  const a = document.createElement('a');
  a.href = d.data;
  a.download = d.name || 'document';
  a.click();
}

function delAltDoc(id) {
  if(!confirm('Ștergi documentul?')) return;
  let list = JSON.parse(localStorage.getItem('altdocs')||'[]');
  list = list.filter(d => d.id != id);
  localStorage.setItem('altdocs', JSON.stringify(list));
  renderAltDocs();
}

// ═══ GOOGLE TTS — Voce română naturală ═══
let _ttsAudio = null;

function stopVoice() {
  _ttsSeq++; _ttsActive = false;
  if(_ttsAudio) { _ttsAudio.pause(); _ttsAudio.currentTime = 0; _ttsAudio = null; }
  window.speechSynthesis && window.speechSynthesis.cancel();
}

// Calibrare: ce era înainte setat la 1.3 (viteză) și 1.3 (ton) este acum valoarea normală 1.0
const VOICE_CAL_RATE = 1.3, VOICE_CAL_PITCH = 0.3;
// migrare unică: valorile vechi (1.3) devin noul 1.0
try{ if(!localStorage.getItem('voice-cal-v1')){ localStorage.setItem('voice-rate','1'); localStorage.setItem('voice-pitch','1'); localStorage.setItem('voice-cal-v1','1'); } }catch(e){}
function _ttsFetch(text, gender, rate, pitch){
  return (async()=>{
    const res = await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': (typeof aaAuthHeader==='function' ? await aaAuthHeader() : '') },
      body: JSON.stringify({ text, voice: gender, rate: (rate||1)*VOICE_CAL_RATE, pitch: (pitch||0)+VOICE_CAL_PITCH })
    });
    if(!res.ok) return null;
    const data = await res.json();
    return data.audio ? 'data:' + (data.mime||'audio/mpeg') + ';base64,' + data.audio : null;
  })().catch(()=>null);
}
// Împarte răspunsul în bucăți (prima scurtă) ca să înceapă să vorbească mai repede
function _ttsSplit(text){
  const t=String(text||'').trim();
  if(t.length<90) return [t];
  const m=t.match(/^[\s\S]{30,}?[.!?](\s|$)/);
  if(!m || m[0].length>=t.length-10) return [t];
  return [m[0].trim(), t.slice(m[0].length).trim()];
}
let _ttsSeq = 0, _ttsActive = false;
async function speakRomanian(text, gender = 'female', rate = 1.0, pitch = 0) {
  stopVoice();
  const my = ++_ttsSeq;
  _ttsActive = true;
  try { await _speakRun(my, text, gender, rate, pitch); } finally { if(my === _ttsSeq) _ttsActive = false; }
}
async function _speakRun(my, text, gender, rate, pitch) {
  const parts = _ttsSplit(text);
  const jobs = parts.map(p => _ttsFetch(p, gender, rate, pitch));
  let any = false;
  for(let i=0;i<jobs.length;i++){
    const src = await jobs[i];
    if(my !== _ttsSeq) return;
    if(!src) { if(!any) break; continue; }
    any = true;
    await new Promise(res => {
      _ttsAudio = new Audio(src);
      _ttsAudio.onended = res; _ttsAudio.onerror = res;
      _ttsAudio.play().catch(res);
    });
    if(my !== _ttsSeq) return;
  }
  if(any) return;

  // Fallback browser TTS
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'ro-RO';
  utt.rate = Math.min((rate||1)*VOICE_CAL_RATE, 2);
  const voices = window.speechSynthesis.getVoices();
  const roVoice = voices.find(v => v.lang === 'ro-RO' || v.lang.startsWith('ro'));
  if(roVoice) utt.voice = roVoice;
  window.speechSynthesis.speak(utt);
}

// Redare în flux: propozițiile se cer la TTS imediat ce sosesc și se redau în ordine
function ttsStreamStart(gender, rate, pitch){
  stopVoice();
  const my = ++_ttsSeq; _ttsActive = true;
  const q = { my, jobs: [], ended: false, wake: null, any: false, gender, rate, pitch, texts: [] };
  q.done = (async () => {
    let i = 0;
    while(true){
      if(my !== _ttsSeq) return;
      if(i < q.jobs.length){
        const src = await q.jobs[i]; i++;
        if(my !== _ttsSeq) return;
        if(src){
          q.any = true;
          await new Promise(res => {
            _ttsAudio = new Audio(src);
            _ttsAudio.onended = res; _ttsAudio.onerror = res;
            _ttsAudio.play().catch(res);
          });
        }
      } else if(q.ended){ break; }
      else { await new Promise(r => { q.wake = r; }); }
    }
    if(my === _ttsSeq){
      _ttsActive = false;
      if(!q.any && q.texts.length){ // niciun audio de la server: voce de rezervă a browserului
        try{
          const u = new SpeechSynthesisUtterance(q.texts.join(' ')); u.lang='ro-RO'; u.rate=Math.min((rate||1)*VOICE_CAL_RATE,2);
          const v = (window.speechSynthesis.getVoices()||[]).find(x=>x.lang&&x.lang.startsWith('ro')); if(v) u.voice=v;
          window.speechSynthesis.speak(u);
        }catch(e){}
      }
    }
  })();
  return q;
}
function ttsStreamPush(q, text){
  if(!q || !text || !text.trim()) return;
  q.texts.push(text);
  q.jobs.push(_ttsFetch(text.trim(), q.gender, q.rate, q.pitch));
  if(q.wake){ const w = q.wake; q.wake = null; w(); }
}
function ttsStreamEnd(q){
  if(!q) return; q.ended = true;
  if(q.wake){ const w = q.wake; q.wake = null; w(); }
}

// ═══ SETĂRI VOCE ═══
function loadVoices() {
  // Restaurează setările salvate
  const rate = localStorage.getItem('voice-rate') || '1.0';
  const pitch = localStorage.getItem('voice-pitch') || '1.0';
  const gender = localStorage.getItem('voice-gender') || 'female';
  const rateEl = document.getElementById('voice-rate');
  const pitchEl = document.getElementById('voice-pitch');
  if(rateEl) { rateEl.value = rate; const rv = document.getElementById('rate-val'); if(rv) rv.textContent = parseFloat(rate).toFixed(1); }
  if(pitchEl) { pitchEl.value = pitch; const pv = document.getElementById('pitch-val'); if(pv) pv.textContent = parseFloat(pitch).toFixed(1); }
  setVoiceGender(gender, false);
  refreshVoiceNames();
}

let _vnTimer=null;
function saveVoiceName(g){
  const el=document.getElementById('voice-name-'+g); if(!el) return;
  const v=el.value.trim().slice(0,30); if(v) localStorage.setItem('voice-name-'+g,v); else localStorage.removeItem('voice-name-'+g);
  refreshVoiceNames();
  // salvez și în cont, ca numele să rămână și după ce golești memoria browserului / pe alt telefon
  clearTimeout(_vnTimer);
  _vnTimer=setTimeout(async()=>{
    try{
      if(typeof supabaseClient!=='undefined' && supabaseClient && typeof currentUser!=='undefined' && currentUser){
        await supabaseClient.auth.updateUser({data:{voice_name_female:localStorage.getItem('voice-name-female')||'',voice_name_male:localStorage.getItem('voice-name-male')||''}});
        if(typeof aaToast==='function') aaToast('✅ Salvat','Numele asistentului a fost salvat');
      }
    }catch(e){}
  },900);
}
function syncVoiceNamesFromAccount(){
  try{
    const md=(typeof currentUser!=='undefined'&&currentUser&&currentUser.user_metadata)||{};
    ['female','male'].forEach(g=>{ const v=md['voice_name_'+g]; if(v && !localStorage.getItem('voice-name-'+g)) localStorage.setItem('voice-name-'+g,v); });
  }catch(e){}
  refreshVoiceNames();
}
function refreshVoiceNames(){
  try{ const md=(typeof currentUser!=='undefined'&&currentUser&&currentUser.user_metadata)||{}; ['female','male'].forEach(g=>{ if(!localStorage.getItem('voice-name-'+g) && md['voice_name_'+g]) localStorage.setItem('voice-name-'+g, md['voice_name_'+g]); }); }catch(e){}
  const nF=localStorage.getItem('voice-name-female')||'Alina', nM=localStorage.getItem('voice-name-male')||'Emil';
  const fb=document.getElementById('voice-btn-female'), mb=document.getElementById('voice-btn-male');
  if(fb) fb.textContent='👩 '+nF+' (Femeie)'; if(mb) mb.textContent='👨 '+nM+' (Bărbat)';
  const fi=document.getElementById('voice-name-female'), mi=document.getElementById('voice-name-male');
  if(fi&&document.activeElement!==fi) fi.value=localStorage.getItem('voice-name-female')||'';
  if(mi&&document.activeElement!==mi) mi.value=localStorage.getItem('voice-name-male')||'';
}
function setVoiceGender(gender, save = true) {
  if(save) localStorage.setItem('voice-gender', gender);
  const fb = document.getElementById('voice-btn-female');
  const mb = document.getElementById('voice-btn-male');
  if(fb && mb) {
    if(gender === 'female') {
      fb.style.background = 'var(--accent)'; fb.style.color = '#fff';
      mb.style.background = 'var(--s2)'; mb.style.color = 'var(--t1)';
    } else {
      mb.style.background = 'var(--accent)'; mb.style.color = '#fff';
      fb.style.background = 'var(--s2)'; fb.style.color = 'var(--t1)';
    }
  }
}

function setVoice() {}

function testVoice() {
  if(_ttsActive){ stopVoice(); return; } // a doua apăsare oprește
  const rate = parseFloat(document.getElementById("voice-rate")?.value || "1.0");
  const pitch = parseFloat(document.getElementById("voice-pitch")?.value || "0");
  const gender = localStorage.getItem("voice-gender") || "female";
  localStorage.setItem("voice-rate", rate);
  localStorage.setItem("voice-pitch", pitch);
  const nF = (document.getElementById('voice-name-female')?.value||localStorage.getItem('voice-name-female')||'Alina').trim().slice(0,30)||'Alina';
  const nM = (document.getElementById('voice-name-male')?.value||localStorage.getItem('voice-name-male')||'Emil').trim().slice(0,30)||'Emil';
  const textF = "Bună ziua! Sunt "+nF+", asistenta ta vocală AutoAssist. Cum te pot ajuta cu mașina ta?";
  const textM = "Bună ziua! Sunt "+nM+", asistentul tău vocal AutoAssist. Cum te pot ajuta cu mașina ta?";
  speakRomanian(gender === "female" ? textF : textM, gender, rate, pitch);
}

function resetVoiceSettings() {
  localStorage.removeItem('voice-gender');
  localStorage.removeItem('voice-rate');
  localStorage.removeItem('voice-pitch');
  localStorage.removeItem('voice-name'); localStorage.removeItem('voice-name-female'); localStorage.removeItem('voice-name-male');
  loadVoices();
  showNotification('🔄 Resetat!', 'Setările vocii au revenit la implicit.');
}

if(window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = loadVoices;
  setTimeout(loadVoices, 500);
}


// ═══ EXPORT PDF PREMIUM ═══
function exportDocarPDF() {
  if(!isPremium()) {
    showUpgradeModal('export_pdf');
    return;
  }
  if(!cars || cars.length === 0) {
    alert('Nu ai mașini în garaj pentru export!');
    return;
  }

  let content = `DOSAR AUTO — AutoAssist\nGenerat: ${new Date().toLocaleDateString('ro-RO')}\n\n`;
  content += `Utilizator: ${currentUser?.email || 'necunoscut'}\n`;
  content += '='.repeat(50) + '\n\n';

  cars.forEach((c, i) => {
    content += `MAȘINA ${i+1}: ${c.brand} ${c.model} ${c.year}\n`;
    content += `-`.repeat(40) + '\n';
    content += `Nr. înmatriculare: ${c.plate}\n`;
    content += `Kilometraj: ${c.km || '-'} km\n`;
    content += `Combustibil: ${c.fuel || '-'}\n`;
    content += `Motor: ${c.engine || '-'}\n`;
    content += `VIN: ${c.vin || '-'}\n\n`;
    content += `DOCUMENTE:\n`;
    content += `  RCA: ${c.docs?.rca || 'Necompletat'}\n`;
    content += `  ITP: ${c.docs?.itp || 'Necompletat'}\n`;
    content += `  Rovinietă: ${c.docs?.rov || 'Necompletat'}\n`;
    content += `  Extinctor: ${c.docs?.ext || 'Necompletat'}\n`;
    content += `  Trusă: ${c.docs?.trz || 'Necompletat'}\n\n`;
    if(c.mnt?.oilLast) {
      content += `MENTENANȚĂ:\n`;
      content += `  Ulei schimbat la: ${c.mnt.oilLast} km\n`;
      content += `  Interval schimb: ${c.mnt.oilInt || 10000} km\n\n`;
    }
    content += '\n';
  });

  content += '='.repeat(50) + '\n';
  content += 'AutoAssist — Asistentul & Managerul tău auto\n';
  content += 'www.autoassist.ro\n';

  // Crează fișier text descărcabil (PDF real necesită librărie)
  const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AutoAssist_Dosar_${new Date().toISOString().split('T')[0]}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showNotification('✅ Dosar exportat!', 'Fișierul a fost descărcat pe dispozitivul tău.');
}

// ═══ SMS SETTINGS ═══
function initSMSSettings() {
  const lock = document.getElementById('sms-premium-lock');
  const body = document.getElementById('sms-settings-body');
  if(!lock || !body) return;
  if(!isPremium()) {
    lock.style.display = 'block';
    body.style.display = 'none';
  } else {
    lock.style.display = 'none';
    body.style.display = 'block';
    // Încarcă setările salvate
    const saved = JSON.parse(localStorage.getItem('aa_sms_settings') || '{}');
    if(saved.phone) document.getElementById('sms-phone').value = saved.phone;
    if(document.getElementById('sms-rca')) document.getElementById('sms-rca').checked = saved.rca !== false;
    if(document.getElementById('sms-itp')) document.getElementById('sms-itp').checked = saved.itp !== false;
    if(document.getElementById('sms-rov')) document.getElementById('sms-rov').checked = saved.rov !== false;
  }
}

function saveSMSSettings() {
  if(!isPremium()) { showUpgradeModal('sms'); return; }
  const phone = document.getElementById('sms-phone')?.value?.trim();
  if(!phone) { 
    document.getElementById('sms-save-status').innerHTML = '<span style="color:var(--red)">⚠️ Introdu numărul de telefon!</span>';
    return; 
  }
  const settings = {
    phone,
    rca: document.getElementById('sms-rca')?.checked,
    itp: document.getElementById('sms-itp')?.checked,
    rov: document.getElementById('sms-rov')?.checked,
    saved: new Date().toISOString()
  };
  localStorage.setItem('aa_sms_settings', JSON.stringify(settings));
  // Salvează și în Supabase dacă e logat
  if(supabaseClient && currentUser) {
    supabaseClient.from('user_settings').upsert({
      user_id: currentUser.id,
      sms_phone: phone,
      sms_rca: settings.rca,
      sms_itp: settings.itp,
      sms_rov: settings.rov
    }).then(() => {});
  }
  const status = document.getElementById('sms-save-status');
  if(status) status.innerHTML = '<span style="color:var(--green)">✅ Setările SMS au fost salvate! Vei primi SMS-uri la numerele de expirare configurate.</span>';
  showNotification('✅ SMS activat!', `Vei primi alerte pe ${phone}`);
}

// ═══ RAPORT AI STARE MAȘINĂ ═══
async function generateCarReport(carId) {
  if(!isPremium()) { showUpgradeModal('raport_ai'); return; }
  
  const car = cars.find(c => c.id == carId);
  if(!car) return;

  const btn = document.getElementById('raport-btn-' + carId);
  if(btn) { btn.disabled = true; btn.textContent = '⏳ Generez raport...'; }

  const today = new Date();
  const daysUntil = v => v ? Math.ceil((new Date(v) - today) / 864e5) : null;
  
  const prompt = `Ești un expert auto român. Analizează această mașină și generează un raport complet de stare în română:

Mașină: ${car.brand} ${car.model} ${car.year}
Nr. înmatriculare: ${car.plate}
Kilometraj: ${car.km || 'necunoscut'} km
Combustibil: ${car.fuel || 'necunoscut'}
Motor: ${car.engine || 'necunoscut'}

DOCUMENTE:
- RCA: ${car.docs?.rca ? `expiră ${car.docs.rca} (${daysUntil(car.docs.rca)} zile)` : 'necunoscut'}
- ITP: ${car.docs?.itp ? `expiră ${car.docs.itp} (${daysUntil(car.docs.itp)} zile)` : 'necunoscut'}
- Rovinietă: ${car.docs?.rov ? `expiră ${car.docs.rov} (${daysUntil(car.docs.rov)} zile)` : 'necunoscut'}

MENTENANȚĂ:
- Ulei schimbat la: ${car.mnt?.oilLast || 'necunoscut'} km
- Interval schimb ulei: ${car.mnt?.oilInt || 10000} km
- Km actuali: ${car.km || 0}

Generează un raport structurat cu:
1. STARE GENERALĂ (Excelentă/Bună/Atenție/Critică) cu explicație
2. DOCUMENTE — ce expiră curând și urgența
3. MENTENANȚĂ — ce verificări sunt recomandate la acest kilometraj pentru ${car.brand} ${car.model}
4. PROBLEME COMUNE — cele mai frecvente probleme la ${car.brand} ${car.model} ${car.year} la ${car.km || '?'} km
5. RECOMANDĂRI — top 3 acțiuni prioritare
6. COST ESTIMAT mentenanță preventivă în Romania

Fii specific, practic și în română.`;

  try {
    const res = await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': await aaAuthHeader()
      },
      body: JSON.stringify({
        messages: [{role:'user', content: prompt}],
        system: 'Ești un expert auto român care generează rapoarte clare și utile.',
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1500
      })
    });
    const data = await res.json();
    const reply = data.reply || 'Nu s-a putut genera raportul.';
    
    // Afișez raportul într-un modal
    openReportModal(car, reply);
  } catch(e) {
    showNotification('❌ Eroare', 'Nu s-a putut genera raportul. Încearcă din nou.');
  } finally {
    if(btn) { btn.disabled = false; btn.textContent = '🤖 Raport AI'; }
  }
}

function openReportModal(car, report) {
  const existing = document.getElementById('mo-car-report');
  if(existing) existing.remove();

  const modal = document.createElement('div');
  modal.className = 'mo';
  modal.id = 'mo-car-report';
  modal.innerHTML = `
    <div class="md" style="max-width:600px">
      <div class="md-handle"></div>
      <div class="md-h">
        <div class="md-t">🤖 Raport AI — ${car.brand} ${car.model} ${car.year}</div>
        <div class="md-x" onclick="closeM('car-report')">✕</div>
      </div>
      <div style="padding-bottom:20px">
        <div style="background:var(--s2);border-radius:10px;padding:16px;margin-bottom:12px;font-size:13px;color:var(--t2);line-height:1.7;white-space:pre-wrap">${report.replace(/</g,'&lt;')}</div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-primary" style="flex:1" onclick="exportReportTXT('${car.plate}', \`${report.replace(/`/g,"'")}\`)">📄 Descarcă raport</button>
          <button class="btn btn-ghost" onclick="closeM('car-report')">Închide</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modal);
  setTimeout(() => modal.classList.add('open'), 10);
}

function exportReportTXT(plate, report) {
  const blob = new Blob([`RAPORT AI AutoAssist\nMașină: ${plate}\nData: ${new Date().toLocaleDateString('ro-RO')}\n\n${report}`], {type:'text/plain;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Raport_${plate}_${new Date().toISOString().split('T')[0]}.txt`;
  a.click();
}


// ═══ CARDURI DOCUMENTE PERSONALE (rezumat vizibil + Editează / Vezi / Descarcă) ═══
function _docZile(iso){
  if(!iso) return null;
  var t=Date.parse(iso); if(isNaN(t)) return null;
  return Math.ceil((t-Date.now())/86400000);
}
function renderDocCards(){
  var box=document.getElementById('docpers-cards'); if(!box) return;
  function rd(k){ try{ return JSON.parse(localStorage.getItem('docdate_'+k)||'{}'); }catch(e){ return {}; } }
  var b=rd('buletin'), p=rd('permis'), t=rd('talon');
  var allAlt=[]; try{ allAlt=JSON.parse(localStorage.getItem('altdocs')||'[]'); }catch(e){}
  var alt=allAlt.filter(function(d){return d.tip!=='Rovinietă';}), rov=allAlt.filter(function(d){return d.tip==='Rovinietă';});
  var defs=[
    {k:'buletin',vezi:'buletinul',ic:'🪪',nm:'Buletin / CI',has:!!(b['bul-nume']||b['bul-serie']),line:(b['bul-nume']||'')+(b['bul-serie']?' · '+b['bul-serie']:''),exp:b['bul-exp'],expLabel:'Valabil până la'},
    {k:'permis',vezi:'permisul',ic:'🚘',nm:'Permis auto',has:!!(p['perm-nr']||p['perm-exp']),line:(p['perm-nr']||'')+(p['perm-cat']?' · cat. '+p['perm-cat']:''),exp:p['perm-exp'],expLabel:'Valabil până la'},
    {k:'talon',vezi:'talonul',ic:'📄',nm:'Talon mașină',has:!!(t['tal-nr']||t['tal-marca']),line:((t['tal-marca']||'')+' '+(t['tal-model']||'')).trim()+(t['tal-nr']?' · '+t['tal-nr']:''),exp:null}
  ];
  defs=defs.filter(function(d){ return d.k!=='talon'; });
  var h=defs.map(function(d){
    var img=!!localStorage.getItem('doc_img_'+d.k), z=_docZile(d.exp), badge='';
    if(z!==null){ var col=z<0?'var(--red)':z<=60?'var(--amber)':'var(--green)'; badge='<div style="font-size:12px;font-weight:700;color:'+col+';margin-top:4px">'+(z<0?'Expirat de '+(-z)+' zile':d.expLabel+': '+new Date(d.exp).toLocaleDateString('ro-RO')+' ('+z+' zile)')+'</div>'; }
    var status=d.has||img?'<span style="font-size:11px;font-weight:700;color:var(--green)">✅ Salvat'+(img?' · cu poză':'')+'</span>':'<span style="font-size:11px;font-weight:700;color:var(--t3)">Neadăugat încă</span>';
    return '<div class="card" style="margin:0;padding:10px 12px;display:flex;flex-direction:column"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><div style="font-size:22px">'+d.ic+'</div><div><div style="font-weight:800;font-size:14px">'+d.nm+'</div>'+status+'</div></div>'
      +'<div style="font-size:12px;color:var(--t2);word-break:break-word">'+(d.line||'')+'</div>'+badge
      +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:10px">'
      +((d.has||img)
        ? '<button class="btn btn-primary btn-sm" onclick="docCardView(\''+d.k+'\')">👁️ Vezi</button><button class="btn btn-ghost btn-sm" onclick="docCardEdit(\''+d.k+'\')">✏️ Editează</button>'+(img?'<button class="btn btn-ghost btn-sm" onclick="downloadDocImg(\''+d.k+'\')">⬇️ Descarcă</button>':'')+'<button class="btn btn-sm" style="background:rgba(255,80,80,0.1);color:var(--red);border:1px solid rgba(255,80,80,0.3)" onclick="docCardDelete(\''+d.k+'\')">🗑️ Șterge</button>'
        : '<button class="btn btn-primary btn-sm" onclick="docCardEdit(\''+d.k+'\')">➕ Adaugă</button>')
      +'</div></div>';
  }).join('');
  var _cl=[],_mine=[],_uid=null; try{ _uid=_udUid(); _cl=_udCars()||[]; _mine=(_udRows||[]).filter(function(r){return r.owner_id===_uid && r.kind==='talon';}); }catch(e){}
  var _nT=_cl.filter(function(c){return _mine.some(function(r){return String(r.car_id)===String(c.id);});}).length;
  var _one=_cl.length===1, _many=_cl.length>1;
  var _tSt=!_cl.length?'<span style="font-size:11px;color:var(--t3)">Nicio mașină în garaj</span>':(_nT?'<span style="font-size:11px;font-weight:700;color:var(--green)">✅ '+(_one?'Salvat':_nT+' din '+_cl.length+' mașini')+'</span>':'<span style="font-size:11px;color:var(--t3)">Neadăugat încă</span>');
  var _tLine=''; try{ if(_one&&_nT){ var _td=(_mine[0].data||{}), _tc=_cl[0]; _tLine='<div style="font-size:12px;color:var(--t2);word-break:break-word">'+(((_td['tal-marca']||_tc.brand||'')+' '+(_td['tal-model']||_tc.model||'')).trim())+((_td['tal-nr']||_tc.plate)?' · '+(_td['tal-nr']||_tc.plate):'')+'</div>'; } }catch(e){}
  var _tBtn=!_cl.length?'<button class="btn btn-ghost btn-sm" onclick="goTo(\'garaj\')">🚗 Garajul meu</button>':(_one?(_nT?'<button class="btn btn-primary btn-sm" onclick="udView(\''+_mine[0].id+'\')">👁️ Vezi talonul</button><button class="btn btn-ghost btn-sm" onclick="udEditTalon('+_cl[0].id+')">✏️ Editează</button>'+(_mine[0].file_path?'<button class="btn btn-ghost btn-sm" onclick="udDownload(\''+_mine[0].id+'\')">⬇️ Descarcă</button>':'')+'<button class="btn btn-sm" style="background:rgba(255,80,80,0.1);color:var(--red);border:1px solid rgba(255,80,80,0.3)" onclick="udDelete(\''+_mine[0].id+'\')">🗑️ Șterge</button>':'<button class="btn btn-primary btn-sm" onclick="udEditTalon('+_cl[0].id+')">➕ Adaugă talon</button>'):'<button class="btn btn-primary btn-sm" onclick="udToggleTalons()">👁️ Vezi taloanele</button>');
  h+='<div class="card" style="margin:0;padding:10px 12px;display:flex;flex-direction:column"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><div style="font-size:22px">📄</div><div><div style="font-weight:800;font-size:14px">Talon mașină</div>'+_tSt+'</div></div>'+_tLine+'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:10px">'+_tBtn+'</div></div>';
  var _rx=rov.map(function(d){return d.exp;}).filter(Boolean).sort().pop(), _rz=_docZile(_rx), _rb='';
  if(_rz!==null){ var _rc=_rz<0?'var(--red)':_rz<=30?'var(--amber)':'var(--green)'; _rb='<div style="font-size:12px;font-weight:700;color:'+_rc+';margin-top:4px">'+(_rz<0?'Expirată de '+(-_rz)+' zile':'Valabilă până la '+new Date(_rx).toLocaleDateString('ro-RO'))+'</div>'; }
  h+='<div class="card" style="margin:0;padding:10px 12px;display:flex;flex-direction:column"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><div style="font-size:22px">🛣️</div><div><div style="font-weight:800;font-size:14px">Rovinietă</div>'+(rov.length?'<span style="font-size:11px;font-weight:700;color:var(--green)">✅ Salvată</span>':'<span style="font-size:11px;color:var(--t3)">Neadăugată încă</span>')+'</div></div>'+_rb+'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:10px"><button class="btn btn-primary btn-sm" onclick="docCardEdit(\'rovinieta\')">'+(rov.length?'👁️ Vezi / adaugă':'➕ Adaugă')+'</button></div></div>';
  h+='<div class="card" style="margin:0;padding:10px 12px;display:flex;flex-direction:column"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><div style="font-size:22px">📁</div><div><div style="font-weight:800;font-size:14px">Alte documente</div><span style="font-size:11px;font-weight:700;color:'+(alt.length?'var(--green)':'var(--t3)')+'">'+(alt.length?'✅ '+alt.length+' salvate':'Neadăugat încă')+'</span></div></div>'
    +'<div style="font-size:12px;color:var(--t2);min-height:16px">Polițe, contracte, facturi, alte fișiere</div>'
    +'<div style="display:flex;gap:6px;margin-top:auto;padding-top:10px"><button class="btn btn-primary btn-sm" onclick="docCardEdit(\'altele\')">'+(alt.length?'✏️ Gestionează':'➕ Adaugă')+'</button></div></div>';
  if(box._h!==h){ box.innerHTML=h; box._h=h; }
}
function docCardEdit(k){
  docTab(k);
  var panel=document.getElementById('docpanel-'+(k==='rovinieta'?'altele':k));
  if(panel) panel.scrollIntoView({behavior:'smooth',block:'start'});
  var first={buletin:'bul-nume',permis:'perm-nr',talon:'tal-nr'}[k], el=first&&document.getElementById(first);
  if(el) setTimeout(function(){ try{ el.focus({preventScroll:true}); }catch(e){} },350);
}
(function(){
  var _t=window.docTab; if(typeof _t==='function'){ window.docTab=function(){ var r=_t.apply(this,arguments); try{renderDocCards();}catch(e){} return r; }; }
  setInterval(function(){ var s=document.getElementById('sec-docpersonale'); if(s && s.classList.contains('active')) { try{renderDocCards();}catch(e){} } },500);
  document.addEventListener('DOMContentLoaded',function(){ try{renderDocCards();}catch(e){} });
})();

var _DOC_FIELDS={buletin:['bul-nume','bul-cnp','bul-dob','bul-serie','bul-adresa','bul-oras','bul-judet','bul-exp'],permis:['perm-nr','perm-data','perm-exp','perm-cat','perm-elib'],talon:['tal-nr','tal-vin','tal-marca','tal-model','tal-an','tal-cmc','tal-kw','tal-comb','tal-culoare']};
var _DOC_NM={buletin:'buletinul',permis:'permisul',talon:'talonul'};
function docCardView(k){
  if(localStorage.getItem('doc_img_'+k)){ viewDocImg(k); return; }
  var data={}; try{ data=JSON.parse(localStorage.getItem('docdate_'+k)||'{}'); }catch(e){}
  var labels={'bul-nume':'Nume','bul-cnp':'CNP','bul-dob':'Data nașterii','bul-serie':'Seria și nr.','bul-adresa':'Adresa','bul-oras':'Localitate','bul-judet':'Județ','bul-exp':'Valabil până la','perm-nr':'Număr permis','perm-data':'Data eliberării','perm-exp':'Valabil până la','perm-cat':'Categorii','perm-elib':'Eliberat de','tal-nr':'Nr. înmatriculare','tal-vin':'VIN','tal-marca':'Marca','tal-model':'Model','tal-an':'An','tal-cmc':'Capacitate (cmc)','tal-kw':'Putere (kW)','tal-comb':'Combustibil','tal-culoare':'Culoare'};
  var rows=Object.keys(data).filter(function(x){return data[x];}).map(function(x){return '<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--b2);font-size:13px"><span style="color:var(--t3)">'+(labels[x]||x)+'</span><b style="text-align:right;word-break:break-word">'+String(data[x]).replace(/</g,'&lt;')+'</b></div>';}).join('')||'<div style="color:var(--t3);font-size:13px">Nu sunt date salvate.</div>';
  _docModal('📄 Datele din '+_DOC_NM[k],rows+'<div style="font-size:11px;color:var(--t3);margin-top:10px">Nu ai încărcat o poză a documentului. Poți adăuga una din „Editează”.</div>',[['Închide','btn-ghost','_docModalClose()'],['✏️ Editează','btn-primary',"_docModalClose();docCardEdit('"+k+"')"]]);
}
function _docModalClose(){ var m=document.getElementById('doc-card-modal'); if(m) m.remove(); }
function _docModal(title,body,btns){
  _docModalClose();
  document.body.insertAdjacentHTML('beforeend','<div id="doc-card-modal" onclick="if(event.target===this)_docModalClose()" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px"><div style="background:var(--s1);border:1px solid var(--b2);border-radius:16px;max-width:440px;width:100%;padding:20px;max-height:88vh;overflow:auto"><div style="font-weight:800;font-size:16px;margin-bottom:12px">'+title+'</div><div>'+body+'</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;justify-content:flex-end">'+btns.map(function(b){return '<button class="btn btn-sm '+b[1]+'" '+(b[3]?'style="'+b[3]+'" ':'')+'onclick="'+b[2]+'">'+b[0]+'</button>';}).join('')+'</div></div></div>');
}
function docCardDelete(k){
  var nm=_DOC_NM[k]||'documentul';
  _docModal('🗑️ Ștergi '+nm+'?',
    '<div style="font-size:13px;color:var(--t2);line-height:1.6">Se șterg datele salvate și poza scanată pentru <b>'+nm+'</b>. <br><br>Nu e o problemă dacă te răzgândești: poți adăuga '+nm+' din nou oricând, sau îl poți înlocui acum cu unul nou.</div>',
    [['Anulează','btn-ghost','_docModalClose()'],['🔄 Înlocuiește cu unul nou','btn-primary',"_docModalClose();docCardEdit('"+k+"')"],['🗑️ Da, șterge','btn',"docCardDeleteDo('"+k+"')",'background:rgba(255,80,80,0.15);color:var(--red);border:1px solid rgba(255,80,80,0.4)']]);
}
function docCardDeleteDo(k){
  localStorage.removeItem('docdate_'+k); localStorage.removeItem('doc_img_'+k);
  (_DOC_FIELDS[k]||[]).forEach(function(id){ var el=document.getElementById(id); if(el) el.value=''; });
  var img=document.getElementById(k+'-img'), prev=document.getElementById(k+'-preview'); if(img) img.src=''; if(prev) prev.style.display='none';
  var a=document.getElementById('doc-actions-'+k); if(a) a.remove();
  _docModalClose();
  try{ showNotification('🗑️ Șters','Ai șters '+(_DOC_NM[k]||'documentul')+'. Îl poți adăuga din nou oricând.'); }catch(e){}
  renderDocCards();
}

function docPhotoDelete(k){
  var nm=_DOC_NM[k]||'documentul';
  _docModal('🗑️ Ștergi poza pentru '+nm+'?',
    '<div style="font-size:13px;color:var(--t2);line-height:1.6">Se șterge doar poza scanată. Datele completate rămân salvate. <br><br>Poți adăuga oricând o poză nouă sau o poți înlocui acum.</div>',
    [['Anulează','btn-ghost','_docModalClose()'],['🔄 Înlocuiește cu una nouă','btn-primary',"_docModalClose();document.getElementById('"+k+"-file').click()"],['🗑️ Da, șterge poza','btn',"docPhotoDeleteDo('"+k+"')",'background:rgba(255,80,80,0.15);color:var(--red);border:1px solid rgba(255,80,80,0.4)']]);
}
function docPhotoDeleteDo(k){
  localStorage.removeItem('doc_img_'+k);
  var img=document.getElementById(k+'-img'), prev=document.getElementById(k+'-preview'); if(img) img.src=''; if(prev) prev.style.display='none';
  var a=document.getElementById('doc-actions-'+k); if(a) a.remove();
  _docModalClose();
  try{ showNotification('🗑️ Poză ștearsă','Poți adăuga o poză nouă oricând.'); }catch(e){}
  renderDocCards();
}

function _docSaveSilent(type){
  var f=_DOC_FIELDS[type]||[], data={};
  f.forEach(function(id){ var el=document.getElementById(id); if(el) data[id]=el.value; });
  if(type==='permis') data['perm-cats']=window._permCats||[];
  localStorage.setItem('docdate_'+type, JSON.stringify(data));
  try{ setTimeout(function(){ if(typeof udSyncPersonal==='function') udSyncPersonal(type); },400); }catch(e){}
}

/* ═══════════ ACTE MULTIPLE (Supabase) — taloane per mașină, acte șoferi pentru admin flotă ═══════════ */
var _udRows=[], _udMembers={}, _udLoadedAt=0, _udUidSeen=null, _udBusy=false, _udDraft=null;
var _UD_TAL=['tal-nr','tal-vin','tal-marca','tal-model','tal-an','tal-cmc','tal-kw','tal-comb','tal-culoare'];
var _UD_LBL={'tal-nr':'Nr. înmatriculare','tal-vin':'VIN','tal-marca':'Marca','tal-model':'Model','tal-an':'An','tal-cmc':'Capacitate (cmc)','tal-kw':'Putere (kW)','tal-comb':'Combustibil','tal-culoare':'Culoare','bul-nume':'Nume','bul-cnp':'CNP','bul-dob':'Data nașterii','bul-serie':'Seria și nr.','bul-adresa':'Adresa','bul-judet':'Județ','bul-exp':'Valabil până la','perm-nr':'Număr permis','perm-data':'Data eliberării','perm-exp':'Valabil până la','perm-cat':'Categorii','perm-elib':'Eliberat de'};
function _udEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
function _udUid(){ try{ return currentUser&&currentUser.id||null; }catch(e){ return null; } }
function _udIsAdmin(){ var f=window.myFleet; return !!(f && f.role==='admin' && f.active); }
function _udCars(){ try{ return (typeof cars!=='undefined'&&Array.isArray(cars))?cars:[]; }catch(e){ return []; } }
function _udCarName(id){ var c=_udCars().find(function(x){return String(x.id)===String(id);}); return c?((c.plate||'')+' '+(c.brand||'')+' '+(c.model||'')).trim():('Mașina #'+id); }
async function udLoad(force){
  var uid=_udUid(); if(!uid||typeof supabaseClient==='undefined'){ _udRows=[]; return; }
  if(_udBusy) return; if(!force && Date.now()-_udLoadedAt<45000 && _udUidSeen===uid) return;
  _udBusy=true;
  try{
    var r=await supabaseClient.from('user_documents').select('*').order('created_at',{ascending:true});
    if(!r.error){ _udRows=r.data||[]; }
    _udMembers={};
    if(window.myFleet && window.myFleet.id){
      var m=await supabaseClient.from('fleet_members').select('email,user_id').eq('fleet_id',window.myFleet.id);
      (m.data||[]).forEach(function(x){ if(x.user_id) _udMembers[x.user_id]=x.email; });
    }
    _udLoadedAt=Date.now(); _udUidSeen=uid;
  }catch(e){ console.warn('udLoad',e); }
  _udBusy=false; udRender();
  try{ await udPullPersonal(); }catch(e){ console.warn('udPull',e); }
}
function _udRowCardBtns(r,mine){
  var h='<button class="btn btn-primary btn-sm" onclick="udView(\''+r.id+'\')">👁️ Vezi</button>';
  if(r.kind==='talon' && r.car_id) h+='<button class="btn btn-ghost btn-sm" onclick="udGoCar('+r.car_id+')">🚗 Vezi mașina</button>';
  if(!mine && r.kind!=='talon') h+='<button class="btn btn-ghost btn-sm" onclick="udGoDriver()">👤 Vezi șoferul</button>';
  if(mine && r.kind==='talon') h+='<button class="btn btn-ghost btn-sm" onclick="udEditTalon('+r.car_id+')">✏️ Editează</button>';
  if(mine && r.file_path) h+='<button class="btn btn-ghost btn-sm" onclick="udDownload(\''+r.id+'\')">⬇️ Descarcă</button>';
  h+='<button class="btn btn-sm" style="background:rgba(255,80,80,0.1);color:var(--red);border:1px solid rgba(255,80,80,0.3)" onclick="udDelete(\''+r.id+'\')">🗑️ Șterge</button>';
  return h;
}
function udRender(){
  var anchor=document.getElementById('docpers-cards'); if(!anchor) return;
  var box=document.getElementById('docpers-multi');
  if(!box){ box=document.createElement('div'); box.id='docpers-multi'; anchor.parentNode.insertBefore(box,anchor.nextSibling); }
  var uid=_udUid(), carsL=_udCars(), mine=_udRows.filter(function(r){return r.owner_id===uid;}), h='';
  if(!uid){ box.innerHTML=''; box._h=''; return; }
  var admin=_udIsAdmin();
  h+='<div id="ud-talons" style="display:'+(window._udTalonsOpen?'block':'none')+'"><div style="display:flex;justify-content:space-between;align-items:center;margin:2px 0 6px"><div style="font-weight:800;font-size:14px">📄 Taloane pe mașini</div><button class="btn btn-ghost btn-sm" onclick="udToggleTalons(false)">✖ Închide</button></div>';
  if(!carsL.length){
    h+='<div class="card" style="margin:0 0 14px;padding:14px;font-size:13px;color:var(--t2)">Nu ai nicio mașină în garaj. Adaugă o mașină și apoi îi poți atașa talonul aici.</div>';
  } else {
    h+='<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px">';
    carsL.forEach(function(c){
      var t=mine.find(function(r){return r.kind==='talon' && String(r.car_id)===String(c.id);});
      var nm=_udEsc(((c.plate||'')+' '+(c.brand||'')+' '+(c.model||'')).trim()||'Mașină');
      h+='<div class="card" style="margin:0;padding:8px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div style="font-size:20px">📄</div>'
        +'<div style="flex:1;min-width:150px"><div style="font-weight:800;font-size:13px">'+nm+'</div>'
        +(t?'<span style="font-size:11px;font-weight:700;color:var(--green)">✅ Talon salvat'+(t.file_path?' · cu poză':'')+'</span>':'<span style="font-size:11px;color:var(--t3)">Talon neadăugat</span>')+'</div>'
        +'<div style="display:flex;gap:6px;flex-wrap:wrap">'
        +(t?_udRowCardBtns(t,true):'<button class="btn btn-primary btn-sm" onclick="udEditTalon('+c.id+')">➕ Adaugă talon</button><button class="btn btn-ghost btn-sm" onclick="udGoCar('+c.id+')">🚗</button>')
        +'</div></div>';
    });
    h+='</div>';
  }
  h+='</div>';
  if(window.myFleet){
    var others=_udRows.filter(function(r){return r.owner_id!==uid;});
    h+='<div style="font-weight:800;font-size:15px;margin:4px 0 4px">👥 Actele flotei '+_udEsc(window.myFleet.name||'')+'</div>';
    h+='<div style="font-size:12px;color:var(--t3);margin-bottom:10px">'+(admin?'Ești administrator: vezi actele tuturor șoferilor din flotă. Fiecare șofer vede doar actele lui.':'Fiecare șofer vede doar actele lui. Administratorul flotei le poate vedea pe toate.')+'</div>';
    if(admin){
      if(!others.length) h+='<div class="card" style="margin:0 0 14px;padding:14px;font-size:13px;color:var(--t2)">Încă niciun șofer nu a adăugat acte.</div>';
      else{
        var by={}; others.forEach(function(r){ (by[r.owner_id]=by[r.owner_id]||[]).push(r); });
        Object.keys(by).forEach(function(o){
          h+='<div style="font-weight:700;font-size:13px;margin:10px 0 6px">👤 '+_udEsc(_udMembers[o]||'Șofer')+'</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-bottom:12px">';
          by[o].forEach(function(r){
            var ic={buletin:'🪪',permis:'🚘',talon:'📄',altele:'📁'}[r.kind]||'📁', nm={buletin:'Buletin',permis:'Permis',talon:'Talon',altele:'Document'}[r.kind];
            var exp=r.data&&(r.data['bul-exp']||r.data['perm-exp']), z=_docZile(exp), badge='';
            if(z!==null){ var col=z<0?'var(--red)':z<=60?'var(--amber)':'var(--green)'; badge='<div style="font-size:12px;font-weight:700;color:'+col+';margin-top:4px">'+(z<0?'Expirat de '+(-z)+' zile':'Valabil până la '+new Date(exp).toLocaleDateString('ro-RO')+' ('+z+' zile)')+'</div>'; }
            h+='<div class="card" style="margin:0;padding:14px"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><div style="font-size:26px">'+ic+'</div><div><div style="font-weight:800;font-size:14px">'+nm+(r.kind==='talon'?' · '+_udEsc(_udCarName(r.car_id)):'')+'</div></div></div>'+badge
              +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">'+_udRowCardBtns(r,false)+'</div></div>';
          });
          h+='</div>';
        });
      }
    }
  }
  if(box._h!==h){ box.innerHTML=h; box._h=h; }
}
function udToggleTalons(v){ var open=(typeof v==='boolean')?v:!window._udTalonsOpen; if(open) docTab('talon'); else docTab('buletin'); }
function udGoCar(id){ if(typeof openCar==='function') openCar(id); }
function udGoDriver(){ if(typeof goTo==='function') goTo('flota'); setTimeout(function(){ try{ fleetTab('membri'); }catch(e){} },400); }
async function udDownload(id){
  var r=_udRows.find(function(x){return x.id===id;}); if(!r||!r.file_path) return;
  try{
    var s=await supabaseClient.storage.from('user-docs').createSignedUrl(r.file_path,120,{download:(r.kind==='talon'?'talon':r.kind)+'.jpg'});
    if(s.data&&s.data.signedUrl){ var a=document.createElement('a'); a.href=s.data.signedUrl; a.download=(r.kind||'document')+'.jpg'; document.body.appendChild(a); a.click(); a.remove(); }
  }catch(e){ try{ showNotification('⚠️ Nu s-a putut descărca','Încearcă din nou.'); }catch(_){} }
}
async function udView(id){
  var r=_udRows.find(function(x){return x.id===id;}); if(!r) return;
  var rows=Object.keys(r.data||{}).filter(function(k){return r.data[k];}).map(function(k){return '<div style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--b2);font-size:13px"><span style="color:var(--t3)">'+(_UD_LBL[k]||k)+'</span><b style="text-align:right;word-break:break-word">'+_udEsc(r.data[k])+'</b></div>';}).join('')||'<div style="color:var(--t3);font-size:13px">Nu sunt date completate.</div>';
  var imgHtml='';
  if(r.file_path){
    var s=await supabaseClient.storage.from('user-docs').createSignedUrl(r.file_path,300);
    if(s.data&&s.data.signedUrl) imgHtml='<img src="'+s.data.signedUrl+'" style="width:100%;border-radius:10px;margin-bottom:12px">';
  }
  var btns=[['Închide','btn-ghost','_docModalClose()']];
  if(r.kind==='talon'&&r.car_id) btns.push(['🚗 Vezi mașina','btn-primary',"_docModalClose();udGoCar("+r.car_id+")"]);
  _docModal('📄 '+_udEsc(r.kind==='talon'?_udCarName(r.car_id):(r.kind==='buletin'?'Buletin':'Permis')),imgHtml+rows,btns);
}
function udEditTalon(carId){
  var uid=_udUid(), t=_udRows.find(function(r){return r.owner_id===uid&&r.kind==='talon'&&String(r.car_id)===String(carId);});
  var c=_udCars().find(function(x){return String(x.id)===String(carId);})||{};
  var d=(t&&t.data)||{};
  if(!t){ d={'tal-nr':c.plate||'','tal-marca':c.brand||'','tal-model':c.model||'','tal-an':c.year||''}; }
  _udDraft={carId:carId,id:t?t.id:null,path:t?t.file_path:null,img:null};
  var body='<div style="font-size:12px;color:var(--t3);margin-bottom:10px">Talon pentru <b>'+_udEsc(_udCarName(carId))+'</b></div>'
    +'<button class="btn btn-primary btn-full" style="margin-bottom:10px;padding:14px" onclick="docWizard(\'talon\',{finish:udWizardTalon})">📷 Scanează talonul (față + verso)</button><div id="ud-scan-st" style="font-size:12px;color:var(--t3);margin-bottom:8px">'+(t&&t.file_path?'Are deja o poză salvată (alege alta ca s-o înlocuiești).':'')+'</div>'
    +_UD_TAL.map(function(k){ return '<div style="margin-bottom:8px"><div style="font-size:11px;color:var(--t3);margin-bottom:2px">'+_UD_LBL[k]+'</div><input id="ud-f-'+k+'" class="fi" style="width:100%" value="'+_udEsc(d[k]||'')+'"></div>'; }).join('');
  _docModal('📄 '+(t?'Editează talonul':'Adaugă talonul'),body,[['Anulează','btn-ghost','_docModalClose()'],['💾 Salvează','btn-primary','udSaveTalon()']]);
}
function _udSt(t,k){ var st=document.getElementById('ud-scan-st'); if(!st) return; st.style.cssText='margin:0 0 10px;padding:12px 14px;border-radius:10px;font-size:14px;font-weight:600;line-height:1.5;color:#fff;background:'+(k===2?'#0b6b47':k===1?'#1f3a8a':'#7a4a00')+';border:2px solid '+(k===2?'#2dffb0':k===1?'#7fa6ff':'#ffc447'); st.textContent=t; }
async function udPickImg(inp){
  var f=inp.files&&inp.files[0]; if(!f) return;
  var du=await new Promise(function(res){ var fr=new FileReader(); fr.onload=function(e){res(e.target.result);}; fr.readAsDataURL(f); });
  var small=await _docResize(du,1800); _udDraft.img=small;
  await udScan([small]);
}
async function udWizardTalon(imgs){ _udDraft.img=await _docStack(imgs); await udScan(imgs); }
async function udScan(imgs){
  _udSt('⏳ Se citește talonul… poți aștepta 5–15 secunde',1);
  try{
    var o=await _aiOcrJson2(imgs,_docGate('talon')+' Document: certificat de înmatriculare (talon) românesc. Returnează JSON: {"nr":"număr înmatriculare (A)","vin":"serie șasiu (E)","marca":"(D.1)","model":"(D.3)","an":"anul fabricației","cmc":"capacitate cilindrică (P.1)","kw":"putere kW (P.2)","combustibil":"(P.3)","culoare":"(R)"}.'), n=0,
        map={'tal-nr':'nr','tal-vin':'vin','tal-marca':'marca','tal-model':'model','tal-an':'an','tal-cmc':'cmc','tal-kw':'kw','tal-comb':'combustibil','tal-culoare':'culoare'};
    if(o.valid===false){ _udSt('❌ '+_docNotMsg('talon',o).replace(/<[^>]+>/g,'')+' Fă altă poză.',0); return; }
    Object.keys(map).forEach(function(id){ var v=o[map[id]], el=document.getElementById('ud-f-'+id); if(el&&v&&String(v).trim()){ el.value=String(v).trim(); n++; } });
    _udSt(n?('✅ Am completat '+n+' câmpuri. Verifică-le înainte de salvare.'):'⚠️ Nu am putut citi datele; completează manual (poza se salvează oricum).',n?2:0);
  }catch(e){ _udSt('⚠️ Nu am putut citi datele ('+(e.message||e)+'). Completează manual; poza se salvează oricum.',0); }
}
async function _udUpload(path,dataUrl){
  var blob=await (await fetch(dataUrl)).blob();
  return supabaseClient.storage.from('user-docs').upload(path,blob,{upsert:true,contentType:'image/jpeg'});
}
async function udSaveTalon(){
  var d=_udDraft; if(!d) return; var uid=_udUid(); if(!uid) return;
  var data={}; _UD_TAL.forEach(function(k){ var el=document.getElementById('ud-f-'+k); if(el&&el.value.trim()) data[k]=el.value.trim(); });
  if(!Object.keys(data).length && !d.img){ showNotification('⚠️','Completează cel puțin un câmp sau scanează talonul.'); return; }
  var id=d.id||(window.crypto&&crypto.randomUUID?crypto.randomUUID():'ud'+Date.now()), path=d.path||null;
  if(d.img){ path=uid+'/'+id+'.jpg'; var up=await _udUpload(path,d.img); if(up.error){ showNotification('⚠️','Poza nu s-a încărcat: '+up.error.message); return; } }
  var r=await supabaseClient.from('user_documents').upsert({id:id,owner_id:uid,kind:'talon',car_id:d.carId,label:_udCarName(d.carId),data:data,file_path:path});
  if(r.error){ showNotification('⚠️','Nu am putut salva: '+r.error.message); return; }
  _docModalClose(); showNotification('✅ Salvat','Talonul a fost atașat mașinii.'); udLoad(true);
}
function udDelete(id){
  _docModal('🗑️ Ștergi documentul?','<div style="font-size:13px;color:var(--t2);line-height:1.6">Se șterg definitiv datele și poza. Poți adăuga documentul din nou oricând.</div>',
    [['Anulează','btn-ghost','_docModalClose()'],['🗑️ Da, șterge','btn',"udDeleteDo('"+id+"')",'background:rgba(255,80,80,0.15);color:var(--red);border:1px solid rgba(255,80,80,0.4)']]);
}
async function udDeleteDo(id){
  var r=_udRows.find(function(x){return x.id===id;});
  if(r&&r.file_path){ try{ await supabaseClient.storage.from('user-docs').remove([r.file_path]); }catch(e){} }
  var q=await supabaseClient.from('user_documents').delete().eq('id',id);
  _docModalClose();
  if(q.error){ showNotification('⚠️','Nu am putut șterge: '+q.error.message); return; }
  showNotification('🗑️ Șters','Documentul a fost șters.'); udLoad(true);
}
/* buletin / permis personale → Supabase doar pentru membrii unei flote (ca administratorul să le vadă) */
async function udSyncPersonal(kind){
  try{
    var uid=_udUid(); if(!uid||typeof supabaseClient==='undefined') return;
    if(kind!=='buletin'&&kind!=='permis') return;
    var data={}; try{ data=JSON.parse(localStorage.getItem('docdate_'+kind)||'{}'); }catch(e){}
    var img=localStorage.getItem('doc_img_'+kind), ex=_udRows.find(function(r){return r.owner_id===uid&&r.kind===kind;});
    var id=ex?ex.id:(window.crypto&&crypto.randomUUID?crypto.randomUUID():'ud'+Date.now()), path=ex?ex.file_path:null;
    if(img){ path=uid+'/'+id+'.jpg'; var up=await _udUpload(path,img); if(up.error) path=ex?ex.file_path:null; }
    else if(ex&&ex.file_path&&!img){ try{ await supabaseClient.storage.from('user-docs').remove([ex.file_path]); }catch(e){} path=null; }
    if(!Object.keys(data).some(function(k){return data[k];}) && !path){ if(ex) await supabaseClient.from('user_documents').delete().eq('id',ex.id); }
    else await supabaseClient.from('user_documents').upsert({id:id,owner_id:uid,kind:kind,label:kind,data:data,file_path:path});
    try{ localStorage.setItem('docts_'+kind,new Date().toISOString()); }catch(e){}
    udLoad(true);
  }catch(e){ console.warn('udSyncPersonal',e); }
}
(function(){
  var s=window.saveDocDate; if(typeof s==='function') window.saveDocDate=function(t){ var r=s.apply(this,arguments); setTimeout(function(){udSyncPersonal(t);},50); return r; };
  var p=window.processDoc; if(typeof p==='function') window.processDoc=function(t,i){ var r=p.apply(this,arguments); setTimeout(function(){udSyncPersonal(t);},9000); setTimeout(function(){udSyncPersonal(t);},20000); return r; };
  var d=window.docCardDeleteDo; if(typeof d==='function') window.docCardDeleteDo=function(k){ var r=d.apply(this,arguments); setTimeout(function(){udSyncPersonal(k);},50); return r; };
  var pd=window.docPhotoDeleteDo; if(typeof pd==='function') window.docPhotoDeleteDo=function(k){ var r=pd.apply(this,arguments); setTimeout(function(){udSyncPersonal(k);},50); return r; };
  setInterval(function(){
    if(!_udUid()) return;
    var sec=document.getElementById('sec-docpersonale'), act=!!(sec&&sec.classList.contains('active'));
    if(!act && _udUidSeen===_udUid()) return;
    if(_udUidSeen!==_udUid()){ _udRows=[]; _udLoadedAt=0; }
    udLoad(false); udRender();
  },700);
})();

/* Descarcă din cloud buletinul/permisul pe dispozitivul curent (sincronizare între telefon și laptop) */
async function udPullPersonal(){
  var uid=_udUid(); if(!uid) return; var changed=false;
  for(const kind of ['buletin','permis']){
    var r=_udRows.find(function(x){return x.owner_id===uid&&x.kind===kind;}); if(!r) continue;
    var ts=localStorage.getItem('docts_'+kind), hasLocal=!!(localStorage.getItem('docdate_'+kind)&&Object.keys(JSON.parse(localStorage.getItem('docdate_'+kind)||'{}')).some(function(k){return JSON.parse(localStorage.getItem('docdate_'+kind))[k];}))||!!localStorage.getItem('doc_img_'+kind);
    if(hasLocal && ts && Date.parse(r.updated_at)<=Date.parse(ts)) continue;
    if(hasLocal && !ts){ udSyncPersonal(kind); continue; } // local existent, necunoscut în cloud → urcă
    localStorage.setItem('docdate_'+kind,JSON.stringify(r.data||{}));
    if(r.file_path){
      try{
        var sg=await supabaseClient.storage.from('user-docs').createSignedUrl(r.file_path,120);
        if(sg.data&&sg.data.signedUrl){ var b=await (await fetch(sg.data.signedUrl)).blob(); var du=await new Promise(function(res){var fr=new FileReader();fr.onload=function(e){res(e.target.result);};fr.readAsDataURL(b);}); localStorage.setItem('doc_img_'+kind,du); }
      }catch(e){}
    } else localStorage.removeItem('doc_img_'+kind);
    localStorage.setItem('docts_'+kind,new Date().toISOString()); changed=true;
  }
  if(changed){ try{ loadDocData('buletin'); loadDocData('permis'); }catch(e){} try{ renderDocCards(); }catch(e){} }
}

/* După încărcare, zona de upload dispare pentru utilizatorul normal (rămâne doar „Înlocuiește"); la flote rămâne vizibilă ca să poți adăuga mai multe */
function _docUploadVis(){
  ['buletin','permis','talon'].forEach(function(t){
    var inp=document.getElementById(t+'-file'); if(!inp) return;
    var dz=inp.parentElement, btn=dz&&dz.nextElementSibling;
    var has=!!localStorage.getItem('doc_img_'+t), hide=has && !window.myFleet;
    if(dz) dz.style.display=hide?'none':'';
    if(btn) btn.style.display=hide?'none':'';
  });
}
setInterval(function(){ var s=document.getElementById('sec-docpersonale'); if(s&&s.classList.contains('active')){ try{ _docUploadVis(); }catch(e){} } },400);


/* Taloanele = o „filă" ca Buletin/Permis: la deschidere ascunde celelalte panouri, iar la alt document se închid taloanele */
(function(){
  var _b=window.docTab; if(typeof _b!=='function') return;
  window.docTab=function(k){
    window._udTalonsOpen=(k==='talon');
    var real=(k==='rovinieta')?'altele':k;
    window._altMode=(k==='rovinieta')?'Rovinietă':null;
    var r=_b.call(this,real);
    try{ var tp=document.getElementById('docpanel-talon'); if(tp) tp.style.display='none'; }catch(e){}
    try{
      ['rovinieta','altele'].forEach(function(t){ var b=document.getElementById('doctab-'+t); if(b){ var on=(t===k); b.style.background=on?'var(--accent)':'var(--s2)'; b.style.color=on?'#fff':'var(--t1)'; } });
      var rv=(k==='rovinieta'), w=document.getElementById('altdoc-tipwrap'), ti=document.getElementById('altdoc-title');
      if(w) w.style.display=rv?'none':'';
      if(ti) ti.textContent=rv?'🛣️ Adaugă Rovinietă':'📁 Adaugă Document';
      renderAltDocs();
    }catch(e){}
    try{ udRender(); }catch(e){}
    if(k==='talon'){ setTimeout(function(){ var el=document.getElementById('ud-talons'); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); },60); }
    return r;
  };
})();

(function(){ try{ var st=document.createElement('style'); st.textContent='@keyframes aaspin{to{transform:rotate(360deg)}}'; document.head.appendChild(st); }catch(e){} })();


/* Ștergere / înlocuire — ÎNTREABĂ mereu ce se întâmplă cu datele */
window.docDeleteAsk=function(k){
  var nm=_DOC_NM[k]||'documentul', hasImg=!!localStorage.getItem('doc_img_'+k);
  _docModal('🗑️ Ștergi '+nm+'?',
    '<div style="font-size:13px;color:var(--t2);line-height:1.6">Alege ce vrei să ștergi:</div>',
    [['Anulează','btn-ghost','_docModalClose()'],
     ['🗑️ Șterge doar poza (păstrez datele)','btn',"docPhotoDeleteDo('"+k+"')",'background:rgba(240,180,41,0.12);color:var(--gold);border:1px solid rgba(240,180,41,0.4)'],
     ['🗑️ Șterge tot: poza + datele','btn',"docCardDeleteDo('"+k+"')",'background:rgba(255,80,80,0.15);color:var(--red);border:1px solid rgba(255,80,80,0.4)']]);
};
window.docCardDelete=window.docDeleteAsk; window.docPhotoDelete=window.docDeleteAsk;
window.docReplace=function(k){
  var nm=_DOC_NM[k]||'documentul';
  _docModal('🔄 Înlocuiești '+nm+'?',
    '<div style="font-size:13px;color:var(--t2);line-height:1.6">Ce faci cu datele din formular?</div>',
    [['Anulează','btn-ghost','_docModalClose()'],
     ['✍️ Doar poza — datele le modific manual','btn',"docReplaceGo('"+k+"','manual')",'background:rgba(240,180,41,0.12);color:var(--gold);border:1px solid rgba(240,180,41,0.4)'],
     ['🤖 Poza nouă + completare automată','btn-primary',"docReplaceGo('"+k+"','auto-replace')"]]);
};
window.docReplaceGo=function(k,mode){
  window._docScan=window._docScan||{}; window._docScan[k]=mode; _docModalClose();
  var f=document.getElementById(k+'-file'); if(f) f.click();
};


/* ═══════════ ASISTENT FOTO (față + verso, confirmare vizibilitate) ═══════════ */
async function _aiOcrJson2(imgs,prompt){
  const blocks=[]; for(const u of imgs){ const sm=await _docResize(u,1600); blocks.push({type:'image',source:{type:'base64',media_type:sm.split(';')[0].split(':')[1],data:sm.split(',')[1]}}); }
  const token=await aaAuthHeader();
  const res=await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent',{method:'POST',headers:{'Content-Type':'application/json','Authorization':token},
    body:JSON.stringify({model:'claude-sonnet-4-5',max_tokens:1200,system:'Ești un sistem OCR pentru documente românești. Returnezi DOAR JSON valid, fără explicații.',
      messages:[{role:'user',content:blocks.concat([{type:'text',text:'Utilizatorul își încarcă propriul document în AutoAssist, ca formularele lui să fie completate automat. Transcrie exact textul tipărit. '+(blocks.length>1?'Primești poze cu fața și verso: combină informațiile. ':'')+'Dacă un câmp nu se vede pune "". '+prompt}])}]})});
  const j=await res.json(); if(j.error) throw new Error(typeof j.error==='string'?j.error:(j.error.message||'eroare server'));
  const m=String(j.reply||'').replace(/```json|```/g,'').match(/\{[\s\S]*\}/); if(!m) throw new Error('răspuns fără date');
  return JSON.parse(m[0]);
}
function _docStack(imgs){
  return new Promise(function(res){
    if(imgs.length<2) return res(imgs[0]);
    var loaded=[],c=0;
    imgs.forEach(function(u,i){ var im=new Image(); im.onload=im.onerror=function(){ loaded[i]=im; if(++c===imgs.length) go(); }; im.src=u; });
    function go(){
      try{
        var W=1400, hs=loaded.map(function(im){ return Math.round((im.naturalHeight||1)*Math.min(1,W/(im.naturalWidth||W))); }), ws=loaded.map(function(im){ return Math.round(Math.min(W,im.naturalWidth||W)); });
        var cv=document.createElement('canvas'); cv.width=Math.max.apply(null,ws); cv.height=hs.reduce(function(a,b){return a+b+8;},0);
        var g=cv.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,cv.width,cv.height); var y=0;
        loaded.forEach(function(im,i){ g.drawImage(im,0,y,ws[i],hs[i]); y+=hs[i]+8; });
        res(cv.toDataURL('image/jpeg',0.85));
      }catch(e){ res(imgs[0]); }
    }
  });
}
var _WZ=null;
var _WZ_SIDES={buletin:['fața','verso (spatele)'],permis:['fața','verso (spatele)'],talon:['fața','verso (spatele)'],rovinieta:['documentul'],altele:['documentul']};
var _WZ_NM={buletin:'Buletin',permis:'Permis',talon:'Talon',rovinieta:'Rovinietă',altele:'Document'};
function docWizard(type,opts){
  opts=opts||{};
  if(!opts.finish && (type==='buletin'||type==='permis')){
    var scan=opts.scan!==false, clear=!!opts.clear;
    opts.finish=function(imgs){ return _wzFinishDoc(type,imgs,scan,clear); };
  }
  _WZ={type:type,opts:opts,sides:_WZ_SIDES[type]||['documentul'],i:0,imgs:[],cur:null,busy:false};
  var m=document.getElementById('doc-wz'); if(m) m.remove();
  document.body.insertAdjacentHTML('beforeend','<div id="doc-wz" style="position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:99995;display:flex;align-items:center;justify-content:center;padding:14px">'
    +'<div id="doc-wz-card" style="background:var(--s1);border:1px solid var(--b2);border-radius:16px;max-width:460px;width:100%;max-height:94vh;overflow:auto;padding:18px"></div>'
    +'<input type="file" id="wz-cam" accept="image/*" capture="environment" style="display:none" onchange="wzPick(this)">'
    +'<input type="file" id="wz-file" accept="image/*,application/pdf" style="display:none" onchange="wzPick(this)"></div>');
  wzRender();
  if(opts.auto){ var _el=document.getElementById(opts.auto==='cam'?'wz-cam':'wz-file'); if(_el) _el.click(); }
}
function wzClose(){ var m=document.getElementById('doc-wz'); if(m) m.remove(); _WZ=null; }
function wzRender(){
  var card=document.getElementById('doc-wz-card'); if(!card||!_WZ) return;
  var w=_WZ, side=w.sides[w.i], n=w.sides.length, nm=_WZ_NM[w.type]||'Document';
  var step=n>1?'<div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:4px">PASUL '+(w.i+1)+' DIN '+n+'</div>':'';
  var btn='style="width:100%;padding:15px 10px;margin-top:10px;font-size:15px"';
  var h=step+'<div style="font-weight:800;font-size:18px;margin-bottom:10px">📄 '+nm+' — '+side+'</div>';
  if(!w.cur){
    h+='<div style="font-size:13px;color:var(--t2);line-height:1.6;margin-bottom:6px">Pune documentul pe o suprafață plană, cu lumină bună, fără reflexii. Trebuie să se vadă <b>tot documentul</b>, cu scrisul clar.</div>'
      +'<button class="btn btn-primary" '+btn+' onclick="document.getElementById(\'wz-cam\').click()">📷 Fă poză '+side+'</button>'
      +'<button class="btn btn-ghost" '+btn+' onclick="document.getElementById(\'wz-file\').click()">📎 Încarcă poza '+side+' din telefon</button>'
      +(w.i>0?'<button class="btn btn-ghost" '+btn+' onclick="wzSkip()">⏭️ Treci peste — nu am '+side+'</button>':'')
      +'<button class="btn btn-ghost" style="width:100%;margin-top:10px;color:var(--t3)" onclick="wzClose()">✖ Anulează</button>';
  } else {
    var last=(w.i>=n-1);
    h+='<img src="'+w.cur+'" style="width:100%;max-height:44vh;object-fit:contain;border-radius:10px;border:1px solid var(--b2);background:#000">'
      +'<div style="margin:12px 0 2px;padding:12px 14px;border-radius:12px;background:#1f3a8a;border:2px solid #7fa6ff;font-weight:700;font-size:14px;line-height:1.5">👀 Se vede clar? Toate scrisurile sunt vizibile și citibile?</div>'
      +'<button class="btn btn-primary" '+btn+' onclick="wzOk()">✅ Da, e clară'+(last?' — citește datele':' — continuă')+'</button>'
      +'<button class="btn btn-ghost" style="width:100%;margin-top:10px;padding:13px 6px;border:1px dashed var(--b1)" onclick="wzRotate()">🔄 Rotește poza</button>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn btn-ghost" style="padding:13px 6px;margin-top:10px" onclick="document.getElementById(\'wz-cam\').click()">📷 Altă poză</button><button class="btn btn-ghost" style="padding:13px 6px;margin-top:10px" onclick="document.getElementById(\'wz-file\').click()">📎 Alt fișier</button></div>'
      +'<button class="btn btn-ghost" style="width:100%;margin-top:10px;color:var(--t3)" onclick="wzClose()">✖ Anulează</button>';
  }
  card.innerHTML=h;
}
function wzRotate(){
  if(!_WZ||!_WZ.cur) return;
  var im=new Image(); im.onload=function(){
    try{ var c=document.createElement('canvas'); c.width=im.naturalHeight; c.height=im.naturalWidth; var g=c.getContext('2d'); g.translate(c.width/2,c.height/2); g.rotate(Math.PI/2); g.drawImage(im,-im.naturalWidth/2,-im.naturalHeight/2); _WZ.cur=c.toDataURL('image/jpeg',0.9); wzRender(); }catch(e){}
  }; im.src=_WZ.cur;
}
async function wzPick(inp){
  var f=inp.files&&inp.files[0]; if(!f||!_WZ) return;
  var du=await new Promise(function(res){ var fr=new FileReader(); fr.onload=function(e){res(e.target.result);}; fr.readAsDataURL(f); });
  inp.value='';
  if(!/^data:image\//.test(du)){ showNotification('⚠️ Doar poze','Pentru scanare alege o poză (JPG/PNG), nu PDF.'); return; }
  var _t=_WZ.type;
  _WZ.cur=await _docResize(du,1800);
  if(_t==='buletin'||_t==='permis'||_t==='talon'){
    try{ var _b=document.getElementById('doc-wz-card'); if(_b) _b.insertAdjacentHTML('afterbegin','<div id="wz-prep" style="margin:0 0 10px;padding:10px 12px;border-radius:10px;background:rgba(79,125,255,0.18);border:2px solid rgba(79,125,255,0.7);font-weight:700;font-size:14px">⏳ Îndrept poza (rotire + tăiere margini)…</div>'); }catch(e){}
    try{ _WZ.cur=await _docNormalize(_WZ.cur); }catch(e){}
    try{ var _p=document.getElementById('wz-prep'); if(_p) _p.remove(); }catch(e){}
  }
  wzRender();
}
/* Îndreaptă poza: taie marginile negre și rotește ca textul să fie drept (poze făcute pe lateral) */
function _docLoadImg(u){ return new Promise(function(res,rej){ var im=new Image(); im.onload=function(){res(im);}; im.onerror=rej; im.src=u; }); }
function _docCropDark(im){
  var W=im.naturalWidth,H=im.naturalHeight,k=Math.min(1,600/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k);
  var c=document.createElement('canvas'); c.width=w; c.height=h; var g=c.getContext('2d'); g.drawImage(im,0,0,w,h);
  var px=g.getImageData(0,0,w,h).data, col=new Array(w).fill(0), row=new Array(h).fill(0);
  for(var y=0;y<h;y++) for(var x=0;x<w;x++){ var i=(y*w+x)*4, l=0.3*px[i]+0.59*px[i+1]+0.11*px[i+2]; if(l>75){ col[x]++; row[y]++; } }
  var tc=Math.max(3,h*0.04), tr=Math.max(3,w*0.04), x0=0,x1=w-1,y0=0,y1=h-1;
  while(x0<w&&col[x0]<tc) x0++; while(x1>x0&&col[x1]<tc) x1--; while(y0<h&&row[y0]<tr) y0++; while(y1>y0&&row[y1]<tr) y1--;
  var bw=x1-x0+1, bh=y1-y0+1;
  if(bw<w*0.25||bh<h*0.15) return null;
  var mx=Math.round(bw*0.04), my=Math.round(bh*0.04);
  x0=Math.max(0,x0-mx); y0=Math.max(0,y0-my); x1=Math.min(w-1,x1+mx); y1=Math.min(h-1,y1+my);
  return {x:x0/w*W,y:y0/h*H,w:(x1-x0+1)/w*W,h:(y1-y0+1)/h*H};
}
async function _docOrient(dataUrl){
  var small=await _docResize(dataUrl,900), token=await aaAuthHeader();
  var res=await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent',{method:'POST',headers:{'Content-Type':'application/json','Authorization':token},
    body:JSON.stringify({model:'claude-sonnet-4-5',max_tokens:10,system:'Răspunzi DOAR cu un număr: 0, 90, 180 sau 270.',
      messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:small.split(',')[1]}},{type:'text',text:'Cu câte grade în sensul acelor de ceasornic trebuie rotită această poză ca textul documentului să fie citibil, drept, de la stânga la dreapta (față în sus)? Răspunde doar: 0, 90, 180 sau 270.'}]}]})});
  var j=await res.json(); var m=String(j.reply||'').match(/\b(0|90|180|270)\b/); if(!m) throw new Error('orientare necunoscută'); return +m[1];
}
async function _docNormalize(dataUrl){
  var im=await _docLoadImg(dataUrl), cr=null;
  try{ cr=_docCropDark(im); }catch(e){}
  var sx=0,sy=0,sw=im.naturalWidth,sh=im.naturalHeight;
  if(cr&&cr.w*cr.h>=sw*sh*0.12){ sx=cr.x; sy=cr.y; sw=cr.w; sh=cr.h; }
  var c0=document.createElement('canvas'); c0.width=Math.round(sw); c0.height=Math.round(sh); c0.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,c0.width,c0.height);
  var cropped=c0.toDataURL('image/jpeg',0.9), rot=0;
  // Rotire automată DOAR dacă documentul stă pe lateral (cadru portret după tăiere). Poza deja dreaptă (lățime > înălțime) nu se atinge.
  // fără rotire automată: poza rămâne cum a fost făcută; rotirea se face doar manual din „Rotește poza”
  if(!rot && sw===im.naturalWidth && sh===im.naturalHeight) return dataUrl;
  if(!rot) return cropped;
  var c=document.createElement('canvas'), sw2=(rot===90||rot===270);
  c.width=sw2?c0.height:c0.width; c.height=sw2?c0.width:c0.height;
  var g=c.getContext('2d'); g.translate(c.width/2,c.height/2); g.rotate(rot*Math.PI/180); g.drawImage(c0,-c0.width/2,-c0.height/2);
  return c.toDataURL('image/jpeg',0.9);
}
function wzOk(){ if(!_WZ||!_WZ.cur) return; _WZ.imgs.push(_WZ.cur); _WZ.cur=null; _WZ.i++; if(_WZ.i<_WZ.sides.length) wzRender(); else wzFinish(); }
function wzSkip(){ if(!_WZ) return; if(_WZ.imgs.length) wzFinish(); }
async function wzFinish(){
  var w=_WZ, card=document.getElementById('doc-wz-card'); if(!w||!card||w.busy) return; w.busy=true;
  card.innerHTML='<div style="text-align:center;padding:26px 10px"><div style="font-size:44px;display:inline-block;animation:aaspin 1s linear infinite">⏳</div><div style="font-weight:800;font-size:17px;margin-top:12px">Se citesc datele din document…</div><div style="font-size:13px;color:var(--t2);margin-top:6px">Durează 5–15 secunde</div></div>';
  try{ await w.opts.finish(w.imgs.slice()); wzClose(); }
  catch(e){ card.innerHTML='<div style="font-weight:800;font-size:16px;margin-bottom:8px">⚠️ Ceva nu a mers</div><div style="font-size:13px;color:var(--t2);margin-bottom:12px">'+String(e&&e.message||e).replace(/</g,'&lt;')+'</div><button class="btn btn-primary" style="width:100%" onclick="wzClose()">Închide</button>'; }
}
async function _wzFinishDoc(type,imgs,scan,clear){
  var stack=await _docStack(imgs);
  if(clear){ (_DOC_FIELDS[type]||[]).forEach(function(id){ var el=document.getElementById(id); if(el) el.value=''; }); if(type==='permis'){ window._permCats=[]; try{permCatsRender();}catch(e){} } }
  try{ localStorage.setItem('doc_img_'+type, stack); }catch(e){ showNotification('⚠️ Memorie plină','Poza nu a încăput în browser.'); }
  try{ var oldA=document.getElementById('doc-actions-'+type); if(oldA) oldA.remove(); loadDocData(type); }catch(e){}
  setTimeout(function(){ try{ udSyncPersonal(type); }catch(e){} },1500);
  if(scan){ await extractDocData(type, imgs); }
  else{ _docDiag(type,'✅ Poza a fost salvată. Datele au rămas neschimbate — modifică-le manual mai jos și apasă <b>Salvează</b>.',true); try{ _docSaveSilent(type); }catch(e){} }
  try{ renderDocCards(); }catch(e){}
}
window.docReplaceGo=function(k,mode){ _docModalClose(); setTimeout(function(){ docWizard(k,{scan:mode!=='manual',clear:mode==='auto-replace'}); },350); };

/* ═══════════ PERMIS: categorii dinamice (câte are persoana) ═══════════ */
window._permCats=window._permCats||[];
function _permCatsSync(){ var el=document.getElementById('perm-cat'); if(el) el.value=(window._permCats||[]).map(function(c){return c.cat;}).filter(Boolean).join(', '); }
function permCatsRender(){
  var box=document.getElementById('perm-cats-box'); if(!box) return; var L=window._permCats||[];
  box.innerHTML='<div style="font-weight:800;font-size:13px;margin:14px 0 8px">🗂️ Categorii pe permis ('+L.length+')</div>'
    +(L.length?'':'<div style="font-size:12px;color:var(--t3);margin-bottom:8px">Nicio categorie. Scanează permisul (față + verso) sau adaug-o manual.</div>')
    +L.map(function(c,i){
      return '<div class="card" style="margin:0 0 8px;padding:10px 12px"><div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><span style="font-size:12px;color:var(--t3)">Categoria</span><input class="fi" style="width:84px;font-weight:800;text-transform:uppercase" value="'+_udEsc(c.cat||'')+'" placeholder="B" oninput="permCatSet('+i+',\'cat\',this.value)"><div style="flex:1"></div><button class="btn btn-sm" style="background:rgba(255,80,80,0.1);color:var(--red);border:1px solid rgba(255,80,80,0.3)" onclick="permCatDel('+i+')">🗑️</button></div>'
        +'<div class="fr"><div class="fg" style="margin:0"><label class="fl">Valabilă de la</label><input class="fi" type="date" value="'+_udEsc(c.data||'')+'" onchange="permCatSet('+i+',\'data\',this.value)"></div><div class="fg" style="margin:0"><label class="fl">Expiră</label><input class="fi" type="date" value="'+_udEsc(c.exp||'')+'" onchange="permCatSet('+i+',\'exp\',this.value)"></div></div>'
        +'<div class="fg" style="margin:8px 0 0"><label class="fl">Restricții / mențiuni</label><input class="fi" value="'+_udEsc(c.restr||'')+'" placeholder="ex: 78 (cutie automată)" oninput="permCatSet('+i+',\'restr\',this.value)"></div></div>';
    }).join('')
    +'<button class="btn btn-ghost btn-sm" onclick="permCatAdd()">➕ Adaugă categorie</button>';
  _permCatsSync();
}
function permCatSet(i,k,v){ var L=window._permCats||[]; if(!L[i]) return; L[i][k]=(k==='cat')?String(v).toUpperCase():v; _permCatsSync(); }
function permCatDel(i){ (window._permCats||[]).splice(i,1); permCatsRender(); }
function permCatAdd(){ (window._permCats=window._permCats||[]).push({cat:'',data:'',exp:'',restr:''}); permCatsRender(); }
document.addEventListener('DOMContentLoaded',function(){ try{ permCatsRender(); }catch(e){} });


/* ═══════════ Butonul „Înapoi" al telefonului închide pop-up-ul, nu iese din aplicație ═══════════ */
var _aaOv={};
function _aaPush(k){} function _aaPop(k){} /* Înapoi e gestionat central în core.js */
(function(){
  var _dw=window.docWizard; window.docWizard=function(){ _aaPush('wz'); return _dw.apply(this,arguments); };
  var _wc=window.wzClose; window.wzClose=function(){ var had=!!document.getElementById('doc-wz'); _wc.apply(this,arguments); if(had) _aaPop('wz'); };
  var _dm=window._docModal; window._docModal=function(){ var m=document.getElementById('doc-card-modal'); if(m) m.remove(); _aaPush('md'); return _dm.apply(this,arguments); };
  var _dc=window._docModalClose; window._docModalClose=function(){ var m=document.getElementById('doc-card-modal'); if(m){ m.remove(); _aaPop('md'); } };
})();


/* ═══════════ BULETIN: CNP verificat (cifra de control) + data nașterii din CNP/MRZ, nu „din ochi" ═══════════ */
function _cnpOk(c){ c=String(c||'').replace(/\D/g,''); if(c.length!==13||!/^[1-8]/.test(c)) return false; var w=[2,7,9,1,4,6,3,5,8,2,7,9],sm=0; for(var i=0;i<12;i++) sm+=w[i]*(+c[i]); var r=sm%11; if(r===10) r=1; return r===+c[12]; }
function _cnpDob(c){
  if(!_cnpOk(c)) return '';
  var s=+c[0], yy=+c.slice(1,3), mm=c.slice(3,5), dd=c.slice(5,7), cur=(new Date().getFullYear())%100, cc=(s<=2)?19:(s<=4)?18:(s<=6)?20:(yy>cur?19:20);
  return (cc*100+yy)+'-'+mm+'-'+dd;
}
function _mrzDates(m,cnp){
  m=String(m||'').replace(/\s/g,''); var o={};
  var i=m.search(/ROU\d{6}/); if(i<0) i=m.search(/\d{6}\d[MF<]\d{6}/)-3; 
  var mm=m.match(/(\d{6})\d[MF<](\d{6})\d/); if(!mm) return o;
  function full(d,isExp){ var yy=+d.slice(0,2), cur=(new Date().getFullYear())%100; var cc=isExp?20:((cnp&&/^[12]/.test(cnp))?19:(yy>cur?19:20)); return (cc*100+yy)+'-'+d.slice(2,4)+'-'+d.slice(4,6); }
  o.dob=full(mm[1],false); o.exp=full(mm[2],true); return o;
}
function _docTitle(s){ return String(s||'').toLowerCase().replace(/(^|[\s\-'])([a-zăâîșşțţ])/g,function(m,a,b){return a+b.toUpperCase();}); }
function _docClean(x){
  x=String(x||'').replace(/[<«»]+/g,' ').replace(/\s+/g,' ').trim();
  return x.replace(/^(?:IDROU|IDROM|ID\s*ROU|P<ROU)\s*/i,'').trim();
}
function _docComposeName(o){
  var f=_docClean(o.familie), p=_docClean(o.prenume);
  if(!f&&o.nume) o.nume=_docClean(o.nume);
  if(f&&p) return f.toUpperCase()+' '+_docTitle(p);
  var n=String(o.nume||'').trim(); if(!n) return '';
  var w=n.split(/\s+/); if(w.length<2) return n.toUpperCase();
  return w[0].toUpperCase()+' '+_docTitle(w.slice(1).join(' '));
}
async function _docFixBuletin(o,imgs){
  try{ var _nm=_docComposeName(o); if(_nm) o.nume=_nm; }catch(e){}
  var cnp=String(o.cnp||'').replace(/\D/g,''), mrz=o.mrz2||'';
  if(!_cnpOk(cnp)){
    var prompts=[
      'Citește DOAR CNP-ul (13 cifre, începe cu 1-8) de pe fața buletinului, de lângă eticheta CNP, cifră cu cifră, cu atenție. Returnează JSON: {"cnp":"...","mrz2":"a doua linie din banda MRZ de jos, exact"}.',
      'Transcrie cu mare atenție, cifră cu cifră: (1) CNP-ul de lângă eticheta CNP (13 cifre) și (2) a doua linie din banda MRZ de jos. Returnează JSON: {"cnp":"...","mrz2":"..."}.'
    ];
    for(var k=0;k<prompts.length && !_cnpOk(cnp);k++){
      try{ var r=await _aiOcrJson2(imgs,prompts[k]); var c2=String(r.cnp||'').replace(/\D/g,''); if(_cnpOk(c2)) cnp=c2; if(r.mrz2 && !mrz) mrz=r.mrz2; }catch(e){}
    }
  }
  var out=Object.assign({},o); delete out.mrz2;
  if(_cnpOk(cnp)){ out.cnp=cnp; out.dob=_cnpDob(cnp); }
  else{
    delete out.cnp;
    var md=_mrzDates(mrz,''); out.dob=md.dob||''; // data din banda MRZ (mai fiabilă); dacă nu există, nu completăm o dată greșită
    if(!out.dob) delete out.dob;
  }
  if(!out.exp){ var me=_mrzDates(mrz,cnp); if(me.exp) out.exp=me.exp; }
  return out;
}


function _docFriendlyFail(type,err){
  var net=/fetch|network|Failed|internet|conexiune/i.test(String(err||'')), auth=/autentific/i.test(String(err||'')), lim=/limit/i.test(String(err||''));
  var msg=lim?'Ai atins limita zilnică de scanări AI. Poți completa manual sau încerca mâine.':auth?'Trebuie să fii autentificat ca să scanezi documente.':net?'Nu am putut contacta serverul. Verifică internetul și încearcă din nou.':'Nu am reușit să citesc datele din poză. Fă poza mai aproape, cu lumină bună, fără reflexii, cu tot documentul vizibil.';
  try{ console.warn('OCR doc eșuat ('+type+'):',err); }catch(e){}
  return '⚠️ <b>Nu s-au completat datele.</b><br>'+msg+'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn btn-primary btn-sm" onclick="docWizard(\''+type+'\',{scan:true})">📷 Refă pozele</button><button class="btn btn-ghost btn-sm" onclick="_docDiag(\''+type+'\',\'\')">✍️ Completez manual</button></div>';
}

document.addEventListener('DOMContentLoaded',()=>setTimeout(refreshVoiceNames,300));
