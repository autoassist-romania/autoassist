// sync.js — sincronizare telefon <-> laptop pentru datele care erau doar în localStorage
// (jurnal service, reminder-uri, combustibil, checklist, setări dashboard/SMS) + reîmprospătare automată a datelor.
// Cum merge: orice scriere în localStorage pe cheile de mai jos se trimite automat în Supabase (tabela user_kv);
// la login, la revenirea în aplicație și din minut în minut se aduc modificările făcute pe celălalt dispozitiv.
(function(){
  'use strict';
  var RAW_SET = Storage.prototype.setItem, RAW_REM = Storage.prototype.removeItem, RAW_GET = Storage.prototype.getItem;
  var LS = window.localStorage;
  function lget(k){ try{ return RAW_GET.call(LS,k); }catch(e){ return null; } }
  function lset(k,v){ try{ RAW_SET.call(LS,k,v); }catch(e){} }
  function lrem(k){ try{ RAW_REM.call(LS,k); }catch(e){} }

  var KEY_RE = /^(mnt_|fuel_|reminders_|rem_auto_|chat_arhiva_|piese_cfg_)[\w-]+$|^aa_limit_.+$|^(checklist|dashConfig|aa_sms_settings|altdocs_meta|aa_verif_recent|piese_clicks|aa_search_recent|voice-rate|voice-pitch|voice-gender|voice-name)$/;
  var TS_KEY = 'aa_kv_ts', OWNER_KEY = 'aa_kv_owner';
  var MAX_LEN = 400000; // limită de siguranță per cheie
  var pending = {}, timer = null, busy = false, lastPull = 0;

  function okKey(k){ return !/^aa_limit_/.test(k) || k.slice(-String(new Date().toDateString()).length)===new Date().toDateString(); }
  function ts(){ try{ return JSON.parse(lget(TS_KEY)||'{}'); }catch(e){ return {}; } }
  function setTs(k,t){ var m=ts(); m[k]=t; lset(TS_KEY, JSON.stringify(m)); }
  function allKeys(){ var o=[]; try{ for(var i=0;i<LS.length;i++){ o.push(LS.key(i)); } }catch(e){} return o; }
  function uid(){ return (typeof currentUser!=='undefined' && currentUser && currentUser.id) ? currentUser.id : null; }
  function sb(){ return (typeof supabaseClient!=='undefined') ? supabaseClient : null; }

  function schedule(){ if(timer) clearTimeout(timer); timer = setTimeout(flush, 1500); }
  async function flush(){
    timer = null;
    var u = uid(), c = sb(); if(!u || !c) return;
    var keys = Object.keys(pending); if(!keys.length) return;
    var rows = keys.map(function(k){ return { user_id:u, key:k, value:pending[k].v, updated_at:new Date(pending[k].t).toISOString() }; });
    try{
      var r = await c.from('user_kv').upsert(rows, { onConflict:'user_id,key' });
      if(r && r.error){ console.warn('sync push:', r.error.message); schedule(); return; }
      keys.forEach(function(k){ if(pending[k] && rows.some(function(x){return x.key===k;})) delete pending[k]; });
    }catch(e){ console.warn('sync push error', e); }
  }

  // interceptăm scrierile pe cheile urmărite
  Storage.prototype.setItem = function(k,v){
    RAW_SET.call(this,k,v);
    if(this===LS && k==='altdocs') scheduleAlt();
    if(this===LS && KEY_RE.test(k) && okKey(k)){
      var t = Date.now(); setTs(k,t);
      if(String(v).length <= MAX_LEN){ pending[k] = { v:String(v), t:t }; schedule(); }
    }
  };
  Storage.prototype.removeItem = function(k){
    RAW_REM.call(this,k);
    if(this===LS && KEY_RE.test(k)){
      var t = Date.now(); setTs(k,t); pending[k] = { v:null, t:t }; schedule();
    }
  };

  // ── „Alte documente” (poze/PDF-uri): fișierele merg în stocarea privată user-docs, lista (fără fișiere) în user_kv ──
  var altTimer=null, altBusy=false;
  function scheduleAlt(){ if(altTimer) clearTimeout(altTimer); altTimer=setTimeout(altPush,2000); }
  function jget(k,d){ try{ var v=JSON.parse(lget(k)||'null'); return v==null?d:v; }catch(e){ return d; } }
  async function altPush(){
    altTimer=null; var u=uid(), c=sb(); if(!u||!c||altBusy) return; altBusy=true;
    try{
      var list=jget('altdocs',[]), up=jget('aa_alt_up',{}), meta=[], inList={};
      for(var i=0;i<list.length;i++){
        var it=list[i], id=String(it.id), path=u+'/alt_'+id.replace(/[^\w.-]/g,'_');
        inList[id]=1;
        if(!up[id]){
          if(!it.data) continue;
          try{
            var blob=await (await fetch(it.data)).blob();
            var r=await c.storage.from('user-docs').upload(path,blob,{upsert:true,contentType:blob.type||it.type||'application/octet-stream'});
            if(r.error){ console.warn('alt upload:',r.error.message); continue; }
            up[id]=1;
          }catch(e){ console.warn('alt upload error',e); continue; }
        }
        var m={}; Object.keys(it).forEach(function(k){ if(k!=='data') m[k]=it[k]; }); m.f=path; meta.push(m);
      }
      jget('altdocs_meta',[]).forEach(function(pm){ var pid=String(pm.id); if(!inList[pid] && !up[pid]) meta.push(pm); }); // documente încă necoborâte aici: nu le ștergem din cloud
      Object.keys(up).forEach(function(id){ if(!inList[id]){ delete up[id]; try{ c.storage.from('user-docs').remove([u+'/alt_'+id.replace(/[^\w.-]/g,'_')]); }catch(e){} } });
      lset('aa_alt_up',JSON.stringify(up));
      var cur=lget('altdocs_meta'), nv=JSON.stringify(meta);
      if(cur!==nv){ LS.setItem('altdocs_meta',nv); }
    }finally{ altBusy=false; }
  }
  async function altReconcile(){
    var u=uid(), c=sb(); if(!u||!c) return false;
    var meta=jget('altdocs_meta',null); if(!meta||!Array.isArray(meta)) return false;
    var list=jget('altdocs',[]), up=jget('aa_alt_up',{}), changed=false;
    var metaIds={}; meta.forEach(function(m){ metaIds[String(m.id)]=1; });
    var kept=list.filter(function(it){ var id=String(it.id); if(up[id] && !metaIds[id]){ delete up[id]; changed=true; return false; } return true; });
    var have={}; kept.forEach(function(it){ have[String(it.id)]=1; });
    for(var i=0;i<meta.length;i++){
      var m=meta[i], id=String(m.id); if(have[id]) continue;
      try{
        var d=await c.storage.from('user-docs').download(m.f);
        if(d.error||!d.data) continue;
        var url=await new Promise(function(res){ var fr=new FileReader(); fr.onload=function(e){res(e.target.result);}; fr.onerror=function(){res(null);}; fr.readAsDataURL(d.data); });
        if(!url) continue;
        var it={}; Object.keys(m).forEach(function(k){ if(k!=='f') it[k]=m[k]; }); it.data=url;
        kept.push(it); up[id]=1; changed=true;
      }catch(e){ console.warn('alt download',e); }
    }
    if(changed){
      kept.sort(function(a,b){ return (Number(b.id)||0)-(Number(a.id)||0); });
      try{ lset('altdocs',JSON.stringify(kept)); lset('aa_alt_up',JSON.stringify(up)); }catch(e){ return false; }
    }
    return changed;
  }

  // ── Mașini: orice save() local ajunge în cloud, fără să readucă la viață mașinile șterse pe alt dispozitiv ──
  var carsTimer=null, carsBusy=false;
  function scheduleCars(){ if(carsTimer) clearTimeout(carsTimer); carsTimer=setTimeout(carsPush,2500); }
  async function carsPush(){
    carsTimer=null; var u=uid(), c=sb(); if(!u||!c||carsBusy||typeof cars==='undefined'||typeof saveCarToCloud!=='function') return; carsBusy=true;
    try{
      var r=await c.from('cars').select('id'); if(r.error) return;
      var cloudIds={}; (r.data||[]).forEach(function(x){ cloudIds[String(x.id)]=1; });
      var known={}; try{ JSON.parse(lget('aa_cloud_car_ids_'+u)||'[]').forEach(function(i){ known[String(i)]=1; }); }catch(e){}
      var drop=[];
      for(var i=0;i<cars.length;i++){
        var car=cars[i], id=String(car.id);
        if(cloudIds[id]||!known[id]) await saveCarToCloud(car); else if(!car.fleet_id) drop.push(id);
      }
      if(drop.length){
        window.cars = cars = cars.filter(function(x){ return drop.indexOf(String(x.id))<0; });
        try{ lset('autoassist-cars-'+u, JSON.stringify(cars)); }catch(e){}
        refreshUI();
      }
    }catch(e){ console.warn('cars push',e); }
    finally{ carsBusy=false; }
  }
  function hookSave(){
    if(typeof window.save==='function' && !window.save._aaw){
      var o=window.save; var w=function(){ var r=o.apply(this,arguments); try{ scheduleCars(); }catch(e){} return r; }; w._aaw=1; window.save=w;
    }
  }
  setInterval(hookSave, 1500);

  function mergeLists(a,b){
    try{
      var A=JSON.parse(a), B=JSON.parse(b);
      if(!Array.isArray(A)||!Array.isArray(B)) return null;
      var seen={}, out=[];
      A.concat(B).forEach(function(x){ var s=JSON.stringify(x); if(!seen[s]){ seen[s]=1; out.push(x); } });
      return JSON.stringify(out);
    }catch(e){ return null; }
  }

  async function pull(){
    var u = uid(), c = sb(); if(!u || !c || busy) return;
    busy = true;
    try{
      // alt cont pe același browser: nu amestecăm datele
      var owner = lget(OWNER_KEY);
      if(owner && owner !== u){
        allKeys().filter(function(k){ return KEY_RE.test(k); }).forEach(lrem);
        lrem('altdocs'); lrem('aa_alt_up'); lrem(TS_KEY); pending = {};
      }
      lset(OWNER_KEY, u);
      var r = await c.from('user_kv').select('key,value,updated_at').eq('user_id', u);
      if(r.error){ console.warn('sync pull:', r.error.message); return; }
      var cloud = {}; (r.data||[]).forEach(function(x){ cloud[x.key] = x; });
      var t = ts(), changed = false;
      // 1) cloud -> local
      Object.keys(cloud).forEach(function(k){
        if(!KEY_RE.test(k) || !okKey(k)) return;
        var row = cloud[k], ct = Date.parse(row.updated_at) || 0, lt = t[k] || 0, lv = lget(k);
        if(pending[k]) return; // modificare locală încă netrimisă
        if(/^aa_limit_/.test(k)){ var cv=parseInt(row.value)||0, lvv=parseInt(lv)||0; if(cv>lvv){ lset(k,String(cv)); changed=true; } return; }
        if(!lt && lv != null && row.value != null){ // prima sincronizare: unim listele, ca să nu pierdem nimic
          var m = mergeLists(lv, row.value);
          if(m != null){ if(m !== row.value){ lset(k,m); setTs(k,Date.now()); pending[k]={v:m,t:Date.now()}; changed=true; } else { lset(k,m); setTs(k,ct); } return; }
        }
        if(ct > lt){
          if(row.value == null){ if(lv != null){ lrem(k); changed = true; } }
          else if(lv !== row.value){ lset(k,row.value); changed = true; }
          setTs(k, ct);
        }
      });
      // 2) local -> cloud (ce nu există încă în cloud sau e mai nou local)
      allKeys().forEach(function(k){
        if(!KEY_RE.test(k) || !okKey(k)) return;
        var v = lget(k); if(v == null || v.length > MAX_LEN) return;
        var row = cloud[k];
        if(row && /^aa_limit_/.test(k)){ if((parseInt(v)||0) > (parseInt(row.value)||0)) pending[k]={v:v,t:Date.now()}; return; }
        if(!row){ pending[k] = { v:v, t:Date.now() }; setTs(k, pending[k].t); }
        else if((t[k]||0) > (Date.parse(row.updated_at)||0) && !pending[k]){ pending[k] = { v:v, t:t[k] }; }
      });
      if(Object.keys(pending).length) schedule();
      try{ var old=new Date(Date.now()-3*864e5).toISOString(); c.from('user_kv').delete().eq('user_id',u).like('key','aa_limit_%').lt('updated_at',old).then(function(){}); }catch(e){}
      try{ if(await altReconcile()) changed=true; }catch(e){}
      scheduleAlt();
      lastPull = Date.now();
      if(changed) refreshUI();
    }catch(e){ console.warn('sync pull error', e); }
    finally{ busy = false; }
  }

  function refreshUI(){
    try{ if(typeof renderAll==='function') renderAll(); }catch(e){}
    try{ if(typeof renderMntList==='function' && document.getElementById('mnt-panel-istoric')) renderMntList(); }catch(e){}
    try{ if(typeof renderReminderAuto==='function' && document.getElementById('mnt-panel-reminder')) { renderReminderAuto(); if(typeof renderReminderList==='function') renderReminderList(); } }catch(e){}
    try{ if(typeof renderFuelList==='function' && document.getElementById('mnt-panel-combustibil')) renderFuelList(); }catch(e){}
    try{ if(typeof renderChecklist==='function' && document.getElementById('checklist-items')) renderChecklist(); }catch(e){}
    try{ if(typeof renderAltDocs==='function' && document.getElementById('altdoc-list')) renderAltDocs(); }catch(e){}
    try{ if(typeof renderDocCards==='function') renderDocCards(); }catch(e){}
    try{ if(typeof showSeasonalAlert==='function') showSeasonalAlert(); }catch(e){}
    try{ var mp=document.getElementById('sec-masina'); if(mp && mp.classList.contains('active') && typeof renderCarPage==='function' && typeof cars!=='undefined'){ var id=window._currentCarId||localStorage.getItem('aa_last_car_id'); var car=cars.find(function(x){return String(x.id)===String(id);}); if(car) renderCarPage(car); } }catch(e){}
  }

  // sincronizare completă: mașini (loadUserData) + chei locale
  async function fullSync(){
    var u = uid(); if(!u) return;
    try{ if(typeof loadUserData==='function') await loadUserData(u); }catch(e){}
    await pull();
  }
  window.aaSyncNow = fullSync;
  window.aaSyncPull = pull;

  // la fiecare 60 s cât timp aplicația e vizibilă, și imediat la revenire în aplicație
  setInterval(function(){ if(document.visibilityState==='visible' && Date.now()-lastPull > 45000) fullSync(); }, 60000);
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='visible' && Date.now()-lastPull > 15000) fullSync(); });
  window.addEventListener('focus', function(){ if(Date.now()-lastPull > 15000) fullSync(); });
  window.addEventListener('online', function(){ fullSync(); });
  window.addEventListener('pagehide', function(){ try{ flush(); }catch(e){} });

  // prima sincronizare după login / schimbare de cont
  var lastUid = null;
  setInterval(function(){ var u=uid(); if(u && sb() && u!==lastUid){ lastUid=u; pull(); } }, 2000);
})();
