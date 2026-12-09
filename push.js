// push.js — notificări push pe telefon/computer (apar sus pe ecran chiar dacă aplicația e închisă).
// Depinde de: core.js (currentUser, supabaseClient, showNotification). Service Worker: sw-cache.js.
(function(){
  var VAPID_PUBLIC = 'BDmBKJyhZBHwN85gKHv0i6DTgBApXtWXFvsR9dHIbpuTL7PQ8Nk_s0jc7K5j8pVIa3rTMgLX6bhKNkGt8Jx46nU';
  function b64ToU8(b64){
    var pad = '='.repeat((4 - b64.length % 4) % 4);
    var s = atob((b64 + pad).replace(/-/g,'+').replace(/_/g,'/'));
    var a = new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i); return a;
  }
  function el(id){ return document.getElementById(id); }
  function setStatus(html){ var e = el('notif-status'); if(e) e.innerHTML = html; }
  function supported(){ return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window); }
  function isIOS(){ return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1); }
  function isStandalone(){ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }

  async function getReg(){
    var reg = await navigator.serviceWorker.getRegistration('/');
    if(!reg) reg = await navigator.serviceWorker.register('/sw-cache.js');
    await navigator.serviceWorker.ready;
    return reg;
  }

  async function saveSub(sub){
    var j = sub.toJSON();
    var r = await supabaseClient.rpc('push_register', {
      p_endpoint: j.endpoint,
      p_p256dh: j.keys && j.keys.p256dh,
      p_auth: j.keys && j.keys.auth,
      p_ua: (navigator.userAgent||'').slice(0,200)
    });
    return r && r.error ? r.error : null;
  }

  window.aaPushEnable = async function(){
    if(!currentUser || !supabaseClient){ setStatus('⚠️ <span style="color:var(--amber)">Intră mai întâi în cont.</span>'); return; }
    if(!supported()){
      setStatus(isIOS() && !isStandalone()
        ? '📲 <span style="color:var(--amber)">Pe iPhone, instalează mai întâi aplicația: Share → „Add to Home Screen", apoi deschide-o de pe ecranul principal și apasă din nou.</span>'
        : '❌ <span style="color:var(--red)">Browserul tău nu suportă notificări push.</span>');
      return;
    }
    if(isIOS() && !isStandalone()){
      setStatus('📲 <span style="color:var(--amber)">Pe iPhone, notificările merg doar din aplicația instalată: Share → „Add to Home Screen", apoi deschide aplicația de pe ecranul principal.</span>');
      return;
    }
    try{
      var perm = await Notification.requestPermission();
      if(perm !== 'granted'){ setStatus('❌ <span style="color:var(--red)">Notificările sunt blocate.</span> Activează-le din setările browserului/telefonului pentru autoassist.ro.'); return; }
      var reg = await getReg();
      var sub = await reg.pushManager.getSubscription();
      if(!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey: b64ToU8(VAPID_PUBLIC) });
      var err = await saveSub(sub);
      if(err){ console.error('push_subscriptions:', err); setStatus('⚠️ <span style="color:var(--red)">Nu am putut salva abonarea. Încearcă din nou.</span>'); return; }
      setStatus('✅ <span style="color:var(--green)">Notificările push sunt active pe acest dispozitiv.</span> Vei fi alertat când documentele expiră.');
      try{ await reg.showNotification('AutoAssist', { body:'Notificările sunt activate. Te anunțăm înainte să expire RCA, ITP sau rovinieta.', icon:'/icon-192.png', badge:'/badge-96.png', tag:'aa-welcome' }); }catch(e){}
      await aaPushRefreshStatus();
    }catch(e){
      console.error('aaPushEnable', e);
      setStatus('⚠️ <span style="color:var(--red)">Nu am putut activa notificările.</span> Încearcă din nou.');
    }
  };

  window.aaPushDisable = async function(){
    try{
      var reg = await navigator.serviceWorker.getRegistration('/');
      var sub = reg && await reg.pushManager.getSubscription();
      if(sub){
        var ep = sub.endpoint;
        await sub.unsubscribe();
        if(currentUser && supabaseClient) await supabaseClient.from('push_subscriptions').delete().eq('endpoint', ep);
      }
      setStatus('🔕 Notificările push sunt oprite pe acest dispozitiv.');
      await aaPushRefreshStatus();
    }catch(e){ console.error('aaPushDisable', e); }
  };

  // service worker gata, dar fără să blocheze la nesfârșit (la încărcare poate fi încă în curs de înregistrare)
  async function swReady(ms){
    try{
      var r = await navigator.serviceWorker.getRegistration('/');
      if(r) return r;
      return await Promise.race([ navigator.serviceWorker.ready, new Promise(function(res){ setTimeout(function(){ res(null); }, ms||4000); }) ]);
    }catch(e){ return null; }
  }
  function paintBtn(on){
    var btn = el('push-toggle-btn'); if(!btn) return;
    btn.textContent = on ? '🔔 Pornite · apasă să oprești' : '🔕 Oprite · apasă să pornești';
    btn.classList.remove('btn-green','btn-red2');
    btn.classList.add(on ? 'btn-green' : 'btn-red2');
    btn.onclick = on ? aaPushDisable : aaPushEnable;
  }

  window.aaPushRefreshStatus = async function(){
    var btn = el('push-toggle-btn'); if(!btn) return;
    try{
      if(!supported()){ paintBtn(false); return; }
      var reg = await swReady(4000);
      var sub = reg && await reg.pushManager.getSubscription();
      var on = !!sub && Notification.permission === 'granted';
      paintBtn(on);
      if(on) setStatus('✅ <span style="color:var(--green)">Notificările push sunt active pe acest dispozitiv.</span>');
      else if(Notification.permission === 'denied') setStatus('❌ <span style="color:var(--red)">Notificările sunt blocate în browser/telefon pentru autoassist.ro.</span>');
      else setStatus('🔕 Notificările sunt oprite pe acest dispozitiv.');
    }catch(e){}
  };

  // După login: dacă permisiunea e deja acordată, abonarea se reface și se leagă de contul curent, fără nicio întrebare.
  var synced = null;
  async function aaPushSync(){
    try{
      if(!supported() || !currentUser || !supabaseClient) return;
      if(synced === currentUser.id) return;
      if(Notification.permission !== 'granted'){ await aaPushRefreshStatus(); return; }
      if(isIOS() && !isStandalone()) return;
      var reg = await swReady(6000); if(!reg) return;
      var sub = await reg.pushManager.getSubscription();
      if(!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey: b64ToU8(VAPID_PUBLIC) });
      var err = await saveSub(sub);
      if(!err) synced = currentUser.id;
    }catch(e){ console.error('aaPushSync', e); }
    await aaPushRefreshStatus();
  }
  window.aaPushSync = aaPushSync;
  (function(){ var n=0, t=setInterval(function(){ n++; if(n>240){ clearInterval(t); return; } if(typeof currentUser!=='undefined' && currentUser){ aaPushSync(); if(synced===currentUser.id) clearInterval(t); } }, 1500); })();

  // butonul vechi din Setări ("Activează notificările") ajunge aici
  window.requestNotifPermission = function(){ return window.aaPushEnable(); };

  document.addEventListener('DOMContentLoaded', function(){ setTimeout(aaPushRefreshStatus, 600); });
})();

