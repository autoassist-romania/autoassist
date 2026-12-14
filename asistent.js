// ═══ ASISTENTA ═══
function sunF(nr){window.open('tel:'+nr.replace(/\s/g,''));}
function solAst(){
  const loc=document.getElementById('loc-in').value.trim();
  const tel=document.getElementById('ast-tel').value.trim();
  const def=document.querySelector('input[name="def"]:checked');
  if(!loc){showNotification('⚠️ Locație lipsă','Introdu locația ta exactă!');return;}
  if(!def){showNotification('⚠️ Selectează problema','Alege tipul de defecțiune!');return;}
  const tip=def.value;
  const urgente=['accident','incendiu','frane'];
  const isUrg=urgente.includes(tip);
  if(isUrg){
    const ok=confirm('?? URGENȚĂ — '+tip.toUpperCase()+'\n?? Locație: '+loc+'\n\nSunăm acum la 112?\nApasă OK pentru a forma 112!');
    if(ok) window.open('tel:112');
  } else {
    showNotification('✅ Solicitare trimisă!','Firmele din zona ta au primit solicitarea. Te contactează în câteva minute!');
    document.getElementById('ast-result').innerHTML='<div style="padding:16px;background:rgba(0,232,154,0.1);border:1px solid rgba(0,232,154,0.3);border-radius:var(--rs);margin-top:12px"><div style="font-weight:800;color:var(--green);margin-bottom:8px">✅ Solicitare trimisă cu succes!</div><div style="font-size:12px;color:var(--t2);line-height:1.7">?? Locație: <strong>'+loc+'</strong><br>?? Problemă: <strong>'+tip+'</strong><br>⏱️ Timp estimat răspuns: <strong>15-30 minute</strong><br>Firmele disponibile te contactează la numărul introdus.</div></div>';
    if(tel){const smsUrl='sms:+40722111222?body='+encodeURIComponent('Solicitare asistenta: '+tip+' la '+loc+'. Tel: '+tel);window.open(smsUrl);}
  }
}

function confAst(){
  showNotification('✅ Mulțumim!','Bucuros că am putut ajuta! AutoAssist îți urește drum bun!');
  const el=document.getElementById('ast-result');
  if(el) el.innerHTML='<div style="padding:16px;background:rgba(0,232,154,0.1);border:1px solid rgba(0,232,154,0.3);border-radius:var(--rs);margin-top:12px"><div style="font-weight:800;color:var(--green)">✅ Problema rezolvată!</div><div style="font-size:12px;color:var(--t2);margin-top:6px">Bucuros că te-am putut ajuta. Notează firma care te-a ajutat cu o recenzie!</div></div>';
}

// ═══ CLAUDE API AGENTS ═══
// Formatare sigură pentru răspunsurile agenților: escapează HTML, **text** → îngroșat, liste cu "- "
function aaFmtMsg(t){
  t=String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  t=t.replace(/\*\*([^*\n]+?)\*\*/g,'<strong>$1</strong>');
  t=t.replace(/^[ \t]*[-*] +/gm,'• ');
  return t.split('\n').join('<br>');
}
async function loadAgentHistory(agent, returnHTML=false) {
  let histData = [];
  
  if(supabaseClient && currentUser) {
    try {
      const { data, error } = await supabaseClient
        .from('chat_history')
        .select('*')
        .eq('user_id', currentUser.id)
        .eq('agent', agent)
        .order('created_at', { ascending: false })
        .limit(30);
      if(!error && data && data.length > 0) {
        data.reverse(); // ultimele 30 de mesaje, în ordine cronologică
        histData = data;
        chatHistory = data.map(m => ({ role: m.role, content: m.content }));
      }
    } catch(e) {}
  }
  
  // Fallback localStorage
  if(histData.length === 0) {
    const localHist = JSON.parse(localStorage.getItem('chat_' + agent) || '[]');
    if(localHist.length > 0) {
      histData = localHist;
      chatHistory = localHist.map(m => ({ role: m.role, content: m.content }));
    }
  }
  
  const html = histData.length > 0 ? histData.map(m => {
    if(m.role === 'user') {
      return `<div class="msg user"><div class="mav user">👤</div><div class="mb"><div class="mn" style="text-align:right">Tu</div><div class="mbu">${aaFmtMsg(m.content)}</div></div></div>`;
    } else {
      const fmt = aaFmtMsg(m.content);
      return `<div class="msg ai"><div class="mav ai">${AGENT_ICONS[curAgent]||"🤖"}</div><div class="mb"><div class="mn">${AGENT_NAMES[agent]}</div><div class="mbu">${fmt}</div></div></div>`;
    }
  }).join('') : '';
  
  if(!returnHTML) {
    // Update chat UI directly
    const msgs = document.getElementById('chat-msgs');
    if(msgs && html) {
      const welcome = msgs.querySelector('.msg.ai');
      if(welcome) welcome.insertAdjacentHTML('afterend', html);
      msgs.scrollTop = msgs.scrollHeight;
    }
  }
  
  return html;
}

function addScrollBtn(msgs) {
  const btn = document.getElementById('scroll-down-btn');
  if(!btn) return;
  const update = () => {
    const atBottom = msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 60;
    btn.style.display = atBottom ? 'none' : 'flex';
  };
  msgs.addEventListener('scroll', update);
  setTimeout(update, 100);
}

function newConversation() {
  const agent = curAgent;
  // Arhivez conversația curentă înainte să o șterg
  const existing = JSON.parse(localStorage.getItem('chat_' + agent) || '[]');
  if(existing.length > 0) {
    const arhiva = JSON.parse(localStorage.getItem('chat_arhiva_' + agent) || '[]');
    arhiva.unshift({
      data: new Date().toLocaleString('ro-RO'),
      ts: Date.now(),
      mesaje: existing
    });
    // Păstrăm maxim 10 conversații arhivate
    if(arhiva.length > 10) arhiva.splice(10);
    localStorage.setItem('chat_arhiva_' + agent, JSON.stringify(arhiva));
  }
  // Acum șterg conversația curentă
  chatHistory = [];
  localStorage.removeItem('chat_' + agent);
  // În Supabase marcăm cu session_id nou, nu ștergem
  const msgs = document.getElementById('chat-msgs');
  msgs.innerHTML = `<div class="msg ai"><div class="mav ai">${AGENT_ICONS[curAgent]||"🤖"}</div><div class="mb"><div class="mn">${AGENT_NAMES[agent]}</div><div class="mbu">Conversație nouă pornită! Cu ce te pot ajuta? 🚀</div></div></div>`;
  showNotification('✅ Conversație nouă','Conversația anterioară a fost salvată în istoric.');
}

function showConvHistory() {
  const agents = {manager:'🧠 Manager',auto:'🚗 Auto & Service',documente:'📄 Documente',juridic:'⚖️ Juridic',vanzare:'💰 Vânzare',itp:'🔬 ITP & Service'};
  const body = document.getElementById('conv-history-body');
  if(!body) return;
  let html = '';
  let hasAny = false;
  Object.entries(agents).forEach(([key, label]) => {
    const hist = JSON.parse(localStorage.getItem('chat_' + key) || '[]');
    if(hist.length > 0) {
      hasAny = true;
      const last = hist[hist.length-1];
      const preview = (last.content||'').slice(0,80) + ((last.content||'').length > 80 ? '...' : '');
      html += `<div style="border:1px solid rgba(79,125,255,0.3);border-radius:12px;padding:14px;margin-bottom:8px;cursor:pointer" onmouseover="this.style.background='var(--s2)'" onmouseout="this.style.background=''" onclick="closeM('conv-history');document.querySelector('.achip[onclick*=\'${key}\']')?.click()">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span style="font-weight:700">${label}</span>
          <span style="font-size:10px;background:rgba(79,125,255,0.15);color:var(--accent);padding:2px 8px;border-radius:10px">CURENTĂ · ${hist.length} msg</span>
        </div>
        <div style="font-size:12px;color:var(--t2)">${preview}</div>
      </div>`;
    }
    const arhiva = JSON.parse(localStorage.getItem('chat_arhiva_' + key) || '[]');
    arhiva.forEach((conv, i) => {
      if(!conv.mesaje||!conv.mesaje.length) return;
      hasAny = true;
      const lastMsg = conv.mesaje[conv.mesaje.length-1];
      const preview = (lastMsg.content||'').slice(0,80)+((lastMsg.content||'').length>80?'...':'');
      html += `<div style="border:1px solid var(--b2);border-radius:12px;padding:14px;margin-bottom:8px;cursor:pointer" onmouseover="this.style.background='var(--s2)'" onmouseout="this.style.background=''" onclick="showArchivedConv('${key}',${i})">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span style="font-weight:700;color:var(--t2)">${label}</span>
          <span style="font-size:10px;color:var(--t3)">${conv.data} · ${conv.mesaje.length} msg</span>
        </div>
        <div style="font-size:12px;color:var(--t3)">${preview}</div>
      </div>`;
    });
  });
  body.innerHTML = hasAny ? html : '<div style="text-align:center;padding:32px;color:var(--t3)">Nu ai conversații salvate încă.</div>';
  openM('conv-history');
}

