// admin-clienti.js — panou admin: Clienți (AA-000123, căutare după email/telefon/nume) + Jurnal emailuri.
// Vizibil doar pentru autoassist.romania@gmail.com. Datele vin prin RPC-urile admin_search_customers / admin_email_log
// (verifică pe server emailul din JWT, deci nimeni altcineva nu poate citi datele).
// Depinde de: core.js (currentUser, supabaseClient).
(function(){
  var ADMIN = 'autoassist.romania@gmail.com';
  var tab = 'clienti';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function fmt(d){ if(!d) return '—'; try{ return new Date(d).toLocaleString('ro-RO',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}); }catch(e){ return esc(d); } }
  function fmtD(d){ if(!d) return '—'; try{ return new Date(d).toLocaleDateString('ro-RO'); }catch(e){ return esc(d); } }

  function build(){
    if($('sec-admin-clienti')) return;
    var main = document.querySelector('main.main'); if(!main) return;
    var s = document.createElement('section'); s.className='sec'; s.id='sec-admin-clienti';
    s.innerHTML =
      '<button class="back-btn" onclick="goTo(\'dashboard\')">← Înapoi</button>'+
      '<div class="topbar"><div><div class="pt">👥 Clienți & Emailuri</div><div class="ps">Clienți, emailuri, conversații și feedback</div></div></div>'+
      '<div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">'+
        '<button class="btn btn-primary btn-sm" id="adm-tab-clienti" onclick="aaAdmTab(\'clienti\')">👥 Clienți</button>'+
        '<button class="btn btn-sm" id="adm-tab-emailuri" style="background:var(--s2);color:var(--t1)" onclick="aaAdmTab(\'emailuri\')">✉️ Emailuri trimise</button>'+
        '<button class="btn btn-sm" id="adm-tab-feedback" style="background:var(--s2);color:var(--t1)" onclick="aaAdmTab(\'feedback\')">⭐ Feedback vânzări</button>'+
        '<button class="btn btn-sm" id="adm-tab-parteneri" style="background:var(--s2);color:var(--t1)" onclick="aaAdmTab(\'parteneri\')">🤝 Parteneri</button>'+
        '<button class="btn btn-sm" id="adm-tab-appfb" style="background:var(--s2);color:var(--t1)" onclick="aaAdmTab(\'appfb\')">📝 Feedback aplicație</button>'+
        '<button class="btn btn-sm" id="adm-tab-conv" style="background:var(--s2);color:var(--t1)" onclick="aaAdmTab(\'conv\')">💬 Conversații</button>'+
      '</div>'+
      '<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:8px;flex-wrap:wrap">'+
        '<input class="fi" id="adm-q" style="flex:1;min-width:220px;margin:0" placeholder="Caută: AA-000123, email, telefon sau nume" onkeydown="if(event.key===\'Enter\')aaAdmLoad()">'+
        '<button class="btn btn-primary btn-sm" onclick="aaAdmLoad()">🔍 Caută</button>'+
      '</div><div id="adm-msg" style="font-size:12px;color:var(--t3);margin-top:8px;min-height:16px"></div></div>'+
      '<div class="card" style="padding:0;overflow:hidden;overflow-x:auto"><div id="adm-out" style="padding:12px"></div></div>'+
      '<div class="mo" id="mo-adm-mail"><div class="md" style="max-width:720px"><div class="md-handle"></div>'+
        '<div class="md-h"><div class="md-t">✉️ Email trimis</div><div class="md-x" onclick="closeM(\'adm-mail\')">✕</div></div>'+
        '<div id="adm-mail-meta" style="font-size:12px;color:var(--t2);line-height:1.7;margin-bottom:10px"></div>'+
        '<iframe id="adm-mail-frame" sandbox="" style="width:100%;height:420px;border:1px solid var(--b1);border-radius:10px;background:#fff"></iframe>'+
      '</div></div>';
    main.appendChild(s);
  }

  function addNav(){
    if($('nav-admin-clienti')) return;
    var nav = document.querySelector('aside.sidebar nav.nav'); if(!nav) return;
    var d = document.createElement('div'); d.className='ni'; d.id='nav-admin-clienti';
    d.innerHTML='<span class="ni-i">👥</span>Clienți & Emailuri';
    d.onclick=function(){ aaAdmOpen(); };
    nav.appendChild(d);
    // și în meniul „Mai mult” de pe telefon
    var grid = document.querySelector('#msheet .mgrid');
    if(grid && !$('mitem-admin-clienti')){
      var m=document.createElement('div'); m.className='mitem'; m.id='mitem-admin-clienti';
      m.innerHTML='<div class="mi-i">👥</div><div class="mi-l">Clienți</div>';
      m.onclick=function(){ if(typeof closeMD==='function') closeMD(); aaAdmOpen(); };
      grid.appendChild(m);
    }
  }

  window.aaAdmOpen = function(){
    build();
    document.querySelectorAll('.sec.active').forEach(function(x){ x.classList.remove('active'); });
    var s=$('sec-admin-clienti'); if(s) s.classList.add('active');
    window.scrollTo(0,0);
    aaAdmLoad();
  };

  window.aaAdmTab = function(t){
    tab = t;
    ['clienti','emailuri','feedback','parteneri','appfb','conv'].forEach(function(k){
      var b=$('adm-tab-'+k); if(!b) return;
      b.className = t===k ? 'btn btn-primary btn-sm' : 'btn btn-sm'; b.style.background = t===k ? '' : 'var(--s2)'; b.style.color = t===k ? '' : 'var(--t1)';
    });
    var q=$('adm-q'); if(q) q.value=''; if(q) q.placeholder = t==='appfb' ? 'Filtrează: email sau cuvânt din mesaj' : t==='conv' ? 'Caută în conversații: email, subiect sau cuvânt' : t==='clienti' ? 'Caută: AA-000123, email, telefon sau nume' : (t==='parteneri' ? 'Email-ul contului creat de partener (ex: parc@gmail.com)' : t==='feedback' ? 'Filtrează: email, marcă, model sau cuvânt din comentariu' : 'Filtrează: email destinatar, subiect, tip sau AA-000123');
    aaAdmLoad();
  };

  window.aaPartnerSet = async function(on){
    var em=(($('adm-q')||{}).value||'').trim().toLowerCase(), msg=$('adm-msg');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ msg.textContent='Scrie un email valid în câmpul de sus.'; return; }
    msg.textContent='Se activează…';
    var r=await supabaseClient.rpc('admin_set_partner',{p_email:em,p_on:!!on});
    if(r.error||!r.data||!r.data.ok){ msg.textContent = (r.data&&r.data.error==='not_found') ? 'Nu există cont cu emailul „'+em+'”. Rugați partenerul să-și creeze întâi cont gratuit.' : 'Eroare: '+((r.error&&r.error.message)||'necunoscută'); return; }
    var q=$('adm-q'); if(q) q.value='';
    var mailOk=null;
    if(on){
      try{
        var nr=await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/partner-request?notify=1',{method:'POST',headers:{'Content-Type':'application/json',Authorization:await aaAuthHeader()},body:JSON.stringify({email:em})});
        mailOk=nr.ok;
      }catch(e){ mailOk=false; }
    }
    await aaAdmLoad();
    msg.textContent = on ? '✅ '+em+' este acum Partener. '+(mailOk?'Email de confirmare trimis automat (îl vezi în „Emailuri trimise”).':'⚠️ Contul e activ, dar emailul NU s-a trimis — anunță-l tu.') : 'Dezactivat: '+em;
  };
  window.aaPartnerEdit = function(i){
    var x=(window._aaPl||[])[i]; if(!x) return; var f=$('aa-pform'); if(!f) return;
    var ST=[['activ','Activ'],['contactat','Contactat'],['raspuns','A răspuns'],['contract','Contract semnat'],['reclama','Reclamă la sediu'],['dezactivat','Dezactivat']];
    var inp=function(id,l,v,ph){ return '<label style="font-size:12px;color:var(--t3)">'+l+'<input id="pf-'+id+'" class="fi" style="width:100%" value="'+esc(v||'')+'" placeholder="'+(ph||'')+'"></label>'; };
    var d = x.expires_at ? new Date(x.expires_at).toISOString().slice(0,10) : '';
    f.innerHTML='<div style="border:1px solid var(--gold);border-radius:10px;padding:12px;margin-bottom:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px">'+
      '<div style="grid-column:1/-1;font-weight:700">'+esc(x.email)+'</div>'+
      inp('firma','Nume parc / firmă',x.firma)+inp('oras','Oraș',x.oras)+inp('tiktok','TikTok / site',x.tiktok,'@cont')+inp('contact','Telefon / persoană contact',x.contact)+
      '<label style="font-size:12px;color:var(--t3)">Status<select id="pf-status" class="fi" style="width:100%">'+ST.map(function(s){return '<option value="'+s[0]+'"'+(x.status===s[0]?' selected':'')+'>'+s[1]+'</option>';}).join('')+'</select></label>'+
      '<label style="font-size:12px;color:var(--t3)">Expiră pe<input id="pf-exp" type="date" class="fi" style="width:100%" value="'+d+'"></label>'+
      '<label style="font-size:12px;color:var(--t3);grid-column:1/-1">Notițe<textarea id="pf-note" class="fi" style="width:100%" rows="2">'+esc(x.note||'')+'</textarea></label>'+
      '<div style="grid-column:1/-1"><button class="btn btn-gold btn-sm" onclick="aaPartnerSave(\''+esc(x.email)+'\')">Salvează</button> <button class="btn btn-sm" onclick="document.getElementById(\'aa-pform\').innerHTML=\'\'">Anulează</button></div></div>';
    f.scrollIntoView({behavior:'smooth',block:'start'});
  };
  window.aaPartnerSave = async function(em){
    var g=function(k){ var e=$('pf-'+k); return e?e.value:''; }, msg=$('adm-msg');
    var r=await supabaseClient.rpc('admin_partner_save',{p_email:em,p_firma:g('firma'),p_oras:g('oras'),p_tiktok:g('tiktok'),p_contact:g('contact'),p_status:g('status'),p_note:g('note'),p_expires:g('exp')||null});
    if(r.error||!r.data||!r.data.ok){ msg.textContent='Eroare la salvare: '+((r.error&&r.error.message)||'necunoscută'); return; }
    await aaAdmLoad(); $('adm-msg').textContent='✅ Salvat: '+em;
  };
  window.aaPartnerAds = async function(em){
    var old=document.getElementById('aa-pads'); if(old) old.remove();
    var ov=document.createElement('div'); ov.id='aa-pads';
    ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow:auto';
    ov.onclick=function(e){ if(e.target===ov) ov.remove(); };
    ov.innerHTML='<div style="background:var(--s1,#14161c);border:1px solid var(--b2);border-radius:14px;max-width:640px;width:100%;padding:16px"><div style="padding:20px;text-align:center;color:var(--t3)">Se încarcă…</div></div>';
    document.body.appendChild(ov);
    var box=ov.firstChild;
    var r=await supabaseClient.rpc('admin_partner_listings',{p_email:em});
    if(r.error){ box.innerHTML='<div style="color:var(--red);padding:12px">Eroare: '+esc(r.error.message)+'</div><button class="btn btn-sm" onclick="document.getElementById(\'aa-pads\').remove()">Închide</button>'; return; }
    var rows=r.data||[], ex=rows.filter(function(a){return a.expired;}), ac=rows.filter(function(a){return !a.expired;});
    var t=function(a){ return esc(((a.brand||'')+' '+(a.model||'')).trim()||'Anunț')+' '+(a.year?esc(a.year):'')+(a.pret?' · '+Number(a.pret).toLocaleString('ro-RO')+' €':'')+(a.plate?'<div style="font-size:11px;color:var(--t3)">'+esc(a.plate)+'</div>':''); };
    var h='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b>Anunțurile lui '+esc(em)+'</b><button class="btn btn-sm" onclick="document.getElementById(\'aa-pads\').remove()">✕</button></div>';
    h+='<div style="font-size:12px;font-weight:700;color:var(--red);margin:6px 0">Expirate ('+ex.length+')</div>';
    if(ex.length>1) h+='<div style="margin-bottom:8px"><button class="btn btn-gold btn-sm" onclick="aaPartnerReact(\''+ex.map(function(a){return a.id;}).join(',')+'\',\''+esc(em)+'\')">Activează toate ('+ex.length+')</button></div>';
    h+= ex.length ? ex.map(function(a){ return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--b2)"><div>'+t(a)+'<div style="font-size:11px;color:var(--t3)">'+(a.expires_at?'expirat '+fmtD(a.expires_at):'în așteptare')+'</div></div><button class="btn btn-gold btn-sm" onclick="aaPartnerReact(\''+a.id+'\',\''+esc(em)+'\')">Activează</button></div>'; }).join('') : '<div style="color:var(--t3);font-size:13px;padding:4px 0">Niciun anunț expirat.</div>';
    h+='<div style="font-size:12px;font-weight:700;color:#4ade80;margin:14px 0 6px">Active ('+ac.length+')</div>';
    h+= ac.length ? ac.map(function(a){ var d=a.days_left; return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--b2)"><div>'+t(a)+'</div><div style="font-weight:700;white-space:nowrap;color:'+(d!==null&&d<=14?'#f0b429':'var(--t1)')+'">'+(d===null?'—':d+' zile')+'</div></div>'; }).join('') : '<div style="color:var(--t3);font-size:13px;padding:4px 0">Niciun anunț activ.</div>';
    box.innerHTML=h;
  };
  window.aaPartnerReact = async function(ids,em){
    var list=String(ids).split(','), bad=0;
    for(var i=0;i<list.length;i++){ var r=await supabaseClient.rpc('admin_reactivate_listing',{p_id:list[i]}); if(r.error||!r.data||!r.data.ok) bad++; }
    try{ await aaAdmLoad(); }catch(e){}
    await aaPartnerAds(em);
    var m=$('adm-msg'); if(m) m.textContent = bad ? '⚠️ '+bad+' anunțuri nu s-au putut activa.' : '✅ Activat pentru încă 90 de zile.';
  };
  window.aaPartnerOff = async function(em){
    if(!confirm('Dezactivezi contul Partener pentru '+em+'?')) return;
    var q=$('adm-q'); if(q) q.value=em; await aaPartnerSet(false);
  };

  var _mails = [];
  window.aaAdmLoad = async function(){
    var out=$('adm-out'), msg=$('adm-msg'); if(!out) return;
    var q = ($('adm-q')||{}).value || '';
    msg.textContent='Se încarcă…'; out.innerHTML='';
    try{
      if(tab==='clienti'){
        var r = await supabaseClient.rpc('admin_search_customers',{q:q.trim(),lim:100});
        if(r.error) throw r.error;
        var rows=r.data||[];
        msg.textContent = rows.length+' clienți'+(q?' pentru „'+q+'”':'');
        if(!rows.length){ out.innerHTML='<div style="padding:16px;color:var(--t3)">Niciun client găsit.</div>'; return; }
        var h='<table class="tbl"><thead><tr><th>Nr. client</th><th>Nume</th><th>Email</th><th>Telefon</th><th>Plan</th><th>Premium până</th><th>Înregistrat</th><th>Ultima activitate</th><th></th></tr></thead><tbody>';
        rows.forEach(function(c){
          var prem = c.plan && c.plan!=='free';
          h+='<tr><td style="font-family:\'JetBrains Mono\';font-weight:700;color:var(--gold)">'+esc(c.customer_code)+'</td>'+
             '<td>'+esc(c.full_name||'—')+'</td><td>'+esc(c.email||'—')+'</td><td>'+esc(c.telefon||'—')+'</td>'+
             '<td>'+(prem?'<span style="color:var(--gold);font-weight:700">👑 '+esc(c.plan)+'</span>':'gratuit')+'</td>'+
             '<td>'+fmtD(c.premium_until)+'</td><td>'+fmtD(c.registered_at)+'</td><td>'+fmt(c.last_active)+'</td><td><button class="btn btn-sm" onclick="aaDiag(\''+esc(c.email)+'\')">🩺 Diagnostic</button></td></tr>';
        });
        out.innerHTML=h+'</tbody></table>';
      } else if(tab==='parteneri'){
        var rp = await supabaseClient.rpc('admin_partners_list');
        if(rp.error) throw rp.error;
        var pl=rp.data||[];
        msg.textContent = 'Scrie emailul din câmpul de sus și apasă „Activează Partener” (contul trebuie creat deja de partener, gratuit). '+pl.length+' parteneri activi.';
        window._aaPl = pl;
        var hp='<div style="padding:4px 0 12px"><button class="btn btn-gold btn-sm" onclick="aaPartnerSet(true)">✅ Activează Partener</button></div><div id="aa-pform"></div>';
        if(!pl.length){ out.innerHTML=hp+'<div style="padding:8px 0;color:var(--t3)">Niciun partener încă.</div>'; return; }
        var ST={activ:'🟢 Activ',contactat:'📨 Contactat',raspuns:'💬 A răspuns',contract:'📄 Contract semnat',reclama:'🪧 Reclamă la sediu',dezactivat:'⚪ Dezactivat'};
        var now=Date.now();
        hp+='<table class="tbl"><thead><tr><th>Parc / Nume</th><th>Oraș</th><th>Email</th><th>Status</th><th>Activat</th><th>Expiră</th><th>Anunțuri</th><th></th></tr></thead><tbody>';
        pl.forEach(function(x,i){
          var exp = x.expires_at ? new Date(x.expires_at).getTime() : 0, left = exp ? Math.ceil((exp-now)/86400000) : null;
          var ex = !exp ? '—' : (left<0 ? '<span style="color:var(--red);font-weight:700">expirat ('+fmtD(x.expires_at)+')</span>' : (left<=30 ? '<span style="color:#f0b429;font-weight:700">'+fmtD(x.expires_at)+' ('+left+' zile)</span>' : fmtD(x.expires_at)));
          hp+='<tr><td><b>'+esc(x.firma||x.full_name||'—')+'</b>'+(x.tiktok?'<div style="font-size:11px;color:var(--t3)">'+esc(x.tiktok)+'</div>':'')+(x.note?'<div style="font-size:11px;color:var(--t3)">'+esc(x.note)+'</div>':'')+'</td><td>'+esc(x.oras||'—')+'</td><td>'+esc(x.email)+'<div style="font-size:11px;color:var(--t3)">'+esc(x.contact||'')+'</div></td>'+
             '<td>'+(x.is_partner?'':'<span style="color:var(--t3)">(cont fără Partener) </span>')+esc(ST[x.status]||x.status||'—')+'</td><td>'+fmtD(x.activated_at)+'</td><td>'+ex+'</td><td style="text-align:center">'+(x.listings_active||0)+'</td>'+
             '<td style="white-space:nowrap"><button class="btn btn-gold btn-sm" onclick="aaPartnerAds(\''+esc(x.email)+'\')">📋 Anunțuri</button> <button class="btn btn-sm" onclick="aaPartnerEdit('+i+')">Editează</button> '+(x.is_partner?'<button class="btn btn-sm" style="color:var(--red)" onclick="aaPartnerOff(\''+esc(x.email)+'\')">Dezactivează</button>':'')+'</td></tr>';
        });
        out.innerHTML=hp+'</tbody></table>';
      } else if(tab==='appfb'){
        var ra = await supabaseClient.rpc('admin_feedback_list',{lim:500});
        if(ra.error) throw ra.error;
        var qa=q.trim().toLowerCase(), af=(ra.data||[]).filter(function(f){ return !qa || [f.email,f.message,f.summary,f.category].join(' ').toLowerCase().indexOf(qa)>=0; });
        var open=af.filter(function(f){ return f.escalated && !f.resolved_at; }).length;
        msg.textContent = af.length+' păreri · '+open+' de rezolvat';
        if(!af.length){ out.innerHTML='<div style="padding:16px;color:var(--t3)">Niciun feedback încă.</div>'; return; }
        out.innerHTML = af.map(function(f){
          var bad = f.escalated && !f.resolved_at;
          return '<div style="border:1px solid '+(bad?'var(--red)':'var(--b1)')+';border-radius:10px;padding:12px;margin-bottom:10px;font-size:13px;line-height:1.6">'+
            '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>'+esc(f.email||'—')+'</b><span style="color:var(--t3)">'+fmt(f.created_at)+'</span></div>'+
            '<div style="color:#f0b429">'+'★'.repeat(f.rating||0)+'<span style="color:var(--t3)">'+'★'.repeat(5-(f.rating||0))+' '+esc(f.category||'')+(f.page?' · '+esc(f.page):'')+'</span></div>'+
            (f.message?'<div style="white-space:pre-wrap">'+esc(f.message)+'</div>':'')+
            '<div style="color:var(--t3)">Agent: '+esc(f.reply||'—')+'</div>'+
            '<button class="btn btn-sm" style="margin-top:8px;margin-right:6px" onclick="aaDiag(\''+esc(f.email||'')+'\')">🩺 Diagnostic</button>'+(bad?'<button class="btn btn-sm btn-primary" style="margin-top:8px" onclick="aaFbDone('+Number(f.id)+')">✓ Rezolvat</button>':(f.resolved_at?'<div style="color:var(--green)">✓ rezolvat '+fmtD(f.resolved_at)+'</div>':''))+
          '</div>';
        }).join('');
      } else if(tab==='conv'){
        var rc = await supabaseClient.rpc('admin_conversations',{q:q.trim(),lim:100});
        if(rc.error) throw rc.error;
        var cv=rc.data||[];
        msg.textContent = cv.length+' conversații (apasă pe una ca s-o deschizi)';
        if(!cv.length){ out.innerHTML='<div style="padding:16px;color:var(--t3)">Nicio conversație încă.</div>'; return; }
        var WHO={user:'Client',assistant:'Agent',draft:'Agent (propunere netrimisă)'};
        out.innerHTML = cv.map(function(c){
          var body=(c.messages||[]).map(function(m){
            return '<div style="margin-top:8px;padding:10px;border-radius:8px;background:'+(m.role==='user'?'var(--s2)':'rgba(79,125,255,0.12)')+'"><div style="font-size:11px;color:var(--t3)">'+(WHO[m.role]||esc(m.role))+'</div><div style="white-space:pre-wrap">'+esc(m.content)+'</div></div>';
          }).join('');
          return '<details style="border:1px solid var(--b1);border-radius:10px;padding:10px 12px;margin-bottom:8px;font-size:13px"><summary style="cursor:pointer">'+
            (c.kind==='email'?'✉️ ':'💬 ')+(c.escalated?'🔴 ':'')+'<b>'+esc(c.who)+'</b> <span style="color:var(--t3)">'+fmt(c.at)+'</span><div style="color:var(--t2)">'+esc(c.title)+'</div></summary>'+body+'</details>';
        }).join('');
      } else if(tab==='feedback'){
        var r3 = await supabaseClient.rpc('admin_listing_feedback',{lim:500});
        if(r3.error) throw r3.error;
        var all=r3.data||[], ql=q.trim().toLowerCase();
        var fr = ql ? all.filter(function(f){ return [f.email,f.brand,f.model,f.comment,f.customer_code].join(' ').toLowerCase().indexOf(ql)>=0; }) : all;
        var OUT={vandut_autoassist:'✅ Vândută prin AutoAssist',vandut_altundeva:'🤝 Vândută în altă parte',nevandut:'↩️ Nevândută'};
        var rated=fr.filter(function(f){return f.rating;}), avg=rated.length?(rated.reduce(function(s,f){return s+f.rating;},0)/rated.length):0;
        var sold=fr.filter(function(f){return f.outcome==='vandut_autoassist';}).length;
        var dist=[5,4,3,2,1].map(function(n){ var c=rated.filter(function(f){return f.rating===n;}).length; var w=rated.length?Math.round(c*100/rated.length):0; return '<div style="display:flex;align-items:center;gap:8px;font-size:12px"><span style="width:26px">'+n+' ★</span><div style="flex:1;height:8px;background:var(--s2);border-radius:6px;overflow:hidden"><div style="width:'+w+'%;height:100%;background:#f0b429"></div></div><span style="width:26px;text-align:right;color:var(--t3)">'+c+'</span></div>'; }).join('');
        msg.textContent = fr.length+' răspunsuri'+(ql?' pentru „'+q+'”':'');
        if(!fr.length){ out.innerHTML='<div style="padding:16px;color:var(--t3)">Niciun feedback încă. Apare când un utilizator își șterge un anunț.</div>'; return; }
        var h3='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:14px">'+
          '<div class="stat"><div class="sl">Răspunsuri</div><div class="sv">'+fr.length+'</div></div>'+
          '<div class="stat"><div class="sl">Rating mediu</div><div class="sv" style="color:#f0b429">'+(rated.length?avg.toFixed(1)+' ★':'—')+'</div><div class="sm">'+rated.length+' evaluări</div></div>'+
          '<div class="stat"><div class="sl">Vândute prin AutoAssist</div><div class="sv" style="color:var(--green)">'+sold+'</div><div class="sm">'+Math.round(sold*100/fr.length)+'% din răspunsuri</div></div>'+
          '<div class="stat" style="display:flex;flex-direction:column;gap:3px;justify-content:center">'+dist+'</div></div>';
        h3+='<table class="tbl"><thead><tr><th>Data</th><th>Client</th><th>Mașină</th><th>Preț</th><th>Zile active</th><th>Rezultat</th><th>Rating</th><th>Părere</th></tr></thead><tbody>';
        fr.forEach(function(f){
          h3+='<tr><td>'+fmt(f.created_at)+'</td><td>'+esc(f.email||'—')+(f.customer_code?'<br><span style="font-family:\'JetBrains Mono\';color:var(--gold);font-size:11px">'+esc(f.customer_code)+'</span>':'')+'</td>'+
             '<td>'+esc(((f.brand||'')+' '+(f.model||'')+' '+(f.year||'')).trim()||'—')+'</td><td>'+(f.pret?esc(Number(f.pret).toLocaleString('ro-RO'))+' EUR':'—')+'</td><td>'+(f.zile_active!=null?esc(f.zile_active):'—')+'</td>'+
             '<td>'+esc(OUT[f.outcome]||f.outcome)+'</td><td style="color:#f0b429;white-space:nowrap">'+(f.rating?'★'.repeat(f.rating)+'<span style="color:var(--t3)">'+'★'.repeat(5-f.rating)+'</span>':'—')+'</td>'+
             '<td style="min-width:220px;white-space:normal">'+esc(f.comment||'')+'</td></tr>';
        });
        out.innerHTML=h3+'</tbody></table>';
      } else {
        var r2 = await supabaseClient.rpc('admin_email_log',{q:q.trim(),lim:100});
        if(r2.error) throw r2.error;
        _mails=r2.data||[];
        msg.textContent = _mails.length+' emailuri'+(q?' pentru „'+q+'”':'')+' (cele mai recente primele)';
        if(!_mails.length){ out.innerHTML='<div style="padding:16px;color:var(--t3)">Niciun email în jurnal.</div>'; return; }
        var h2='<table class="tbl"><thead><tr><th>Data</th><th>Tip</th><th>Către</th><th>Client</th><th>Subiect</th><th>Status</th></tr></thead><tbody>';
        _mails.forEach(function(m,i){
          var ok = m.status==='sent';
          h2+='<tr style="cursor:pointer" onclick="aaAdmMail('+i+')"><td>'+fmt(m.created_at)+'</td>'+
              '<td><span style="font-size:11px;color:var(--t3)">'+esc(m.source)+'</span><br>'+esc(m.kind)+'</td>'+
              '<td>'+esc(m.to_email)+'</td><td style="font-family:\'JetBrains Mono\';color:var(--gold)">'+esc(m.customer_code||'—')+'</td>'+
              '<td>'+esc(m.subject)+'</td>'+
              '<td>'+(ok?'<span style="color:var(--green);font-weight:700">✓ trimis</span>':'<span style="color:var(--red);font-weight:700" title="'+esc(m.error||'')+'">✗ eșuat</span>')+'</td></tr>';
        });
        out.innerHTML=h2+'</tbody></table>';
      }
    }catch(e){
      msg.textContent='';
      out.innerHTML='<div style="padding:16px;color:var(--red)">Eroare: '+esc((e&&e.message)||e)+'</div>';
    }
  };


  window.aaDiag = async function(email){
    if(!email) return;
    var old=document.getElementById('aa-diag'); if(old) old.remove();
    var box=document.createElement('div'); box.id='aa-diag';
    box.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:14px';
    box.onclick=function(e){ if(e.target===box) box.remove(); };
    box.innerHTML='<div style="background:var(--s1,#14161c);color:var(--t1,#eee);border:1px solid var(--b1,#333);border-radius:14px;max-width:640px;width:100%;max-height:88vh;overflow:auto;padding:18px;font-size:13px;line-height:1.6"><div id="aa-diag-b">Se încarcă…</div><button class="btn btn-sm" style="margin-top:12px" onclick="document.getElementById(\'aa-diag\').remove()">Închide</button></div>';
    document.body.appendChild(box);
    var b=document.getElementById('aa-diag-b');
    try{
      var r=await supabaseClient.rpc('admin_diagnose',{p_email:email}); if(r.error) throw r.error;
      var d=r.data||{}; if(!d.found){ b.innerHTML='Nu există cont cu emailul <b>'+esc(email)+'</b>.'; return; }
      var row=function(k,v){ return v||v===0?'<div><span style="color:var(--t3)">'+k+':</span> '+esc(v)+'</div>':''; };
      var h='<h3 style="margin:0 0 8px">🩺 '+esc(d.nume||d.email)+'</h3>'+row('Email',d.email)+row('Telefon',d.telefon)+row('Localitate',d.localitate)+row('Plan',d.plan||'gratuit')+row('Cont creat',fmt(d.created_at))+row('Ultima autentificare',fmt(d.last_sign_in_at))+row('Mesaje AI azi',d.mesaje_ai_azi)+row('Notificări push (dispozitive)',d.notificari_push)+row('Documente încărcate',d.documente_incarcate);
      var m=d.masini||[]; h+='<h4 style="margin:12px 0 4px">Mașini în garaj ('+m.length+')</h4>'+(m.length?m.map(function(c){ return '<div>• '+esc([c.plate,c.brand,c.model,c.year].filter(Boolean).join(' '))+(c.km?' · '+esc(c.km)+' km':'')+'</div>'; }).join(''):'<div style="color:var(--red)">Garaj gol în baza de date — dacă clientul zice că are mașini, nu s-au salvat.</div>');
      var e=d.erori||[]; h+='<h4 style="margin:12px 0 4px">Erori din aplicație ('+e.length+')</h4>'+(e.length?e.map(function(x){ return '<div style="border-top:1px solid var(--b1,#333);padding:4px 0"><span style="color:var(--t3)">'+fmt(x.created_at)+' · '+esc(x.page||'')+' · '+esc(x.src||'')+'</span><br>'+esc(x.msg)+'<br><span style="color:var(--t3);font-size:11px">'+esc(x.ua||'')+'</span></div>'; }).join(''):'<div style="color:var(--t3)">Nicio eroare înregistrată (înregistrăm doar de la această versiune încolo).</div>');
      var f=d.feedback||[]; if(f.length) h+='<h4 style="margin:12px 0 4px">Feedback</h4>'+f.map(function(x){ return '<div>'+fmt(x.created_at)+' · '+x.rating+'★ · '+esc(x.message||'')+'</div>'; }).join('');
      b.innerHTML=h;
    }catch(err){ b.innerHTML='Eroare: '+esc(err.message||err); }
  };
  window.aaFbDone = async function(id){
    var r = await supabaseClient.rpc('admin_feedback_resolve',{p_id:id});
    if(r.error){ $('adm-msg').textContent='Eroare: '+r.error.message; return; }
    aaAdmLoad();
  };

  window.aaAdmMail = function(i){
    var m=_mails[i]; if(!m) return;
    $('adm-mail-meta').innerHTML =
      '<strong>Subiect:</strong> '+esc(m.subject)+'<br><strong>Către:</strong> '+esc(m.to_email)+
      (m.customer_code?' ('+esc(m.customer_code)+')':'')+'<br><strong>Trimis:</strong> '+fmt(m.created_at)+
      ' · '+esc(m.source)+' / '+esc(m.kind)+'<br><strong>Status:</strong> '+esc(m.status)+
      (m.provider_id?' · ID Resend: '+esc(m.provider_id):'')+(m.error?'<br><span style="color:var(--red)">'+esc(m.error)+'</span>':'');
    $('adm-mail-frame').srcdoc = m.body_html || '<p style="font-family:sans-serif;color:#666">(fără conținut salvat)</p>';
    if(typeof openM==='function') openM('adm-mail');
  };

  var tries=0, t=setInterval(function(){
    tries++; if(tries>150){ clearInterval(t); return; }
    if(typeof currentUser==='undefined' || !currentUser) return;
    clearInterval(t);
    if((currentUser.email||'').toLowerCase()!==ADMIN) return;
    addNav(); build();
  }, 1000);
})();