// ── Acțiune directă din linkul din email (?go=...&a=...&car=ID): completează singur mașina ──
(function(){
  var raw=null; try{ raw=sessionStorage.getItem('aa_deepact'); }catch(e){}
  if(!raw) return;
  var act; try{ act=JSON.parse(raw); }catch(e){ return; }
  var KNOWN = {ext:1,trz:1,rca:1,itp:1,rov:1,car:1,renew:1};
  if(!act || !KNOWN[act.a]){ try{sessionStorage.removeItem('aa_deepact');}catch(e){} return; }
  var STORE = { ext:['accesorii','Extinctor auto'], trz:['accesorii','Trusă medicală auto'] };

  function run(car){
    if(act.a==='renew'){
      if(typeof vanzDeepRenew!=='function') return false;
      goTo('vanzare'); setTimeout(function(){ vanzDeepRenew(act.car); },300);
      return true;
    }
    if(act.a==='car'){
      if(typeof openCar!=='function') return false;
      openCar(car.id);
    } else if(act.a==='ext' || act.a==='trz'){
      if(typeof pieseAlegeMagazinCategorie!=='function') return false;
      pieseAlegeMagazinCategorie(STORE[act.a][0], STORE[act.a][1], car.brand||'', car.model||'');
    } else if(act.a==='rov'){
      var inp=document.getElementById('verif-plate-input');
      if(!inp || typeof verificaNr!=='function') return false;
      inp.value=String(car.plate||'').toUpperCase(); verificaNr();
    } else if(act.a==='itp'){
      var sel=document.getElementById('itp-car');
      if(!sel || sel.options.length<2) return false;
      sel.value=String(car.id);
      sel.dispatchEvent(new Event('change',{bubbles:true}));
    } else if(act.a==='rca'){
      // RCA se cumpără în formularul partenerului (nu poate fi precompletat); arătăm doar pentru ce mașină e alerta
      if(typeof showNotification==='function') showNotification('🛡️ RCA pentru '+(car.plate||'mașina ta'), 'Alege oferta de mai jos pentru '+((car.brand||'')+' '+(car.model||'')).trim()+'.');
    }
    return true;
  }

  var tries=0, t=setInterval(function(){
    tries++;
    if(tries>50){ clearInterval(t); return; }                       // renunț după ~20 s (ex. user nelogat)
    if(typeof currentUser==='undefined' || !currentUser || typeof cars==='undefined' || !cars.length) return;
    var car = cars.filter(function(c){ return String(c.id)===String(act.car); })[0] || cars[0];
    var ok=false; try{ ok = run(car); }catch(e){ console.error('deepact', e); ok = true; }
    if(ok){ clearInterval(t); try{ sessionStorage.removeItem('aa_deepact'); }catch(e){} }
  }, 400);
})();

