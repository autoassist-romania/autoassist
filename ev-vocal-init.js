// ═══ ELECTRIC EV ═══
function calcEV() {
  const auto = parseFloat(document.getElementById('ev-auto')?.value) || 0;
  const bat = parseFloat(document.getElementById('ev-bat')?.value) || 0;
  const dist = parseFloat(document.getElementById('ev-dist')?.value) || 0;
  const el = document.getElementById('ev-result');
  if(!el || !auto || !bat) return;

  const kmDisp = (auto * bat / 100);
  const ajunge = kmDisp >= dist;
  const procRamas = dist > 0 ? Math.max(0, ((kmDisp - dist) / auto * 100)).toFixed(0) : (bat).toFixed(0);

  el.innerHTML = `
    <div style="padding:14px;background:${ajunge?'rgba(0,232,154,0.08)':'rgba(255,79,109,0.08)'};border:1px solid ${ajunge?'rgba(0,232,154,0.25)':'rgba(255,79,109,0.25)'};border-radius:var(--rs)">
      <div style="font-size:${ajunge?'var(--green)':'var(--red)'};font-weight:800;font-size:14px;color:${ajunge?'var(--green)':'var(--red)'}">${ajunge?'✅ Ajungi la destinație!':'⚠️ Baterie insuficientă!'}</div>
      <div style="margin-top:8px;display:flex;flex-direction:column;gap:5px">
        <div style="font-size:12px;color:var(--t2)">🔋 Km disponibili: <strong style="color:var(--text)">${kmDisp.toFixed(0)} km</strong></div>
        <div style="font-size:12px;color:var(--t2)">📍 Distanță destinație: <strong style="color:var(--text)">${dist} km</strong></div>
        <div style="font-size:12px;color:var(--t2)">⚡ Baterie la sosire: <strong style="color:${ajunge?'var(--green)':'var(--red)'}">${ajunge?procRamas+'%':'0% — Reîncărcă!'}</strong></div>
        ${!ajunge?'<div style="font-size:12px;color:var(--amber);margin-top:4px">💡 Caută o stație de încărcare la maxim '+Math.floor(kmDisp*0.8)+' km de la plecare</div>':''}
      </div>
    </div>
  `;
}

function cautaStatii() {
  const oras = document.getElementById('ev-oras')?.value?.trim() || '';
  const el = document.getElementById('ev-statii');
  if(!el) return;
  el.innerHTML = '<div style="text-align:center;padding:16px;color:var(--t3)">⏳ Se caută stații...</div>';
  
  function showResults(location) {
    const q = encodeURIComponent('statie incarcare electrica ' + location);
    const mapsUrl = 'https://www.google.com/maps/search/' + q;
    el.innerHTML = '<div style="display:flex;flex-direction:column;gap:10px">'
      + '<div style="padding:14px;background:rgba(0,232,154,0.08);border:1px solid rgba(0,232,154,0.2);border-radius:12px">'
      + '<div style="font-weight:800;color:var(--green);margin-bottom:6px">📍 Stații de încărcare în ' + location + '</div>'
      + '<div style="font-size:12px;color:var(--t2);margin-bottom:12px">Deschide Google Maps pentru a vedea toate stațiile disponibile în timp real — inclusiv disponibilitate și tip conector.</div>'
      + '<a href="' + mapsUrl + '" target="_blank" style="display:block;background:linear-gradient(135deg,#4285f4,#0f9d58);color:#fff;text-decoration:none;text-align:center;padding:12px;border-radius:10px;font-weight:700;font-size:13px">🗺️ Deschide pe Google Maps →</a>'
      + '</div>'
      + '<div style="padding:12px 14px;background:var(--s2);border:1px solid var(--b1);border-radius:10px;font-size:12px;color:var(--t2)">'
      + '💡 Pe hartă vei vedea stații TESLA, OMV Plug, RENOVATIO, E.ON Drive, Electrice și altele cu disponibilitate în timp real.'
      + '</div>'
      + '</div>';
  }

  if(!oras) {
    if(navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          fetch('https://nominatim.openstreetmap.org/reverse?lat='+pos.coords.latitude+'&lon='+pos.coords.longitude+'&format=json&accept-language=ro')
            .then(r=>r.json()).then(d=>{
              const city = d.address.city||d.address.town||d.address.county||'Romania';
              if(document.getElementById('ev-oras')) document.getElementById('ev-oras').value = city;
              showResults(city);
            }).catch(()=>showResults('România'));
        },
        ()=>showResults('București')
      );
    } else { showResults('București'); }
  } else {
    showResults(oras);
  }
}

// ═══ ASISTENT VOCAL ═══
let micActive = false;
let voiceHistory = [];

let _conv = false; // modul conversație: ascultă → răspunde → ascultă din nou, fără apăsări

function _micUI(state){
  const btn=document.getElementById('mic-status'), label=document.getElementById('mic-label'), sub=document.getElementById('mic-sub');
  if(!btn) return;
  if(state==='listen'){
    btn.style.background='linear-gradient(135deg,var(--red),#cc0033)'; btn.style.boxShadow='0 8px 32px rgba(255,79,109,0.5)';
    btn.innerHTML='<span style="font-size:48px">🔴</span>';
    label.textContent='Te ascult... (apasă pentru stop)'; sub.textContent='Vorbește normal, în română';
  } else if(state==='think'){
    btn.style.background='linear-gradient(135deg,#f5a623,#e08a00)'; btn.style.boxShadow='0 8px 32px rgba(245,166,35,0.4)';
    btn.innerHTML='<span style="font-size:48px">💬</span>';
    label.textContent='Răspund... (apasă pentru stop)'; sub.textContent='Apasă pe microfon pentru următoarea întrebare';
  } else {
    btn.style.background='linear-gradient(135deg,var(--accent),var(--accent2))'; btn.style.boxShadow='0 8px 32px rgba(79,125,255,0.4)';
    btn.innerHTML='<span style="font-size:48px">🎙️</span>';
    label.textContent='Apasă pentru a vorbi'; sub.textContent='Asistentul tău AI este gata să te ajute';
  }
}

function endConversation(){
  _conv = false; micActive = false;
  const r = window._micRec;
  if(r){ r._cancel = true; try{ clearTimeout(r._timer); }catch(e){} try{ r.abort(); }catch(e){ try{ r.stop(); }catch(_){} } }
  _micUI('idle');
}

