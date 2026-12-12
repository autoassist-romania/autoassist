// ═══ MĂRCI ȘI MODELE AUTO — listă comună, folosită în Garaj, Vânzare mașini și Piața Auto ═══
// Lista e un ajutor de căutare (nu o restricție — câmpurile rămân libere, oricine poate scrie orice
// model, chiar dacă nu apare aici). Am extins-o cât mai mult, inclusiv modele mai vechi/discontinuate,
// des întâlnite pe piața de second-hand din România.
const CAR_BRANDS_MODELS = {
  'Dacia': ['1300','1310','1410','Nova','Solenza','SupeRNova','Logan','Logan MCV','Logan Van','Sandero','Sandero Stepway','Duster','Duster Oroch','Spring','Jogger','Lodgy','Dokker','Pick Up'],
  'Renault': ['4','5','9','11','12','14','18','19','21','25','Clio','Clio Symbol','Megane','Megane Scenic','Captur','Kadjar','Scenic','Grand Scenic','Talisman','Twingo','Laguna','Espace','Koleos','Arkana','Zoe','Symbol','Fluence','Vel Satis','Modus','Kangoo','Trafic','Master','Safrane','Avantime','Wind'],
  'Volkswagen': ['Golf','Golf Plus','Golf Sportsvan','Golf Variant','Polo','Passat','Passat CC','Tiguan','Touran','Jetta','Arteon','T-Roc','T-Cross','Taigo','Touareg','Up!','Caddy','Sharan','Bora','Beetle','New Beetle','ID.3','ID.4','ID.5','Vento','Corrado','Scirocco','Phaeton','Lupo','Fox','Eos','Amarok','Transporter','Multivan','California'],
  'Audi': ['50','80','90','100','200','A1','A2','A3','A4','A4 Allroad','A5','A6','A6 Allroad','A7','A8','Q2','Q3','Q4 e-tron','Q5','Q7','Q8','TT','TT RS','e-tron','e-tron GT','S3','S4','S5','S6','S8','RS3','RS4','RS6','RS7','Cabriolet','V8'],
  'BMW': ['Seria 1','Seria 2','Seria 3','Seria 4','Seria 5','Seria 6','Seria 7','Seria 8','X1','X2','X3','X4','X5','X6','X7','Z1','Z3','Z4','Z8','i3','i4','i8','iX','iX3','M3','M4','M5','M6','E30','E36','E46','E90'],
  'Mercedes-Benz': ['Clasa A','Clasa B','Clasa C','Clasa CL','Clasa CLA','Clasa CLK','Clasa CLS','Clasa E','Clasa G','Clasa GL','Clasa GLA','Clasa GLB','Clasa GLC','Clasa GLE','Clasa GLK','Clasa GLS','Clasa M (ML)','Clasa R','Clasa S','Clasa SL','Clasa SLK','Clasa V','Vito','Viano','Sprinter','190','200','Vaneo','Citan'],
  'Opel': ['Corsa','Astra','Astra GTC','Insignia','Mokka','Crossland','Grandland','Zafira','Zafira Life','Meriva','Vectra','Omega','Combo','Adam','Agila','Antara','Frontera','Signum','Tigra','Karl','Ampera','Cascada','Kadett','Calibra','Manta'],
  'Ford': ['Fiesta','Focus','Focus C-Max','Mondeo','Kuga','Puma','EcoSport','Galaxy','S-Max','Ka','Ka+','Edge','Transit','Transit Connect','C-Max','B-Max','Escort','Sierra','Orion','Scorpio','Cougar','Maverick','Ranger','Explorer','Mustang','Streetka'],
  'Peugeot': ['104','106','107','108','204','205','206','206+','207','208','2008','301','305','306','307','308','3008','309','405','406','407','408','5008','504','508','605','607','806','807','Partner','Boxer','Expert','RCZ','iOn'],
  'Citroen': ['AX','BX','C1','C2','C3','C3 Picasso','C4','C4 Cactus','C4 Picasso','C5','C5 Aircross','C6','C8','C-Elysee','C-Zero','Berlingo','DS3','DS4','DS5','Xsara','Xsara Picasso','Xantia','ZX','Saxo','Jumper','Jumpy','Nemo'],
  'Skoda': ['105','120','130','Favorit','Felicia','Fabia','Fabia Combi','Octavia','Octavia Combi','Superb','Superb Combi','Kodiaq','Karoq','Kamiq','Rapid','Rapid Spaceback','Yeti','Roomster','Scala','Citigo','Enyaq'],
  'Toyota': ['Yaris','Yaris Cross','Corolla','Corolla Verso','Camry','RAV4','C-HR','Auris','Avensis','Avensis Verso','Land Cruiser','Hilux','Prius','Prius+','Aygo','Aygo X','Verso','Verso-S','Celica','MR2','Supra','Starlet','Previa','Picnic','Carina','Highlander','Proace'],
  'Honda': ['Civic','Civic Type R','Accord','CR-V','HR-V','Jazz','Insight','FR-V','CR-Z','Legend','Prelude','Integra','S2000','Stream','Concerto'],
  'Hyundai': ['Accent','Atos','Elantra','Getz','i10','i20','i30','i40','ix20','ix35','ix55','Kona','Matrix','Santa Fe','Sonata','Terracan','Trajet','Tucson','Coupe','Bayon','Lantra'],
  'Kia': ['Carens','Carnival','Ceed','Cerato','EV6','Magentis','Niro','Opirus','Optima','Picanto','Pride','Rio','Sephia','Sorento','Soul','Sportage','Stonic','Venga','XCeed'],
  'Nissan': ['Almera','Micra','Note','Qashqai','Qashqai+2','X-Trail','Juke','Leaf','Navara','Primera','Pathfinder','Patrol','Pixo','Note','Terrano','Sunny','350Z','370Z','GT-R','Murano','Kubistar','NV200'],
  'Mazda': ['2','3','5','6','121','323','626','929','CX-3','CX-30','CX-5','CX-60','CX-7','CX-9','MX-3','MX-5','MX-6','Xedos 6','Xedos 9','Premacy','Tribute','Demio'],
  'Fiat': ['126','500','500C','500L','500X','600','Albea','Barchetta','Brava','Bravo','Croma','Doblo','Ducato','Fiorino','Freemont','Grande Punto','Idea','Linea','Marea','Multipla','Panda','Punto','Punto Evo','Qubo','Scudo','Sedici','Seicento','Siena','Stilo','Tempra','Tipo','Ulysse','Uno'],
  'Seat': ['Alhambra','Altea','Arona','Arosa','Ateca','Cordoba','Exeo','Ibiza','Inca','Leon','Malaga','Marbella','Mii','Tarraco','Toledo'],
  'Volvo': ['240','340','440','460','480','740','850','940','960','C30','C70','S40','S60','S70','S80','S90','V40','V50','V60','V70','V90','XC40','XC60','XC70','XC90'],
  'Mitsubishi': ['3000GT','ASX','Carisma','Colt','Eclipse','Eclipse Cross','Galant','Grandis','L200','Lancer','Lancer Evolution','Outlander','Pajero','Pajero Pinin','Pajero Sport','Space Star','Space Wagon'],
  'Suzuki': ['Alto','Baleno','Celerio','Grand Vitara','Ignis','Jimny','Kizashi','Liana','SX4','SX4 S-Cross','Splash','Swift','Swace','Vitara','Wagon R+'],
  'Land Rover': ['Defender','Discovery','Discovery Sport','Freelander','Range Rover','Range Rover Evoque','Range Rover Sport','Range Rover Velar'],
  'Jeep': ['Cherokee','Commander','Compass','Grand Cherokee','Liberty','Patriot','Renegade','Wrangler'],
  'Chevrolet': ['Aveo','Camaro','Captiva','Cruze','Epica','Evanda','Kalos','Lacetti','Lanos','Malibu','Matiz','Nubira','Orlando','Rezzo','Spark','Tacuma','Trax'],
  'Alfa Romeo': ['33','75','145','146','147','155','156','159','164','166','Brera','GT','Giulia','Giulietta','GTV','MiTo','Spider','Stelvio'],
  'Mini': ['Clubman','Convertible','Cooper','Countryman','One','Paceman'],
  'Porsche': ['356','911','718','924','928','944','968','Boxster','Cayenne','Cayman','Macan','Panamera','Taycan'],
  'Jaguar': ['E-Pace','F-Pace','F-Type','I-Pace','S-Type','X-Type','XE','XF','XJ','XJS','XK'],
  'Lexus': ['CT','ES','GS','IS','LC','LS','NX','RC','RX','UX'],
  'Subaru': ['BRZ','Forester','Impreza','Justy','Legacy','Levorg','Outback','SVX','Tribeca','XV'],
  'Dodge': ['Avenger','Caliber','Challenger','Charger','Journey','Nitro','Stratus','Viper'],
  'Chrysler': ['300C','Crossfire','Grand Voyager','Neon','PT Cruiser','Sebring','Stratus','Voyager'],
  'Smart': ['ForTwo','ForFour','Roadster'],
  'Daewoo': ['Espero','Kalos','Lanos','Leganza','Matiz','Nexia','Nubira','Racer','Tico'],
  'Isuzu': ['D-Max','Trooper'],
  'SsangYong': ['Actyon','Chairman','Korando','Kyron','Musso','Rexton','Rodius','Tivoli'],
  'Lancia': ['Delta','Dedra','K','Kappa','Lybra','Musa','Phedra','Thema','Thesis','Y','Ypsilon','Zeta'],
  'Saab': ['9-3','9-5','900','9000'],
  'Cadillac': ['ATS','BLS','CTS','Escalade','SRX','XT4','XT5'],
  'Infiniti': ['EX30','FX','G','M','Q30','Q50','Q60','Q70','QX30','QX50','QX70'],
  'Tesla': ['Model 3','Model S','Model X','Model Y'],
  'DS': ['DS3','DS4','DS5','DS7','DS9'],
  'Rover': ['25','45','75','200','214','216','218','220','400','600','800'],
  'Daihatsu': ['Applause','Charade','Cuore','Feroza','Sirion','Terios','YRV'],
  'MG': ['3','5','6','HS','MG3','MG5','MGF','ZR','ZS','ZT'],
  'BYD': ['Atto 3','Dolphin','Han','Seal','Tang'],
  'Lada': ['Niva','Samara','2101','2104','2105','2106','2107','2109','2110','Kalina','Priora','Vesta'],
  'UAZ': ['Patriot','Hunter','469'],
  'Trabant': ['601','1.1'],
  'Wartburg': ['353','1.3'],
  'ARO': ['10','24','244'],
  'Cupra': ['Ateca','Formentor','Leon','Born'],
  'Genesis': ['G70','G80','G90','GV70','GV80'],
  'Abarth': ['500','595','695','124 Spider'],
  'Aston Martin': ['DB9','DB11','Vantage','Rapide','DBX'],
  'Bentley': ['Continental','Flying Spur','Bentayga'],
  'Ferrari': ['California','488','F430','812','Roma'],
  'Lamborghini': ['Gallardo','Huracan','Urus','Aventador'],
  'Maserati': ['Ghibli','Quattroporte','Levante','GranTurismo'],
  'Maybach': ['57','62'],
  'Bugatti': ['Veyron','Chiron'],
};

// Populează sugestiile de marcă (datalist) o singură dată — folosit peste tot (Garaj, Vânzare)
function populateBrandDatalist(datalistId){
  const dl = document.getElementById(datalistId);
  if(!dl || dl.dataset.populated) return;
  Object.keys(CAR_BRANDS_MODELS).sort().forEach(b => dl.innerHTML += `<option value="${b}">`);
  dl.dataset.populated = '1';
}
// Actualizează sugestiile de model, în funcție de marca aleasă
function updateModelDatalist(brandValue, datalistId){
  const dl = document.getElementById(datalistId);
  if(!dl) return;
  const modele = CAR_BRANDS_MODELS[brandValue] || [];
  dl.innerHTML = modele.map(m => `<option value="${m}">`).join('');
}

// ═══ STATE ═══
let cars=[];
let currentUser = null;
let selCarId=null;
let curAgent='manager';
let chatHistory=[];

const DN={rca:'RCA',itp:'ITP',rov:'Rovinietă',ext:'Extinctor',trz:'Trusă Medicală'};
const MOCK={
  'B123ABC':{brand:'Dacia',model:'Logan',year:2018,km:112000,vin:'UU1LSDAAC47742123'},
  'B456DEF':{brand:'Volkswagen',model:'Golf',year:2016,km:145000,vin:'WVWZZZ1KZAW123456'},
  'CJ99ABC':{brand:'BMW',model:'Seria 3',year:2015,km:189000,vin:'WBA3A5C5XDF126235'},
  'TM12XYZ':{brand:'Renault',model:'Megane',year:2019,km:78000,vin:'VF1KZ0C0H12345678'},
  'IS55ZZZ':{brand:'Ford',model:'Focus',year:2017,km:134000,vin:'WF0EXXGBDE1234567'},
};


function buildAgentPrompt(agent) {
  const today = new Date();

  // ── GARAJ ──
  let carCtx = '';
  if (typeof cars !== 'undefined' && cars.length > 0) {
    carCtx = '\n\n== GARAJUL UTILIZATORULUI ==\n' + cars.map(c => {
      const docs = c.docs || {};
      const mnt  = c.mnt  || {};
      const daysUntil = v => v ? Math.ceil((new Date(v) - today) / 864e5) : null;
      const fmt = v => { const d = daysUntil(v); return v ? `${v} (${d > 0 ? d + ' zile' : 'EXPIRAT'})` : 'necunoscut'; };

      const lines = [
        `• ${c.brand||''} ${c.model||''} ${c.year||''} | Nr: ${c.plate||'?'} | Km: ${c.km||'?'}`,
        `  Combustibil: ${c.fuel||'?'} | Motor: ${c.engine||'?'} | VIN: ${c.vin||'?'}`,
        `  RCA: ${fmt(docs.rca)} | ITP: ${fmt(docs.itp)} | Rovinietă: ${fmt(docs.rov)||'?'}`,
        `  Extinctor: ${fmt(docs.ext)||'?'} | Trusă: ${fmt(docs.trz)||'?'}`,
        mnt.oilLast ? `  Ulei: schimbat la ${mnt.oilLast}km, interval ${mnt.oilInt||'?'}km, km actuali ${c.km||'?'} → mai sunt ${mnt.oilLast && mnt.oilInt ? (mnt.oilLast + mnt.oilInt - (c.km||0)) + 'km' : '?'}` : '',
        c.notes ? `  Note: ${c.notes}` : '',
      ].filter(Boolean).join('\n');
      return lines;
    }).join('\n\n');
    carCtx += '\n\nAi acces complet la datele de mai sus. Folosește-le direct fără să ceri utilizatorului să le repete.';
  } else {
    carCtx = '\n\nUtilizatorul nu are mașini adăugate în garaj.';
  }

  // ── BAZA DE CUNOȘTINȚE PLATFORMA ──
  const platformCtx = '\n\n== PLATFORMA AUTOASSIST ==\nEști integrat în AutoAssist — platformă română de management auto cu: Garaj virtual, Documente (RCA/ITP/Rovinietă), Asigurări RCA, carVertical, Vânzare mașini, Service & Mentenanță, Asistență rutieră, Calculator costuri, Modul EV, Asistent vocal. Premium: 99 RON/an.';

  // ── INSTRUCȚIUNI GENERALE ──
  const now = new Date();
  const dateCtx = `\n\nData și ora curentă: ${now.toLocaleDateString('ro-RO',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} ora ${now.toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'})}. Locație implicită utilizator: România.`;
  const general = '\n\nPOȚI RĂSPUNDE LA ORICE ÎNTREBARE — nu doar auto. Ești un AI complet. Dacă primești [Context din internet] sau [Vreme actuală] în mesaj, folosește acele date direct. Pentru vreme, dacă nu ai date live în context, spune temperatura aproximativă pentru sezonul și locația menționată bazat pe climatele tipice. Nu refuza niciodată o întrebare — răspunde cu ce știi. Răspunzi în română, natural, fără markdown excesiv.';

  const base = {
    manager:   `Ești Agentul Manager AutoAssist — asistentul principal al utilizatorului. Ai acces la garajul lui și poți ajuta cu orice: mașini, documente, legislație, sfaturi generale, întrebări de zi cu zi. Ești prietenos, direct și util.`,
    auto:      `Ești Agentul Auto & Service — mecanic virtual expert. Ajuți cu defecțiuni, reparații, piese, întreținere, costuri service. Ai acces la datele mașinilor utilizatorului și le folosești direct.`,
    documente: `Ești Agentul Documente — specialist RCA, ITP, rovinietă, asigurări. Știi exact ce documente are utilizatorul, când expiră și ce trebuie făcut. Ajuți cu proceduri, amenzi, termene. La finalul oricărui răspuns despre termene legale, amenzi sau proceduri oficiale, adaugă scurt: "⚠️ Verifică datele actualizate pe drpciv.ro sau politiarutiera.ro."`,
    juridic:   `Ești Agentul Juridic — expert legislație auto română 2026, contracte vânzare, drepturi consumatori, amenzi, contestații, GDPR auto. Răspunzi clar și util, menționezi când e nevoie de avocat real. La finalul oricărui răspuns despre legi, amenzi sau drepturi, adaugă scurt: "⚠️ Legislația se poate modifica — verifică pe legislatie.just.ro sau consultă un avocat pentru cazuri complexe."`,
    vanzare:   `Ești Agentul Vânzare — expert vânzare mașini SH în România. Ai acces la mașinile din garajul utilizatorului și poți ajuta direct cu prețuri, descrieri de anunț, acte necesare, negociere, evitare escrocherii.`,
    itp:       `Ești Agentul ITP & Service — expert ITP, RAR, pregătire mașină, revisii periodice. Știi exact când expiră ITP-ul utilizatorului și ce trebuie verificat.`,
  };

  return (base[agent] || base.manager) + carCtx + platformCtx + dateCtx + general;
}