// ── Invitație discretă să activeze notificările pe telefon (apare o singură dată, după login) ──
(function(){
  function ok(){
    try{
      if(!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return false;
      var ios=/iPad|iPhone|iPod/.test(navigator.userAgent);
      var standalone=(window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone===true;
      if(ios && !standalone) return false;
      if(Notification.permission!=='default') return false;
      if(localStorage.getItem('aa_push_dismiss2')) return false;
      return true;
    }catch(e){ return false; }
  }
  try{ var st=document.createElement('style'); st.textContent='@media(max-width:900px){#aa-push-invite{bottom:86px!important}}'; document.head.appendChild(st); }catch(e){}
  function show(){
    if(document.getElementById('aa-push-invite')) return;
    var d=document.createElement('div'); d.id='aa-push-invite';
    d.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99998;width:min(440px,94vw);background:#14192b;border:1px solid rgba(240,180,41,.55);border-radius:14px;padding:14px 16px;box-shadow:0 10px 36px rgba(0,0,0,.6);color:#fff;font-size:13px;line-height:1.45';
    d.innerHTML='<div style="font-weight:800;margin-bottom:4px">🔔 Vrei să te anunțăm pe telefon?</div><div style="opacity:.85;margin-bottom:10px">Primești o notificare normală, sus pe ecran, înainte să expire RCA, ITP sau rovinieta.</div><div style="display:flex;gap:8px"><button id="aa-push-yes" style="flex:1;padding:10px;border:none;border-radius:10px;background:linear-gradient(135deg,#f0b429,#e09e1a);color:#000;font-weight:800;cursor:pointer">Activează</button><button id="aa-push-no" style="padding:10px 14px;border:1px solid rgba(255,255,255,.25);border-radius:10px;background:none;color:#fff;cursor:pointer">Nu acum</button></div>';
    document.body.appendChild(d);
    document.getElementById('aa-push-yes').onclick=function(){ d.remove(); try{ localStorage.setItem('aa_push_dismiss2','1'); }catch(e){} if(window.aaPushEnable) window.aaPushEnable(); };
    document.getElementById('aa-push-no').onclick=function(){ d.remove(); try{ localStorage.setItem('aa_push_dismiss2','1'); }catch(e){} };
  }
  var tries=0, t=setInterval(function(){
    tries++; if(tries>120){ clearInterval(t); return; }
    if(typeof currentUser==='undefined' || !currentUser) return;
    clearInterval(t);
    // apare abia după ce utilizatorul a ales la bannerul de cookie-uri (ca să nu se suprapună)
    var w=0, t2=setInterval(function(){
      w++; if(w>300){ clearInterval(t2); return; }
      if(!(window.aaConsent && window.aaConsent.get())) return;
      clearInterval(t2);
      if(ok()) setTimeout(function(){ if(ok()) show(); }, 2500);
    }, 1000);
  }, 1000);
})();


// ── Banner cookie / stocare locală (fișier separat, apare la prima vizită) ──
(function(){
  try{ var sc=document.createElement('script'); sc.src='cookie-consent.js'; sc.defer=true; document.body.appendChild(sc); }catch(e){}
})();

// ── Încarcă panoul admin (Clienți & Emailuri) doar pentru contul de admin ──
(function(){
  var tries=0, t=setInterval(function(){
    tries++; if(tries>150){ clearInterval(t); return; }
    if(typeof currentUser==='undefined' || !currentUser) return;
    clearInterval(t);
    if((currentUser.email||'').toLowerCase()!=='autoassist.romania@gmail.com') return;
    var s=document.createElement('script'); s.src='admin-clienti.js'; document.body.appendChild(s);
  }, 1000);
})();