function toggleMic() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SpeechRec) {
    showNotification('Microfon indisponibil','Browserul tău nu suportă recunoașterea vocală. Folosește Chrome sau Edge.');
    return;
  }
  if(_conv) { endConversation(); if(typeof stopVoice==='function') stopVoice(); if(window.speechSynthesis) window.speechSynthesis.cancel(); return; }
  _conv = true;
  if(window.speechSynthesis) window.speechSynthesis.cancel();
  if(typeof stopVoice==='function') stopVoice();
  micListen();
}

function micListen() {
  if(!_conv) return;
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const sub = document.getElementById('mic-sub');
  micActive = true;
  _micUI('listen');

  const rec = new SpeechRec();
  window._micRec = rec;
  rec.lang = 'ro-RO';
  rec.continuous = true;
  rec.interimResults = true;
  let _lastTranscript = '';

  rec.onresult = function(e) {
    if(rec._cancel || !_conv) return;
    let transcript = '', lastFinal = true;
    for(let i=0;i<e.results.length;i++){
      transcript += (transcript?' ':'') + e.results[i][0].transcript;
      lastFinal = e.results[i].isFinal;
    }
    transcript = transcript.trim();
    if(!transcript) return;
    _lastTranscript = transcript;
    if(sub) sub.textContent = 'Ai spus: "' + transcript + '"';

    // trimite repede: 0,5 s după rezultat final, 1,1 s după ultimul cuvânt provizoriu
    clearTimeout(rec._timer);
    rec._timer = setTimeout(async () => {
      if(rec._cancel || !_conv) return;
      const q = _lastTranscript.trim(); _lastTranscript = '';
      if(q.length < 3) return;
      // cât răspunde, microfonul e oprit (altfel se aude pe el însuși); apoi se redeschide singur
      rec._cancel = true; micActive = false;
      try{ rec.abort(); }catch(_){ try{ rec.stop(); }catch(__){} }
      _micUI('think');
      try{ await askVoice(q); }catch(err){ console.log('askVoice:', err); }
      _conv = false; _micUI('idle'); // o apăsare = o întrebare
    }, lastFinal ? 500 : 1100);
  };

  rec.onerror = function(e) {
    if(e.error==='aborted'||e.error==='no-speech') return;
    if(e.error==='network' && document.hidden){ endConversation(); return; }
    showNotification('Eroare microfon', e.error === 'not-allowed' ? 'Permite accesul la microfon în browser!' : 'Eroare: ' + e.error);
    endConversation();
  };

  // sesiunea se închide singură după liniște lungă: o redeschid cât timp conversația e activă
  rec.onend = function() {
    if(_conv && !rec._cancel){ _conv = false; micActive = false; _micUI('idle'); }
  };

  try{ rec.start(); }catch(e){ setTimeout(micListen, 500); }
}