function updateAgentLimitUI() {
  const el = document.getElementById('agent-limit-status');
  if(!el) return;
  if(isPremium()) {
    el.innerHTML = '👑 <span style="color:#f0b429">Premium — utilizare extinsă</span>';
  } else {
    const used = getUsage('agenti_msg');
    const left = Math.max(0, FREE_LIMITS.agenti_msg - used);
    el.innerHTML = left > 0
      ? `💬 ${left} mesaj${left === 1 ? '' : 'e'} gratuit${left === 1 ? '' : 'e'} rămase azi`
      : '⛔ Limită atinsă — <span style="color:#f0b429;cursor:pointer" onclick="showUpgradeModal(\'agenti_msg\')">activează Premium</span>';
  }
}

async function selAgent(btn,agent){
  document.querySelectorAll('.achip').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  curAgent=agent;chatHistory=[];
  // Reset input
  const _inp=document.getElementById('chat-in');
  if(_inp){_inp.disabled=false;_inp.placeholder='Scrie un mesaj...';}
  updateAgentLimitUI();
  const msgs=document.getElementById('chat-msgs');
  
  // Load history
  let historyHTML = await loadAgentHistory(agent, true);
  
  const hasHistory = chatHistory.length > 0;
  const welcomeMsg = `<div class="msg ai"><div class="mav ai">${AGENT_ICONS[curAgent]||"🤖"}</div><div class="mb"><div class="mn">${AGENT_NAMES[agent]}</div><div class="mbu">Bună! Sunt <strong>${AGENT_NAMES[agent]}</strong>${hasHistory ? ' — am încărcat istoricul conversației noastre! 🧠' : '. Sunt gata să te ajut cu tot ce ai nevoie. Cu ce pot începe? 🚀'}</div></div></div>`;
  
  msgs.innerHTML = welcomeMsg + historyHTML;
  msgs.scrollTop = msgs.scrollHeight;
  // Buton scroll jos dacă există istoric
  addScrollBtn(msgs);
}
function chatKey(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMsg();}}
function autoH(el){el.style.height='auto';el.style.height=Math.min(el.scrollHeight,100)+'px';}

function needsWebSearch(txt) {
  const lower = txt.toLowerCase();
  const triggers = [
    'acum','azi','astăzi','2024','2025','2026','actual','recent','ultimul','când','orar','program',
    'prețul','cât costă','curs valutar','euro','dolar','vremea','temperatura','vreme','știre','news',
    'probleme','defecțiuni','defecte','fiabilitate','review','păreri','recomand','merit','cumpăr',
    'motor','cutie viteze','turbo','uzura','consum real','specificații','comparatie','vs','recall',
    'amenda','amendă','lege','legislatie','legislație','cod rutier','puncte','permis',
    'cost','tarif','preț rca','preț itp','stiri','ce se intampla','ce s-a intamplat',
  ];
  return triggers.some(t => lower.includes(t));
}

function detectWeatherCity(txt) {
  // Verific și ultimele mesaje din chat pentru context
  const recentContext = chatHistory.slice(-4).map(m => m.content || '').join(' ').toLowerCase();
  const combined = txt.toLowerCase() + ' ' + recentContext;
  if(!combined.includes('vreme') && !combined.includes('temperatura') && !combined.includes('vremea') && !combined.includes('ploua') && !combined.includes('soare') && !combined.includes('meteo')) return null;
  const cities = ['bucurești','bucharest','cluj','timișoara','timisoara','iași','iasi','constanța','constanta','craiova','brașov','brasov','galați','galati','ploiești','ploiesti','oradea','sibiu','bacău','bacau','pitești','pitesti','arad','baia mare','buzău','buzau'];
  for(const c of cities) { if(combined.includes(c)) return c; }
  return 'Romania';
}