const AGENT_PROMPTS={manager:'',auto:'',documente:'',juridic:'',vanzare:'',itp:''};

const AGENT_NAMES={manager:'Agent Manager',auto:'Agent Auto & Service',documente:'Agent Documente',juridic:'Agent Juridic',vanzare:'Agent Vânzare',itp:'Agent ITP & Service'};
const AGENT_ICONS={manager:'🧠',auto:'🔧',documente:'📄',juridic:'⚖️',vanzare:'💰',itp:'🔬'};

// ═══ PREMIUM SYSTEM ═══
// [Premium functions moved to end of file]


function loadSavedKey() {
  const savedKey = localStorage.getItem('autoassist-api-key');
  if(savedKey) {
    const el = document.getElementById('api-key');
    if(el) el.value = savedKey;
    const st = document.getElementById('key-status');
    if(st) {
      st.style.display='block';
      st.style.background='rgba(0,232,154,0.1)';
      st.style.border='1px solid rgba(0,232,154,0.25)';
      st.style.color='var(--green)';
      st.textContent='✅ API Key activ — Agenții AI funcționează!';
    }
  }
}

// ═══ Autentificare pentru funcția `asistent` (cheia utilizatorului logat, nu doar cheia publică) ═══
const AA_ANON_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzcGNrbmp1cWRqZnh0cXJxaGhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDM1MzI5NDcsImV4cCI6MjA1OTEwODk0N30.5YhiDJmZ4SKSCkm9H4d5FdBWZ0fJuWkSBhCL5bVFYxE';
async function aaAuthHeader(){
  try{
    if(typeof supabaseClient !== 'undefined' && supabaseClient){
      const r = await supabaseClient.auth.getSession();
      const t = r && r.data && r.data.session && r.data.session.access_token;
      if(t) return 'Bearer ' + t;
    }
  }catch(e){}
  return 'Bearer ' + AA_ANON_JWT;
}

// ═══ „ÎN CURÂND" — funcții dezactivate la lansare ═══
// Nu trimitem utilizatorii către servicii pentru care nu avem încă parteneriat/comision.
// Ca să reactivezi o funcție: șterge intrarea din SOON_SECTIONS (și, pentru rovinietă, schimbă soonRov()).
const SOON_SECTIONS = {
  'asigurari': {t:'Reînnoire RCA',        d:'Reînnoirea RCA prin AutoAssist se activează în curând. Până atunci te anunțăm în aplicație când expiră asigurarea.'},
  'asistenta': {t:'Asistență rutieră',    d:'Asistența rutieră se activează în curând, după ce încheiem parteneriatele cu firmele de tractări. Până atunci, în caz de urgență sună 112.'},
  'verif-nr':  {t:'Verificare număr',     d:'Verificarea după numărul de înmatriculare se activează în curând.'}
};
function showSoon(title, desc){
  let el=document.getElementById('aa-soon');
  if(el) el.remove();
  el=document.createElement('div');
  el.id='aa-soon';
  el.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.82);display:flex;align-items:center;justify-content:center;padding:20px';
  el.innerHTML='<div style="background:linear-gradient(160deg,#0a0a10,#12100a);border:1px solid rgba(240,180,41,0.35);border-radius:18px;max-width:380px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.7)">'
    +'<div style="font-size:42px;margin-bottom:8px">⏳</div>'
    +'<div style="font-size:11px;font-weight:800;letter-spacing:2px;color:#f0b429;margin-bottom:6px">ÎN CURÂND</div>'
    +'<div style="font-size:19px;font-weight:800;color:#fff;margin-bottom:10px"></div>'
    +'<div style="font-size:13.5px;color:rgba(255,255,255,0.72);line-height:1.6;margin-bottom:20px"></div>'
    +'<button class="btn btn-gold btn-full" style="padding:12px">Am înțeles</button></div>';
  const divs=el.querySelectorAll('div');
  divs[3].textContent=title||'Funcție nouă';
  divs[4].textContent=desc||'Această funcție se activează în curând.';
  el.querySelector('button').onclick=function(){el.remove();};
  el.addEventListener('click',function(e){if(e.target===el)el.remove();});
  document.body.appendChild(el);
}
function soonRov(){ showSoon('Reînnoire rovinietă','Reînnoirea rovinietei prin AutoAssist se activează în curând. Până atunci te anunțăm în aplicație când expiră.'); }
// Pune true DUPĂ ce ai configurat Stripe (vezi PAȘI_FLOTE.md). Până atunci butoanele de plată afișează „în curând".
const BILLING_LIVE = true;
function cumpPrem(){
  if(BILLING_LIVE && typeof billingCheckout==='function') return billingCheckout('premium');
  showSoon('AutoAssist Premium','Plata Premium (99 RON/an, 2 luni incluse gratis) se activează în curând. Până atunci poți folosi gratuit toate funcțiile planului de bază.');
}
function cumpRaport(){ showSoon('Checklist mecanic cumpărare SH','Checklistul complet pentru cumpărarea unei mașini second-hand se activează în curând.'); }

// ─── NAVIGARE CU HISTORY API ───
let _navStack = ['dashboard'];
function _applySection(sec){
  try{ if(document.getElementById('doc-wz')&&typeof wzClose==='function') wzClose(); if(document.getElementById('doc-card-modal')&&typeof _docModalClose==='function') _docModalClose(); }catch(e){}
  if(SOON_SECTIONS[sec]) sec='dashboard';
  if(!document.getElementById('sec-'+sec)) sec='dashboard';
  try{ _aaEnsureGuard(sec); }catch(e){}
  // Salvez pagina curentă (dacă userul e logat, nu pe landing)
  if(sec !== 'landing') sessionStorage.setItem('aa_last_sec', sec);
  document.querySelectorAll('.sec').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.ni').forEach(n=>n.classList.remove('active'));
  document.getElementById('sec-'+sec).classList.add('active');

  // Ascunde sidebar și header pe landing page
  const sidebar = document.querySelector('.sidebar');
  const mainEl = document.querySelector('.main');
  // Bara de jos (meniul din aplicație pe telefon) se ascunde pe pagina de intrare/login
  const bnavEl = document.querySelector('.bnav');
  if(bnavEl) bnavEl.style.display = (sec === 'landing') ? 'none' : '';
  if(sec === 'landing') {
    if(sidebar) sidebar.style.display = 'none';
    if(mainEl) { mainEl.style.marginLeft = '0'; mainEl.style.paddingTop = '0'; mainEl.style.display = ''; }
  } else {
    if(sidebar) sidebar.style.display = '';
    if(mainEl) { mainEl.style.marginLeft = ''; mainEl.style.paddingTop = ''; mainEl.style.display = ''; }
  }

  document.querySelectorAll('.ni').forEach(n=>{if(n.getAttribute('onclick')?.includes("'"+sec+"'"))n.classList.add('active');});
  if(sec==='itp'){populateITPCars();checkITPPremium();}
  // Dacă am venit din pagina mașinii, schimb butonul back să revină acolo
  if(window._returnToCarId && ['asigurari','itp','mentenanta','vanzare'].includes(sec)){
    setTimeout(()=>{
      const backBtn = document.querySelector('#sec-'+sec+' .back-btn');
      if(backBtn){ backBtn.textContent='← Mașina mea'; backBtn.onclick=()=>{const id=window._returnToCarId;window._returnToCarId=null;openCar(id);}; }
    },100);
  } else if(!['asigurari','itp','mentenanta','vanzare'].includes(sec)) {
    window._returnToCarId = null;
  }
  if(sec==='premium' && typeof window.applyBillingUI==='function') window.applyBillingUI();
  if(sec==='costuri') populateCostCars();
  if(sec==='asistent') { setTimeout(loadVoices, 200); }
  if(sec==='mentenanta') { populateMntSelects(); mntTab('istoric'); }
  if(sec==='anvelope') { populateMntSelects(); updateAnvLink(); }
  if(sec==='verificare') { populateMntSelects(); if(typeof cvToggleCarSelect==='function') cvToggleCarSelect(); }
  if(sec==='detailing') { setTimeout(()=>{ if(typeof populateDetailingCar==='function') populateDetailingCar(); }, 100); }
  if(sec==='setari') { renderDashConfigList(); }
  if(sec==='docpersonale') { docTab('buletin'); loadDocData('buletin'); renderAltDocs(); }
  if(sec==='dashboard'){showSeasonalAlert();loadDashVanzari();renderDashCustomCards();}
  if(sec==='setari') setTimeout(loadSavedKey,100);
  if(sec==='setari') setTimeout(function(){ if(typeof inviteRefreshSetari==='function') inviteRefreshSetari(); },250);
  if(sec==='setari') setTimeout(()=>{ if(typeof initSMSSettings==='function') initSMSSettings(); },150);
  if(sec==='setari') setTimeout(()=>{ if(typeof aaPushRefreshStatus==='function') aaPushRefreshStatus(); },200);
  if(sec==='asigurari') setTimeout(resetRcaModal, 50);
  if(sec==='verif-nr') setTimeout(()=>{ if(typeof renderVerifRecent==='function') renderVerifRecent(); }, 100);
  if(sec==='piese') { setTimeout(()=>{ if(typeof initPiese==='function') initPiese(); }, 100); }
  if(sec==='favorite' && typeof favLoadPage==='function') favLoadPage();
  if(sec==='asistent' && typeof loadVoices==='function') setTimeout(loadVoices,50);
  if(sec==='piata'){ if(!window._piataKeep) window._piataMine=false; window._piataKeep=false; if(typeof piataMineSync==='function') piataMineSync(); if(typeof piataLoad==='function') piataLoad(true); }
  if(sec==='vanzare'){
    loadVanzCars();vanzLoadLista();
    document.getElementById('vanz-step1').style.display='block';
    document.getElementById('vanz-step2').style.display='none';
    document.getElementById('vanz-step3').style.display='none';
    selCarId = null;
  }
  renderAll(); 
  if(sec==='flota' && typeof renderFlota==='function') renderFlota();
  // Nu face scroll la top pentru sectiuni cu iframe (asigurari)
  if(sec !== 'asigurari') aaScrollTop();
}
// Pagina nouă se deschide mereu de sus: resetăm și după randările întârziate (cardurile adăugate deasupra mută scroll-ul)
var _aaUserScrolled=false, _aaTopTimers=[];
['touchstart','wheel','keydown','mousedown'].forEach(function(ev){ window.addEventListener(ev,function(){ _aaUserScrolled=true; },{passive:true}); });
function _aaTopNow(){ try{ window.scrollTo(0,0); document.documentElement.scrollTop=0; document.body.scrollTop=0; }catch(e){} }
function aaScrollTop(){
  _aaUserScrolled=false;
  _aaTopTimers.forEach(clearTimeout); _aaTopTimers=[];
  _aaTopNow();
  [60,200,450,900,1500].forEach(function(ms){ _aaTopTimers.push(setTimeout(function(){ if(!_aaUserScrolled) _aaTopNow(); },ms)); });
}
try{ if('scrollRestoration' in history) history.scrollRestoration='manual'; }catch(e){}
function goBack(){
  try{
    if(window._returnToCarId && typeof openCar==='function'){ const id=window._returnToCarId; window._returnToCarId=null; openCar(id); return; }
    if(_navStack.length>1){ history.back(); return; }
  }catch(e){}
  goTo('dashboard');
}
function goTo(sec){
  if(SOON_SECTIONS[sec]){ showSoon(SOON_SECTIONS[sec].t, SOON_SECTIONS[sec].d); return; }
  try{ _aaEnsureGuard(_aaCurSec()); }catch(e){}
  _navStack.push(sec);
  try { history.pushState({sec:sec,idx:_navStack.length-1},'',window.location.pathname+'#'+sec); } catch(e){}
  _applySection(sec);
}
/* ═══ BUTON ÎNAPOI (telefon) — un singur sistem pentru toată aplicația ═══
   1) dacă e deschis un pop-up/fereastră/galerie/chat → Înapoi îl închide (rămâi pe aceeași pagină)
   2) altfel → pagina anterioară din aplicație
   3) pe pagina de start → „Apasă încă o dată pentru a ieși” (a doua apăsare în 2 secunde iese) */
var _aaInitialBody=null, _aaGuardDone=false, _aaLastExit=0;
document.addEventListener('DOMContentLoaded',function(){ _aaInitialBody=new WeakSet(Array.prototype.slice.call(document.body.children)); });
var _AA_CLOSERS={'doc-wz':'wzClose','doc-card-modal':'_docModalClose','mo-edit-car':'closeEditDocs','mo-doc-renew':'docRenewClose','mo-ext':'vanzExtClose','mo-renew':'vanzRenewClose'};
function _aaVisibleFull(el){
  try{
    if(!el||el.nodeType!==1) return false;
    var id=el.id||'';
    if(id==='app-init-overlay'||id==='profile-menu-overlay'||id==='aa-toast-box'||id==='support-chat-btn'||id==='support-chat-panel') return false;
    var cs=getComputedStyle(el);
    if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden'||cs.pointerEvents==='none'||parseFloat(cs.opacity)===0) return false;
    var r=el.getBoundingClientRect();
    return r.width>=innerWidth*0.9 && r.height>=innerHeight*0.9;
  }catch(e){ return false; }
}
function _aaCloseTopOverlay(){
  try{
    // 1. chat suport
    if(typeof scOpen!=='undefined' && scOpen && typeof scToggle==='function'){ scToggle(); return true; }
    // 2. ferestre dinamice / full-screen (galerii, vizualizatoare, pop-up-uri create din JS)
    var cand=[];
    Array.prototype.slice.call(document.body.children).forEach(function(el){ if(_aaVisibleFull(el)) cand.push(el); });
    // 3. ferestre .mo deschise (login, adaugă mașină, upgrade etc.)
    Array.prototype.slice.call(document.querySelectorAll('.mo.open')).forEach(function(el){ cand.push(el); });
    var ms=document.getElementById('msheet'); if(ms&&ms.classList.contains('open')) cand.push(ms);
    var pm=document.getElementById('profile-menu'); if(pm&&pm.style.display!=='none'&&pm.style.display!==''&&typeof closeProfileMenu==='function'){ closeProfileMenu(); return true; }
    var rm=document.getElementById('modal-reset-new-pass'); // parola nouă: nu se închide cu Înapoi
    cand=cand.filter(function(el){ return el!==rm; });
    if(!cand.length) return false;
    function z(el){ var v=parseInt(getComputedStyle(el).zIndex,10); return isNaN(v)?0:v; }
    cand.sort(function(a,b){ return z(b)-z(a); });
    var top=cand[0], id=top.id||'';
    if(top.classList.contains('mo')&&id.indexOf('mo-')===0){ closeM(id.slice(3)); return true; }
    if(id==='msheet'){ closeMD(); return true; }
    var fn=_AA_CLOSERS[id];
    if(fn&&typeof window[fn]==='function'){ try{ window[fn](); }catch(e){} if(document.body.contains(top)&&!(_aaInitialBody&&_aaInitialBody.has(top))) top.remove(); return true; }
    if(_aaInitialBody&&_aaInitialBody.has(top)) top.style.display='none'; else top.remove();
    return true;
  }catch(e){ return false; }
}
function _aaCurSec(){ var a=document.querySelector('.sec.active'); return a?a.id.replace('sec-',''):'dashboard'; }
// Santinelă: o intrare în istoric în spatele paginii de start, ca prima apăsare pe Înapoi să nu închidă aplicația
function _aaEnsureGuard(sec){
  if(_aaGuardDone) return;
  if(sec==='landing'||typeof currentUser==='undefined'||!currentUser) return;
  _aaGuardDone=true;
  if(sec==='dashboard'||sec==='masina'){
    _navStack=[sec];
    try{ history.pushState({sec:sec,idx:0},'',window.location.pathname+(sec==='dashboard'?'':'#'+sec)); }catch(e){}
  } else {
    // pagină restaurată la deschidere: sub ea punem Acasă, ca Înapoi să ducă la Acasă, nu la ieșire
    _navStack=['dashboard',sec];
    try{
      history.pushState({sec:'dashboard',idx:0},'',window.location.pathname);
      history.pushState({sec:sec,idx:1},'',window.location.pathname+'#'+sec);
    }catch(e){}
  }
}
window.addEventListener('popstate',function(e){
  // a) mai întâi închidem orice fereastră deschisă și rămânem pe aceeași pagină
  if(_aaCloseTopOverlay()){
    try{ history.pushState({sec:_navStack[_navStack.length-1],idx:_navStack.length-1},'',window.location.pathname+'#'+_navStack[_navStack.length-1]); }catch(er){}
    return;
  }
  let sec=(e.state&&e.state.sec)?e.state.sec:'dashboard';
  // b) am ajuns la intrarea de dinaintea aplicației (landing) cu user logat = încercare de ieșire
  if(sec==='landing' && typeof currentUser!=='undefined' && currentUser){
    // dacă nu ești pe Acasă, Înapoi te duce întâi pe Acasă (nu spre ieșire)
    var _act=_aaCurSec();
    if(_act!=='dashboard' && _act!=='landing'){
      _navStack=['dashboard'];
      try{ history.pushState({sec:'dashboard',idx:0},'',window.location.pathname); }catch(er){}
      _applySection('dashboard');
      return;
    }
    var now=Date.now();
    if(now-_aaLastExit<2000){ _aaLastExit=0; try{ history.back(); }catch(er){} return; }
    _aaLastExit=now;
    try{ if(typeof aaToast==='function') aaToast('↩️ Ieșire','Apasă încă o dată Înapoi ca să ieși din aplicație'); }catch(er){}
    var cur=_navStack[_navStack.length-1]||'dashboard';
    try{ history.pushState({sec:cur,idx:_navStack.length-1},'',window.location.pathname+'#'+cur); }catch(er){}
    return;
  }
  if(e.state&&e.state.idx!==undefined) _navStack=_navStack.slice(0,e.state.idx+1);
  if(sec!=='landing' && !currentUser) sec='landing';
  if(sec==='masina'){
    var car=(typeof cars!=='undefined')?cars.find(function(c){return c.id==window._currentCarId;}):null;
    if(car){
      try{ renderCarPage(car); }catch(er){}
      document.querySelectorAll('.sec').forEach(s=>s.classList.remove('active'));
      var mEl=document.getElementById('sec-masina'); if(mEl) mEl.classList.add('active');
      window.scrollTo(0,0); return;
    }
    sec='garaj';
  }
  _applySection(sec);
});
function setBN(el){document.querySelectorAll('.bn').forEach(b=>b.classList.remove('active'));el.classList.add('active');}
function openMore(){document.getElementById('msheet').classList.add('open');}
function closeMBg(e){if(e.target.classList.contains('msheet-bg')||e.target===document.getElementById('msheet'))document.getElementById('msheet').classList.remove('open');}
function closeMD(){document.getElementById('msheet').classList.remove('open');}