async function askVoice(question) {
  // Verificare limită gratuit
  if(!isPremium()) {
    const usage = getUsage('vocal_queries');
    if(usage >= FREE_LIMITS.vocal_queries) {
      const resultEl = document.getElementById('voice-result');
      const textEl = document.getElementById('voice-text');
      if(resultEl) resultEl.style.display = 'block';
      if(textEl) textEl.innerHTML = '<span style="color:var(--amber)">⚠️ Ai folosit cele <strong>3 întrebări vocale gratuite</strong> de azi. Revino mâine sau activează Premium!</span>';
      showUpgradeModal('vocal_queries');
      endConversation();
      return;
    }
    incrementUsage('vocal_queries');
  }
  const resultEl = document.getElementById('voice-result');
  const textEl = document.getElementById('voice-text');
  const histEl = document.getElementById('voice-history');

  if(resultEl) resultEl.style.display = 'block';
  if(textEl) textEl.innerHTML = '<span style="color:var(--t3)">⏳ Procesez întrebarea...</span>';

  // Build context despre mașini
  const carContext = cars.length > 0
    ? 'Utilizatorul are ' + cars.length + ' mașin(i) în garaj: ' + cars.map(c => c.plate + ' (' + c.brand + ' ' + c.model + ')').join(', ') + '.'
    : 'Utilizatorul nu are mașini adăugate în garaj.';

  // Alertele se trimit DOAR la prima întrebare din sesiune
  const alerts = [];
  cars.forEach(c => Object.entries(c.docs||{}).forEach(([k,v]) => {
    const d = Math.ceil((new Date(v)-new Date())/864e5);
    if(v && d <= 30) { const NM={rca:'asigurarea RCA',itp:'inspecția tehnică periodică (ITP)',rov:'rovinieta',ext:'extinctorul',trz:'trusa medicală'}; alerts.push((NM[k]||k) + ' pentru ' + c.plate + (d<0?' a expirat de '+Math.abs(d)+' zile':(d===0?' expiră azi':' expiră în ' + d + ' zile'))); }
  }));

  const eFirstQuestion = voiceHistory.length === 0;
  const alertContext = eFirstQuestion && alerts.length > 0
    ? 'ATENȚIE — alerte active: ' + alerts.join(', ') + '. Menționează acest lucru DOAR la acest prim răspuns, nu și la întrebările următoare.'
    : '';

  const _vg=localStorage.getItem('voice-gender')||'female'; const _vn=(localStorage.getItem('voice-name-'+_vg)||(_vg==='male'?'Emil':'Alina')).slice(0,30);
  const systemPrompt = `Ești ${_vn}, asistentul vocal auto pentru șoferii români. Răspunzi scurt și natural, ca într-o conversație normală — max 2-3 propoziții. NU te prezenta și NU menționa platforma la fiecare mesaj. NU repeta ce ai spus anterior. Vorbești simplu, fără markdown, fără liste. Răspunsul este citit cu voce tare: NU folosi prescurtări sau abrevieri (scrie „rovinieta”, „extinctorul”, „trusa medicală”, „inspecția tehnică periodică”, nu „ROV”, „EXT”, „TRZ”), scrie numerele cu litere unde sună natural, și grupează alertele pe scurt. ${carContext}${alertContext ? ' ' + alertContext : ''}`;

  let reply = '';

  // Încearcă mai întâi API key-ul personal (admin/utilizator avansat)
  const personalKey = localStorage.getItem('autoassist-api-key');

  // Construiesc istoricul în format Claude messages
  const voiceMessages = voiceHistory.slice(0,10).reverse().flatMap(h => [
    {role:'user', content: h.q},
    {role:'assistant', content: h.a}
  ]);
  voiceMessages.push({role:'user', content: question});

  if(personalKey) {
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {'Content-Type':'application/json','x-api-key':personalKey,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
        body: JSON.stringify({
          model: 'claude-haiku-5-5',
          max_tokens: 300,
          system: systemPrompt,
          messages: voiceMessages
        })
      });
      const data = await res.json();
      if(!data.error) reply = data.content[0].text;
    } catch(e) {}
  }

  // Fără key personal: streaming prin serverul AutoAssist (Gemini pt. întrebări tehnice, Claude pt. rest)
  let _tq = null;
  if(!reply) {
    try {
      const gender0 = localStorage.getItem('voice-gender') || 'female';
      const rate0 = parseFloat(localStorage.getItem('voice-rate') || '1.0');
      const pitch0 = parseFloat(localStorage.getItem('voice-pitch') || '1');
      window.speechSynthesis && window.speechSynthesis.cancel();
      _tq = ttsStreamStart(gender0, rate0, pitch0);
      let sbuf = '', firstOut = true;
      const flush = (final) => {
        // max 2 cereri de voce / răspuns: prima propoziție imediat, restul odată
        if(firstOut){
          const m = sbuf.match(/^[\s\S]{14,}?([.!?;:]|,(?=\s[\s\S]{12,}))(\s|$)/);
          if(m){ ttsStreamPush(_tq, m[0]); sbuf = sbuf.slice(m[0].length); firstOut = false; }
        }
        if(final && sbuf.trim()){ ttsStreamPush(_tq, sbuf); sbuf=''; firstOut = false; }
      };
      reply = await aaChatStream({
        messages: voiceMessages, system: systemPrompt, mode: 'voice',
        onText: (d, full) => { if(textEl) textEl.textContent = full; sbuf += d; flush(false); }
      });
      flush(true);
    } catch(e) { console.log('voice stream error:', e.message); if(_tq){ ttsStreamEnd(_tq); _tq = null; stopVoice(); } }
  }

  // Fallback cu răspunsuri contextuale dacă serverul nu răspunde
  if(!reply) {
    const responses = {
      'rca': cars.length > 0 ? `Ai ${cars.length} mașin(i) înregistrate. Verifică datele RCA în secțiunea Documente.` : 'Adaugă mașina în garaj pentru a vedea statusul RCA.',
      'itp': 'Poți verifica și programa ITP direct din aplicație — secțiunea ITP & Service.',
      'garaj': cars.length > 0 ? `Ai ${cars.length} mașin(i) în garaj: ${cars.map(c=>c.plate).join(', ')}.` : 'Nu ai mașini adăugate încă.',
      'alerte': alerts.length > 0 ? `Ai ${alerts.length} alertă activă: ${alerts[0]}` : 'Toate documentele sunt în regulă!',
      'iarna': 'Pentru iarnă verifică anvelope cu minim 4mm profil, antigel la -25°C și bateria. Montează anvelopele când temperatura scade sub 7°C.',
      'combustibil': 'Economisești combustibil accelerând lin, menținând viteza constantă pe autostradă și verificând presiunea anvelopelor lunar.',
      'asigur': 'Poți compara oferte RCA de la 7 asigurători direct din secțiunea Asigurări.',
      'tractare': 'Poți solicita asistență rutieră direct din aplicație — secțiunea Asistență Rutieră.',
    };
    const key = Object.keys(responses).find(k => question.toLowerCase().includes(k));
    reply = key ? responses[key] : 'Momentan nu pot răspunde. Verifică conexiunea la internet și încearcă din nou.';
  }

  if(textEl) textEl.textContent = reply;

  // Text to speech
  if(reply) {
    if(_tq){
      ttsStreamEnd(_tq);
      await _tq.done;
    } else {
      window.speechSynthesis && window.speechSynthesis.cancel();
      const savedRate = parseFloat(localStorage.getItem('voice-rate') || '1.0');
      const savedPitch = parseFloat(localStorage.getItem('voice-pitch') || '1');
      const savedGender = localStorage.getItem('voice-gender') || 'female';
      await speakRomanian(reply, savedGender, savedRate, savedPitch);
    }
  }

  // Add to history
  voiceHistory.unshift({q: question, a: reply, time: new Date().toLocaleTimeString('ro-RO', {hour:'2-digit',minute:'2-digit'})});
  if(histEl) {
    histEl.innerHTML = voiceHistory.slice(0,5).map(h=>`
      <div style="padding:12px;background:var(--s2);border-radius:var(--rs);border:1px solid var(--b1)">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <div style="font-size:11px;font-weight:700;color:var(--accent)">Tu: ${h.q}</div>
          <div style="font-size:10px;color:var(--t3)">${h.time}</div>
        </div>
        <div style="font-size:12.5px;color:var(--t2);line-height:1.6">${h.a}</div>
      </div>
    `).join('');
  }
}

// ═══ INIT ═══
renderAll();

// ═══ SUPABASE INIT ═══
const SUPABASE_URL = 'https://zspcknjuqdjfxtqrqhhm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_RmFzZ_dbldq2J-6aAmZYlg_9iGPYLFA';
const supabaseClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    detectSessionInUrl: true,
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'autoassist-auth',
    storage: window.localStorage,
    flowType: 'pkce'
  }
}) : null;

// currentUser declarat global la top (nu redeclarat)
const _splashStart = Date.now();
function dismissOverlay() {
  const elapsed = Date.now() - _splashStart;
  const wait = Math.max(0, 1200 - elapsed);
  const overlay = document.getElementById('app-init-overlay');
  if(overlay){ setTimeout(()=>{ overlay.style.opacity='0'; setTimeout(()=>overlay.style.display='none',200); }, wait); }
}

