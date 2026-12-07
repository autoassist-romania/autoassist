// partener.js — cont Partener (parcuri auto / dealeri / colaboratori): cerere din aplicație, aprobare manuală pe email.
(function(){
  'use strict';
  var FN='https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/partner-request';
  function $(i){return document.getElementById(i);}
  function note(t,b){ if(typeof showNotification==='function') showNotification(t,b); }
  var ERR={already_partner:'Contul tău este deja Partener.',too_soon:'Ai trimis deja o cerere. Încearcă din nou peste câteva ore.',date_lipsa:'Completează firma și telefonul.',auth:'Autentifică-te mai întâi.'};
  function sync(){
    var u=(typeof currentUser!=='undefined'&&currentUser)?currentUser:null, card=$('aa-partner-card'); if(!card) return;
    var am=(u&&u.app_metadata)||{}, txt=$('aa-partner-txt'), f=$('aa-partner-form'), b=$('aa-partner-btn');
    if(!u){ card.style.display='none'; return; } card.style.display='';
    if(am.partner!==true){ card.style.display='none'; return; }
    if(am.partner===true){ txt.textContent='✅ Contul tău este Partener: mașini și anunțuri de vânzare gratuite, fără limită (anunțurile sunt active 90 de zile și se reactivează gratuit).'; f.style.display='none'; b.style.display='none'; }
    else if(am.partner_pending===true){ txt.textContent='⏳ Cererea ta a fost trimisă și este în verificare. Te anunțăm pe email când este aprobată.'; f.style.display='none'; b.style.display='none'; }
  }
  window.partnerRequest=async function(){
    var f=$('aa-partner-form'), b=$('aa-partner-btn'), m=$('aa-partner-msg');
    if(f.style.display==='none'){ f.style.display='block'; b.textContent='📨 Trimite cererea'; return; }
    var firma=$('aa-pt-firma').value.trim(), tel=$('aa-pt-tel').value.trim();
    if(firma.length<2||tel.length<6){ m.textContent='Completează firma și telefonul.'; return; }
    b.disabled=true; m.textContent='Se trimite…';
    try{
      var r=await fetch(FN,{method:'POST',headers:{'Content-Type':'application/json',Authorization:await aaAuthHeader()},body:JSON.stringify({firma:firma,telefon:tel,oras:$('aa-pt-oras').value.trim(),mesaj:$('aa-pt-msg').value.trim()})});
      var j=await r.json().catch(function(){return {};});
      if(r.ok&&j.ok){ m.textContent='✅ Cerere trimisă. Revenim pe email după verificare.'; if(currentUser){ currentUser.app_metadata=Object.assign({},currentUser.app_metadata,{partner_pending:true}); } sync(); note('🤝 Cerere trimisă','O verificăm și te anunțăm pe email.'); }
      else m.textContent=ERR[j.error]||'Nu am putut trimite cererea. Încearcă din nou.';
    }catch(e){ m.textContent='Eroare de conexiune. Încearcă din nou.'; }
    b.disabled=false;
  };
  [1500,4000,8000].forEach(function(ms){ setTimeout(sync,ms); });
  document.addEventListener('click',function(e){ var t=e.target; if(t&&t.closest&&t.closest('[onclick*="setari"]')) setTimeout(sync,250); });
})();