// ═══ MODAL ═══
function openM(id){
  document.getElementById('mo-'+id).classList.add('open');
  if(id==='login'||id==='signup') document.body.classList.add('auth-open');
  if(id==='add-car') populateBrandDatalist('dl-brands-garaj');
}
function closeM(id){
  document.getElementById('mo-'+id).classList.remove('open');
  if(id==='login'||id==='signup'){
    if(!document.querySelector('.mo.mo-auth.open')) document.body.classList.remove('auth-open');
  }
  if(id==='add-car'){
    ['m-pl','m-br','m-mo','m-yr','m-km','m-rc','m-it','m-rv','m-ex','m-tr','m-oi','m-ol'].forEach(i=>{let e=document.getElementById(i);if(e)e.value='';});
    const inf=document.getElementById('m-inf');if(inf)inf.style.display='none';
    const _pv=document.getElementById('talon-preview');if(_pv)_pv.remove();
    window._talonImg=null;
    ['m-vin','m-engine','m-color'].forEach(i=>{let e=document.getElementById(i);if(e)e.value='';});
  }
}

// ═══ AUTO-FILL ═══
const VEHICUL_API = 'https://www.autoassist.ro/api/vehicul';

// Cache pentru a nu repeta cereri
const _apiCache = {};

function autoFill(inputId, infoId) {
  const raw = document.getElementById(inputId).value;
  const val = raw.replace(/\s/g,'').toUpperCase();
  const info = document.getElementById(infoId);
  if(!info) return;
  if(val.length < 5) { info.style.display='none'; return; }

  // MOCK pentru date demo
  const d = MOCK[val];
  if(d) {
    info.style.display='block';
    info.innerHTML='<span style="color:var(--green)">✅ <strong>'+d.brand+' '+d.model+' ('+d.year+')</strong> · VIN: '+d.vin+'</span>';
    if(inputId==='m-pl'){
      document.getElementById('m-br').value=d.brand;
      document.getElementById('m-mo').value=d.model;
      document.getElementById('m-yr').value=d.year;
      document.getElementById('m-km').value=d.km;
    }
    return;
  }

  if(val.length < 6) { info.style.display='none'; return; }

  // Dacă avem în cache, folosim imediat
  if(_apiCache[val]) {
    _applyApiResult(inputId, infoId, _apiCache[val]);
    return;
  }

  info.style.display='block';
  info.innerHTML='<span style="color:var(--amber)">⏳ Se verifică '+val+' în bazele de date...</span>';

  fetch(VEHICUL_API+'?nr='+encodeURIComponent(val))
    .then(r=>r.json())
    .then(data=>{
      _apiCache[val] = data;
      _applyApiResult(inputId, infoId, data);
    })
    .catch(()=>{
      info.innerHTML='<span style="color:var(--t3)">⚠️ Completează manual — verificarea automată indisponibilă momentan</span>';
    });
}

function _applyApiResult(inputId, infoId, data) {
  const info = document.getElementById(infoId);
  if(!info) return;

  // Construim mesajul de status
  let html = '<div style="display:flex;flex-direction:column;gap:4px">';

  // Județ
  if(data.judet) html += '<span style="color:var(--green);font-weight:700">📍 '+data.judet+'</span>';

  // RCA
  if(data.rca?.valid === true) {
    html += '<span style="color:var(--green)">🛡️ RCA valid până la <strong>'+data.rca.expira+'</strong>';
    if(data.rca.asigurator) html += ' · '+data.rca.asigurator;
    if(data.rca.zileRamase <= 30) html += ' <span style="color:var(--amber)">⚠️ '+data.rca.zileRamase+' zile</span>';
    html += '</span>';
    // Auto-completare câmp RCA dacă suntem în modal adaugă mașină
    if(inputId==='m-pl' && data.rca.expira) {
      const rcaEl = document.getElementById('m-rc');
      if(rcaEl && !rcaEl.value) rcaEl.value = data.rca.expira;
    }
  } else if(data.rca?.valid === false) {
    html += '<span style="color:var(--red)">🛡️ RCA '+data.rca.mesaj+'</span>';
  } else {
    html += '<span style="color:var(--t3)">🛡️ RCA — '+( data.rca?.mesaj||'verificare manuală necesară')+'</span>';
  }

  // Rovinietă
  if(data.rovinieta?.valid === true) {
    html += '<span style="color:var(--green)">🛣️ Rovinietă validă până la <strong>'+data.rovinieta.expira+'</strong>';
    if(data.rovinieta.zileRamase <= 15) html += ' <span style="color:var(--amber)">⚠️ '+data.rovinieta.zileRamase+' zile</span>';
    html += '</span>';
    if(inputId==='m-pl' && data.rovinieta.expira) {
      const rovEl = document.getElementById('m-rv');
      if(rovEl && !rovEl.value) rovEl.value = data.rovinieta.expira;
    }
  } else if(data.rovinieta?.valid === false) {
    html += '<span style="color:var(--red)">🛣️ Rovinietă '+data.rovinieta.mesaj+'</span>';
  } else {
    html += '<span style="color:var(--t3)">🛣️ Rovinietă — verificare manuală necesară</span>';
  }

  // ITP
  if(data.itp?.valid === true) {
    html += '<span style="color:var(--green)">🔬 ITP valid până la <strong>'+data.itp.expira+'</strong></span>';
    if(inputId==='m-pl' && data.itp.expira) {
      const itpEl = document.getElementById('m-it');
      if(itpEl && !itpEl.value) itpEl.value = data.itp.expira;
    }
  } else if(data.itp?.valid === false) {
    html += '<span style="color:var(--red)">🔬 ITP expirat!</span>';
  } else if(data.itp?.necesitaVIN) {
    html += '<span style="color:var(--t3)">🔬 ITP — introdu VIN din talon pentru verificare automată</span>';
  }

  html += '</div>';
  info.style.display='block';
  info.innerHTML=html;
}

function populateITPCars(){
  const sel=document.getElementById('itp-car');
  if(!sel)return;
  sel.innerHTML='<option value="">-- Selectează mașina --</option>';
  cars.forEach(c=>sel.innerHTML+=`<option value="${c.id}">${c.plate} — ${c.brand} ${c.model}</option>`);
  // o singură mașină (sau am venit din pagina mașinii) → o aleg direct
  const pre = window._returnToCarId && cars.find(x=>x.id==window._returnToCarId) ? window._returnToCarId : (cars.length===1 ? cars[0].id : '');
  if(pre){ sel.value=String(pre); if(typeof itpRenderStatus==='function') itpRenderStatus(); }
  else if(typeof itpRenderStatus==='function') itpRenderStatus();
}

// ═══ CARS ═══
// ═══ OCR TALON ═══
async function ocrTalon(input) {
  const file = input.files[0];
  if (!file) return;
  const status = document.getElementById('ocr-status');
  status.style.display = 'block';
  status.style.background = 'rgba(79,125,255,0.1)';
  status.style.color = 'var(--t2)';
  status.textContent = '⏳ Se analizează talonul... (5-10 secunde)';

  try {
    // Convertesc imaginea în base64
    let _du = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    if(!/^data:image\//.test(_du)){ status.style.background='rgba(255,170,0,0.12)'; status.textContent='⚠️ Alege o poză (JPG/PNG), nu PDF.'; input.value=''; return; }
    try{ _du = await _docResize(_du,1800); if(typeof _docNormalize==='function') _du = await _docNormalize(_du); }catch(e){}
    const base64 = _du.split(',')[1];
    const mediaType = 'image/jpeg';
    // Poza rămâne vizibilă în formular și se atașează mașinii la „Adaugă în garaj"
    window._talonImg = _du;
    try{
      let pv=document.getElementById('talon-preview');
      if(!pv){ pv=document.createElement('div'); pv.id='talon-preview'; pv.style.cssText='margin-top:10px;display:flex;align-items:center;gap:10px'; status.parentNode.insertBefore(pv,status); }
      pv.innerHTML='<img src="'+_du+'" alt="Talon" style="width:96px;height:64px;object-fit:cover;border-radius:8px;border:1px solid var(--b1)"><span style="font-size:11px;color:var(--t3)">Poza talonului se salvează în Documente, la mașina adăugată.</span>';
    }catch(e){}

    // Trimit la Claude API prin Edge Function
    const res = await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': await aaAuthHeader()
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5-5',
        max_tokens: 800,
        system: 'Ești un sistem OCR specializat pentru cărți de identitate ale vehiculelor românești. Extrage datele și returnează DOAR JSON valid, fără explicații.',
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: base64 }
            },
            {
              type: 'text',
              text: 'Aceasta este cartea de identitate a unui vehicul (talon). Extrage toate datele vizibile și returnează DOAR un JSON cu structura: {"nr_inmatriculare":"","marca":"","model":"","an_fabricatie":"","serie_sasiu":"","motor_cmc":"","combustibil":"","culoare":"","masa":"","locuri":""}'
            }
          ]
        }]
      })
    });

    const data = await res.json();
    // Edge function poate returna reply, content sau message
    let reply = data.reply || '';
    if(!reply && data.content && Array.isArray(data.content)) {
      reply = data.content.map(b=>b.type==='text'?b.text:'').join('');
    }
    if(!reply && data.message) reply = data.message;
    const jsonMatch = reply.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Nu am putut extrage datele');

    const d = JSON.parse(jsonMatch[0]);

    // Completez câmpurile din modal
    if (d.nr_inmatriculare) { const el = document.getElementById('m-pl'); if(el) el.value = d.nr_inmatriculare.toUpperCase().replace(/\s/g,''); }
    if (d.marca) { const el = document.getElementById('m-br'); if(el) el.value = d.marca; }
    if (d.model) { const el = document.getElementById('m-mo'); if(el) el.value = d.model; }
    // Anul fabricației NU apare în talon (apare data primei înmatriculări), deci se completează manual.
    if (d.serie_sasiu) { const el = document.getElementById('m-vin'); if(el) el.value = d.serie_sasiu; }
    if (d.motor_cmc) { const el = document.getElementById('m-engine'); if(el) el.value = d.motor_cmc; }
    if (d.combustibil) { const el = document.getElementById('m-fuel'); if(el) { Array.from(el.options).forEach(o => { if(o.text.toLowerCase().includes(d.combustibil.toLowerCase())) el.value = o.value; }); } }
    if (d.culoare) { const el = document.getElementById('m-color'); if(el) el.value = d.culoare; }

    let _vinYr='';
    try{ const v=String(d.serie_sasiu||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(v.length===17){ const codes='ABCDEFGHJKLMNPRSTVWXY123456789'; const i=codes.indexOf(v[9]); if(i>=0){ let y=2010+i; if(i>=20) y=2001+(i-21); if(y>new Date().getFullYear()+1) y-=30; if(y>=1995){ _vinYr=String(y); const ye=document.getElementById('m-yr'); if(ye&&!ye.value) ye.value=_vinYr; } } } }catch(e){}
    const filled = Object.keys(d).filter(k=>d[k] && k!=='an_fabricatie').length;
    status.style.background = 'rgba(0,232,154,0.1)';
    status.style.color = 'var(--green)';
    status.textContent = `✅ Am extras ${filled} câmpuri din talon! ${_vinYr?'Anul ('+_vinYr+') e estimat din serie șasiu — verifică-l. ':'Completează manual anul fabricației. '}Completează manual kilometrii.`;

  } catch(e) {
    status.style.background = 'rgba(255,59,59,0.1)';
    status.style.color = 'var(--red)';
    status.textContent = '❌ Nu am putut citi talonul. Încearcă o poză mai clară sau completează manual.';
    console.error('OCR error:', e);
  }

  input.value = '';
}