// Check auth on load
async function initAuth() {
  // Safety: ALWAYS dismiss overlay after max 2s, indiferent ce se întâmplă
  setTimeout(function(){
    const ov = document.getElementById('app-init-overlay');
    if(ov && ov.style.display !== 'none'){ ov.style.opacity='0'; setTimeout(()=>ov.style.display='none',200); }
    if(!document.querySelector('.sec.active')) {
      if(currentUser) {
        const saved = aaStartSec();
        const validSections = {includes:function(x){return !!x&&x!=='landing'&&!!document.getElementById('sec-'+x);}};
        _applySection((saved && validSections.includes(saved)) ? saved : 'dashboard');
      } else {
        _applySection('landing');
      }
    }
  }, 2000);

  if(!supabaseClient) {
    _applySection('landing');
    const ov = document.getElementById('app-init-overlay');
    if(ov){ ov.style.opacity='0'; setTimeout(()=>ov.style.display='none',300); }
    return;
  }

  // CRITICAL: For OAuth redirect on mobile/PWA
  // Supabase puts tokens in URL hash - we must wait for it to process
  // Check for password recovery
  const recoveryType = sessionStorage.getItem('aa_recovery_type');
  const recoveryToken = sessionStorage.getItem('aa_recovery_token');
  if(recoveryType === 'recovery' && recoveryToken){
    sessionStorage.removeItem('aa_recovery_type');
    sessionStorage.removeItem('aa_recovery_token');
    history.replaceState({sec:'dashboard',idx:0}, '', window.location.pathname);
    // Dismiss overlay first, then show reset modal
    _applySection('dashboard');
    const ov2 = document.getElementById('app-init-overlay');
    if(ov2){ ov2.style.opacity='0'; setTimeout(()=>{ ov2.style.display='none'; openM('reset-new-pass'); },400); }
    else { setTimeout(()=>openM('reset-new-pass'), 400); }
    return;
  }

  const hash = sessionStorage.getItem('aa_oauth_hash') || window.location.hash;
  const query = sessionStorage.getItem('aa_oauth_code') || window.location.search;
  if(sessionStorage.getItem('aa_oauth_hash')) sessionStorage.removeItem('aa_oauth_hash');
  if(sessionStorage.getItem('aa_oauth_code')) sessionStorage.removeItem('aa_oauth_code');
  const hashParams = new URLSearchParams(hash.substring(1));
  const queryParams = new URLSearchParams(query);

  // PKCE flow: ?code= in URL - schimb codul cu sesiunea
  if(query.includes('code=')) {
    try {
      const code = queryParams.get('code');
      if(code) {
        const { data, error } = await supabaseClient.auth.exchangeCodeForSession(code);
        history.replaceState({sec:'dashboard',idx:0}, '', window.location.pathname);
        if(!error && data?.session?.user) {
          currentUser = data.session.user;
          updateUserUI(data.session.user);
          await loadUserData(data.session.user.id);
          setTimeout(()=>{if(typeof showDevBar==='function')showDevBar();}, 500);
          _applySection((()=>{const s=aaStartSec();return(s&&s!=='landing'&&document.getElementById('sec-'+s))?s:'dashboard';})());
          dismissOverlay();
          return;
        }
      }
    } catch(e) { console.error('exchangeCodeForSession error:', e); }
  }

  // Implicit flow: #access_token in hash
  if(hash.includes('access_token') || hash.includes('refresh_token')) {
    await new Promise(r => setTimeout(r, 400));
    const type = hashParams.get('type');
    if(type === 'recovery') {
      sessionStorage.removeItem('aa_recovery_type');
      history.replaceState({sec:'dashboard',idx:0}, '', window.location.pathname);
      setTimeout(()=>openM('reset-new-pass'), 400);
      return;
    }
    history.replaceState({sec:'dashboard',idx:0}, '', window.location.pathname);
    let session = null;
    for(let i = 0; i < 5; i++) {
      const { data } = await supabaseClient.auth.getSession();
      if(data?.session?.user) { session = data.session; break; }
      await new Promise(r => setTimeout(r, 300));
    }
    if(session?.user) {
      currentUser = session.user;
      updateUserUI(session.user);
      await loadUserData(session.user.id);
      if(typeof vanzRenderTarif==='function') setTimeout(vanzRenderTarif, 300);
      if(typeof referralSync==='function') setTimeout(referralSync, 3500);
      if(typeof favLoadIds==='function') setTimeout(favLoadIds, 1500);
      if(typeof syncVoiceNamesFromAccount==='function') setTimeout(syncVoiceNamesFromAccount, 1200);
      setTimeout(()=>{if(typeof showDevBar==='function')showDevBar();}, 500);
      _applySection((()=>{const s=aaStartSec();return(s&&s!=='landing'&&document.getElementById('sec-'+s))?s:'dashboard';})());
      dismissOverlay();
      return;
    }
  }

  // Get current session
  const { data: { session } } = await supabaseClient.auth.getSession();
  if(session?.user) {
    currentUser = session.user;
    updateUserUI(session.user);
    await loadUserData(session.user.id);
    setTimeout(()=>{if(typeof showDevBar==='function')showDevBar();}, 500);
    _applySection((()=>{const s=aaStartSec();return(s&&s!=='landing'&&document.getElementById('sec-'+s))?s:'dashboard';})());
  } else {
    _applySection('landing');
  }

  // Show app after auth check — minimum 300ms splash vizibil (doar cât să nu clipească)
  dismissOverlay();


  supabaseClient.auth.onAuthStateChange(async (event, session) => {
    if(event === 'PASSWORD_RECOVERY') {
      closeM('login');
      openM('reset-new-pass');
      return;
    }
    // Ignor reînnoirile automate de token și evenimentul inițial — altfel se reîncarcă tot în buclă
    if(event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
      if(session?.user) currentUser = session.user;
      return;
    }
    // Dacă userul e deja logat și primesc iar SIGNED_IN pentru același user, nu reîncarc nimic
    if(event === 'SIGNED_IN' && currentUser && session?.user?.id === currentUser.id) return;

    if(session?.user) {
      try{ var _pu=sessionStorage.getItem('aa_uid'); if(_pu && _pu!==session.user.id) sessionStorage.removeItem('aa_last_sec'); sessionStorage.setItem('aa_uid',session.user.id); }catch(e){}
      currentUser = session.user;
      updateUserUI(session.user);
      await loadUserData(session.user.id);
      if(typeof vanzRenderTarif==='function') setTimeout(vanzRenderTarif, 300);
      if(typeof referralSync==='function') setTimeout(referralSync, 3500);
      if(typeof favLoadIds==='function') setTimeout(favLoadIds, 1500);
      if(typeof syncVoiceNamesFromAccount==='function') setTimeout(syncVoiceNamesFromAccount, 1200);
      closeM('login');
      closeM('signup');
      await loadAgentHistory(curAgent);
      if(typeof showDevBar==='function')showDevBar();
      const saved = aaStartSec();
      const validSections = {includes:function(x){return !!x&&x!=='landing'&&!!document.getElementById('sec-'+x);}};
      _applySection((saved && validSections.includes(saved)) ? saved : 'dashboard');
    } else {
      currentUser = null;
      updateUserUI(null);
      _applySection('landing');
    }
  });
}