async function getWeatherDirect(city) {
  try {
    const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=3`, {mode:'cors'});
    if(res.ok) return await res.text();
  } catch(e) {}
  return null;
}

function buildSearchQuery(txt) {
  const lower = txt.toLowerCase();
  const carBrands = ['dacia','logan','sandero','duster','volkswagen','golf','passat','polo','bmw','mercedes','audi','renault','ford','opel','skoda','toyota','hyundai','kia','peugeot','citroen','fiat','seat','mazda','honda','nissan','volvo'];
  const hasBrand = carBrands.some(b => lower.includes(b));
  if(hasBrand) return txt + ' Romania';
  if(lower.includes('amend') || lower.includes('lege') || lower.includes('cod rutier')) return txt + ' Romania 2025';
  return txt;
}

async function sendMsg(){
  const inp=document.getElementById('chat-in');
  const txt=inp.value.trim();if(!txt)return;

  // Verificare limită gratuit
  if(!isPremium()) {
    const usage = getUsage('agenti_msg');
    if(usage >= FREE_LIMITS.agenti_msg + 1) {
      showUpgradeModal('agenti_msg');
      return;
    }
    if(usage === FREE_LIMITS.agenti_msg) {
      // Ultimul mesaj permis — mesaj de rămas bun
      incrementUsage('agenti_msg');
      const msgs = document.getElementById('chat-msgs');
      msgs.innerHTML += `<div class="msg user"><div class="mav user">👤</div><div class="mb"><div class="mn" style="text-align:right">Tu</div><div class="mbu">${txt.replace(/</g,'&lt;')}</div></div></div>`;
      msgs.innerHTML += `<div class="msg ai"><div class="mav ai">${AGENT_ICONS[curAgent]||'🤖'}</div><div class="mb"><div class="mn">${AGENT_NAMES[curAgent]}</div><div class="mbu">Ai atins limita de <strong>5 mesaje gratuite</strong> pe zi. Revin mâine cu răspunsuri proaspete! 😊<br><br>Pentru mai multe mesaje, activează <strong>Premium — 99 RON/an</strong>.</div></div></div>`;
      msgs.scrollTop = msgs.scrollHeight;
      inp.value = '';
      inp.disabled = true;
      inp.placeholder = 'Limită atinsă — revino mâine sau activează Premium';
      setTimeout(() => showUpgradeModal('agenti_msg'), 2000);
      return;
    }
    incrementUsage('agenti_msg');
  }
  inp.value='';inp.style.height='auto';
  const msgs=document.getElementById('chat-msgs');
  msgs.innerHTML+=`<div class="msg user"><div class="mav user">👤</div><div class="mb"><div class="mn" style="text-align:right">Tu</div><div class="mbu">${txt.replace(/</g,'&lt;')}</div></div></div>`;
  const tid='t'+Date.now();
  msgs.innerHTML+=`<div class="msg ai" id="${tid}"><div class="mav ai">${AGENT_ICONS[curAgent]||"🤖"}</div><div class="mb"><div class="mn">${AGENT_NAMES[curAgent]}</div><div class="mbu"><span style="display:inline-flex;gap:4px"><span style="width:7px;height:7px;border-radius:50%;background:var(--t3);animation:bounce 1.1s infinite"></span><span style="width:7px;height:7px;border-radius:50%;background:var(--t3);animation:bounce 1.1s .18s infinite"></span><span style="width:7px;height:7px;border-radius:50%;background:var(--t3);animation:bounce 1.1s .36s infinite"></span></span></div></div></div>`;
  msgs.scrollTop=msgs.scrollHeight;

  // Web search — se face server-side în edge function
  const searchQuery = buildSearchQuery(txt);
  const weatherCity = detectWeatherCity(txt);
  
  // Încerc vreme direct din browser (wttr.in are CORS deschis)
  let directWeather = null;
  if(weatherCity) directWeather = await getWeatherDirect(weatherCity);
  
  chatHistory.push({role:'user', content: directWeather ? `${txt}\n\n[Vreme actuală ${weatherCity}: ${directWeather}]` : txt});
  try{
    const _esc=aaFmtMsg;
    const reply=await aaChatStream({
      messages:chatHistory.slice(-14),
      system:buildAgentPrompt(curAgent),
      mode:'chat',
      max_tokens:1024,
      onText:(d,full)=>{ const t=document.getElementById(tid); if(t){ t.querySelector('.mbu').innerHTML=_esc(full); msgs.scrollTop=msgs.scrollHeight; } }
    });
    chatHistory.push({role:'assistant',content:reply});
    const t=document.getElementById(tid);
    if(t)t.querySelector('.mbu').innerHTML=aaFmtMsg(reply);
    showApiSt('✅ Agent conectat și activ cu Claude API','var(--green)');
    
    // Save to localStorage always (backup)
    const histKey = 'chat_' + curAgent;
    const existing = JSON.parse(localStorage.getItem(histKey) || '[]');
    existing.push({role:'user',content:txt,time:Date.now()});
    existing.push({role:'assistant',content:reply,time:Date.now()});
    // Keep only last 40 messages
    if(existing.length > 40) existing.splice(0, existing.length - 40);
    localStorage.setItem(histKey, JSON.stringify(existing));
    
    // Also save to Supabase if logged in
    if(supabaseClient && currentUser) {
      try {
        await supabaseClient.from('chat_history').insert([
          { user_id: currentUser.id, agent: curAgent, role: 'user', content: txt },
          { user_id: currentUser.id, agent: curAgent, role: 'assistant', content: reply }
        ]);
      } catch(e) { console.log('Supabase save error:', e); }
    }
    
  }catch(err){
    const t=document.getElementById(tid);
    if(t)t.querySelector('.mbu').innerHTML=`<span style="color:var(--red)">❌ Eroare: ${err.message}</span>`;
    showApiSt('❌ Eroare: '+err.message,'var(--red)');
  }
  msgs.scrollTop=msgs.scrollHeight;
  addScrollBtn(msgs);
  updateAgentLimitUI();
}

async function clearAgentHistory() {
  if(!confirm('Ștergi tot istoricul conversației cu ' + AGENT_NAMES[curAgent] + '?')) return;
  
  // Clear localStorage
  localStorage.removeItem('chat_' + curAgent);
  
  // Clear Supabase if logged in
  if(supabaseClient && currentUser) {
    try {
      await supabaseClient.from('chat_history')
        .delete()
        .eq('user_id', currentUser.id)
        .eq('agent', curAgent);
    } catch(e) {}
  }
  
  chatHistory = [];
  const msgs = document.getElementById('chat-msgs');
  msgs.innerHTML = `<div class="msg ai"><div class="mav ai">${AGENT_ICONS[curAgent]||"🤖"}</div><div class="mb"><div class="mn">${AGENT_NAMES[curAgent]}</div><div class="mbu">Istoricul a fost șters. Bună! Sunt <strong>${AGENT_NAMES[curAgent]}</strong>. Cu ce pot începe? 🚀</div></div></div>`;
}

async function requestNotifPermission() {
  if(!('Notification' in window)) {
    alert('Browserul tău nu suportă notificări!');
    return;
  }
  const permission = await Notification.requestPermission();
  const el = document.getElementById('notif-status');
  if(permission === 'granted') {
    if(el) el.innerHTML = '✅ <span style="color:var(--green)">Notificările sunt active!</span> Vei fi alertat când documentele expiră.';
    showNotification('✅ AutoAssist', 'Notificările sunt activate! Vei fi alertat la expirarea documentelor.');
  } else {
    if(el) el.innerHTML = '❌ <span style="color:var(--red)">Notificările sunt blocate.</span> Activează din setările browserului.';
  }
}

function showApiSt(msg,color){
  const el=document.getElementById('api-status');
  if(el){el.style.display='block';el.style.background=color+'18';el.style.border='1px solid '+color+'44';el.style.color=color;el.textContent=msg;}
}

// ═══ SEASONAL ALERT ═══
async function loadDashVanzari(){
  const el=document.getElementById('dash-vanz-lista');
  if(!el)return;

  // Citeste din Supabase - anunturile TUTUROR utilizatorilor
  let anunturi=[]; let _sbOk=false;
  if(supabaseClient){
    try {
      const {data,error}=await supabaseClient
        .from('listings')
        .select('*')
        .in('status',['activ','vandut'])
        .order('status',{ascending:true})
        .order('created_at',{ascending:false})
        .limit(6);
      if(!error && data){ anunturi=data; _sbOk=true; }
    } catch(e){}
  }
  // Merge Supabase + localStorage (toate anunturile active)
  const localAnunturi = JSON.parse(localStorage.getItem('vanz_anunturi')||'[]').filter(a=>a.status==='activ');
  if(_sbOk) {
    /* serverul a răspuns: arătăm doar anunțurile reale, nu copiile vechi din telefon */
  } else if(!anunturi.length && localAnunturi.length) {
    anunturi = localAnunturi.slice(-6).reverse();
  } else if(anunturi.length) {
    // Adaug si localAnunturi care nu sunt in Supabase (nu au supabase_id)
    const localOnly = localAnunturi.filter(l=>!l.supabase_id);
    anunturi = [...anunturi, ...localOnly].slice(0,6);
  }

  if(!anunturi.length){
    el.innerHTML=`<div style="text-align:center;padding:28px;color:var(--t3)">
      <div style="font-size:36px;margin-bottom:8px">🚗</div>
      <div style="font-size:14px;font-weight:600;margin-bottom:4px">Niciun anunț activ momentan</div>
      <div style="font-size:12px;margin-bottom:14px">Fii primul care vinde o mașină prin AutoAssist!</div>
      <button class="btn btn-primary btn-sm" onclick="goTo('vanzare')">+ Publică anunțul tău</button>
    </div>`;
    return;
  }

  const carEmojis={'Dacia':'🚗','Renault':'🚙','BMW':'🏎️','Mercedes':'🏎️','Volkswagen':'🚗','Audi':'🏎️','Toyota':'🚙','Ford':'🚗','Opel':'🚗','Peugeot':'🚗','Skoda':'🚗','Hyundai':'🚙','Kia':'🚙','Seat':'🚗','Fiat':'🚗'};
  window._dashAnunturi = anunturi;
  el.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;padding:4px">
    ${anunturi.map((a,ai)=>{
      const emoji=carEmojis[a.brand]||'🚗';
      const esteAlMeu=a.user_id===currentUser?.id;
      return `<div onclick="showAnuntModal(window._dashAnunturi[${ai}])" style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;overflow:hidden;cursor:pointer;transition:transform 0.2s" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
        <div style="aspect-ratio:4/3;background:linear-gradient(135deg,rgba(79,125,255,0.12),rgba(200,150,12,0.08));display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
          ${(a.fotos&&a.fotos[0])||a.foto?`<img src="${(a.fotos&&a.fotos[0])||a.foto}" style="width:100%;height:100%;object-fit:cover">`:`<div style="font-size:52px">${emoji}</div>`}
          ${esteAlMeu?`<div style="position:absolute;top:8px;left:8px;background:rgba(79,125,255,0.9);color:#fff;font-size:9px;font-weight:800;padding:2px 6px;border-radius:10px;z-index:4">AL MEU</div>`:''}
          ${a.status==='vandut'?aaSoldBanner(16):''}
        </div>
        <div style="padding:9px 11px 11px">
          <div style="font-size:13px;font-weight:700;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a.brand||''} ${a.model||''}</div>
          <div style="font-size:13px;color:var(--t1,#fff);font-weight:600;display:flex;flex-wrap:wrap;gap:2px 8px;align-items:baseline">${a.pret?`<span style="color:var(--gold);font-weight:800;font-size:15px">${Number(a.pret).toLocaleString('ro-RO')} EUR</span>`:''}${a.negociabil?`<span style="color:var(--green);font-size:11px;font-weight:700">🤝 Negociabil</span>`:''}${a.km?`<span>${Number(a.km).toLocaleString('ro-RO')} km</span>`:''}${a.year?`<span>${a.year}</span>`:''}</div>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function showSeasonalAlert() {
  const el = document.getElementById('seasonal-banner');
  if(!el) return;
  // Dacă userul a închis-o în această sesiune, nu o mai arătăm
  if(sessionStorage.getItem('seasonal-dismissed')) { el.style.display='none'; return; }
  const month = new Date().getMonth() + 1;
  let icon, msg, bg, border, color;
  if(month >= 11 || month <= 2) {
    icon='❄️'; msg='Sezon de iarnă — Verifică anvelopele de iarnă, antigelul și bateria! Condus în siguranță.';
    bg='rgba(79,125,255,0.08)'; border='rgba(79,125,255,0.25)'; color='var(--accent)';
  } else if(month >= 3 && month <= 5) {
    icon='🌸'; msg='Primăvară — Acum e momentul să treci la anvelopele de vară și să faci revizia de sezon!';
    bg='rgba(0,232,154,0.08)'; border='rgba(0,232,154,0.25)'; color='var(--green)';
  } else if(month >= 6 && month <= 8) {
    icon='☀️'; msg='Sezon estival — Verifică lichidul de răcire, climatizarea și presiunea în anvelope înainte de drum lung!';
    bg='rgba(255,184,48,0.08)'; border='rgba(255,184,48,0.25)'; color='var(--amber)';
  } else {
    icon='🍂'; msg='Toamnă — Pregătește-te pentru iarnă: anvelopele de iarnă se montează când temperatura scade sub 7°C!';
    bg='rgba(255,115,0,0.08)'; border='rgba(255,115,0,0.25)'; color='var(--cv)';
  }
  el.style.display = 'flex';
  el.style.background = bg;
  el.style.borderColor = border;
  el.innerHTML = `<span style="font-size:24px">${icon}</span><div style="flex:1"><div style="font-size:13px;font-weight:700;color:${color}">Alertă Sezonieră AutoAssist</div><div style="font-size:12px;color:var(--t2);margin-top:2px">${msg}</div></div><button onclick="sessionStorage.setItem('seasonal-dismissed','1');this.parentElement.style.display='none'" style="background:none;border:none;color:var(--t3);cursor:pointer;font-size:18px">×</button>`;
}


function aaSoldBanner(sz){ return '<div style="position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden;background:rgba(0,0,0,.38)"><div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-14deg);width:150%;text-align:center;background:rgba(220,38,38,.93);color:#fff;font-weight:900;letter-spacing:3px;font-size:'+(sz||22)+'px;padding:6px 0;box-shadow:0 2px 12px rgba(0,0,0,.5)">VÂNDUT</div></div>'; }
function showAnuntModal(a, opts) {
  if(!a) return;
  opts = opts || {};
  window._anuntCur = a;
  document.getElementById('mo-anunt')?.remove();
  const fotos = (a.fotos&&a.fotos.filter(Boolean).length ? a.fotos.filter(Boolean) : (a.foto?[a.foto]:[]));
  window._anuntFotos = fotos;
  window._anuntCurFoto = 0;

  const specs = [
    {icon:'🛣️', label:'Kilometraj', val: a.km ? Number(a.km).toLocaleString()+' km' : null},
    {icon:'⛽', label:'Combustibil', val: a.combustibil||null},
    {icon:'⚙️', label:'Cutie viteze', val: a.cutie||a.cutie_viteze||null},
    {icon:'🔧', label:'Motor', val: (a.motor||a.motor_cm3) ? (a.motor||a.motor_cm3)+' cm³' : null},
    {icon:'💪', label:'Putere', val: (a.putere||a.putere_cp) ? (a.putere||a.putere_cp)+' CP' : null},
    {icon:'🎨', label:'Culoare', val: a.culoare||a.color||null},
    {icon:'📅', label:'An fabricație', val: a.year||null},
    {icon:'🪑', label:'Nr. locuri', val: a.locuri||null},
  ].filter(s=>s.val);

  const dotariList = a.dotari ? a.dotari.split(',').map(d=>d.trim()).filter(Boolean) : [];
  const mapQuery = encodeURIComponent((a.localitate?a.localitate+', ':'')+( a.judet||''));
  const hasLL = a.lat!=null && a.lng!=null;
  const mapUrl = hasLL ? `https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}` : `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  const html = `
    <div id="mo-anunt" style="position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:9999;overflow-y:auto;padding:20px 16px" onclick="if(event.target===this)document.getElementById('mo-anunt').remove()">
      <div style="background:var(--s1);border:1px solid var(--b2);border-radius:20px;max-width:680px;margin:0 auto;position:relative" onclick="event.stopPropagation()">
        ${(a.id&&(a.status==='activ'||a.status==='vandut')&&!opts.owner)?`<div style="position:absolute;top:12px;right:54px;z-index:5">${favHeartHtml(a.id,34)}</div>`:''}
        <button onclick="document.getElementById('mo-anunt').remove()" style="position:absolute;top:12px;right:12px;background:rgba(0,0,0,0.5);border:none;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:18px;z-index:1">×</button>
        ${opts.owner?`<div style="padding:14px 16px;background:linear-gradient(135deg,rgba(79,125,255,0.18),rgba(124,92,252,0.1));border-radius:20px 20px 0 0;border-bottom:1px solid var(--b2)">
          <div style="font-size:13px;font-weight:800;margin-bottom:2px">👁️ Previzualizare — așa văd cumpărătorii anunțul tău</div>
          <div style="font-size:11px;color:var(--t3);margin-bottom:10px">${a.status==='activ'?'Anunț activ'+(a.expires_at?' · expiră '+new Date(a.expires_at).toLocaleDateString('ro-RO'):'')+(typeof aaCountdown==='function'?'<div style="margin-top:6px">'+aaCountdown(a)+'</div>':''):(a.status==='in_asteptare'?'În așteptarea plății':String(a.status||''))}</div>
          <div class="ad-stats" data-id="${a.id}" style="margin-bottom:10px"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button onclick="anuntOwnerAct('edit')" style="flex:1;min-width:110px;padding:9px;background:rgba(79,125,255,0.2);color:var(--accent);border:none;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer">✏️ Modifică</button>
            <button onclick="anuntOwnerAct('delete')" style="flex:1;min-width:110px;padding:9px;background:rgba(255,59,59,0.12);color:#ff3b3b;border:none;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer">🗑️ Șterge</button>
            ${a.status==='activ'?`<button onclick="anuntOwnerAct('extend')" style="flex:1 1 100%;padding:9px;background:rgba(255,200,60,0.18);color:var(--gold);border:none;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer">⭐ Prelungește / Promovează</button>`:''}
            ${a.status==='activ'?`<button onclick="anuntOwnerAct('sold')" style="flex:1 1 100%;padding:9px;background:rgba(220,38,38,0.15);color:#ff6b6b;border:none;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer">✅ Marchează ca vândută</button>`:''}
            <button onclick="anuntOwnerAct('market')" style="flex:1;min-width:110px;padding:9px;background:rgba(255,255,255,0.08);color:var(--t1);border:none;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer">🚗 În AutoAssist Market</button>
          </div>
        </div>`:''}

        <!-- GALERIE POZE -->
        <div style="border-radius:20px 20px 0 0;overflow:hidden;background:#000;position:relative">
          <div style="height:280px;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative" onclick="anuntLbOpen()">
            ${a.status==='vandut'?aaSoldBanner(28):''}
            <img id="anunt-modal-img" src="${fotos.length?fotos[0]:'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22/>'}" style="width:100%;height:100%;object-fit:${fotos.length?'cover':'contain'}">
            ${!fotos.length?`<div style="position:absolute;font-size:80px">🚗</div>`:''}
            ${fotos.length>1?`<div style="position:absolute;bottom:12px;right:12px;background:rgba(0,0,0,0.7);color:#fff;font-size:12px;padding:3px 10px;border-radius:10px" id="anunt-modal-count">1/${fotos.length}</div>`:''}
            <div style="position:absolute;bottom:12px;left:12px;background:rgba(0,0,0,0.8);color:#f0b429;font-size:22px;font-weight:900;padding:6px 16px;border-radius:10px">${a.pret} EUR${a.negociabil?' <span style="font-size:12px;color:#00e89a;font-weight:700">· negociabil</span>':''}</div>
          </div>
          ${fotos.length>1?`
          <button onclick="anuntModalNav(-1)" style="position:absolute;left:10px;top:130px;background:rgba(0,0,0,0.6);border:none;color:#fff;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:24px">‹</button>
          <button onclick="anuntModalNav(1)" style="position:absolute;right:10px;top:130px;background:rgba(0,0,0,0.6);border:none;color:#fff;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:24px">›</button>
          <div style="display:flex;gap:6px;padding:10px;overflow-x:auto;background:#111">
            ${fotos.map((f,i)=>`<img src="${f}" onclick="anuntThumb(${i})" id="anunt-thumb-${i}" style="width:70px;height:50px;object-fit:cover;border-radius:6px;cursor:pointer;flex-shrink:0;border:2px solid ${i===0?'#f0b429':'transparent'};opacity:${i===0?'1':'0.6'};transition:all 0.15s">`).join('')}
          </div>`:''}
        </div>

        <div style="padding:20px">
          <!-- TITLU & PRET -->
          <div style="font-size:22px;font-weight:900;margin-bottom:4px">${a.brand||''} ${a.model||''} ${a.year||''}</div>
          ${a.vin?`<div style="font-size:11px;color:var(--t3);font-family:'JetBrains Mono';margin-bottom:12px">VIN: ${a.vin}</div>`:'<div style="margin-bottom:12px"></div>'}

          <!-- SPECIFICATII TEHNICE -->
          ${specs.length?`
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-bottom:16px;padding:14px;background:var(--s2);border-radius:12px">
            ${specs.map(s=>`<div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:18px">${s.icon}</span>
              <div><div style="font-size:10px;color:var(--t3);font-weight:600">${s.label}</div><div style="font-size:13px;font-weight:700">${s.val}</div></div>
            </div>`).join('')}
          </div>`:''}

          <!-- DESCRIERE -->
          ${a.descriere?`
          <div style="margin-bottom:16px">
            <div style="font-size:13px;font-weight:700;color:var(--t3);letter-spacing:1px;margin-bottom:8px">📝 DESCRIERE</div>
            <div style="font-size:13px;color:var(--t2);line-height:1.7;white-space:pre-line">${a.descriere}</div>
          </div>`:''}

          <!-- DOTARI -->
          ${dotariList.length?`
          <div style="margin-bottom:16px">
            <div style="font-size:13px;font-weight:700;color:var(--t3);letter-spacing:1px;margin-bottom:8px">✅ DOTĂRI</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${dotariList.map(d=>`<span style="background:rgba(0,232,154,0.08);border:1px solid rgba(0,232,154,0.2);color:var(--green);font-size:12px;padding:4px 10px;border-radius:20px">✓ ${d}</span>`).join('')}
            </div>
          </div>`:''}

          <!-- LOCATIE -->
          ${(a.judet||a.localitate||hasLL)?`
          <div style="margin-bottom:16px">
            <div style="font-size:13px;font-weight:700;color:var(--t3);letter-spacing:1px;margin-bottom:8px">📍 LOCAȚIE</div>
            <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--s2);border-radius:10px">
              <div>
                <div style="font-size:14px;font-weight:700">${a.localitate?a.localitate+', ':''}${a.judet||''}</div>
                ${a.indicatii?`<div style="font-size:12px;color:var(--t3);margin-top:2px">🗺️ ${a.indicatii}</div>`:''}
              </div>
              <a href="${mapUrl}" target="_blank" rel="noopener" style="background:var(--accent);color:#fff;font-size:12px;font-weight:700;padding:8px 14px;border-radius:8px;text-decoration:none;white-space:nowrap">🗺️ Vezi pe hartă</a>
            </div>
            ${hasLL?`<div id="anunt-map" style="height:200px;border-radius:10px;margin-top:10px;background:var(--s2)"></div><div style="font-size:10px;color:var(--t3);margin-top:4px">Zonă aproximativă — adresa exactă o stabilești cu vânzătorul.</div>`:''}
          </div>`:''}

          <!-- RAPORT AUTOASSIST -->
          ${a.raport?`<button onclick="anuntVeziRaport()" style="width:100%;margin-bottom:16px;padding:14px;background:linear-gradient(135deg,rgba(79,125,255,0.18),rgba(124,92,252,0.12));border:1px solid rgba(79,125,255,0.4);border-radius:12px;color:var(--t1);font-weight:800;font-size:14px;cursor:pointer;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:10px"><span>📋 Vezi Raport AutoAssist<div style="font-size:11px;font-weight:500;color:var(--t2);margin-top:3px">Documente, istoric service, consum și verificarea km</div></span><span style="font-size:18px">›</span></button>`:''}

          <!-- CARVERTICAL -->
          <div onclick="window.open('${a.vin ? 'https://www.carvertical.deal/2SK31XT/BQK1ZL/?uid=256&source_id=AFF&sub1=autoassist&sub3='+encodeURIComponent(a.vin) : 'https://www.carvertical.deal/2SK31XT/BQK1ZL/?source_id=AFF&sub1=autoassist'}', '_blank')" style="margin-bottom:16px;padding:12px;background:rgba(255,140,32,0.07);border:1px solid rgba(255,140,32,0.2);border-radius:10px;cursor:pointer">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
              <div>
                <svg viewBox="0 0 288 40" style="height:16px;width:auto;display:block;margin-bottom:4px"><use href="#cv-logo-svg"/></svg>
                <div style="font-size:11px;color:var(--t3)">Cumperi mașina? Verifică singur istoricul: km reali, accidente, proprietari</div>
              </div>
              <span style="background:var(--amber);color:#000;font-size:12px;font-weight:800;padding:8px 14px;border-radius:8px;white-space:nowrap;flex-shrink:0;pointer-events:none">-20%</span>
            </div>
            <div style="font-size:10px;color:var(--t3);margin-top:8px">#publicitate · Link de afiliere: AutoAssist poate primi un comision, fără cost pentru tine. Poți folosi și codul <strong style="color:var(--amber)">AUTOASSIST</strong> direct pe carvertical.com</div>
          </div>

          ${a.status==='vandut'?`<div style="padding:16px;background:rgba(220,38,38,0.12);border:1px solid rgba(220,38,38,0.4);border-radius:12px;text-align:center;margin-bottom:8px"><div style="font-size:16px;font-weight:900;color:#ff6b6b">🚫 Această mașină a fost vândută</div><div style="font-size:12px;color:var(--t3);margin-top:4px">Anunțul nu mai este disponibil. Caută alte mașini în AutoAssist Market.</div><button onclick="document.getElementById('mo-anunt').remove();goTo('piata')" class="btn btn-primary btn-sm" style="margin-top:10px">🚗 Vezi alte mașini</button></div>`:`
          <!-- CONTACT -->
          <div style="font-size:13px;font-weight:700;color:var(--t3);letter-spacing:1px;margin-bottom:10px">📞 CONTACT VÂNZĂTOR</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:8px">
            <button id="anunt-tel-btn" onclick="anuntShowTel()" style="display:flex;align-items:center;justify-content:center;gap:8px;background:var(--green);color:#000;font-weight:800;padding:14px;border-radius:12px;border:none;cursor:pointer;font-size:14px">📞 Afișează numărul <span style="font-weight:600;opacity:.7;font-size:12px">${anuntMaskTel(a.tel)}</span></button>
            <button onclick="anuntMsg('sms')" style="display:flex;align-items:center;justify-content:center;gap:8px;background:rgba(79,125,255,0.15);border:1px solid rgba(79,125,255,0.3);color:var(--accent);font-weight:800;padding:14px;border-radius:12px;cursor:pointer;font-size:14px">💬 Trimite mesaj</button>
          </div>
          <button onclick="anuntMsg('wa')" style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;background:rgba(37,211,102,0.12);border:1px solid rgba(37,211,102,0.3);color:#25d366;font-weight:800;padding:12px;border-radius:12px;cursor:pointer;font-size:14px">💬 WhatsApp</button>
          ${(!opts.owner&&a.user_id)?`<button id="anunt-seller-btn" onclick="adSellerOpen()" style="display:none;width:100%;margin-top:8px;align-items:center;justify-content:center;gap:8px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:var(--t1);font-weight:800;padding:12px;border-radius:12px;cursor:pointer;font-size:14px">👤 Alte anunțuri ale vânzătorului</button>
          <div id="anunt-seller-list" style="display:none;margin-top:10px"></div>`:''}
          `}
        </div>
        ${a.id?`<div id="anunt-similar" style="padding:0 16px 18px"></div>`:''}
      </div>
    </div>`;

  document.body.insertAdjacentHTML('beforeend', html);
  if(opts.owner) adFillStats(); else { adTrack('view'); adSellerInit(a); }
  if(a.id && typeof adSimilarLoad==='function') adSimilarLoad(a);
  if(hasLL && typeof aaLoadLeaflet==='function'){
    aaLoadLeaflet().then(L=>{
      const el=document.getElementById('anunt-map'); if(!el) return;
      const m=L.map(el,{scrollWheelZoom:false}).setView([a.lat,a.lng],14);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(m);
      L.circle([a.lat,a.lng],{radius:500,color:'#4f7dff',weight:2,fillColor:'#4f7dff',fillOpacity:0.2}).addTo(m);
      setTimeout(()=>m.invalidateSize(),200);
    }).catch(()=>{ const el=document.getElementById('anunt-map'); if(el) el.style.display='none'; });
  }
}

// ── Contact anunț: numărul rămâne ascuns până apasă „Afișează numărul" ──
function anuntMaskTel(t){ const d=String(t||'').replace(/[^0-9+]/g,''); return d.length>=4 ? d.slice(0,4)+' ••• •••' : '•••• ••• •••'; }
function anuntShowTel(){
  const a=window._anuntCur; if(!a||!a.tel) return;
  const b=document.getElementById('anunt-tel-btn'); if(!b) return;
  const n=String(a.tel).replace(/[^0-9+]/g,'');
  adTrack('phone');
  b.outerHTML='<a id="anunt-tel-btn" href="tel:'+n+'" style="display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--green);color:#000;font-weight:800;padding:10px;border-radius:12px;text-decoration:none;font-size:15px;line-height:1.2">📞 '+String(a.tel).replace(/[<>&"]/g,'')+'<span style="font-size:10px;font-weight:600;opacity:.7">apasă pentru a suna</span></a>';
}
function anuntMsg(kind){
  const a=window._anuntCur; if(!a||!a.tel) return;
  const n=String(a.tel).replace(/[^0-9]/g,'');
  const nume=(a.brand||'')+' '+(a.model||'')+' '+(a.year||'');
  adTrack(kind==='wa'?'wa':'sms');
  if(kind==='wa'){
    const intl=n.startsWith('0')?'4'+n:n;
    window.open('https://wa.me/'+intl+'?text='+encodeURIComponent('Bună ziua! Sunt interesat de anunțul cu '+nume+' - '+a.pret+' EUR. Văzut pe AutoAssist.ro'),'_blank','noopener');
  } else {
    location.href='sms:'+n+'?body='+encodeURIComponent('Bună ziua! Sunt interesat de anunțul dvs. cu '+nume+' la prețul de '+a.pret+' EUR. Vă rog să mă contactați. Mulțumesc!');
  }
}
// ── Acțiuni proprietar din previzualizare ──
function anuntOwnerAct(what){
  const a=window._anuntCur; if(!a) return;
  document.getElementById('mo-anunt')?.remove();
  if(what==='market'){ goTo('piata'); return; }
  if(what==='sold'){ const inV=(location.hash||'').indexOf('vanzare')>=0; const go=()=>{ window._vanzLista=(window._vanzLista||[]).filter(x=>String(x.id)!==String(a.id)).concat([a]); vanzVandutOpen(a.id); }; if(inV) go(); else { goTo('vanzare'); setTimeout(go,300); } return; }
  if(what==='extend'){ const inV=(location.hash||'').indexOf('vanzare')>=0; const go=()=>{ window._vanzLista=(window._vanzLista||[]).filter(x=>String(x.id)!==String(a.id)).concat([a]); vanzExtindeOpen(a.id); }; if(inV) go(); else { goTo('vanzare'); setTimeout(go,300); } return; }
  const inVanz=(location.hash||'').indexOf('vanzare')>=0;
  const run=()=>{
    window._vanzLista=(window._vanzLista||[]).filter(x=>String(x.id)!==String(a.id)).concat([a]);
    if(what==='edit') vanzEditeaza(a.id); else vanzSterge(a.id);
  };
  if(inVanz) run(); else { goTo('vanzare'); setTimeout(run,300); }
}

function anuntThumb(idx) {
  const fotos = window._anuntFotos||[];
  window._anuntCurFoto = idx;
  const img = document.getElementById('anunt-modal-img');
  const cnt = document.getElementById('anunt-modal-count');
  if(img) img.src = fotos[idx];
  if(cnt) cnt.textContent = `${idx+1}/${fotos.length}`;
  // Update thumbnail borders
  fotos.forEach((_,i)=>{
    const t = document.getElementById('anunt-thumb-'+i);
    if(t){ t.style.borderColor = i===idx?'#f0b429':'transparent'; t.style.opacity = i===idx?'1':'0.6'; }
  });
}

function anuntModalNav(dir) {
  const fotos = window._anuntFotos||[];
  const next = Math.max(0, Math.min(fotos.length-1, (window._anuntCurFoto||0)+dir));
  anuntThumb(next);
}


function anuntModalNav(dir) {
  const fotos = window._anuntFotos||[];
  window._anuntCurFoto = Math.max(0, Math.min(fotos.length-1, (window._anuntCurFoto||0)+dir));
  const img = document.getElementById('anunt-modal-img');
  const cnt = document.getElementById('anunt-modal-count');
  if(img) img.src = fotos[window._anuntCurFoto];
  if(cnt) cnt.textContent = `${window._anuntCurFoto+1}/${fotos.length}`;
}

function anuntLbOpen() {
  const fotos = window._anuntFotos||[];
  if(!fotos.length) return;
  const cur = window._anuntCurFoto||0;
  document.getElementById('anunt-lb')?.remove();
  document.body.insertAdjacentHTML('beforeend', `
    <div id="anunt-lb" style="position:fixed;inset:0;background:rgba(0,0,0,0.97);z-index:10000;display:flex;align-items:center;justify-content:center" onclick="if(event.target===this)document.getElementById('anunt-lb').remove()">
      <button onclick="document.getElementById('anunt-lb').remove()" style="position:fixed;top:16px;right:16px;background:rgba(255,255,255,0.15);border:none;color:#fff;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;z-index:10002">×</button>
      <button onclick="anuntLbNav(-1)" style="position:fixed;left:16px;top:50%;transform:translateY(-50%);background:rgba(255,255,255,0.12);border:none;color:#fff;width:52px;height:52px;border-radius:50%;cursor:pointer;font-size:28px;z-index:10002">‹</button>
      <img id="anunt-lb-img" src="${fotos[cur]}" style="max-width:calc(100vw - 140px);max-height:88vh;object-fit:contain;border-radius:10px">
      <button onclick="anuntLbNav(1)" style="position:fixed;right:16px;top:50%;transform:translateY(-50%);background:rgba(255,255,255,0.12);border:none;color:#fff;width:52px;height:52px;border-radius:50%;cursor:pointer;font-size:28px;z-index:10002">›</button>
      <div id="anunt-lb-cnt" style="position:fixed;bottom:20px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,0.6);font-size:14px;background:rgba(0,0,0,0.5);padding:4px 14px;border-radius:20px;z-index:10002">${cur+1}/${fotos.length}</div>
    </div>`);
  window._anuntLbCur = cur;
}

function anuntLbNav(dir) {
  const fotos = window._anuntFotos||[];
  window._anuntLbCur = Math.max(0, Math.min(fotos.length-1, (window._anuntLbCur||0)+dir));
  const img = document.getElementById('anunt-lb-img');
  const cnt = document.getElementById('anunt-lb-cnt');
  if(img) img.src = fotos[window._anuntLbCur];
  if(cnt) cnt.textContent = `${window._anuntLbCur+1}/${fotos.length}`;
}


function showArchivedConv(agent, idx) {
  const arhiva = JSON.parse(localStorage.getItem('chat_arhiva_' + agent) || '[]');
  const conv = arhiva[idx];
  if(!conv) return;
  closeM('conv-history');
  // Schimb la agentul respectiv
  const chip = document.querySelector(`.achip[onclick*="'${agent}'"]`);
  if(chip) chip.click();
  setTimeout(()=>{
    const msgs = document.getElementById('chat-msgs');
    if(!msgs) return;
    const ICONS = {manager:'🧠',auto:'🔧',documente:'📄',juridic:'⚖️',vanzare:'💰',itp:'🔬'};
    const NAMES = {manager:'Manager AutoAssist',auto:'Auto & Service',documente:'Documente',juridic:'Juridic',vanzare:'Vânzare',itp:'ITP & Service'};
    msgs.innerHTML = `<div style="text-align:center;padding:8px;font-size:11px;color:var(--t3);margin-bottom:8px">📁 Conversație arhivată din ${conv.data}</div>` +
      conv.mesaje.map(m => {
        const isAi = m.role === 'assistant';
        return `<div class="msg ${isAi?'ai':'user'}">
          <div class="mav ${isAi?'ai':'user'}">${isAi?(ICONS[agent]||'🤖'):'Tu'}</div>
          <div class="mb"><div class="mn">${isAi?(NAMES[agent]||'Agent'):'Tu'}</div><div class="mbu">${m.content}</div></div>
        </div>`;
      }).join('');
    msgs.scrollTop = msgs.scrollHeight;
  }, 300);
}

// ═══ FAVORITE + STATISTICI ANUNȚURI ═══
window._favIds = window._favIds || new Set();
function favToast(msg){
  let t=document.getElementById('fav-toast'); if(t) t.remove();
  t=document.createElement('div'); t.id='fav-toast';
  t.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#111a;backdrop-filter:blur(8px);background:rgba(20,24,40,.95);color:#fff;padding:10px 18px;border-radius:12px;font-size:13px;font-weight:700;z-index:100000;border:1px solid rgba(255,255,255,.15)';
  t.textContent=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),2200);
}
async function favLoadIds(){
  if(typeof supabaseClient==='undefined' || !supabaseClient || typeof currentUser==='undefined' || !currentUser) return;
  try{ const {data}=await supabaseClient.rpc('listing_fav_ids'); window._favIds=new Set((data||[]).map(String)); }catch(e){}
  favRefreshHearts();
}
function favHeartHtml(id,size){
  const on=window._favIds.has(String(id));
  return `<button class="fav-heart" data-id="${id}" onclick="event.stopPropagation();favToggle('${id}')" title="${on?'Scoate din favorite':'Salvează la favorite'}" style="background:rgba(0,0,0,.55);border:none;color:${on?'#ff4d6d':'#fff'};width:${size||36}px;height:${size||36}px;border-radius:50%;cursor:pointer;font-size:${Math.round((size||36)*0.52)}px;line-height:1;display:flex;align-items:center;justify-content:center">${on?'❤️':'🤍'}</button>`;
}
function favRefreshHearts(){
  document.querySelectorAll('.fav-heart').forEach(b=>{
    const on=window._favIds.has(String(b.dataset.id));
    b.textContent=on?'❤️':'🤍'; b.style.color=on?'#ff4d6d':'#fff';
    b.title=on?'Scoate din favorite':'Salvează la favorite';
  });
}
async function favToggle(id){
  if(typeof currentUser==='undefined' || !currentUser){ favToast('Autentifică-te ca să salvezi la favorite'); try{ openM('mo-login'); }catch(e){} return; }
  const sid=String(id), was=window._favIds.has(sid);
  if(was) window._favIds.delete(sid); else window._favIds.add(sid);
  favRefreshHearts();
  try{
    const {data,error}=await supabaseClient.rpc('listing_fav_toggle',{p_id:id});
    if(error) throw error;
    if(data) window._favIds.add(sid); else window._favIds.delete(sid);
    favRefreshHearts();
    favToast(data?'❤️ Salvat la favorite':'Scos din favorite');
    if(document.getElementById('sec-favorite')?.classList.contains('active') && !data) favLoadPage();
  }catch(e){
    if(was) window._favIds.add(sid); else window._favIds.delete(sid);
    favRefreshHearts(); favToast('Nu am putut salva. Încearcă din nou.');
  }
}
function adTrack(kind){
  const a=window._anuntCur; if(!a||!a.id||typeof currentUser==='undefined'||!currentUser||!supabaseClient) return;
  if(String(a.user_id)===String(currentUser.id)) return;
  try{ supabaseClient.rpc('listing_track',{p_id:a.id,p_kind:kind}).then(()=>{},()=>{}); }catch(e){}
}
async function favLoadPage(){
  const el=document.getElementById('fav-lista'); if(!el) return;
  if(typeof currentUser==='undefined' || !currentUser){ el.innerHTML='<div style="text-align:center;padding:30px;color:var(--t3)">Autentifică-te ca să vezi favoritele tale.</div>'; return; }
  el.innerHTML='<div style="text-align:center;padding:30px;color:var(--t3)">Se încarcă...</div>';
  let rows=[];
  try{ const {data,error}=await supabaseClient.rpc('my_favorites'); if(error) throw error; rows=data||[]; }catch(e){ el.innerHTML='<div style="text-align:center;padding:30px;color:var(--t3)">Nu am putut încărca favoritele.</div>'; return; }
  window._favRows=rows; window._favIds=new Set(rows.map(r=>String(r.id)));
  if(!rows.length){ el.innerHTML='<div style="text-align:center;padding:40px;color:var(--t3)"><div style="font-size:42px;margin-bottom:10px">🤍</div><div style="font-size:14px;font-weight:700">Nu ai nicio mașină la favorite</div><div style="font-size:12px;margin-top:6px">Apasă inimioara de pe un anunț ca să-l salvezi aici.</div><button class="btn btn-primary btn-sm" style="margin-top:14px" onclick="goTo(\'piata\')">🏪 Vezi AutoAssist Market</button></div>'; return; }
  el.innerHTML=rows.map((a,i)=>{
    const foto=(a.fotos&&a.fotos[0])||a.foto||'';
    const t=((a.brand||'')+' '+(a.model||'')+' '+(a.year||'')).trim().replace(/[<>&"]/g,'');
    const sub=[a.km?Number(a.km).toLocaleString('ro-RO')+' km':'',a.combustibil,a.cutie_viteze,[a.localitate,a.judet].filter(Boolean).join(', ')].filter(Boolean).join(' · ').replace(/[<>&"]/g,'');
    return `<div onclick="showAnuntModal(window._favRows[${i}])" style="display:flex;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;overflow:hidden;cursor:pointer;margin-bottom:10px">
      <div style="width:130px;min-height:100px;flex-shrink:0;background:rgba(79,125,255,0.1);position:relative;display:flex;align-items:center;justify-content:center">${foto?`<img src="${foto}" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`:'<span style="font-size:40px">🚗</span>'}${a.status==='vandut'?aaSoldBanner(14):''}</div>
      <div style="flex:1;min-width:0;padding:10px 14px;display:flex;flex-direction:column;justify-content:space-between;gap:4px">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div style="font-size:15px;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t}</div>${favHeartHtml(a.id,34)}</div>
        <div style="font-size:11px;color:var(--t3)">${sub}</div>
        <div style="font-size:17px;font-weight:900;color:var(--gold)">${Number(a.pret).toLocaleString('ro-RO')} €</div>
      </div></div>`;
  }).join('');
}
// statistici pentru proprietar: umple elementele .ad-stats[data-id]
async function adLoadStats(ids){
  if(!ids||!ids.length||typeof supabaseClient==='undefined'||!supabaseClient) return {};
  try{ const {data}=await supabaseClient.rpc('listing_stats',{p_ids:ids}); return data||{}; }catch(e){ return {}; }
}
function adStatsHtml(s){
  s=s||{views:0,views7:0,phone:0,sms:0,wa:0,favs:0};
  const c=(ic,n,l)=>`<div style="flex:1;min-width:70px;text-align:center;background:rgba(255,255,255,0.05);border-radius:8px;padding:6px 4px"><div style="font-size:15px;font-weight:900">${ic} ${n}</div><div style="font-size:9px;color:var(--t3);font-weight:600">${l}</div></div>`;
  return `<div style="display:flex;gap:6px;flex-wrap:wrap">${c('👁️',s.views,'vizualizări')}${c('❤️',s.favs,'la favorite')}${c('📞',s.phone,'număr afișat')}${c('💬',(+s.sms||0)+(+s.wa||0),'mesaje')}</div><div style="font-size:10px;color:var(--t3);margin-top:4px;text-align:center">Ultimele 7 zile: ${s.views7} vizualizări</div>`;
}
async function adFillStats(){
  const els=[...document.querySelectorAll('.ad-stats[data-id]')]; if(!els.length) return;
  const st=await adLoadStats(els.map(e=>e.dataset.id));
  els.forEach(e=>{ e.innerHTML=adStatsHtml(st[e.dataset.id]); });
}

// ═══ ANUNȚURI SIMILARE + ALTE ANUNȚURI ALE VÂNZĂTORULUI ═══
window._adMiniSets=[];
function adMiniCards(rows){
  const si=window._adMiniSets.push(rows)-1;
  return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">`+rows.map((r,i)=>{
    const f=(r.fotos&&r.fotos[0])||r.foto||''; const t=((r.brand||'')+' '+(r.model||'')+' '+(r.year||'')).trim().replace(/[<>&"]/g,'');
    return `<div onclick="showAnuntModal(window._adMiniSets[${si}][${i}])" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;overflow:hidden;cursor:pointer"><div style="height:90px;background:rgba(79,125,255,0.1);display:flex;align-items:center;justify-content:center;font-size:32px;overflow:hidden">${f?`<img src="${f}" loading="lazy" style="width:100%;height:100%;object-fit:cover">`:'🚗'}</div><div style="padding:8px 10px"><div style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</div><div style="font-size:10px;color:var(--t3);margin:2px 0">${r.km?Number(r.km).toLocaleString('ro-RO')+' km':''}${r.combustibil?' · '+String(r.combustibil).replace(/[<>&"]/g,''):''}</div><div style="font-size:14px;font-weight:900;color:var(--gold)">${Number(r.pret).toLocaleString('ro-RO')} €</div></div></div>`;
  }).join('')+`</div>`;
}
async function adSimilarFetch(a,limit,excludeIds){
  if(typeof supabaseClient==='undefined'||!supabaseClient) return [];
  const pret=Number(a.pret)||0, an=Number(a.year)||0;
  let q=supabaseClient.from('listings').select('*').eq('status','activ').order('created_at',{ascending:false}).limit(40);
  if(a.brand) q=q.eq('brand',a.brand);
  const {data}=await q; let rows=(data||[]).filter(r=>String(r.id)!==String(a.id)&&!(excludeIds||[]).includes(String(r.id)));
  const sc=r=>{ let x=0; if(a.model&&r.model===a.model) x+=3; if(pret&&r.pret) x+=Math.max(0,2-Math.abs(r.pret-pret)/pret*4); if(an&&r.year) x+=Math.max(0,2-Math.abs(r.year-an)/3); if(a.combustibil&&r.combustibil===a.combustibil) x+=1; return x; };
  rows.sort((m,n)=>sc(n)-sc(m));
  return rows.slice(0,limit);
}
async function adSimilarLoad(a){
  const el=document.getElementById('anunt-similar'); if(!el) return;
  try{
    const rows=await adSimilarFetch(a,6);
    if(!rows.length||!document.getElementById('anunt-similar')) return;
    el.innerHTML='<div style="font-size:13px;font-weight:700;color:var(--t3);letter-spacing:1px;margin:6px 0 10px">🚗 ANUNȚURI SIMILARE</div>'+adMiniCards(rows);
  }catch(e){}
}
async function adSellerFetch(a){
  const {data}=await supabaseClient.from('listings').select('*').eq('user_id',a.user_id).eq('status','activ').order('created_at',{ascending:false}).limit(30);
  return (data||[]).filter(r=>String(r.id)!==String(a.id));
}
async function adSellerInit(a){
  if(!a||!a.id||!a.user_id||typeof supabaseClient==='undefined'||!supabaseClient) return;
  try{
    const rows=await adSellerFetch(a); const b=document.getElementById('anunt-seller-btn');
    if(!b||!rows.length) return;
    window._adSellerRows=rows; b.style.display='flex'; b.textContent='👤 Alte anunțuri ale vânzătorului ('+rows.length+')';
  }catch(e){}
}
function adSellerOpen(){
  const l=document.getElementById('anunt-seller-list'); const rows=window._adSellerRows; if(!l||!rows) return;
  if(l.style.display==='block'){ l.style.display='none'; return; }
  l.innerHTML=adMiniCards(rows); l.style.display='block'; l.scrollIntoView({behavior:'smooth',block:'nearest'});
}
// similare în josul Pieței Auto (după marca căutată / filtrată)
async function piataSimilarLoad(){
  const el=document.getElementById('piata-similar'); if(!el) return;
  const rez=window._piataRezultate||[]; const fb=document.getElementById('piata-f-brand')?.value||'';
  const ref=rez[0]; const brand=fb||(ref&&ref.brand); const q=(document.getElementById('piata-search')?.value||'').trim();
  if(!brand||(!fb&&!q)){ el.innerHTML=''; return; }
  try{
    const base=ref||{brand}; base.brand=brand;
    const rows=await adSimilarFetch(base,6,rez.map(r=>String(r.id)));
    if(!rows.length){ el.innerHTML=''; return; }
    el.innerHTML='<div style="font-size:14px;font-weight:800;margin:22px 0 10px">🚗 Anunțuri similare care te-ar putea interesa</div>'+adMiniCards(rows);
  }catch(e){}
}