function addCar(){
  // Verificare limită gratuit
  if(cars.length >= maxCars()) {
    const f=window.myFleet;
    if(!isPremium()) showUpgradeModal('masini');
    else if(f && f._uid===currentUser.id && f.active && f.role!=='admin') showNotification('🚚','Doar administratorii flotei pot adăuga vehicule.');
    else if(f && f._uid===currentUser.id && f.active) { showNotification('🚚','Flota ta a atins limita de '+f.max_cars+' vehicule. Poți trece la un pachet mai mare.'); goTo('flota'); }
    else { showNotification('🚚','Premium include până la '+PREMIUM_MAX_CARS+' mașini. Pentru mai multe, alege un pachet Flotă.'); goTo('flota'); }
    return;
  }
  const plate=document.getElementById('m-pl').value.trim().toUpperCase();
  if(!plate){alert('Introdu numărul de înmatriculare!');return;}
  cars.push({
    id:Date.now(),plate,
    brand:document.getElementById('m-br').value||'Necunoscut',
    model:document.getElementById('m-mo').value||'',
    year:document.getElementById('m-yr').value||'',
    km:parseInt(document.getElementById('m-km').value)||0,
    vin:document.getElementById('m-vin')?.value||'',
    engine:document.getElementById('m-engine')?.value||'',
    fuel:document.getElementById('m-fuel')?.value||'',
    color:document.getElementById('m-color')?.value||'',
    docs:{rca:document.getElementById('m-rc').value,itp:document.getElementById('m-it').value,rov:document.getElementById('m-rv').value,ext:document.getElementById('m-ex').value,trz:document.getElementById('m-tr').value},
    mnt:{oilInt:parseInt(document.getElementById('m-oi').value)||10000,oilLast:parseInt(document.getElementById('m-ol').value)||0},
    added:new Date().toISOString().split('T')[0],
    fotos: (window._carFotos||[]).filter(Boolean),
    fleet_id: (window.myFleet && window.myFleet._uid===currentUser?.id && window.myFleet.active && window.myFleet.role==='admin') ? window.myFleet.id : null
  });
  save();
  // Salvează și în Supabase
  if(supabaseClient && currentUser) {
    const newCar = cars[cars.length-1];
    supabaseClient.from('cars').upsert([{
      id: newCar.id,
      ...carOwnerFields(newCar),
      plate: newCar.plate,
      brand: newCar.brand,
      model: newCar.model,
      year: newCar.year,
      km: newCar.km,
      vin: newCar.vin,
      engine: newCar.engine,
      fuel: newCar.fuel,
      color: newCar.color,
      docs: newCar.docs,
      mnt: newCar.mnt,
      added: newCar.added
    }]).then(({error})=>{
      if(error){
        console.error('Save car error:', error);
        if(/car_limit/.test(error.message||'')){ cars=cars.filter(c=>c.id!==newCar.id); save(); renderAll(); showUpgradeModal('masini'); }
        else showNotification('⚠️ Mașina nu s-a salvat în cont','Verifică conexiunea și încearcă din nou: '+(error.message||''));
      }
    });
  }
  const _tImg=window._talonImg, _newC=cars[cars.length-1];
  closeM('add-car');renderAll();
  resetCarFotoPreviews();
  if(_tImg && supabaseClient && currentUser){
    (async()=>{
      try{
        const id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'ud'+Date.now(), path=currentUser.id+'/'+id+'.jpg';
        const blob=await (await fetch(_tImg)).blob();
        const up=await supabaseClient.storage.from('user-docs').upload(path,blob,{upsert:true,contentType:'image/jpeg'});
        if(up.error){ console.error('talon upload',up.error); return; }
        const data={'tal-nr':_newC.plate||'','tal-vin':_newC.vin||'','tal-marca':_newC.brand||'','tal-model':_newC.model||'','tal-cmc':_newC.engine||'','tal-comb':_newC.fuel||'','tal-culoare':_newC.color||''};
        await supabaseClient.from('user_documents').upsert({id:id,owner_id:currentUser.id,kind:'talon',car_id:_newC.id,label:((_newC.plate||'')+' '+(_newC.brand||'')+' '+(_newC.model||'')).trim(),data:data,file_path:path});
      }catch(e){ console.error('talon save',e); }
    })();
  }
  window._talonImg=null;
}
async function delCar(id){
  if(!confirm('Ștergi mașina din garaj?'))return;
  const _del=cars.find(c=>c.id===id);
  if(_del && _del.fleet_id && !(window.myFleet && window.myFleet.role==='admin')){ showNotification('🚚','Doar administratorii flotei pot șterge vehicule.'); return; }
  cars=cars.filter(c=>c.id!==id);
  save();renderAll();
  if(supabaseClient && currentUser) {
    try {
      let q = supabaseClient.from('cars').delete().eq('id', id);
      if(!(_del && _del.fleet_id)) q = q.eq('user_id', currentUser.id); // mașinile de flotă: ștergerea o validează RLS (doar admin)
      await q;
    } catch(e) {}
    // Anunțul mașinii șterse rămânea activ în piață: întrebăm ce s-a întâmplat cu el
    try{
      if(_del && _del.plate && typeof vanzFeedbackOpen==='function'){
        const {data:_ls}=await supabaseClient.from('listings').select('*').eq('user_id',currentUser.id).eq('plate',_del.plate).limit(1);
        if(_ls && _ls[0]){ window._vanzLista=(window._vanzLista||[]).filter(x=>String(x.id)!==String(_ls[0].id)).concat([_ls[0]]); vanzFeedbackOpen(_ls[0],_ls[0].id,'Ai șters mașina din garaj, dar anunțul ei e încă activ în piață.'); }
      }
    }catch(e){}
  }
}
function save(){const _uid = currentUser?.id || 'local';
  localStorage.setItem('autoassist-cars-'+_uid, JSON.stringify(cars));
  localStorage.removeItem('autoassist-cars'); // cheia veche, comună tuturor conturilor, nu se mai folosește (altfel un cont nou moștenea mașinile celui anterior)
}

// ═══ HELPERS ═══
function dl(d){if(!d)return null;return Math.ceil((new Date(d)-new Date())/864e5);}
function cls(d){if(d===null)return'ok';if(d<=7)return'danger';if(d<=30)return'warn';return'ok';}
function dT(d){if(d===null)return'—';if(d<0)return`expirat de ${Math.abs(d)} ${Math.abs(d)===1?'zi':'zile'}`;if(d===0)return'expiră azi!';if(d===1)return'expiră mâine';return`expiră în ${d} zile`;}
function renewBtn(cid,k,compact){
  if(typeof DOC_RENEW_INFO==='undefined' || !DOC_RENEW_INFO[k]) return '';
  return `<button onclick="event.stopPropagation();docRenew(${cid},'${k}')" style="background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.35);color:var(--green);border-radius:8px;padding:${compact?'3px 8px':'4px 10px'};font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap">🔄 ${compact?'Am reînnoit '+DOC_RENEW_INFO[k].label:'Am reînnoit'}</button>`;
}
function cntAl(){let n=0;cars.forEach(c=>Object.values(c.docs).forEach(v=>{const d=dl(v);if(d!==null&&d<=30)n++;}));return n;}

// ═══ RENDER ═══
function renderAll(){
  rStats();rDC();rDA();rGaraj();rDocs();rMnt();rVanzC();renderDashCustomCards();
  const al=cntAl();
  document.getElementById('nb-c').textContent=cars.length;
  document.getElementById('nb-a').textContent=al;
  document.getElementById('nb-a').style.display=al?'':'none';
  const bd=document.getElementById('bd-d');if(bd)bd.className='bn-dot'+(al?' show':'');
}

function rStats(){
  let al=0,ok=0,cr=0;
  cars.forEach(c=>Object.values(c.docs).forEach(v=>{const d=dl(v);if(d===null)return;if(d>30)ok++;else if(d<=7){cr++;al++;}else al++;}));
  document.getElementById('s-c').textContent=cars.length;
  document.getElementById('s-a').textContent=al;
  document.getElementById('s-o').textContent=ok;
  document.getElementById('s-r').textContent=cr;
}

function rDC(){
  const el=document.getElementById('d-c');
  if(!cars.length){el.innerHTML=`<div class="empty"><div class="ei">🚗</div><h3>Garajul E Gol</h3><p>Adaugă prima mașină prin numărul de înmatriculare</p><button class="btn btn-primary btn-sm" onclick="openM('add-car')">+ Adaugă</button></div>`;return;}
  el.innerHTML=cars.slice(0,3).map(c=>`<div class="ar" onclick="goTo('garaj')" style="cursor:pointer" onmouseover="this.style.background='rgba(79,125,255,0.07)'" onmouseout="this.style.background=''"><div class="ai2 g">🚗</div><div class="ainf"><div class="at2" style="font-family:'Bebas Neue';letter-spacing:2px;font-size:15px">${c.plate}</div><div class="as2">${c.brand} ${c.model}${c.year?' ('+c.year+')':''}</div></div><div style="color:var(--accent);font-size:12px;font-weight:600">→</div></div>`).join('');
}

function rDA(){
  const el=document.getElementById('d-al');
  const items=[];
  cars.forEach(c=>Object.entries(c.docs).forEach(([k,v])=>{const d=dl(v);if(d!==null&&d<=30)items.push({c,k,d});}));
  items.sort((a,b)=>a.d-b.d);
  if(!items.length){el.innerHTML=`<div class="empty"><div class="ei">✅</div><p style="color:var(--t2)">Toate documentele sunt în regulă!</p></div>`;return;}
  el.innerHTML=items.slice(0,5).map(({c,k,d})=>{const cc=d<=7?'d':'w';return`<div class="ar"><div class="ai2 ${cc}">${d<=7?'🚨':'⚠️'}</div><div class="ainf"><div class="at2">${DN[k]} — ${c.plate}</div><div class="as2">${c.brand} ${c.model}</div></div><div class="db ${cc}">${dT(d)}</div><div style="margin-left:8px">${renewBtn(c.id,k)}</div></div>`;}).join('');
}