function aaUserIsPremium(user){
  if(!user) return false;
  var own=['autoassist.romania@gmail.com','calin_nicole93@yahoo.com','calin_nicolae93@yahoo.com','calin.catalin.romania@gmail.com'];
  if(own.indexOf((user.email||'').toLowerCase())>=0) return true;
  if(window.myFleet && window.myFleet._uid===user.id && window.myFleet.active) return true;
  var am=user.app_metadata||{};
  if(am.premium!==true) return false;
  return !am.premium_until || Date.parse(am.premium_until)>Date.now();
}
function aaSetPlanLabel(el, user){
  try{ var pb=document.getElementById('sidebar-premium-btn'); if(pb) pb.style.display=(user&&!aaUserIsPremium(user))?'flex':'none'; }catch(e){}
  if(aaUserIsPremium(user)){
    el.innerHTML='Plan Premium <span style="background:linear-gradient(135deg,#f0b429,#e09e1a);color:#000;font-size:9px;font-weight:800;padding:2px 6px;border-radius:8px;margin-left:4px">PRO</span>';
  } else { el.textContent='Plan Gratuit'; }
}
function aaRefreshPlanLabel(){
  try{
    var el=document.getElementById('upill-plan');
    if(el && typeof currentUser!=='undefined' && currentUser) aaSetPlanLabel(el, currentUser);
  }catch(e){}
}

function updateUserUI(user) {
  const nameEl = document.getElementById('upill-name') || document.querySelector('.upill div div:first-child');
  const planEl = document.getElementById('upill-plan') || document.querySelector('.upill div div:last-child');
  const emailEl = document.getElementById('upill-email');
  const avatarEl = document.getElementById('upill-avatar');
  const mobLoginBtn = document.getElementById('mob-login-btn');
  const mobAvatar = document.getElementById('mob-user-btn');

  try{ document.body.classList.toggle('aa-logged', !!user); }catch(e){}
  if(user) {
    const name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Utilizator';
    const email = user.email || '';
    if(nameEl) nameEl.textContent = name;
    if(planEl) aaSetPlanLabel(planEl, user);
    if(emailEl){ emailEl.textContent = email; emailEl.style.display = 'none'; }
    const lgBtn=document.getElementById('sidebar-logout-btn'); if(lgBtn) lgBtn.style.display='flex';
    if(avatarEl){ avatarEl.textContent = name.charAt(0).toUpperCase(); avatarEl.style.background='linear-gradient(135deg,#00e89a,#4f7dff)'; }
    if(mobLoginBtn) mobLoginBtn.style.display='none';
    const mobSignupBtn = document.getElementById('mob-signup-btn');
    if(mobSignupBtn) mobSignupBtn.style.display='none';
    const addBtn = document.getElementById('topbar-add-btn');
    if(addBtn) addBtn.style.display='';
    const mobAddBtn = document.getElementById('mob-add-car-btn');
    if(mobAddBtn) mobAddBtn.style.display='';
    if(mobAvatar){ mobAvatar.style.display='flex'; mobAvatar.textContent=name.charAt(0).toUpperCase(); }

    const memEl = document.getElementById('mem-status');
    if(memEl) memEl.innerHTML = '🧠 Memoria agentului este <span style="color:var(--green)">activă</span>';
    if(user) setTimeout(()=>{if(typeof showDevBar==='function')showDevBar();}, 500);
  } else {
    if(nameEl) nameEl.textContent = 'Intră în cont';
    if(planEl) planEl.textContent = 'Apasă pentru login';
    if(emailEl){ emailEl.textContent = ''; emailEl.style.display='none'; }
    const lgBtn2=document.getElementById('sidebar-logout-btn'); if(lgBtn2) lgBtn2.style.display='none';
    if(avatarEl){ avatarEl.textContent = 'AA'; avatarEl.style.background='linear-gradient(135deg,#4f7dff,#7c5cfc)'; }
    if(mobLoginBtn) mobLoginBtn.style.display='flex';
    const mobSignupBtn2 = document.getElementById('mob-signup-btn');
    if(mobSignupBtn2) mobSignupBtn2.style.display='flex';
    const addBtn2 = document.getElementById('topbar-add-btn');
    if(addBtn2) addBtn2.style.display='none';
    const mobAddBtn2 = document.getElementById('mob-add-car-btn');
    if(mobAddBtn2) mobAddBtn2.style.display='none';
    if(mobAvatar) mobAvatar.style.display='none';
    const devBar = document.getElementById('dev-premium-bar');
    if(devBar) devBar.style.display='none';
    // Clear cars when not logged in - don't show other users' data
    cars = [];
    renderAll();
  }
}

async function loadUserData(userId) {
  // Load from user-specific localStorage cache immediately
  const cached = localStorage.getItem('autoassist-cars-' + userId);
  if(cached) {
    try { cars = JSON.parse(cached); renderAll(); } catch(e){}
  }
  if(!supabaseClient) return;
  try {
    // Flota mea (dacă există) — leagă automat invitațiile după email și activează Premium prin flotă
    if(typeof loadMyFleet === 'function') await loadMyFleet(userId);
    const fleetId = (window.myFleet && window.myFleet._uid === userId) ? window.myFleet.id : null;
    let carsQ = supabaseClient.from('cars').select('*');
    carsQ = fleetId ? carsQ.or('user_id.eq.' + userId + ',fleet_id.eq.' + fleetId) : carsQ.eq('user_id', userId);
    const { data, error } = await carsQ;
    if(error) { console.log('Supabase load error:', error); return; }
    // ID-urile mașinilor văzute în cloud pe acest dispozitiv: o mașină locală care NU mai e în cloud dar a fost
    // văzută acolo înainte a fost ștearsă de pe alt dispozitiv -> o scoatem și de aici (nu o mai „readucem la viață").
    const knownKey = 'aa_cloud_car_ids_' + userId;
    let known = new Set(); try{ known = new Set(JSON.parse(localStorage.getItem(knownKey)||'[]').map(String)); }catch(e){}
    const localCars = (() => { try { return JSON.parse(localStorage.getItem('autoassist-cars-'+userId)||'[]'); } catch(e){ return []; } })();
    const hasObj = o => o && typeof o==='object' && Object.keys(o).length>0;
    const supabaseCars = (data||[]).map(c => {
      const local = localCars.find(l=>l.id==c.id);
      // Cloud-ul are prioritate (altfel modificarea făcută pe telefon nu ajunge pe laptop); local rămâne doar dacă în cloud nu există încă
      const cloudFotos = (c.fotos||[]).some(Boolean);
      return {...c, docs: c.docs||{}, mnt: c.mnt||{oilInt:10000, oilLast:0},
        fotos: cloudFotos ? c.fotos : (local?.fotos||c.fotos||[]),
        fotoPos: cloudFotos ? (c.fotoPos||[]) : (local?.fotoPos||c.fotoPos||[]),
        anvelope: hasObj(c.anvelope) ? c.anvelope : (local?.anvelope||{}),
        anvData: hasObj(c.anvData) ? c.anvData : (local?.anvData||c.anvData||null)};
    });
    const supabaseIds = new Set(supabaseCars.map(c=>String(c.id)));
    const onlyLocal = localCars.filter(l=>!supabaseIds.has(String(l.id)) && !l.fleet_id && !known.has(String(l.id)));
    cars = [...supabaseCars, ...onlyLocal];
    // Mașinile create local și încă neurcate se sincronizează în cloud
    for(const lc of onlyLocal) {
      supabaseClient.from('cars').upsert({...lc, user_id: userId}).then(({error})=>{
        if(!error) console.log('Synced local car to Supabase:', lc.plate);
      });
    }
    // Ce exista doar local (poze, anvelope, anvData) și lipsește în cloud se urcă acum
    supabaseCars.forEach(sc => {
      const orig = (data||[]).find(d=>d.id==sc.id);
      const need = (JSON.stringify(orig?.fotos||[])!==JSON.stringify(sc.fotos)) || (!hasObj(orig?.anvelope) && hasObj(sc.anvelope)) || (!hasObj(orig?.anvData) && hasObj(sc.anvData));
      if(need && typeof saveCarToCloud === 'function') saveCarToCloud(sc);
    });
    known = new Set([...known, ...supabaseIds]);
    if(!cached && !(data && data.length)) { localStorage.removeItem('autoassist-cars'); }
    try{ localStorage.setItem(knownKey, JSON.stringify([...known])); }catch(e){}
    localStorage.setItem('autoassist-cars-' + userId, JSON.stringify(cars));
    renderAll();
    try{ if(typeof window._currentCarId!=='undefined' && document.getElementById('sec-masina')?.classList.contains('active')){ const cc=cars.find(x=>String(x.id)===String(window._currentCarId)); if(cc && typeof renderCarPage==='function') renderCarPage(cc); } }catch(e){}
  } catch(e) { console.log('loadUserData error:', e); }
}

async function saveCarToCloud(car) {
  if(!supabaseClient || !currentUser) return;
  try {
    const carData = {
      id: car.id,
      ...carOwnerFields(car),
      plate: car.plate,
      brand: car.brand,
      model: car.model,
      year: car.year,
      km: car.km,
      docs: car.docs,
      mnt: car.mnt,
      anvelope: car.anvelope || {},
      ...(car.anvData ? {anvData: car.anvData} : {}),
      ...(car.vin ? {vin: car.vin} : {}), ...(car.engine!=null && car.engine!=='' ? {engine: String(car.engine)} : {}), ...(car.fuel ? {fuel: car.fuel} : {}), ...(car.color ? {color: car.color} : {}),
      fotos: car.fotos || [],
      fotoPos: car.fotoPos || [],
      added: car.added
    };
    const rr = await supabaseClient.from('cars').upsert(carData, { onConflict: 'id' });
    if(rr && rr.error) console.error('Car save error:', rr.error.message);
  } catch(e) { console.log('Car save error:', e); }
}

async function saveCarsToCloud() {
  if(!supabaseClient || !currentUser) return;
  for(const car of cars) {
    await saveCarToCloud(car);
  }
}

async function loginGoogle() {
  if(!supabaseClient){ alert('Supabase nu este conectat!'); return; }
  try {
    try{ sessionStorage.removeItem('aa_last_sec'); }catch(e){}
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'https://www.autoassist.ro',
        queryParams: { prompt: 'select_account' }
      }
    });
    if(error) throw error;
  } catch(e) {
    console.error('Login Google eroare:', e);
    alert('Eroare: ' + e.message);
  }
}

function showResetPassword(){
  closeM('login');
  openM('reset-pw');
}
function hideResetPassword(){
  closeM('reset-pw');
  openM('login');
  var em=document.getElementById('reset-email');
  var msg=document.getElementById('reset-msg');
  if(em) em.value='';
  if(msg) msg.style.display='none';
}
async function doResetPassword(){
  const email=document.getElementById('reset-email').value.trim();
  const msg=document.getElementById('reset-msg');
  if(!email){msg.style.display='block';msg.style.background='rgba(255,79,109,0.1)';msg.style.color='var(--red)';msg.textContent='Introdu adresa de email!';return;}
  const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:'https://www.autoassist.ro'});
  if(error){msg.style.display='block';msg.style.background='rgba(255,79,109,0.1)';msg.style.color='var(--red)';msg.textContent='Eroare: '+error.message;}
  else{msg.style.display='block';msg.style.background='rgba(0,232,154,0.1)';msg.style.color='var(--green)';msg.textContent='✅ Email trimis! Verifică inbox-ul (și spam).';}
}
async function loginEmail() {
  const email = document.getElementById('login-email')?.value?.trim();
  const pass = document.getElementById('login-pass')?.value;
  const err = document.getElementById('login-err');
  if(err) err.style.display='none';
  if(!email || !pass){
    if(err){ err.style.display='block'; err.textContent='Completează email și parola!'; }
    return;
  }
  const btn = document.querySelector('#mo-login .btn-primary');
  if(btn){ btn.textContent='Se conectează...'; btn.disabled=true; }
  try {
    try{ sessionStorage.removeItem('aa_last_sec'); }catch(e){}
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password: pass });
    if(error){
      if(err){
        err.style.display='block';
        if(error.message.includes('Invalid login')) err.textContent='Email sau parolă incorectă!';
        else if(error.message.includes('Email not confirmed')) err.textContent='Email neconfirmat! Verifică inbox-ul sau resetează parola.';
        else err.textContent=error.message;
      }
    } else {
      currentUser = data.user;
      updateUserUI(data.user);
      closeM('login');
      showNotification('✅ Conectat!','Bun venit în AutoAssist!');
      _applySection('dashboard');
      setTimeout(()=>{if(typeof showDevBar==='function')showDevBar();}, 500);
      loadUserData(data.user.id).catch(e => console.log('loadUserData:', e));
    }
  } catch(e) {
    if(err){ err.style.display='block'; err.textContent='Eroare: '+e.message; }
  } finally {
    if(btn){ btn.textContent='Intră în cont'; btn.disabled=false; }
  }
}