function rGaraj(){
  const el=document.getElementById('cars-grid');
  if(!cars.length){el.innerHTML=`<div class="empty" style="grid-column:1/-1"><div class="ei">🏠</div><h3>Garajul Tău E Gol</h3><p>Adaugă prima mașină prin numărul de înmatriculare</p><button class="btn btn-primary" onclick="openM('add-car')">+ Adaugă mașină</button></div>`;return;}
  el.innerHTML=cars.map(c=>{
    const pills=Object.entries(c.docs).map(([k,v])=>{const d=dl(v);return`<span class="pill ${cls(d)}"><span class="pd"></span>${DN[k]}: ${dT(d)}</span>`;}).join('');
    const urgent = Object.values(c.docs).some(v=>{const d=dl(v);return d!==null&&d<=30;});
    const fotosExist = (c.fotos||[]).map((f,i)=>f?{f,i}:null).filter(Boolean);
    const fotoBox = fotosExist.length
      ? `<div id="gcard-foto-${c.id}" style="height:210px;overflow:hidden;position:relative;background:#000">
          <img id="gcard-img-${c.id}" src="${fotosExist[0].f}" style="width:100%;height:100%;object-fit:cover;object-position:${(c.fotoPos&&c.fotoPos[fotosExist[0].i])||'50% 50%'};cursor:pointer" onclick="openCar(${c.id})">
          <button onclick="event.stopPropagation();gcardPozitioneaza(${c.id})" title="Poziționează poza" style="position:absolute;bottom:6px;left:6px;background:rgba(0,0,0,0.75);border:none;color:#fff;font-size:10px;font-weight:700;padding:4px 8px;border-radius:12px;cursor:pointer">🎯 Poziționează</button>
          ${fotosExist.length>1?`
            <button onclick="event.stopPropagation();gcardNav(${c.id},-1)" style="position:absolute;left:6px;top:50%;transform:translateY(-50%);background:rgba(0,0,0,0.5);border:none;color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:18px">‹</button>
            <button onclick="event.stopPropagation();gcardNav(${c.id},1)" style="position:absolute;right:6px;top:50%;transform:translateY(-50%);background:rgba(0,0,0,0.5);border:none;color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:18px">›</button>
            <div id="gcard-count-${c.id}" style="position:absolute;bottom:6px;right:6px;background:rgba(0,0,0,0.7);color:#fff;font-size:10px;padding:2px 8px;border-radius:10px">1/${fotosExist.length}</div>
          `:''}
        </div>`
      : `<div style="height:100px;background:linear-gradient(135deg,rgba(79,125,255,0.1),rgba(200,150,12,0.06));display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:36px" onclick="openCar(${c.id})">🚗</div>`;
    return`<div class="cc" style="transition:transform 0.15s,box-shadow 0.15s;overflow:hidden;padding:0" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 8px 24px rgba(0,0,0,0.3)'" onmouseout="this.style.transform='';this.style.boxShadow=''">
      ${fotoBox}
      <div style="padding:14px">
      <div style="display:flex;justify-content:space-between;align-items:start">
        <div style="cursor:pointer;flex:1" onclick="openCar(${c.id})">
          <div class="cp">${c.plate}</div>
          <div class="cm">${c.brand} ${c.model}${c.year?' · '+c.year:''}${c.km?' · '+c.km.toLocaleString()+' km':''}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          ${urgent?'<span style="font-size:18px">⚠️</span>':'<span style="font-size:18px;color:var(--green)">✅</span>'}
          <button onclick="delCar(${c.id})" style="background:none;border:none;color:var(--t3);cursor:pointer;font-size:20px;line-height:1" onmouseover="this.style.color='var(--red)'" onmouseout="this.style.color='var(--t3)'">×</button>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin:10px 0 8px">${pills}</div>
      ${(()=>{const b=Object.entries(c.docs).filter(([k,v])=>{const d=dl(v);return d!==null&&d<=30;}).map(([k])=>renewBtn(c.id,k,true)).join('');return b?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px">${b}</div>`:'';})()}
      <div style="display:flex;gap:7px;margin-bottom:8px">
        <button class="btn btn-green btn-sm" style="flex:1" onclick="goTo('asigurari')">🛡️ RCA</button>
        <button class="btn btn-ghost btn-sm" style="flex:1" onclick="soonRov()">🛣️ Rovinietă</button>
        <button class="btn btn-ghost btn-sm" style="flex:1" onclick="goTo('itp')">🔬 ITP</button>
      </div>
      <button class="btn btn-primary btn-full btn-sm" onclick="openCar(${c.id})">🚗 Vezi detalii complete</button>
      </div>
    </div>`;
  }).join('');
}

// Navigare în mini-caruselul din cardul de garaj (fără să deschidem pagina mașinii)
window._gcardIdx = {};
function gcardNav(carId, dir) {
  const car = cars.find(c=>c.id==carId);
  if(!car) return;
  const fotosExist = (car.fotos||[]).map((f,i)=>f?{f,i}:null).filter(Boolean);
  if(!fotosExist.length) return;
  const cur = window._gcardIdx[carId] || 0;
  const next = Math.max(0, Math.min(fotosExist.length-1, cur+dir));
  window._gcardIdx[carId] = next;
  const img = document.getElementById(`gcard-img-${carId}`);
  const cnt = document.getElementById(`gcard-count-${carId}`);
  if(img) { img.src = fotosExist[next].f; img.style.objectPosition = (car.fotoPos&&car.fotoPos[fotosExist[next].i])||'50% 50%'; }
  if(cnt) cnt.textContent = `${next+1}/${fotosExist.length}`;
}

// Poziționează poza curent afișată în cardul de garaj — deschide pagina mașinii și activează drag-ul
function gcardPozitioneaza(carId) {
  const car = cars.find(c=>c.id==carId);
  if(!car) return;
  const fotosExist = (car.fotos||[]).map((f,i)=>f?{f,i}:null).filter(Boolean);
  if(!fotosExist.length) return;
  const cur = window._gcardIdx[carId] || 0;
  const realIndex = fotosExist[cur].i;
  openCar(carId);
  setTimeout(() => { if(typeof carFotoPozitioneaza === 'function') carFotoPozitioneaza(carId, realIndex); }, 250);
}

function openCar(id) {
  const car = cars.find(c=>c.id==id);
  if(!car) return;
  window._currentCarId = id;
  try{ _aaEnsureGuard(_aaCurSec()); }catch(e){}
  localStorage.setItem('aa_last_car_id', id);
  renderCarPage(car);
  // Navighează și scroll sus
  document.querySelectorAll('.sec').forEach(s=>s.classList.remove('active'));
  const mEl = document.getElementById('sec-masina');
  if(mEl) { mEl.classList.add('active'); }
  window.scrollTo(0,0);
  try { _navStack.push('masina'); history.pushState({sec:'masina',idx:_navStack.length-1},'',location.pathname+'#masina'); } catch(e){}
  sessionStorage.setItem('aa_last_sec','masina');
}

function renderCarPage(car) {
  const body = document.getElementById('masina-page-body');
  if(!body) return;
  const today = new Date();
  const daysUntil = v => v ? Math.ceil((new Date(v)-today)/864e5) : null;
  const statusColor = d => d===null?'var(--t3)':d>30?'var(--green)':d>7?'var(--amber)':'var(--red)';
  const statusLabel = d => d===null?'Necunoscut':d>30?`${d} zile`:d>0?`⚠️ ${d} zile`:'⛔ EXPIRAT';

  const docs = [
    {key:'rca', label:'RCA', icon:'🛡️', val:car.docs?.rca},
    {key:'itp', label:'ITP', icon:'🔬', val:car.docs?.itp},
    {key:'rov', label:'Rovinietă', icon:'🛣️', val:car.docs?.rov},
    {key:'ext', label:'Extinctor', icon:'🧯', val:car.docs?.ext},
    {key:'trz', label:'Trusă Medicală', icon:'🏥', val:car.docs?.trz},
  ];

  const mnt = car.mnt || {};
  // Calcul corect: (ultimul schimb + interval) - km actuali = km rămași
  // Dacă rezultatul e negativ = depășit
  const kmRamasi = (mnt.oilLast>=0 && mnt.oilInt) ? (mnt.oilLast + mnt.oilInt - (car.km||0)) : null;
  const oilPct = mnt.oilLast && mnt.oilInt ? Math.min(100, Math.round(((car.km||0)-mnt.oilLast)/mnt.oilInt*100)) : 0;

  body.innerHTML = `
    <!-- Header mașină -->
    <div style="background:linear-gradient(135deg,rgba(200,150,12,0.12),rgba(79,125,255,0.06));border:1px solid rgba(200,150,12,0.2);border-radius:16px;padding:20px;margin-bottom:20px">
      <div style="display:flex;justify-content:space-between;align-items:start;flex-wrap:wrap;gap:12px">
        <div style="flex:1">
          <div style="font-family:'Bebas Neue';font-size:32px;color:#f0b429;letter-spacing:2px">${car.plate}</div>
          <div style="font-size:18px;font-weight:700;color:var(--text)">${car.brand} ${car.model} ${car.year||''}</div>
          <div style="font-size:13px;color:var(--t2);margin-top:4px">${car.fuel||''} ${car.engine?'· '+car.engine+'cm³':''} ${car.color?'· '+car.color:''}</div>
          ${car.vin?`<div style="font-size:12px;color:var(--t3);margin-top:4px;font-family:'JetBrains Mono'">VIN: ${car.vin}</div>`:''}
        </div>
        <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:8px">
          <div>
            <div style="font-family:'Bebas Neue';font-size:28px;color:var(--text)">${car.km?car.km.toLocaleString()+' km':'- km'}</div>
            <div style="font-size:11px;color:var(--t3)">Kilometraj</div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="openEditDocs(${car.id})" style="font-size:11px">✏️ Editează</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
        <button class="btn btn-green btn-sm" onclick="window._returnToCarId=${car.id};goTo('asigurari')">🛡️ Reînnoire RCA</button>
        <button class="btn btn-ghost btn-sm" onclick="window._returnToCarId=${car.id};goTo('itp')">🔬 Programare ITP</button>
        <button class="btn btn-ghost btn-sm" onclick="window._returnToCarId=${car.id};goTo('mentenanta')">🔧 Service</button>
        <button class="btn btn-ghost btn-sm" onclick="window._returnToCarId=${car.id};openVanz(${car.id})">💰 Vând mașina</button>
        <button class="btn btn-sm" id="raport-btn-${car.id}" onclick="generateCarReport(${car.id})" style="background:rgba(240,180,41,0.15);border:1px solid rgba(240,180,41,0.3);color:#f0b429;font-size:11px">🤖 Raport AI <span style="font-size:8px;background:#f0b429;color:#000;padding:1px 4px;border-radius:4px;font-weight:800">PRO</span></button>
      </div>
    </div>

    <!-- Poze mașină -->
    <div class="card" style="margin-bottom:16px">
      <div class="ch"><span class="ct">📸 Fotografii mașină</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
        ${[0,1].map(i=>{
          const foto = car.fotos&&car.fotos[i] ? car.fotos[i] : null;
          const pos = (car.fotoPos&&car.fotoPos[i]) ? car.fotoPos[i] : '50% 50%';
          return `<div style="position:relative">
              <input type="file" id="car-foto-input-${i}-${car.id}" accept="image/*" style="display:none" onchange="addCarFoto(${car.id},${i},this)">
              ${foto
                ? `<div style="position:relative;height:240px;border-radius:10px;overflow:hidden;background:#000">
                    <img id="car-foto-img-${i}-${car.id}" src="${foto}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};cursor:pointer;touch-action:none" onclick="carLightbox(${car.id},${i})">
                    <button onclick="event.stopPropagation();carFotoPozitioneaza(${car.id},${i})" title="Poziționează poza" style="position:absolute;bottom:6px;left:6px;background:rgba(0,0,0,0.75);border:none;color:#fff;font-size:12px;font-weight:700;padding:9px 12px;border-radius:12px;cursor:pointer">🎯 Poziționează</button>
                    <button onclick="document.getElementById('car-foto-input-${i}-${car.id}').click()" title="Înlocuiește poza" style="position:absolute;top:4px;right:46px;background:rgba(0,0,0,0.75);border:none;color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:16px;line-height:1">✏️</button>
                    <button onclick="removeCarFoto(${car.id},${i})" title="Șterge poza" style="position:absolute;top:4px;right:4px;background:rgba(0,0,0,0.75);border:none;color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:20px;line-height:1">×</button>
                  </div>`
                : `<div style="height:240px;background:var(--s2);border:2px dashed var(--b2);border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;color:var(--t3);gap:6px;transition:border-color 0.15s" onclick="document.getElementById('car-foto-input-${i}-${car.id}').click()" onmouseover="this.style.borderColor='rgba(79,125,255,0.5)'" onmouseout="this.style.borderColor='var(--b2)'">
                    <span style="font-size:32px;line-height:1">+</span>
                    <span style="font-size:14px;font-weight:700">Adaugă poză ${i+1}</span>
                  </div>`}
            </div>`;
        }).join('')}
      </div>
    </div>


    <!-- Documente -->
    <div class="card" style="margin-bottom:16px">
      <div class="ch"><span class="ct">📋 Documente</span><button class="btn btn-ghost btn-sm" onclick="goTo('documente')" style="font-size:11px">Toate documentele →</button></div>
      <div style="display:flex;flex-direction:column;gap:12px">
        ${docs.map(d=>{
          const days = daysUntil(d.val);
          return `<div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--s2);border-radius:10px;border-left:3px solid ${statusColor(days)}">
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:20px">${d.icon}</span>
              <div>
                <div style="font-weight:600;font-size:13px">${d.label}</div>
                <div style="font-size:11px;color:var(--t3)">${d.val||'Necompletat'}</div>
              </div>
            </div>
            <div style="text-align:right">
              <div style="font-weight:700;font-size:13px;color:${statusColor(days)}">${statusLabel(days)}</div>
              ${(days===null||days<=60)?`<button onclick="docRenew(${car.id},'${d.key}')" style="margin-top:6px;background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.35);color:var(--green);border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer">🔄 Am reînnoit</button>`:''}
            </div>
          </div>`;
        }).join('')}
      </div>
      <button class="btn btn-ghost btn-full" style="margin-top:12px;font-size:12px" onclick="openEditDocs(${car.id})">✏️ Editează date & documente</button>
    </div>

    <!-- Mentenanță -->
    <div class="card" style="margin-bottom:16px">
      <div class="ch"><span class="ct">🔧 Mentenanță</span></div>
      <div style="margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <span style="font-size:13px;color:var(--t2)">Schimb ulei</span>
          <span style="font-size:13px;font-weight:600;color:${kmRamasi!==null?(kmRamasi>2000?'var(--green)':kmRamasi>0?'var(--amber)':'var(--red)'):'var(--t3)'}">${kmRamasi!==null?(kmRamasi>0?kmRamasi.toLocaleString()+' km rămași':'⛔ Depășit cu '+Math.abs(kmRamasi).toLocaleString()+' km'):'Necompletat'}</span>
        </div>
        ${mnt.oilLast&&mnt.oilInt?`<div style="background:var(--s2);border-radius:6px;height:8px;overflow:hidden"><div style="height:100%;width:${oilPct}%;background:${oilPct<70?'var(--green)':oilPct<90?'var(--amber)':'var(--red)'};transition:width 0.5s"></div></div>`:''}
        ${mnt.oilLast?`<div style="font-size:11px;color:var(--t3);margin-top:4px">Schimbat la ${mnt.oilLast.toLocaleString()} km · Interval ${(mnt.oilInt||10000).toLocaleString()} km</div>`:''}
      </div>
      <button class="btn btn-ghost btn-sm" onclick="goTo('mentenanta')" style="font-size:12px">📖 Jurnal complet service →</button>
    </div>

    <!-- Jurnal rapid combustibil -->
    <div class="card" style="margin-bottom:16px">
      <div class="ch"><span class="ct">⛽ Jurnal Combustibil</span><button class="btn btn-ghost btn-sm" onclick="window._returnToCarId=window._currentCarId;goTo('mentenanta');setTimeout(()=>mntTab('combustibil'),200)" style="font-size:11px">Vezi tot →</button></div>
      <div id="car-fuel-mini" style="font-size:13px;color:var(--t3);padding:8px 0">Se încarcă...</div>
    </div>

    <!-- Info vehicul -->
    <div class="card" style="margin-bottom:16px">
      <div class="ch"><span class="ct">ℹ️ Informații vehicul</span><button class="btn btn-ghost btn-sm" onclick="openEditDocs(${car.id})" style="font-size:11px">✏️ Editează</button></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        ${[
          ['Nr. înmatriculare', car.plate],
          ['Marcă', car.brand],
          ['Model', car.model],
          ['An fabricație', car.year||'-'],
          ['Combustibil', car.fuel||'-'],
          ['Motor', car.engine||'-'],
          ['Kilometraj', car.km?car.km.toLocaleString()+' km':'-'],
          ['VIN', car.vin||'-'],
          ['Adăugat', car.added||'-'],
        ].map(([l,v])=>`<div style="background:var(--s2);border-radius:8px;padding:10px"><div style="font-size:10px;color:var(--t3);margin-bottom:2px">${l}</div><div style="font-size:13px;font-weight:600;color:var(--text)">${v}</div></div>`).join('')}
      </div>
    </div>

    <!-- Tip anvelope -->
    <div class="card" style="margin-bottom:16px">
      <div class="ch"><span class="ct">🛞 Tip anvelope</span></div>
      <div style="display:flex;gap:8px">
        <button class="btn ${!car.anvelope?.allSeason?'btn-primary':'btn-ghost'} btn-sm" onclick="setTireType(${car.id}, false)" style="flex:1">❄️☀️ Sezoniere</button>
        <button class="btn ${car.anvelope?.allSeason?'btn-primary':'btn-ghost'} btn-sm" onclick="setTireType(${car.id}, true)" style="flex:1">🔄 All-Season</button>
      </div>
      <div style="font-size:11px;color:var(--t3);margin-top:8px">${car.anvelope?.allSeason ? 'Nu primești alerte de schimbare sezonieră pentru această mașină.' : 'Primești alertă când e momentul să schimbi anvelopele de sezon.'}</div>
    </div>

    <!-- Acțiuni periculoase -->
    <div style="margin-top:14px">
      <button onclick="if(confirm('Ești sigur că vrei să ștergi ${car.brand} ${car.model} (${car.plate})?')){delCar(${car.id});goTo('garaj')}" style="width:100%;background:rgba(255,80,80,0.12);border:1.5px solid rgba(255,80,80,0.55);color:#ff6b6b;font-size:15px;font-weight:800;padding:14px;border-radius:12px;cursor:pointer">🗑️ Șterge mașina din garaj</button>
    </div>
  `;

  // Încarcă jurnal combustibil mini
  loadFuelMini(car.id);
}

function loadFuelMini(carId) {
  const el = document.getElementById('car-fuel-mini');
  if(!el) return;
  const key = 'fuel_log_' + carId;
  const log = JSON.parse(localStorage.getItem(key)||'[]');
  if(!log.length) { el.textContent = 'Nicio înregistrare. Adaugă din secțiunea Mentenanță.'; return; }
  const last3 = log.slice(-3).reverse();
  el.innerHTML = last3.map(e=>`<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--b1)">
    <span style="color:var(--t2)">${e.date||'-'} · ${e.liters||0}L</span>
    <span style="font-weight:600">${e.total?e.total+' RON':'-'}</span>
  </div>`).join('') + `<div style="font-size:11px;color:var(--t3);margin-top:6px">${log.length} înregistrări totale</div>`;
}


// Butoane de acțiune per document — extinctor/trusă mergeau direct pe epiesa.ro (fără afiliere, fără colaborare
// confirmată); acum trec prin popup-ul cu magazinele partenere (AutoEco, Automobilus, eMAG), toate cu link
// de afiliere, la fel ca restul cererilor de piese din aplicație.
function actLinkFor(k, car){
  const eb = s => String(s||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  const links = {
    rca:`<button class="btn btn-green btn-sm" onclick="goTo('asigurari')">🛡️ Asigurare RCA</button>`,
    itp:`<button class="btn btn-green btn-sm" onclick="goTo('itp')">🔬 Programează ITP</button>`,
    rov:`<button class="btn btn-green btn-sm" onclick="soonRov()">🔄 Reînnoiește Rovinietă</button>`,
    ext:`<button class="btn btn-green btn-sm" onclick="pieseAlegeMagazinCategorie('accesorii','Extinctor auto','${eb(car.brand)}','${eb(car.model)}')">🧯 Cumpără Extinctor</button>`,
    trz:`<button class="btn btn-green btn-sm" onclick="pieseAlegeMagazinCategorie('accesorii','Trusă medicală auto','${eb(car.brand)}','${eb(car.model)}')">🩺 Cumpără Trusă</button>`
  };
  return links[k];
}

function rDocs(){
  const el=document.getElementById('docs-body');
  if(!cars.length){el.innerHTML=`<tr><td colspan="5" style="text-align:center;padding:36px;color:var(--t3)">Adaugă o mașină pentru a vedea documentele</td></tr>`;return;}
  const cm={ok:'var(--green)',warn:'var(--amber)',danger:'var(--red)'};
  const im={ok:'✅',warn:'⚠️',danger:'🚨'};
  const lm={ok:'Valid',warn:'Atenție',danger:'Critic'};
  const rows=[];
  cars.forEach((c,ci)=>{
    // Header separator per mașină
    const foto = c.fotos&&c.fotos[0] ? `<img src="${c.fotos[0]}" style="width:32px;height:32px;object-fit:cover;border-radius:6px;margin-right:8px;vertical-align:middle">` : '🚗 ';
    rows.push(`<tr><td colspan="5" style="padding:${ci>0?'20px':'8px'} 0 6px;border:none">
      <div style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:rgba(255,255,255,0.04);border-radius:10px;border-left:3px solid var(--accent)">
        <span style="font-size:20px">${c.fotos&&c.fotos[0]?'':'🚗'}</span>
        ${c.fotos&&c.fotos[0]?foto:''}
        <div>
          <div style="font-family:'Bebas Neue';letter-spacing:2px;font-size:18px;color:var(--gold)">${c.plate}</div>
          <div style="font-size:12px;color:var(--t2)">${c.brand} ${c.model}${c.year?' · '+c.year:''}${c.km?' · '+c.km.toLocaleString()+' km':''}</div>
        </div>
        <button onclick="openEditDocs(${c.id})" style="margin-left:auto;background:none;border:1px solid var(--b2);color:var(--t3);border-radius:8px;padding:4px 10px;cursor:pointer;font-size:11px">✏️ Editează</button>
      </div>
    </td></tr>`);
    Object.entries(c.docs).forEach(([k,v])=>{
      const d=dl(v);const cc=cls(d);
      const act=cc!=='ok'?(actLinkFor(k,c)||`<button class="btn btn-green btn-sm" onclick="goTo('asigurari')">🛡️ Acționează</button>`):`<span style="color:var(--t3)">—</span>`;
      rows.push(`<tr>
        <td style="font-weight:600;padding-left:16px">${DN[k]}</td>
        <td style="font-family:'JetBrains Mono';font-size:12px">${v||'—'}</td>
        <td style="font-family:'JetBrains Mono';font-size:12px">${d!==null?(d<0?`<span style="color:var(--red);font-weight:700">Expirat (${Math.abs(d)}z)</span>`:`${d} zile`):'—'}</td>
        <td><span class="sts" style="background:${cm[cc]}18;color:${cm[cc]}">${im[cc]} ${lm[cc]}</span></td>
        <td><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${act}${cc!=='ok'?renewBtn(c.id,k):''}</div></td>
      </tr>`);
    });
  });
  el.innerHTML=rows.join('');
}

function rMnt(){
  const el=document.getElementById('mnt-c');
  if(!cars.length){el.innerHTML=`<div class="empty"><div class="ei">🔧</div><h3>Nicio Mașină</h3><p>Adaugă o mașină pentru mentenanță</p><button class="btn btn-primary" onclick="openM('add-car')">+ Adaugă</button></div>`;return;}
  el.innerHTML=`<div class="g3">${cars.map(c=>{
    const next=c.mnt.oilLast+c.mnt.oilInt;const rem=next-c.km;
    const pct=Math.min(100,Math.max(0,((c.km-c.mnt.oilLast)/c.mnt.oilInt)*100));
    const col=rem<=500?'var(--red)':rem<=2000?'var(--amber)':'var(--green)';
    return`<div class="card" style="margin:0"><div class="cp" style="font-size:17px">${c.plate}</div><div class="cm">${c.brand} ${c.model}</div><div style="margin-top:12px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px"><span style="color:var(--t2);font-weight:600">🛢️ Schimb ulei</span><span style="color:${col};font-weight:800;font-family:'JetBrains Mono'">${rem>0?rem.toLocaleString()+' km':'⚠️ Depășit!'}</span></div><div class="kmb"><div class="kmf" style="width:${pct}%"></div></div><div style="font-size:11px;color:var(--t3);margin-top:3px;font-family:'JetBrains Mono'">Interval: ${c.mnt.oilInt.toLocaleString()} km · Actual: ${c.km.toLocaleString()} km</div></div><div style="display:flex;gap:7px;margin-top:12px"><button class="btn btn-ghost btn-sm" style="flex:1" onclick="comPiese('${c.plate}')">🛒 Piese</button><button class="btn btn-green btn-sm" style="flex:1" onclick="goTo('itp')">🔬 ITP</button></div></div>`;
  }).join('')}</div>`;
}

function rVanzC(){
  const el=document.getElementById('vanz-c');if(!el)return;
  if(!cars.length){el.innerHTML=`<div class="empty"><div class="ei">🚗</div><h3>Nicio Mașină</h3><p>Adaugă o mașină mai întâi</p><button class="btn btn-primary btn-sm" onclick="openM('add-car')">+ Adaugă</button></div>`;return;}
  // Verifică anunțurile active din localStorage
  const _anunturiActive = (() => { try { return JSON.parse(localStorage.getItem('vanz_anunturi')||'[]'); } catch(e){ return []; } })();

  el.innerHTML=`<div class="g3">${cars.map(c=>{
    const foto=c.fotos&&c.fotos[0]?c.fotos[0]:null;
    const anuntActiv = (window._vanzLista||[]).concat(_anunturiActive).find(a=>a.plate===c.plate&&a.status==='activ');
    return`<div class="cc" style="padding:0;overflow:hidden;position:relative">
      ${anuntActiv?`<div style="position:absolute;top:8px;right:8px;z-index:2;background:var(--green);color:#000;font-size:10px;font-weight:800;padding:2px 8px;border-radius:10px">ACTIV</div>`:''}
      ${foto?`<div style="height:120px;overflow:hidden;cursor:pointer" onclick="openVanz(${c.id})"><img src="${foto}" style="width:100%;height:100%;object-fit:cover"></div>`:`<div style="height:80px;background:linear-gradient(135deg,rgba(79,125,255,0.1),rgba(200,150,12,0.06));display:flex;align-items:center;justify-content:center;font-size:36px;cursor:pointer" onclick="openVanz(${c.id})">🚗</div>`}
      <div style="padding:12px">
        <div class="cp">${c.plate}</div>
        <div class="cm">${c.brand} ${c.model} ${c.year||''} ${c.km?'· '+c.km.toLocaleString()+' km':''}</div>
        ${anuntActiv?`<div style="font-size:13px;font-weight:700;color:var(--gold);margin-top:6px">${anuntActiv.pret} EUR</div>`:''}
        <button class="btn btn-primary btn-full btn-sm" style="margin-top:10px" onclick="openVanz(${c.id})">💰 ${anuntActiv?'Modifică anunțul':'Publică anunț de vânzare'}</button>
      </div>
    </div>`;
  }).join('')}</div>`;
}


// ═══ VERIFICARE NUMĂR ÎNMATRICULARE ═══
let _verifData = null;

async function verificaNr() {
  const input = document.getElementById('verif-plate-input');
  if(!input) return;
  const plate = input.value.replace(/\s/g,'').toUpperCase();
  if(plate.length < 4) { 
    input.style.borderColor = 'var(--red)';
    setTimeout(()=>input.style.borderColor='',1500);
    return; 
  }

  // Salvez în istoric recent
  saveVerifRecent(plate);

  document.getElementById('verif-result').style.display = 'none';
  document.getElementById('verif-error').style.display = 'none';
  document.getElementById('verif-loading').style.display = 'block';

  try {
    // Încerc API-ul propriu mai întâi
    let data = null;
    try {
      const r = await fetch(VEHICUL_API + '?nr=' + encodeURIComponent(plate));
      if(r.ok) data = await r.json();
    } catch(e) {}

    // Dacă API-ul propriu nu merge, încerc direct sursele publice prin edge function
    if(!data || data.error) {
      data = await verificaViaSupabase(plate);
    }

    document.getElementById('verif-loading').style.display = 'none';
    if(data) {
      _verifData = {...data, plate};
      renderVerifResult(plate, data);
    } else {
      showVerifError(plate);
    }
  } catch(e) {
    document.getElementById('verif-loading').style.display = 'none';
    showVerifError(plate);
  }
}

async function verificaViaSupabase(plate) {
  try {
    const res = await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': await aaAuthHeader()
      },
      body: JSON.stringify({
        messages: [{role:'user', content: `Numărul de înmatriculare este ${plate}. Verifică RCA pe aida.ro și rovinietă pe erovinieta.ro și returnează datele în format JSON: {rca:{valid:bool,expira:'YYYY-MM-DD',asigurator:'',zileRamase:N}, rovinieta:{valid:bool,expira:'YYYY-MM-DD',zileRamase:N}, itp:{valid:bool,expira:'YYYY-MM-DD'}, judet:''}. Răspunde DOAR cu JSON-ul, nimic altceva.`}],
        system: 'Ești un API de verificare vehicule. Returnezi DOAR JSON valid, fără explicații.',
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 500,
        searchQuery: `RCA rovinietă ${plate} verificare`
      })
    });
    const d = await res.json();
    const reply = d.reply || '';
    const jsonMatch = reply.match(/\{[\s\S]*\}/);
    if(jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch(e) {}
  return null;
}

function renderVerifResult(plate, data) {
  document.getElementById('verif-result').style.display = 'block';

  // Header
  const header = document.getElementById('verif-header');
  header.innerHTML = `
    <div style="display:flex;align-items:center;gap:16px">
      <div style="font-family:'Bebas Neue';font-size:28px;color:#f0b429;letter-spacing:2px">${plate}</div>
      ${data.judet?`<div style="background:var(--s2);padding:4px 12px;border-radius:20px;font-size:13px;color:var(--t2)">📍 ${data.judet}</div>`:''}
      ${data.brand?`<div style="font-size:14px;font-weight:600;color:var(--text)">${data.brand} ${data.model||''} ${data.year||''}</div>`:''}
    </div>`;

  // Docs overview
  const docs = document.getElementById('verif-docs');
  const items = [
    {icon:'🛡️', label:'RCA', d:data.rca},
    {icon:'🛣️', label:'Rovinietă', d:data.rovinieta},
    {icon:'🔬', label:'ITP', d:data.itp},
  ];
  docs.innerHTML = items.map(i=>{
    const valid = i.d?.valid;
    const days = i.d?.zileRamase;
    const color = valid===true?(days<=30?'var(--amber)':'var(--green)'):valid===false?'var(--red)':'var(--t3)';
    const icon2 = valid===true?(days<=30?'⚠️':'✅'):valid===false?'⛔':'❓';
    return `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--s2);border-radius:10px;border-left:3px solid ${color}">
      <span style="font-weight:600">${i.icon} ${i.label}</span>
      <span style="color:${color};font-weight:700">${icon2} ${valid===true?(i.d.expira||'Valid'):valid===false?'Expirat':'Necunoscut'}</span>
    </div>`;
  }).join('');

  // RCA detalii
  renderVerifCard('rca', data.rca, {
    actions: `<button class="btn btn-green btn-sm" onclick="goTo('asigurari')">🛡️ Reînnoire RCA</button>`
  });

  // Rovinieta detalii
  renderVerifCard('rov', data.rovinieta, {
    actions: `<button class="btn btn-ghost btn-sm" onclick="soonRov()">🔄 Reînnoire Rovinietă</button>`
  });

  // ITP detalii
  renderVerifCard('itp', data.itp, {});

  // Buton adaugă în garaj
  const addBtn = document.getElementById('verif-add-btn');
  if(addBtn) addBtn.style.display = 'flex';
}

function renderVerifCard(type, d, opts) {
  const badge = document.getElementById('verif-'+type+'-badge');
  const body = document.getElementById('verif-'+type+'-body');
  const actions = document.getElementById('verif-'+type+'-actions');
  if(!body) return;

  if(!d) {
    if(badge) badge.innerHTML = '<span style="font-size:11px;color:var(--t3)">Nedisponibil</span>';
    body.innerHTML = '<p style="font-size:13px;color:var(--t3)">Verificarea automată nu a returnat date pentru acest număr.</p>';
    return;
  }

  const color = d.valid===true?(d.zileRamase<=30?'var(--amber)':'var(--green)'):d.valid===false?'var(--red)':'var(--t3)';
  if(badge) badge.innerHTML = `<span style="font-size:12px;font-weight:700;color:${color}">${d.valid===true?'✅ Valid':d.valid===false?'⛔ Expirat':'❓'}</span>`;

  let html = '';
  if(d.expira) html += `<div style="margin-bottom:8px"><span style="font-size:12px;color:var(--t3)">Expiră:</span> <strong>${d.expira}</strong></div>`;
  if(d.zileRamase !== undefined) html += `<div style="margin-bottom:8px"><span style="font-size:12px;color:var(--t3)">Zile rămase:</span> <strong style="color:${color}">${d.zileRamase} zile</strong></div>`;
  if(d.asigurator) html += `<div style="margin-bottom:8px"><span style="font-size:12px;color:var(--t3)">Asigurator:</span> <strong>${d.asigurator}</strong></div>`;
  if(!html) html = '<p style="font-size:13px;color:var(--t3)">Date limitate disponibile.</p>';
  
  body.innerHTML = html;
  if(actions && opts.actions) actions.innerHTML = opts.actions;
}

function showVerifError(plate) {
  const el = document.getElementById('verif-error');
  el.style.display = 'block';
  el.innerHTML = `
    <div class="card" style="text-align:center;padding:24px">
      <div style="font-size:40px;margin-bottom:12px">⚠️</div>
      <div style="font-weight:700;margin-bottom:8px">Verificarea automată indisponibilă momentan</div>
      <div style="font-size:13px;color:var(--t2);margin-bottom:16px">Serverul de verificare este temporar indisponibil. Poți verifica manual:</div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <a href="https://www.aida.info.ro/verificare-rca" target="_blank" class="btn btn-ghost btn-sm">🛡️ Verifică RCA pe AIDA</a>
        <a href="https://www.erovinieta.ro" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">🛣️ Verifică Rovinietă</a>
        <a href="https://www.drpciv.ro" target="_blank" class="btn btn-ghost btn-sm">🔬 Verifică ITP pe DRPCIV</a>
      </div>
    </div>`;
}

function addCarFromVerif() {
  if(!_verifData) return;
  const d = _verifData;
  // Pre-completez câmpurile din modal add-car
  openM('add-car');
  setTimeout(()=>{
    const pl = document.getElementById('m-pl');
    if(pl) { pl.value = d.plate; pl.dispatchEvent(new Event('input')); }
    if(d.rca?.expira) { const e=document.getElementById('m-rc'); if(e) e.value=d.rca.expira; }
    if(d.rovinieta?.expira) { const e=document.getElementById('m-rv'); if(e) e.value=d.rovinieta.expira; }
    if(d.itp?.expira) { const e=document.getElementById('m-it'); if(e) e.value=d.itp.expira; }
  }, 300);
}

function saveVerifRecent(plate) {
  const key = 'aa_verif_recent';
  let list = JSON.parse(localStorage.getItem(key)||'[]');
  list = [plate, ...list.filter(p=>p!==plate)].slice(0,5);
  localStorage.setItem(key, JSON.stringify(list));
  renderVerifRecent();
}

function renderVerifRecent() {
  const el = document.getElementById('verif-recent');
  if(!el) return;
  const list = JSON.parse(localStorage.getItem('aa_verif_recent')||'[]');
  if(!list.length) return;
  el.innerHTML = `<div style="font-size:11px;color:var(--t3);margin-bottom:6px">Recente:</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      ${list.map(p=>`<button class="btn btn-ghost btn-sm" onclick="document.getElementById('verif-plate-input').value='${p}';verificaNr()" style="font-size:12px;letter-spacing:1px;font-weight:700">${p}</button>`).join('')}
    </div>`;
}

// ═══ PREMIUM & LIMITE ═══
function isPremium() {
  if(!currentUser) return false;
  const email = currentUser.email || '';
  // Conturi proprii (testare/admin)
  if(email === 'autoassist.romania@gmail.com') return true;
  if(email === 'calin_nicole93@yahoo.com') return true;
  if(email === 'calin_nicolae93@yahoo.com') return true;
  if(email === 'calin.catalin.romania@gmail.com') return true;
  // Premium prin flotă activă (administrator sau șofer)
  if(window.myFleet && window.myFleet._uid === currentUser.id && window.myFleet.active) return true;
  // Premium real: DOAR app_metadata (scris de server/webhook Stripe; utilizatorul NU îl poate modifica).
  const am = currentUser.app_metadata || {};
  if(am.partner === true) return true; // cont Partener (dealer / colaborator), aprobat manual
  if(am.premium !== true) return false;
  return !am.premium_until || Date.parse(am.premium_until) > Date.now();
}

const FREE_LIMITS = { agenti_msg:5, vocal_queries:3, masini:1 };
const PREMIUM_MAX_CARS = 5;
// Limita de mașini: gratuit 1 · Premium 5 · Flotă = capacitatea pachetului (administrator)
function maxCars(){
  if(!isPremium()) return FREE_LIMITS.masini;
  const email=(currentUser&&currentUser.email)||'';
  if(currentUser&&currentUser.app_metadata&&currentUser.app_metadata.partner===true) return 9999;
  if(['autoassist.romania@gmail.com','calin_nicole93@yahoo.com','calin_nicolae93@yahoo.com','calin.catalin.romania@gmail.com'].indexOf(email)>=0) return 9999;
  const f=window.myFleet;
  if(f && f._uid===currentUser.id && f.active) return f.role==='admin' ? f.max_cars : 0; // șoferii nu adaugă vehicule
  return PREMIUM_MAX_CARS;
}
// Câmpurile de proprietate la salvarea în cloud: o mașină de flotă își păstrează proprietarul și flota
function carOwnerFields(car){
  const uid=currentUser&&currentUser.id;
  if(car&&car.fleet_id) return { user_id: car.user_id||uid, fleet_id: car.fleet_id };
  return { user_id: uid, fleet_id: null };
}

function getLimitKey(type) {
  const today = new Date().toDateString();
  const uid = currentUser ? currentUser.id : 'guest';
  return `aa_limit_${uid}_${type}_${today}`;
}
function getUsage(type){ return parseInt(localStorage.getItem(getLimitKey(type))||'0'); }
function incrementUsage(type){ const k=getLimitKey(type);const v=getUsage(type)+1;localStorage.setItem(k,v);return v; }
function canUse(type){ if(isPremium())return true;return getUsage(type)<FREE_LIMITS[type]; }
function isLastFreeMsg(type){ if(isPremium())return false;return getUsage(type)===FREE_LIMITS[type]; }

function showUpgradeModal(reason) {
  const msg = {
    agenti_msg:'Ai folosit cele 5 mesaje AI gratuite de azi. Cu Premium ai până la 100 pe zi, ca să nu te oprești la jumătatea unei probleme.',
    vocal_queries:'Ai folosit cele 3 întrebări vocale gratuite de azi. Premium îți dă uz extins, fără să mai numeri.',
    masini:'Planul gratuit are o mașină în garaj. Cu Premium adaugi până la 5 și primești alerte la 30, 15, 7, 3 și 1 zi pentru fiecare. Ai mai multe? Vezi pachetele Flotă.',
    export_pdf:'Exportul dosarului mașinii (PDF) e în Premium. Îl ai la îndemână când vinzi mașina sau mergi la service.',
    raport_ai:'Raportul AI privind starea mașinii e în Premium. Primești o analiză completă, într-un singur loc.',
    grafice:'Graficele de costuri service și de consum (L/100 km) sunt în Premium. Vezi unde se duc banii pe mașină.',
    remindere:'Remindere automate din kilometri (ulei, filtre, distribuție, plăcuțe și altele) sunt în Premium. Nu mai ții minte intervalele.',
    dash:'Dashboard-ul personalizat e în Premium. Îți pui pe prima pagină exact funcțiile pe care le folosești.',
    alerte:'Planul gratuit te anunță o singură dată, cu 30 de zile înainte. Premium te anunță de 6 ori, ca RCA-ul, ITP-ul sau rovinieta să nu expire pe nepregătite.',
  };
  const el=document.getElementById('upgrade-modal-text');
  if(el) el.textContent=(typeof reason==='string'&&msg[reason])?msg[reason]:(typeof reason==='string'&&!msg[reason]?reason:'Activează Premium pentru limite extinse!');
  openM('upgrade');
}

function statDeschide(url){ window.open(url,'_blank','noopener'); }

// ═══ EDITARE MAȘINĂ ═══
function openEditCar(id) {
  const car = cars.find(c=>c.id==id);
  if(!car) return;
  
  // Populez modalul add-car cu datele existente
  const fields = {
    'car-plate': car.plate,
    'car-brand': car.brand,
    'car-model': car.model,
    'car-year': car.year,
    'car-km': car.km,
    'car-vin': car.vin,
    'car-fuel': car.fuel,
    'car-engine': car.engine,
    'car-color': car.color,
    'car-rca': car.docs?.rca,
    'car-itp': car.docs?.itp,
    'car-rov': car.docs?.rov,
    'car-ext': car.docs?.ext,
    'car-trz': car.docs?.trz,
  };
  
  openM('add-car');
  
  setTimeout(()=>{
    Object.entries(fields).forEach(([id, val])=>{
      const el = document.getElementById(id);
      if(el && val) el.value = val;
    });
    // Schimb titlul și butonul modalului
    const title = document.querySelector('#mo-add-car .md-t');
    if(title) title.textContent = '✏️ Editează mașina';
    const btn = document.querySelector('#mo-add-car .btn-primary');
    if(btn) { btn.textContent = '✓ Salvează modificările'; btn.onclick = ()=>saveEditCar(id); }
    // Blochează placa (nu se poate schimba)
    const plateEl = document.getElementById('car-plate');
    if(plateEl) { plateEl.disabled = true; plateEl.style.opacity='0.6'; }
  }, 100);
}

function saveEditCar(id) {
  const car = cars.find(c=>c.id==id);
  if(!car) return;
  
  const g = id => { const el=document.getElementById(id); return el?el.value.trim():null; };
  
  car.brand = g('car-brand') || car.brand;
  car.model = g('car-model') || car.model;
  car.year = parseInt(g('car-year')) || car.year;
  car.km = parseInt(g('car-km')) || car.km;
  car.vin = g('car-vin') || car.vin;
  car.fuel = g('car-fuel') || car.fuel;
  car.engine = g('car-engine') || car.engine;
  car.color = g('car-color') || car.color;
  car.docs = car.docs || {};
  if(g('car-rca')) car.docs.rca = g('car-rca');
  if(g('car-itp')) car.docs.itp = g('car-itp');
  if(g('car-rov')) car.docs.rov = g('car-rov');
  if(g('car-ext')) car.docs.ext = g('car-ext');
  if(g('car-trz')) car.docs.trz = g('car-trz');
  
  save();
  closeM('add-car');
  
  // Reset modal la starea normală
  setTimeout(()=>{
    const title = document.querySelector('#mo-add-car .md-t');
    if(title) title.textContent = '🚗 Adaugă mașină';
    const btn = document.querySelector('#mo-add-car .btn-primary');
    if(btn) { btn.textContent = '✓ Adaugă în garaj'; btn.onclick = ()=>addCar(); }
    const plateEl = document.getElementById('car-plate');
    if(plateEl) { plateEl.disabled = false; plateEl.style.opacity='1'; }
    // Refresh pagina mașinii
    openCar(id);
  }, 200);
}

// ═══ MODAL EDITARE DATE & DOCUMENTE MAȘINĂ ═══
function openEditDocs(id) {
  const car = cars.find(c=>c.id==id);
  if(!car) return;

  const html = `
  <div id="mo-edit-car" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)closeEditDocs()">
    <div style="background:var(--s1);border:1px solid var(--b2);border-radius:20px;max-width:520px;width:100%;max-height:90vh;overflow-y:auto;padding:24px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
        <div style="font-family:'Bebas Neue';font-size:24px;letter-spacing:2px">✏️ Editează — ${car.plate}</div>
        <button onclick="closeEditDocs()" style="background:none;border:none;color:var(--t3);font-size:24px;cursor:pointer">×</button>
      </div>

      <div style="font-size:11px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:10px">DATE MAȘINĂ</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
        <div><label style="font-size:11px;color:var(--t3)">Marcă</label><input class="fi" id="ed-brand" value="${car.brand||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">Model</label><input class="fi" id="ed-model" value="${car.model||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">An fabricație</label><input class="fi" id="ed-year" type="number" value="${car.year||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">Km actuali</label><input class="fi" id="ed-km" type="number" value="${car.km||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">Combustibil</label><input class="fi" id="ed-fuel" value="${car.fuel||''}" placeholder="Benzină / Diesel..." style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">Motor (cm³)</label><input class="fi" id="ed-engine" type="number" value="${car.engine||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">Culoare</label><input class="fi" id="ed-color" value="${car.color||''}" placeholder="Negru, Alb..." style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">VIN (Serie șasiu)</label><input class="fi" id="ed-vin" value="${car.vin||''}" placeholder="17 caractere" style="margin-top:4px;font-family:'JetBrains Mono';font-size:12px"></div>
      </div>

      <div style="font-size:11px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:10px">DATE DOCUMENTE</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:24px">
        <div><label style="font-size:11px;color:var(--t3)">🛡️ RCA — data expirare</label><input class="fi" id="ed-rca" type="date" value="${car.docs?.rca||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">🔬 ITP — data expirare</label><input class="fi" id="ed-itp" type="date" value="${car.docs?.itp||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">🛣️ Rovinietă — data expirare</label><input class="fi" id="ed-rov" type="date" value="${car.docs?.rov||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">🧯 Extinctor — data expirare</label><input class="fi" id="ed-ext" type="date" value="${car.docs?.ext||''}" style="margin-top:4px"></div>
        <div><label style="font-size:11px;color:var(--t3)">🏥 Trusă Medicală — expirare</label><input class="fi" id="ed-trz" type="date" value="${car.docs?.trz||''}" style="margin-top:4px"></div>
      </div>

      <button class="btn btn-primary btn-full" onclick="saveEditDocs(${id})" style="padding:14px;font-size:15px">✓ Salvează modificările</button>
    </div>
  </div>`;

  document.body.insertAdjacentHTML('beforeend', html);
}

function closeEditDocs() {
  const el = document.getElementById('mo-edit-car');
  if(el) el.remove();
}

function saveEditDocs(id) {
  const car = cars.find(c=>c.id==id);
  if(!car) return;
  const g = (eid) => { const el=document.getElementById(eid); return el?el.value.trim():''; };

  if(g('ed-brand')) car.brand = g('ed-brand');
  if(g('ed-model')) car.model = g('ed-model');
  if(g('ed-year')) car.year = parseInt(g('ed-year'));
  if(g('ed-km')) car.km = parseInt(g('ed-km'));
  if(g('ed-fuel')) car.fuel = g('ed-fuel');
  if(g('ed-engine')) car.engine = parseInt(g('ed-engine'));
  if(g('ed-color')) car.color = g('ed-color');
  if(g('ed-vin')) car.vin = g('ed-vin');
  car.docs = car.docs || {};
  if(g('ed-rca')) car.docs.rca = g('ed-rca');
  if(g('ed-itp')) car.docs.itp = g('ed-itp');
  if(g('ed-rov')) car.docs.rov = g('ed-rov');
  if(g('ed-ext')) car.docs.ext = g('ed-ext');
  if(g('ed-trz')) car.docs.trz = g('ed-trz');

  save();
  // Sincronizare Supabase
  if(supabaseClient && currentUser) {
    supabaseClient.from('cars').upsert({
      id: car.id,
      ...carOwnerFields(car),
      plate: car.plate,
      brand: car.brand,
      model: car.model,
      year: car.year,
      km: car.km,
      vin: car.vin,
      engine: car.engine,
      fuel: car.fuel,
      color: car.color,
      docs: car.docs,
      mnt: car.mnt
    }, {onConflict:'id'}).then(({error})=>{
      if(error) console.error('Supabase update car error:', error);
    });
  }
  closeEditDocs();
  openCar(id);
}

// ═══ POZE MAȘINĂ ═══
function addCarFoto(carId, index, input) {
  const file = input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const car = cars.find(c=>c.id==carId);
    if(!car) return;
    if(!car.fotos) car.fotos = [];
    car.fotos[index] = e.target.result;
    try{ if(typeof _docResize==='function') _docResize(e.target.result,1280).then(function(sm){ car.fotos[index]=sm; save(); if(typeof saveCarToCloud==='function') saveCarToCloud(car); }); }catch(er){}
    save();
    if(typeof saveCarToCloud === 'function') saveCarToCloud(car);
    openCar(carId); // refresh pagina
  };
  reader.readAsDataURL(file);
}

function removeCarFoto(carId, index) {
  const car = cars.find(c=>c.id==carId);
  if(!car || !car.fotos) return;
  car.fotos[index] = null;
  save();
  if(typeof saveCarToCloud === 'function') saveCarToCloud(car);
  openCar(carId);
}

// ═══ POZIȚIONARE POZĂ (drag pentru a alege ce parte din poză se vede în casetă) ═══
function carFotoPozitioneaza(carId, index) {
  const img = document.getElementById(`car-foto-img-${index}-${carId}`);
  if(!img) return;
  const car = cars.find(c=>c.id==carId);
  if(!car) return;

  // parsăm poziția curentă (ex: "50% 30%") în procente numerice
  const curPos = (car.fotoPos && car.fotoPos[index]) || '50% 50%';
  const [curX, curY] = curPos.split(' ').map(v => parseFloat(v));
  let posX = isNaN(curX) ? 50 : curX;
  let posY = isNaN(curY) ? 50 : curY;

  img.style.cursor = 'grabbing';
  const rect = img.getBoundingClientRect();
  let startX, startY, startPosX, startPosY, dragging = false;

  function getPoint(e) {
    if(e.touches && e.touches[0]) return {x: e.touches[0].clientX, y: e.touches[0].clientY};
    return {x: e.clientX, y: e.clientY};
  }

  function onDown(e) {
    dragging = true;
    const p = getPoint(e);
    startX = p.x; startY = p.y;
    startPosX = posX; startPosY = posY;
    e.preventDefault();
  }
  function onMove(e) {
    if(!dragging) return;
    const p = getPoint(e);
    // tragi poza spre stânga = vrei să vezi mai mult din dreapta ei -> object-position crește
    const dx = ((p.x - startX) / rect.width) * -100;
    const dy = ((p.y - startY) / rect.height) * -100;
    posX = Math.max(0, Math.min(100, startPosX + dx));
    posY = Math.max(0, Math.min(100, startPosY + dy));
    img.style.objectPosition = `${posX}% ${posY}%`;
    e.preventDefault();
  }
  function onUp() {
    if(!dragging) return;
    dragging = false;
    img.style.cursor = 'pointer';
    if(!car.fotoPos) car.fotoPos = [];
    car.fotoPos[index] = `${posX.toFixed(0)}% ${posY.toFixed(0)}%`;
    save();
    if(typeof saveCarToCloud === 'function') saveCarToCloud(car);
    img.removeEventListener('mousedown', onDown);
    img.removeEventListener('touchstart', onDown);
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('touchmove', onMove);
    window.removeEventListener('mouseup', onUp);
    window.removeEventListener('touchend', onUp);
    img.onclick = () => carLightbox(carId, index); // restaurăm click normal (deschide lightbox)
    showNotification('✅ Poziție salvată', 'Trage din nou pe butonul 🎯 dacă vrei să o ajustezi.');
  }

  img.onclick = null; // dezactivăm temporar deschiderea lightbox-ului cât timp poziționăm
  img.addEventListener('mousedown', onDown);
  img.addEventListener('touchstart', onDown, {passive:false});
  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, {passive:false});
  window.addEventListener('mouseup', onUp);
  window.addEventListener('touchend', onUp);
  showNotification('🎯 Trage poza', 'Ține apăsat și trage cu mouse-ul/degetul pentru a alege ce parte se vede.');
}

// ═══ LIGHTBOX POZE MAȘINĂ DIN GARAJ ═══
function carLightbox(carId, startIdx) {
  const car = cars.find(c=>c.id==carId);
  if(!car||!car.fotos) return;
  const fotos = car.fotos.filter(Boolean);
  if(!fotos.length) return;
  let cur = startIdx < fotos.length ? startIdx : 0;

  const existing = car.fotos.map((f,i)=>f?{f,i}:null).filter(Boolean);
  cur = Math.min(cur, existing.length-1);

  document.getElementById('car-lb')?.remove();
  document.body.insertAdjacentHTML('beforeend', `
    <div id="car-lb" style="position:fixed;inset:0;background:rgba(0,0,0,0.96);z-index:9999;display:flex;align-items:center;justify-content:center" onclick="if(event.target===this)document.getElementById('car-lb').remove()">
      <button onclick="document.getElementById('car-lb').remove()" style="position:fixed;top:16px;right:16px;background:rgba(255,255,255,0.15);border:none;color:#fff;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;z-index:10001">×</button>
      <button id="car-lb-prev" onclick="carLbNav(-1)" style="position:fixed;left:16px;top:50%;transform:translateY(-50%);background:rgba(255,255,255,0.12);border:none;color:#fff;width:52px;height:52px;border-radius:50%;cursor:pointer;font-size:28px;z-index:10001" onmouseover="this.style.background='rgba(255,255,255,0.25)'" onmouseout="this.style.background='rgba(255,255,255,0.12)'">‹</button>
      <img id="car-lb-img" style="width:calc(100vw - 140px);height:88vh;border-radius:10px;object-fit:contain;display:block;background:#111">
      <button id="car-lb-next" onclick="carLbNav(1)" style="position:fixed;right:16px;top:50%;transform:translateY(-50%);background:rgba(255,255,255,0.12);border:none;color:#fff;width:52px;height:52px;border-radius:50%;cursor:pointer;font-size:28px;z-index:10001" onmouseover="this.style.background='rgba(255,255,255,0.25)'" onmouseout="this.style.background='rgba(255,255,255,0.12)'">›</button>
      <button onclick="carLbPozitioneaza()" style="position:fixed;bottom:20px;left:calc(50% + 60px);background:rgba(79,125,255,0.85);border:none;color:#fff;font-size:12px;font-weight:700;padding:8px 14px;border-radius:20px;cursor:pointer;z-index:10001">🎯 Poziționează</button>
      <div id="car-lb-count" style="position:fixed;bottom:20px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,0.6);font-size:14px;background:rgba(0,0,0,0.5);padding:4px 14px;border-radius:20px;z-index:10001"></div>
    </div>`);

  window._carLbData = existing;
  window._carLbCur = cur;
  window._carLbCarId = carId;
  const update = () => {
    document.getElementById('car-lb-img').src = window._carLbData[window._carLbCur].f;
    document.getElementById('car-lb-count').textContent = `${window._carLbCur+1} / ${window._carLbData.length}`;
    document.getElementById('car-lb-prev').style.opacity = window._carLbCur===0?'0.3':'1';
    document.getElementById('car-lb-next').style.opacity = window._carLbCur===window._carLbData.length-1?'0.3':'1';
  };
  window._carLbUpdate = update;
  update();
}

function carLbNav(dir) {
  const data = window._carLbData||[];
  window._carLbCur = Math.max(0, Math.min(data.length-1, (window._carLbCur||0)+dir));
  if(window._carLbUpdate) window._carLbUpdate();
}

// Deschide poziționarea (drag) pentru poza curent afișată în lightbox — închide lightbox-ul,
// se asigură că suntem pe pagina mașinii respective, apoi activează modul de tras poza.
function carLbPozitioneaza() {
  const carId = window._carLbCarId;
  const item = (window._carLbData||[])[window._carLbCur];
  if(carId==null || !item) return;
  const realIndex = item.i; // indexul real (0 sau 1) în array-ul car.fotos
  document.getElementById('car-lb')?.remove();
  const goAndPositionate = () => {
    setTimeout(() => { if(typeof carFotoPozitioneaza === 'function') carFotoPozitioneaza(carId, realIndex); }, 250);
  };
  if(window._currentCarId != carId) { openCar(carId); goAndPositionate(); }
  else { goAndPositionate(); }
}

// ═══ PREVIEW POZE MODAL ADD-CAR ═══
window._carFotos = [null, null];

function previewCarFoto(input, slot) {
  const file = input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    window._carFotos[slot-1] = e.target.result;
    const img = document.getElementById('m-foto'+slot+'-img');
    const txt = document.getElementById('m-foto'+slot+'-text');
    if(img) { img.src = e.target.result; img.style.display='block'; }
    if(txt) txt.style.display='none';
    const lbl = document.getElementById('m-foto'+slot+'-label');
    if(lbl) lbl.style.borderColor='rgba(79,125,255,0.5)';
  };
  reader.readAsDataURL(file);
}

function resetCarFotoPreviews() {
  window._carFotos = [null, null];
  [1,2].forEach(i=>{
    const img = document.getElementById('m-foto'+i+'-img');
    const txt = document.getElementById('m-foto'+i+'-text');
    const lbl = document.getElementById('m-foto'+i+'-label');
    if(img) { img.src=''; img.style.display='none'; }
    if(txt) txt.style.display='';
    if(lbl) lbl.style.borderColor='rgba(255,255,255,0.15)';
  });
}


// ═══ FLOTĂ ═══
const FLEET_TIERS = [
  {id:'s',  name:'Flotă S',  range:'6–10 vehicule',   price:349,  max:10},
  {id:'m',  name:'Flotă M',  range:'11–30 vehicule',  price:799,  max:30},
  {id:'l',  name:'Flotă L',  range:'31–50 vehicule',  price:1299, max:50},
  {id:'xl', name:'Flotă XL', range:'51–100 vehicule', price:2199, max:100}
];
function fleetPickTier(id){
  document.querySelectorAll('.fleet-tier').forEach(function(el){ el.classList.toggle('sel', el.getAttribute('data-id')===id); });
  const sel=document.getElementById('fl-tier'); if(sel) sel.value=id;
  const f=document.getElementById('fl-form'); if(f) f.scrollIntoView({behavior:'smooth',block:'center'});
}
async function fleetSubmit(){
  const g=function(i){ const e=document.getElementById(i); return e?String(e.value||'').trim():''; };
  const d={tier:g('fl-tier'),name:g('fl-name'),company:g('fl-company'),email:g('fl-email'),phone:g('fl-phone'),vehicles:g('fl-veh'),msg:g('fl-msg'),hp:g('fl-hp'),
           account:(currentUser&&currentUser.email)||''};
  if(!d.name||!d.email||!d.phone||!d.vehicles){ showNotification('⚠️','Completează numele, emailul, telefonul și numărul de vehicule.'); return; }
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)){ showNotification('⚠️','Email invalid.'); return; }
  const btn=document.getElementById('fl-btn'); btn.disabled=true; btn.textContent='⏳ Se trimite...';
  try{
    const r=await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/support-chat',{
      method:'POST',
      headers:{'Content-Type':'application/json','apikey':AA_ANON_JWT,'Authorization':'Bearer '+AA_ANON_JWT},
      body:JSON.stringify({fleetRequest:d})
    });
    if(!r.ok) throw new Error('http '+r.status);
    btn.textContent='✅ Cerere trimisă! Te contactăm în 24h.';
    showNotification('✅','Cererea pentru flotă a fost trimisă.');
  }catch(e){
    btn.disabled=false; btn.textContent='Trimite cererea';
    showNotification('⚠️','Nu s-a putut trimite. Scrie-ne la autoassist.romania@gmail.com');
  }
}


// ── „Am reînnoit": setează rapid noua dată de expirare a unui document ──
var DOC_RENEW_INFO = {
  rca:{label:'RCA', opts:[['6 luni',{m:6}],['1 an',{m:12}]]},
  itp:{label:'ITP', opts:[['1 an',{m:12}],['2 ani',{m:24}]]},
  rov:{label:'Rovinietă', opts:[['30 zile',{d:30}],['90 zile',{d:90}],['1 an',{m:12}]]},
  ext:{label:'Extinctor', opts:[['1 an',{m:12}],['2 ani',{m:24}]]},
  trz:{label:'Trusă Medicală', opts:[['1 an',{m:12}],['2 ani',{m:24}]]}
};
function _docRenewFmt(d){
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function _docRenewCalc(carId,key,spec){
  const car = cars.find(c=>c.id==carId);
  const old = car && car.docs && car.docs[key] ? new Date(car.docs[key]+'T00:00:00') : null;
  const t = new Date(); t.setHours(0,0,0,0);
  // dacă documentul mai e valabil, noua perioadă începe după expirarea lui; altfel de azi
  const base = (old && !isNaN(old) && old > t) ? new Date(old) : t;
  const r = new Date(base);
  if(spec.m){ const day=r.getDate(); r.setMonth(r.getMonth()+spec.m); if(r.getDate()!==day) r.setDate(0); }
  if(spec.d){ r.setDate(r.getDate()+spec.d); }
  return _docRenewFmt(r);
}
function docRenew(carId,key){
  const info = DOC_RENEW_INFO[key]; const car = cars.find(c=>c.id==carId);
  if(!info || !car) return;
  const cur = car.docs && car.docs[key] ? car.docs[key] : '';
  const quick = info.opts.map(function(o){
    return '<button onclick="docRenewQuick('+carId+',\''+key+'\','+JSON.stringify(o[1]).replace(/"/g,'&quot;')+')" class="btn btn-ghost btn-sm" style="font-size:12px">+ '+o[0]+'</button>';
  }).join(' ');
  const old = document.getElementById('mo-doc-renew'); if(old) old.remove();
  document.body.insertAdjacentHTML('beforeend',
  '<div id="mo-doc-renew" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)docRenewClose()">'+
    '<div style="background:var(--s1);border:1px solid var(--b2);border-radius:20px;max-width:420px;width:100%;padding:24px">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">'+
        '<div style="font-family:\'Bebas Neue\';font-size:22px;letter-spacing:2px">🔄 '+info.label+' reînnoit — '+car.plate+'</div>'+
        '<button onclick="docRenewClose()" style="background:none;border:none;color:var(--t3);font-size:24px;cursor:pointer">×</button>'+
      '</div>'+
      '<div style="font-size:12px;color:var(--t3);margin-bottom:14px">'+(cur?'Expirare actuală: '+cur+'. ':'')+'Alege perioada sau scrie data nouă de expirare. Alertele se opresc imediat.</div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">'+quick+'</div>'+
      '<label style="font-size:11px;color:var(--t3)">Data nouă de expirare</label>'+
      '<input class="fi" id="doc-renew-date" type="date" style="margin:4px 0 16px" value="">'+
      '<button class="btn btn-primary btn-full" style="padding:13px;font-size:14px" onclick="docRenewSave('+carId+',\''+key+'\')">✓ Salvează</button>'+
    '</div></div>');
}
function docRenewClose(){ const el=document.getElementById('mo-doc-renew'); if(el) el.remove(); }
function docRenewQuick(carId,key,spec){
  const el = document.getElementById('doc-renew-date');
  if(el) el.value = _docRenewCalc(carId,key,spec);
}
function docRenewSave(carId,key){
  const car = cars.find(c=>c.id==carId); if(!car) return;
  const el = document.getElementById('doc-renew-date');
  const v = el ? el.value : '';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v)){ if(typeof showNotification==='function') showNotification('⚠️','Alege perioada sau data nouă.'); return; }
  const t = new Date(); t.setHours(0,0,0,0);
  if(new Date(v+'T00:00:00') <= t){ if(typeof showNotification==='function') showNotification('⚠️','Data nouă trebuie să fie în viitor.'); return; }
  car.docs = car.docs || {};
  car.docs[key] = v;
  save();
  if(supabaseClient && currentUser){
    supabaseClient.from('cars').upsert({
      id: car.id, ...carOwnerFields(car), plate: car.plate, brand: car.brand, model: car.model,
      year: car.year, km: car.km, vin: car.vin, engine: car.engine, fuel: car.fuel, color: car.color,
      docs: car.docs, mnt: car.mnt
    }, {onConflict:'id'}).then(({error})=>{ if(error) console.error('Supabase docRenew error:', error); });
  }
  docRenewClose();
  if(typeof showNotification==='function') showNotification('✅', DOC_RENEW_INFO[key].label+' reînnoit până la '+v+'.');
  try{ renderAll(); }catch(e){}
  try{ if(typeof itpRenderStatus==='function') itpRenderStatus(); }catch(e){}
  const mp = document.getElementById('sec-masina');
  if(mp && mp.classList.contains('active')) renderCarPage(car);
}

// ═══ Reparații audit (27 nov): funcții apelate din butoane care nu existau ═══
function saveKey(){
  const el=document.getElementById('api-key'); const st=document.getElementById('key-status');
  const v=el?String(el.value||'').trim():'';
  if(!v){ if(st){ st.style.display='block'; st.style.color='var(--red)'; st.textContent='Introdu cheia API.'; } return; }
  try{ localStorage.setItem('autoassist-api-key', v); }catch(e){}
  if(st){ st.style.display='block'; st.style.background='rgba(0,232,154,0.1)'; st.style.border='1px solid rgba(0,232,154,0.25)'; st.style.color='var(--green)'; st.textContent='✅ API Key salvat.'; }
}
function comPiese(plate){ goTo('piese'); }

// ═══ INVITĂ UN PRIETEN ═══
// Cod de invitație: ?ref=COD în link se salvează local și se leagă de cont după autentificare (referral_sync, Supabase).
try{ var _rf=(new URLSearchParams(location.search).get('ref')||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12); if(_rf) localStorage.setItem('aa_ref',_rf); var _iv=(new URLSearchParams(location.search).get('i')||'').trim().replace(/[^A-Za-z0-9]/g,'').slice(0,16); if(_iv) localStorage.setItem('aa_inv',_iv); }catch(e){}
var INVITE_BASE='https://www.autoassist.ro/';
var INVITE_URL=INVITE_BASE+'?utm_source=invite&utm_medium=share';
function inviteUrlFor(code){ return code ? INVITE_BASE+'?ref='+encodeURIComponent(code)+'&utm_source=invite&utm_medium=share' : INVITE_BASE+'?utm_source=invite&utm_medium=share'; }
function inviteDefaultText(){
  return 'Salut! Folosesc AutoAssist, aplicația românească pentru șoferi, și cred că ți-ar fi utilă și ție. E gratuită și ai totul într-un singur loc:\n'
   +'🚗 Garaj virtual cu alerte pentru RCA, ITP, rovinietă și documentele mașinii, înainte să expire\n'
   +'📄 Documentele mașinii și cele personale, păstrate în siguranță în aplicație\n'
   +'🛡️ Reînnoire RCA și rovinietă direct din aplicație\n'
   +'🔧 Jurnal service, costuri și reminder-uri pentru ulei, filtre, distribuție\n'
   +'🛞 Anvelope: evidență și alertă la schimbarea sezonului\n'
   +'🧩 Piese auto pentru mașina ta\n'
   +'🔍 Verificare istoric mașină cu carVertical, cu 20% reducere\n'
   +'🚨 Asistență rutieră când ai nevoie\n'
   +'🏷️ Anunțuri auto pentru vânzare și cumpărare\n'
   +'🤖 Asistenți AI pentru mașină, legislație și documente\n'
   +'⛽ Prețuri carburant și stații EV pe hartă\n'
   +'Încearc-o aici: '+INVITE_URL;
}
async function referralSync(){
  try{
    if(typeof supabaseClient==='undefined' || !supabaseClient || !currentUser) return null;
    var stored=''; try{ stored=localStorage.getItem('aa_ref')||''; }catch(e){}
    var before=window._refState||null;
    var inv=''; try{ inv=localStorage.getItem('aa_inv')||''; }catch(e){}
    var r=await supabaseClient.rpc('referral_sync',{p_code:stored||null,p_inv:inv||null});
    if(r.error||!r.data) return null;
    try{ localStorage.removeItem('aa_ref'); localStorage.removeItem('aa_inv'); }catch(e){}
    var st=r.data; window._refState=st;
    var gained=before && ((st.credits>before.credits)||(st.tier_given&&!before.tier_given));
    if(st.tier_given && !(before&&before.tier_given)){
      try{ var s=await supabaseClient.auth.refreshSession(); if(s&&s.data&&s.data.user){ currentUser=s.data.user; if(typeof updateUserUI==='function') updateUserUI(currentUser); } }catch(e){}
    }
    if(gained && typeof showNotification==='function') showNotification('🎁 Recompensă de invitație','Ai primit un bonus pentru prietenii invitați. Detalii în „Invită un prieten”.');
    return st;
  }catch(e){ return null; }
}
function inviteRenderList(list){
  if(!list||!list.length) return '';
  var lab={trimis:['⏳ invitație trimisă','var(--t3)'],cont:['✅ și-a făcut cont','var(--green)'],activ:['🎁 activ (ai primit anunțul gratuit)','var(--gold)']};
  var esc2=function(x){ return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); };
  return '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--b1);font-size:12px;line-height:1.7"><div style="font-weight:700;margin-bottom:2px">Invitațiile tale pe email</div>'
    +list.map(function(i){ var l=lab[i.status]||lab.trimis; return '<div style="display:flex;justify-content:space-between;gap:8px"><span style="word-break:break-all">'+esc2(i.to_email)+'</span><span style="color:'+l[1]+';white-space:nowrap">'+l[0]+'</span></div>'; }).join('')
    +'</div>';
}
function inviteStatusHtml(st){
  if(!st) return '<div style="font-size:12px;color:var(--t3)">Intră în cont ca să primești recompense pentru prietenii invitați.</div>';
  var left=Math.max(0,3-(st.qualified||0));
  var pu='', am=(typeof currentUser!=='undefined'&&currentUser&&currentUser.app_metadata)||{};
  if(am.premium_source==='referral' && am.premium_until){ try{ var d=new Date(am.premium_until); if(d.getTime()>Date.now()) pu='<div style="color:var(--gold)">👑 Premium gratuit activ până la <strong>'+d.toLocaleDateString('ro-RO')+'</strong></div>'; }catch(e){} }
  return '<div style="font-size:12px;line-height:1.6">'
   +'<div>👥 Prieteni activi: <strong>'+(st.qualified||0)+'</strong>'+(st.pending?' · în așteptare: '+st.pending:'')+'</div>'
   +'<div>🏷️ Anunțuri gratuite disponibile: <strong>'+(st.credits||0)+'</strong></div>'
   +(st.tier_given?'<div style="color:var(--green)">✅ Ai primit bonusul de 2 luni Premium</div>'+pu:'<div>👑 Încă <strong>'+left+'</strong> prieteni activi până la 2 luni Premium gratuit</div>')
   +'</div>'
   +inviteRenderList(st.invites);
}
function inviteRenderStatus(st){
  var el=document.getElementById('invite-status'); if(el) el.innerHTML=inviteStatusHtml(st);
  var e2=document.getElementById('setari-invite-status'); if(e2) e2.innerHTML=inviteStatusHtml(st);
}
async function inviteRefreshSetari(){
  var e2=document.getElementById('setari-invite-status'); if(!e2) return;
  var st=await referralSync(); inviteRenderStatus(st);
}
async function inviteOpen(){
  window._inviteUrl=INVITE_URL;
  var t=document.getElementById('invite-text'); if(t) t.value=inviteDefaultText();
  var nb=document.getElementById('invite-native-btn'); if(nb) nb.style.display=navigator.share?'block':'none';
  var m=document.getElementById('invite-msg'); if(m) m.textContent='';
  inviteRenderStatus(null);
  openM('invite');
  var st=await referralSync();
  if(st && st.code){
    window._inviteUrl=inviteUrlFor(st.code);
    if(t && !t.dataset.edited) t.value=inviteDefaultText().replace(INVITE_URL,window._inviteUrl);
  }
  inviteRenderStatus(st);
}
function inviteShare(kind){
  var url=window._inviteUrl||INVITE_URL;
  var t=document.getElementById('invite-text'); var txt=(t&&t.value.trim())||inviteDefaultText().replace(INVITE_URL,url);
  if(txt.indexOf('autoassist.ro')<0) txt+=' '+url;
  var enc=encodeURIComponent(txt), msg=document.getElementById('invite-msg');
  var say=function(x){ if(msg) msg.textContent=x; };
  var plain=txt.replace(url,'').trim();
  if(kind==='wa') window.open('https://wa.me/?text='+enc,'_blank','noopener');
  else if(kind==='sms') window.location.href='sms:?&body='+enc;
  else if(kind==='mail') return inviteSendEmail(txt);
  else if(kind==='tg') window.open('https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(plain),'_blank','noopener');
  else if(kind==='fb') window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)+'&quote='+encodeURIComponent(plain),'_blank','noopener');
  else if(kind==='native'&&navigator.share) navigator.share({title:'AutoAssist',text:plain,url:url}).catch(function(){});
  else if(kind==='copy'){
    var done=function(){ say('Link copiat ✓'); };
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done,function(){ if(t){t.select();document.execCommand('copy');done();} });
    else if(t){ t.select(); try{document.execCommand('copy');}catch(e){} done(); }
  }
}

async function inviteSendEmail(txt){
  var msg=document.getElementById('invite-msg'), inp=document.getElementById('invite-to'), btn=document.getElementById('invite-send-btn');
  var say=function(x,ok){ if(msg){ msg.textContent=x; msg.style.color=ok?'var(--green)':'var(--red)'; } };
  var to=(inp&&inp.value||'').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)){ say('Scrie emailul prietenului în câmpul de sus.',false); if(inp) inp.focus(); return; }
  if(typeof supabaseClient==='undefined' || !supabaseClient || !currentUser){ say('Intră în cont ca să trimiți invitația pe email.',false); return; }
  if(btn){ btn.disabled=true; btn.dataset.t=btn.textContent; btn.textContent='Se trimite…'; }
  try{
    var sess=await supabaseClient.auth.getSession();
    var tok=sess&&sess.data&&sess.data.session&&sess.data.session.access_token;
    var code=(window._refState&&window._refState.code)||'';
    var res=await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/invite-email',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tok},body:JSON.stringify({to:to,text:txt,ref:code})});
    var j={}; try{ j=await res.json(); }catch(e){}
    if(res.ok&&j.ok){ say('✓ Invitația a fost trimisă la '+to,true); if(inp) inp.value=''; try{ referralSync().then(inviteRenderStatus); }catch(e){} }
    else{
      var m={email_invalid:'Emailul nu pare corect.',email_propriu:'Nu poți invita propriul email.',limit:'Ai atins limita de 10 invitații pe zi.',deja_trimis:'Ai invitat deja această adresă în ultimele 7 zile.',login:'Intră în cont ca să trimiți invitația.'};
      say(m[j.error]||'Nu s-a putut trimite acum. Încearcă din nou sau folosește WhatsApp.',false);
    }
  }catch(e){ say('Nu s-a putut trimite acum. Verifică conexiunea.',false); }
  if(btn){ btn.disabled=false; btn.textContent=btn.dataset.t||'Trimite →'; }
}


// ═══ CHAT CU STREAMING (text apare imediat, cuvânt cu cuvânt) ═══
async function aaChatStream(opts){
  const res = await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/chat-stream', {
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':await aaAuthHeader()},
    body:JSON.stringify({messages:opts.messages,system:opts.system,mode:opts.mode||'chat',max_tokens:opts.max_tokens})
  });
  if(!res.ok || !res.body){
    let msg='Eroare server ('+res.status+')';
    try{ const j=await res.json(); if(j&&j.error) msg=(typeof j.error==='string'?j.error:(j.error.message||msg)); }catch(e){}
    throw new Error(msg);
  }
  const reader=res.body.getReader(), dec=new TextDecoder();
  let buf='', full='';
  while(true){
    const {value,done}=await reader.read();
    if(done) break;
    buf+=dec.decode(value,{stream:true});
    let i;
    while((i=buf.indexOf('\n'))>=0){
      const line=buf.slice(0,i).trim(); buf=buf.slice(i+1);
      if(!line.startsWith('data:')) continue;
      let ev; try{ ev=JSON.parse(line.slice(5).trim()); }catch(e){ continue; }
      if(ev.t){ full+=ev.t; if(opts.onText) opts.onText(ev.t, full); }
      else if(ev.error){ if(!full) throw new Error(ev.error); }
    }
  }
  if(!full) throw new Error('Răspuns gol de la server');
  return full;
}