async function signupEmail() {
  const name = document.getElementById('signup-name')?.value?.trim();
  const email = document.getElementById('signup-email')?.value?.trim();
  const pass = document.getElementById('signup-pass')?.value;
  const err = document.getElementById('signup-err');
  if(err){ err.style.display='none'; err.style.background=''; err.style.color=''; }
  if(!email || !pass){
    if(err){ err.style.display='block'; err.textContent='Completează email și parola!'; }
    return;
  }
  if(pass.length < 6){
    if(err){ err.style.display='block'; err.textContent='Parola trebuie să aibă cel puțin 6 caractere!'; }
    return;
  }
  if(!document.getElementById('signup-terms')?.checked){
    if(err){ err.style.display='block'; err.textContent='Bifează acceptul Termenilor și al Politicii de confidențialitate.'; }
    return;
  }
  const btn = document.querySelector('#mo-signup .btn-primary');
  if(btn){ btn.textContent='Se creează contul...'; btn.disabled=true; }
  try {
    try{ sessionStorage.removeItem('aa_last_sec'); }catch(e){}
    const { data, error } = await supabaseClient.auth.signUp({
      email, password: pass,
      options: { data: Object.assign({ full_name: name || email.split('@')[0] }, (function(){ try{ var r=localStorage.getItem('aa_ref'); return r?{ref:r}:{}; }catch(x){ return {}; } })()) }
    });
    if(error){
      if(err){ err.style.display='block'; err.textContent=/already registered|already been registered/i.test(error.message||'')?'⚠️ Există deja un cont cu acest email. Loghează-te sau apasă „Ai uitat parola?”.':error.message; }
      return;
    }
    if(data && data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){
      if(err){ err.style.display='block'; err.textContent='⚠️ Există deja un cont cu acest email. Loghează-te sau apasă „Ai uitat parola?” ca să-ți resetezi parola.'; }
      return;
    }
    if(data.session){
      currentUser = data.session.user;
      updateUserUI(data.session.user);
      await loadUserData(data.session.user.id);
      closeM('signup');
      showNotification('✅ Cont creat!','Bun venit în AutoAssist, '+(name||email.split('@')[0])+'!');
      _applySection('dashboard');
      setTimeout(()=>{if(typeof showDevBar==='function')showDevBar();}, 500);
    } else {
      if(err){
        err.style.display='block';
        err.style.background='rgba(0,232,154,0.1)';
        err.style.color='var(--green)';
        err.style.border='1px solid rgba(0,232,154,0.3)';
        err.textContent='✅ Cont creat! Verifică emailul pentru confirmare, apoi loghează-te.';
      }
    }
  } catch(e) {
    if(err){ err.style.display='block'; err.textContent='Eroare: '+e.message; }
  } finally {
    if(btn){ btn.textContent='Creează cont'; btn.disabled=false; }
  }
}

async function logout() {
  if(!supabaseClient) return;
  await supabaseClient.auth.signOut();
  currentUser = null;
  cars = [];
  localStorage.removeItem('autoassist-cars');
  try{ sessionStorage.removeItem('aa_last_sec'); }catch(e){}
  updateUserUI(null);
  renderAll();
  _applySection('landing');
}

function switchAuth(type) {
  if(type === 'login') { closeM('signup'); closeM('reset-pw'); openM('login'); }
  else if(type === 'signup') { closeM('login'); openM('signup'); }
}

// Click pe butonul de utilizator: gestionat de userPillClick() (rca-itp.js) — duce la Setări / profil

// Update add car to save to cloud
// Override addCar to save to cloud
const _origAddCar = addCar;
addCar = async function() {
  _origAddCar();
  if(currentUser && cars.length > 0) {
    const car = cars[cars.length - 1];
    await saveCarToCloud(car);
  }
};

// Load saved API key automatically

const savedKey = localStorage.getItem('autoassist-api-key');
if(savedKey) {
  const el = document.getElementById('api-key');
  if(el) el.value = savedKey;
  // Show status if key exists
  const st = document.getElementById('key-status');
  if(st) {
    st.style.display='block';
    st.style.background='rgba(0,232,154,0.1)';
    st.style.border='1px solid rgba(0,232,154,0.25)';
    st.style.color='var(--green)';
    st.textContent='✅ API Key activ — Agenții AI funcționează cu inteligență reală!';
  }
}

// Show seasonal alert on dashboard
setTimeout(()=>{ if(typeof showSeasonalAlert==='function') showSeasonalAlert(); if(typeof loadDashVanzari==='function') loadDashVanzari(); }, 500);
// Seteaza state initial pentru butonul Back — landing pentru nelogati
try { history.replaceState({sec:'landing',idx:0},'',window.location.pathname); } catch(e) {}

// Load API key
loadSavedKey();

// Init Supabase auth
initAuth();

// ═══ PECO & CARBURANT ═══
async function loadFuelPrices(retry) {
  const body = document.getElementById('fuel-prices-body');
  if(!body) return;
  if(!supabaseClient) {
    // Clientul Supabase nu e încă inițializat — reîncerc de câteva ori
    if((retry||0) < 10) { setTimeout(()=>loadFuelPrices((retry||0)+1), 400); return; }
    body.innerHTML = '<div style="text-align:center;padding:20px;color:var(--t3)">Conexiune indisponibilă</div>';
    return;
  }
  try {
    const { data, error } = await supabaseClient.from('fuel_national').select('*').eq('id', 1).single();
    if(error || !data) throw error || new Error('fără date');

    const prices = [
      {name:'Benzină 95', avg:data.benzina_avg, min:data.benzina_min, icon:'🟢'},
      {name:'Motorină', avg:data.motorina_avg, min:data.motorina_min, icon:'🔵'},
      {name:'GPL', avg:data.gpl_avg, min:data.gpl_min, icon:'🟡'},
    ];
    body.innerHTML = prices.map(p => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--b1)">
        <span style="font-size:13px;color:var(--t2)">${p.icon} ${p.name}</span>
        <span style="text-align:right">
          <span style="font-weight:700;color:var(--text);font-size:15px">${p.avg?.toFixed(2) ?? '-'} RON/L</span>
          <span style="display:block;font-size:10px;color:var(--t3)">minim ${p.min?.toFixed(2) ?? '-'} RON/L</span>
        </span>
      </div>
    `).join('');

    const dataLabel = data.data ? new Date(data.data).toLocaleDateString('ro-RO') : '';
    body.innerHTML += `<div style="font-size:11px;color:var(--t3);margin-top:8px;text-align:center">Actualizat: ${dataLabel}</div>`;

    const benzEl = document.getElementById('peco-benzina-price');
    const motorEl = document.getElementById('peco-motorina-price');
    const gplEl = document.getElementById('peco-gpl-price');
    if(benzEl) benzEl.textContent = (data.benzina_avg?.toFixed(2) ?? '-') + ' RON/L';
    if(motorEl) motorEl.textContent = (data.motorina_avg?.toFixed(2) ?? '-') + ' RON/L';
    if(gplEl) gplEl.textContent = (data.gpl_avg?.toFixed(2) ?? '-') + ' RON/L';

    window._fuelAvgPrices = {benzina: data.benzina_avg, motorina: data.motorina_avg, gpl: data.gpl_avg};
  } catch(e) {
    console.error('Eroare încărcare prețuri carburant:', e);
    body.innerHTML = `<div style="text-align:center;padding:20px;color:var(--t3);font-size:12px">Prețurile nu sunt disponibile momentan<br><span style="font-size:10px;opacity:0.6">${e?.message || e}</span></div>`;
  }
}

function calcFuelCost() {
  const liters = parseFloat(document.getElementById('tank-size')?.value) || 0;
  const type = document.getElementById('fuel-type-calc')?.value;
  const prices = window._fuelAvgPrices || {benzina: 7.05, motorina: 6.95, gpl: 3.45};
  const price = prices[type] || prices.benzina;
  const cost = (liters * price).toFixed(2);
  const res = document.getElementById('fuel-cost-result');
  if(res && liters > 0) res.innerHTML = `Plin de <strong>${liters}L ${type}</strong> costă aproximativ <strong style="color:var(--accent)">${cost} RON</strong>`;
}

// Distanța dintre 2 puncte GPS (formula Haversine), rezultat în km
function distKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2-lat1) * Math.PI/180;
  const dLon = (lon2-lon1) * Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function findStations(type) {
  const container = document.getElementById('peco-map-container');
  const list = document.getElementById('peco-stations-list');
  if(!container) return;

  if(!navigator.geolocation) {
    container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--t3)">GPS indisponibil în browserul tău</div>';
    return;
  }

  container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--t3)">📍 Se detectează locația...</div>';

  navigator.geolocation.getCurrentPosition(async pos => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;

    // Stații EV — nu avem date reale de preț, redirect Google Maps
    if(type !== 'gas_station') {
      container.innerHTML = `
        <div style="height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:var(--s2);border-radius:12px">
          <div style="font-size:40px">⚡</div>
          <div style="font-size:13px;color:var(--t2);text-align:center">Caută stații EV în zona ta</div>
          <a href="https://www.google.com/maps/search/statii+incarcare+electrice/@${lat},${lng},14z" target="_blank"
             class="btn btn-primary" style="font-size:13px;text-decoration:none">🗺️ Deschide în Google Maps</a>
        </div>`;
      if(list) list.innerHTML = '';
      return;
    }

    // Benzinării — date reale din Supabase (sincronizate săptămânal)
    if(!supabaseClient) { container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--red)">Eroare conexiune</div>'; return; }

    const { data: statii, error } = await supabaseClient
      .from('fuel_stations')
      .select('*')
      .gte('lat', lat - 0.5).lte('lat', lat + 0.5)
      .gte('lon', lng - 0.5).lte('lon', lng + 0.5);

    if(error || !statii || !statii.length) {
      container.innerHTML = `
        <div style="height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:var(--s2);border-radius:12px">
          <div style="font-size:32px">⛽</div>
          <div style="font-size:13px;color:var(--t3);text-align:center">Nu avem încă date pentru zona ta</div>
          <a href="https://www.google.com/maps/search/benzinarie/@${lat},${lng},14z" target="_blank" class="btn btn-ghost btn-sm" style="text-decoration:none">🗺️ Caută pe Google Maps</a>
        </div>`;
      if(list) list.innerHTML = '';
      return;
    }

    const apropiate = statii
      .map(s => ({...s, dist: distKm(lat, lng, s.lat, s.lon)}))
      .filter(s => s.dist <= 15)
      .sort((a,b) => a.dist - b.dist)
      .slice(0, 10);

    if(!apropiate.length) {
      container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--t3)">Nicio stație de alimentare în raza de 15 km</div>';
      if(list) list.innerHTML = '';
      return;
    }

    container.innerHTML = `
      <div style="height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:var(--s2);border-radius:12px">
        <div style="font-size:28px">⛽</div>
        <div style="font-size:13px;color:var(--t2)">${apropiate.length} benzinării găsite în apropiere</div>
      </div>`;

    if(list) list.innerHTML = apropiate.map(s => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;background:var(--s2);border-radius:10px;margin-bottom:6px">
        <div>
          <div style="font-weight:700;font-size:13px">${s.nume || s.brand}</div>
          <div style="font-size:11px;color:var(--t3)">${s.dist.toFixed(1)} km${s.adresa ? ' · ' + s.adresa : ''}</div>
        </div>
        <div style="text-align:right">
          <div style="font-weight:700;font-size:13px;color:var(--accent)">${s.benzina_standard ? s.benzina_standard.toFixed(2)+' RON' : '-'}</div>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}&travelmode=driving" target="_blank" style="font-size:11px;color:var(--t3);text-decoration:underline">Traseu →</a>
        </div>
      </div>`).join('');

  }, () => {
    container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--red)">❌ Nu s-a putut accesa locația. Permite GPS în browser.</div>';
  });
}

// Load fuel prices whenever secțiunea peco devine activă — indiferent cum (click, restaurare automată, link direct)
document.addEventListener('DOMContentLoaded', () => {
  let _fuelLoadedAt = 0;
  const safeLoadFuelPrices = () => {
    const now = Date.now();
    if(now - _fuelLoadedAt < 2000) return; // evit apeluri duplicate în aceeași fereastră de 2s
    _fuelLoadedAt = now;
    loadFuelPrices();
  };

  const origApply = window._applySection;
  if(origApply) {
    window._applySection = function(sec) {
      origApply(sec);
      if(sec === 'peco') setTimeout(safeLoadFuelPrices, 200);
    };
  }
  // Verificare de siguranță: dacă secțiunea peco e deja activă la încărcarea paginii (din orice motiv)
  setTimeout(() => {
    if(document.getElementById('sec-peco')?.classList.contains('active')) safeLoadFuelPrices();
  }, 800);
});

// microfonul se oprește când ieși din aplicație (nu mai rămâne pornit în fundal)
document.addEventListener('visibilitychange',()=>{ if(document.hidden && typeof _conv!=='undefined' && _conv) endConversation(); });
