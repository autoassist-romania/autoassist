function premLock(titlu, txt, reason){
  return `<div style="margin:14px 0;padding:16px;background:var(--s2);border:1px dashed rgba(240,180,41,.5);border-radius:12px;text-align:center"><div style="font-size:13px;font-weight:800;color:var(--gold);margin-bottom:4px">🔒 ${titlu}</div><div style="font-size:12px;color:var(--t2);margin-bottom:10px">${txt}</div><button class="btn btn-gold btn-sm" onclick="showUpgradeModal('${reason}')">👑 Vezi Premium</button></div>`;
}
// ═══ MENTENANȚĂ ═══
const CHECKLIST_ITEMS = [
  { id: 'cl1', text: 'Presiune anvelope verificată', icon: '🔵' },
  { id: 'cl2', text: 'Ulei motor — nivel OK', icon: '🟡' },
  { id: 'cl3', text: 'Lichid răcire — nivel OK', icon: '🔵' },
  { id: 'cl4', text: 'Lichid frâne — nivel OK', icon: '🔴' },
  { id: 'cl5', text: 'Lichid parbriz — plin', icon: '🔵' },
  { id: 'cl6', text: 'Lumini față/spate — funcționale', icon: '💡' },
  { id: 'cl7', text: 'Documente auto — la bord (RCA, ITP)', icon: '📋' },
  { id: 'cl8', text: 'Extinctor — prezent și valabil', icon: '🔥' },
  { id: 'cl9', text: 'Trusă medicală — prezentă și valabilă', icon: '🏥' },
  { id: 'cl10', text: 'Telefon încărcat / încărcător la bord', icon: '📱' },
  { id: 'cl11', text: 'GPS / rută planificată', icon: '🗺️' },
  { id: 'cl12', text: 'Bagaje asigurate corect', icon: '🧳' },
];

// Intervale standard mentenanță (km)
const MNT_INTERVALE = [
  { id: 'ulei', label: 'Schimb ulei + filtru', icon: '🛢️', interval: 10000, color: '#f0b429' },
  { id: 'filtru_aer', label: 'Filtru aer', icon: '💨', interval: 20000, color: '#4f7dff' },
  { id: 'filtru_combustibil', label: 'Filtru combustibil', icon: '⛽', interval: 30000, color: '#7c5cfc' },
  { id: 'filtru_habitaclu', label: 'Filtru habitaclu', icon: '🌬️', interval: 15000, color: '#00c864' },
  { id: 'distributie', label: 'Distribuție / Curea', icon: '⚙️', interval: 60000, color: '#ff4757' },
  { id: 'frane', label: 'Verificare frâne', icon: '🔴', interval: 30000, color: '#ff6b35' },
  { id: 'lichid_frane', label: 'Lichid frâne', icon: '🔵', interval: 40000, color: '#0288d1' },
  { id: 'bujii', label: 'Bujii', icon: '⚡', interval: 40000, color: '#ffb300' },
  { id: 'amortizoare', label: 'Verificare amortizoare', icon: '🔩', interval: 80000, color: '#9e9e9e' },
];

function mntGoToPiese() {
  // Sincronizează mașina selectată în Întreținere → Piese Auto
  if(window._mntActiveCarId) window._pieseCarId = window._mntActiveCarId;
  goTo('piese');
}

function mntTab(tab) {
  ['istoric','reminder','combustibil','checklist','anvelope2'].forEach(t => {
    const panel = document.getElementById('mnt-panel-'+t);
    const btn = document.getElementById('mnt-tab-'+t);
    if(panel) panel.style.display = t === tab ? 'block' : 'none';
    if(btn) {
      btn.style.background = t === tab ? 'var(--accent)' : 'var(--s2)';
      btn.style.color = t === tab ? '#fff' : 'var(--t1)';
    }
  });
  if(tab === 'checklist') renderChecklist();
  if(tab === 'istoric') { renderMntList(); renderReminderAuto(); }
  if(tab === 'combustibil') renderFuelList();
  if(tab === 'reminder') { renderReminderAuto(); renderReminderList(); }
  if(tab === 'anvelope2') renderAnvelope2();
  populateMntSelects();
}

function populateMntSelects() {
  ['mnt-car-sel','rem-car-sel','fuel-car-sel','anv-car','anv2-car','cv-car'].forEach(id => {
    const sel = document.getElementById(id);
    if(!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">-- Selectează --</option>';
    cars.forEach(c => sel.innerHTML += `<option value="${c.id}">${c.plate} — ${c.brand} ${c.model}</option>`);
    if(cur) { sel.value = cur; }
    else if(cars.length === 1) { sel.value = cars[0].id; }
    else if(window._returnToCarId) {
      const found = cars.find(c=>c.id==window._returnToCarId);
      if(found) sel.value = found.id;
    }
  });
  // Sincronizează _mntActiveCarId cu select-ul
  const sel = document.getElementById('mnt-car-sel');
  if(sel && sel.value) window._mntActiveCarId = sel.value;
  renderMntCarTabs();
  renderMntList();
}

// ═══ JURNAL SERVICE ═══
function mntCarChange() {
  const carId = document.getElementById('mnt-car-sel')?.value;
  const hintEl = document.getElementById('mnt-km-hint');
  const kmEl = document.getElementById('mnt-km');
  if(!hintEl) return;
  if(!carId) { hintEl.innerHTML = ''; return; }
  const car = cars.find(c=>c.id==carId);
  if(car && car.km) {
    hintEl.innerHTML = `<span style="color:var(--t3)">ℹ️ ${car.brand} ${car.model} are <strong style="color:var(--t2)">${Number(car.km).toLocaleString()} km</strong> în garaj</span>`;
  } else {
    hintEl.innerHTML = `<span style="color:var(--t3)">ℹ️ Km necunoscut pentru această mașină — actualizează din Garaj</span>`;
  }
  if(kmEl && kmEl.value) mntKmValidate();
}

function mntTipChange() {
  const tip = document.getElementById('mnt-tip').value;
  const extraDiv = document.getElementById('mnt-extra-div');
  if(extraDiv) extraDiv.style.display = 'block';
}

function mntKmValidate() {
  const carId = document.getElementById('mnt-car-sel')?.value;
  const kmEl = document.getElementById('mnt-km');
  const hintEl = document.getElementById('mnt-km-hint');
  if(!kmEl || !hintEl || !carId) return;
  const km = parseInt(kmEl.value);
  if(!km) { hintEl.innerHTML = ''; return; }
  const car = cars.find(c=>c.id==carId);
  if(!car || !car.km) { hintEl.innerHTML = ''; return; }
  const carKm = parseInt(car.km);
  if(km > carKm) {
    hintEl.innerHTML = `<span style="color:var(--amber)">⚠️ Atenție: introduci ${km.toLocaleString()} km, dar mașina are ${carKm.toLocaleString()} km înregistrați. Verifică dacă ai actualizat kilometrajul mașinii.</span>`;
  } else if(km < carKm) {
    // Verifică și față de ultima intervenție
    const mntList = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
    const lastKm = mntList.length ? Math.max(...mntList.map(m=>parseInt(m.km||0))) : 0;
    if(km < lastKm) {
      hintEl.innerHTML = `<span style="color:var(--red)">❌ ${km.toLocaleString()} km este mai mic decât ultima intervenție înregistrată (${lastKm.toLocaleString()} km). Verifică dacă ai tastat corect.</span>`;
    } else {
      hintEl.innerHTML = `<span style="color:var(--green)">✅ OK — intervenție la ${km.toLocaleString()} km (mașina are acum ${carKm.toLocaleString()} km)</span>`;
    }
  } else {
    hintEl.innerHTML = `<span style="color:var(--green)">✅ Km corecți — identic cu kilometrajul curent al mașinii</span>`;
  }
}

function addMnt() {
  const car = document.getElementById('mnt-car-sel').value;
  const tip = document.getElementById('mnt-tip').value;
  const data = document.getElementById('mnt-data').value;
  const km = document.getElementById('mnt-km').value;
  const cost = document.getElementById('mnt-cost').value;
  const obs = document.getElementById('mnt-obs').value;
  const furnizor = document.getElementById('mnt-furnizor')?.value || '';
  const detalii = document.getElementById('mnt-detalii')?.value || '';
  const factura = window._mntFacturaData || null;
  const facturaName = window._mntFacturaName || null;
  if(!car || !tip || !data) { showNotification('Completează','Selectează mașina, tipul și data.'); return; }

  // Validare km
  if(km) {
    const carObj = cars.find(c=>c.id==car);
    const mntList = JSON.parse(localStorage.getItem('mnt_'+car)||'[]');
    const lastKm = mntList.length ? Math.max(...mntList.map(m=>parseInt(m.km||0))) : 0;
    if(parseInt(km) < lastKm) {
      const ok = confirm(`⚠️ Atenție!\n\nAi introdus ${Number(km).toLocaleString()} km, dar ultima intervenție a fost la ${lastKm.toLocaleString()} km.\n\nEste posibil să fie o greșeală de tastare. Continui oricum?`);
      if(!ok) return;
    }
    if(carObj && carObj.km && parseInt(km) > parseInt(carObj.km)) {
      const ok = confirm(`⚠️ Atenție!\n\nAi introdus ${Number(km).toLocaleString()} km, dar mașina are ${Number(carObj.km).toLocaleString()} km în garaj.\n\nDacă ai actualizat kilometrajul recent, ignoră acest mesaj. Continui?`);
      if(!ok) return;
    }
  }

  // Dacă e schimb ulei, actualizez oilLast pe mașină
  if((tip.toLowerCase().includes('ulei')) && km) {
    const carObj = cars.find(c=>c.id==car);
    if(carObj) {
      if(!carObj.mnt) carObj.mnt = {};
      carObj.mnt.oilLast = parseInt(km);
      save();
    }
  }

  const mntList = JSON.parse(localStorage.getItem('mnt_'+car)||'[]');
  mntList.unshift({ id: Date.now(), tip, data, km: km||null, cost: cost||null, obs: obs||'', furnizor, detalii, factura, facturaName });
  localStorage.setItem('mnt_'+car, JSON.stringify(mntList));
  ['mnt-data','mnt-km','mnt-cost','mnt-obs','mnt-furnizor','mnt-detalii'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  window._mntFacturaData = null; window._mntFacturaName = null;
  const prevEl = document.getElementById('mnt-factura-preview');
  if(prevEl) prevEl.innerHTML = '';
  const hintEl2 = document.getElementById('mnt-km-hint');
  if(hintEl2) hintEl2.innerHTML = '';
  renderMntList();

  // Oferă actualizare km mașină dacă km introduși sunt mai mari decât ce e în garaj
  const carObj2 = cars.find(c=>c.id==car);
  if(km && carObj2 && (!carObj2.km || parseInt(km) > parseInt(carObj2.km))) {
    showMntKmUpdatePrompt(car, parseInt(km), carObj2, tip);
  } else {
    showNotification('✅ Salvat!', tip + ' înregistrată cu succes.');
  }
}

function showMntKmUpdatePrompt(carId, kmNou, carObj, tip) {
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px';
  overlay.innerHTML = `
    <div style="background:var(--s1);border-radius:20px;padding:28px;width:100%;max-width:380px;text-align:center">
      <div style="font-size:36px;margin-bottom:12px">🚗</div>
      <div style="font-size:17px;font-weight:800;color:var(--t1);margin-bottom:8px">Actualizezi kilometrajul mașinii?</div>
      <div style="font-size:13px;color:var(--t2);line-height:1.5;margin-bottom:20px">
        Ai înregistrat intervenția la <strong style="color:var(--accent)">${kmNou.toLocaleString()} km</strong>.<br>
        ${carObj.km ? `Mașina are acum <strong>${Number(carObj.km).toLocaleString()} km</strong> în garaj.` : 'Mașina nu are kilometraj înregistrat.'}<br><br>
        Vrei să actualizezi kilometrajul la <strong style="color:var(--green)">${kmNou.toLocaleString()} km</strong>?
      </div>
      <div style="display:flex;gap:10px">
        <button onclick="this.closest('div[style*=fixed]').remove();showNotification('✅ Salvat!','${tip.replace(/'/g,"\\'")} înregistrată. Km nemodificați.')" class="btn btn-ghost btn-sm" style="flex:1">Nu, lasă cum e</button>
        <button onclick="mntUpdateCarKm('${carId}',${kmNou},this.closest('div[style*=fixed]'),'${tip.replace(/'/g,"\\'")}');" class="btn btn-primary btn-sm" style="flex:2">✅ Da, actualizează la ${kmNou.toLocaleString()} km</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
}

function mntUpdateCarKm(carId, kmNou, overlayEl, tip) {
  const carObj = cars.find(c=>c.id==carId);
  if(carObj) {
    carObj.km = kmNou;
    save();
    if(typeof renderAll === 'function') renderAll();
  }
  if(overlayEl) overlayEl.remove();
  showNotification('✅ Salvat & actualizat!', `${tip} înregistrată. Kilometraj actualizat la ${kmNou.toLocaleString()} km.`);
}

function mntFacturaUpload(input) {
  const file = input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    window._mntFacturaData = e.target.result;
    window._mntFacturaName = file.name;
    const prev = document.getElementById('mnt-factura-preview');
    if(prev) prev.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:8px;background:rgba(0,200,100,0.1);border-radius:8px;margin-top:6px">
      <span style="font-size:20px">${file.type.includes('pdf')?'📄':'🖼️'}</span>
      <span style="font-size:12px;color:var(--t2);flex:1">${file.name}</span>
      <button onclick="window._mntFacturaData=null;window._mntFacturaName=null;this.parentElement.parentElement.innerHTML='';document.getElementById('mnt-factura-input').value=''" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:16px">×</button>
    </div>`;
  };
  reader.readAsDataURL(file);
}

// ID mașină activ în istoricul de service (independent de select)
window._mntActiveCarId = null;

function _renderCarTabsIn(containerId, onClickFn) {
  const tabsEl = document.getElementById(containerId);
  if(!tabsEl) return;
  if(!cars || !cars.length) { tabsEl.innerHTML = ''; return; }

  tabsEl.innerHTML = cars.map(c => {
    const isActive = String(c.id) === String(window._mntActiveCarId);
    const mntList = JSON.parse(localStorage.getItem('mnt_'+c.id)||'[]');
    const count = mntList.length;
    return `<button onclick="${onClickFn}(${c.id})" style="
      display:flex;align-items:center;gap:10px;padding:10px 16px;
      border-radius:12px;border:2px solid ${isActive?'var(--accent)':'var(--b2)'};
      background:${isActive?'rgba(79,125,255,0.12)':'var(--s2)'};
      cursor:pointer;flex-shrink:0;transition:all 0.15s;white-space:nowrap;min-width:140px">
      <span style="font-size:26px;line-height:1">🚗</span>
      <div style="text-align:left;flex:1">
        <div style="font-weight:700;font-size:13px;color:${isActive?'var(--accent)':'var(--t1)'}">${c.plate}</div>
        <div style="font-size:10px;color:var(--t3);margin-top:1px">${c.brand} ${c.model} ${c.year||''}</div>
      </div>
      ${count>0?`<span style="
        background:${isActive?'var(--accent)':'var(--s3)'};
        color:${isActive?'#fff':'var(--t3)'};
        font-size:10px;font-weight:800;
        padding:2px 7px;border-radius:10px;flex-shrink:0;min-width:20px;text-align:center">${count}</span>`:''}
    </button>`;
  }).join('');
}

function renderMntCarTabs() {
  if(!window._mntActiveCarId || !cars.find(c=>c.id==window._mntActiveCarId)) {
    if(window._returnToCarId && cars.find(c=>c.id==window._returnToCarId)) {
      window._mntActiveCarId = window._returnToCarId;
    } else if(cars.length) {
      window._mntActiveCarId = cars[0].id;
    }
  }
  // Randează în ambele containere
  _renderCarTabsIn('mnt-car-tabs-top', 'mntSelectCar');
  _renderCarTabsIn('mnt-car-tabs', 'mntSelectCar');
  // Sincronizează select-ul ascuns
  const sel = document.getElementById('mnt-car-sel');
  if(sel) sel.value = window._mntActiveCarId;
}

function mntSelectCar(carId) {
  window._mntActiveCarId = carId;
  // Sincronizează ambele select-uri
  ['mnt-car-sel','rem-car-sel'].forEach(id => {
    const sel = document.getElementById(id);
    if(sel) sel.value = carId;
  });
  renderMntCarTabs();
  renderMntList();
  mntCarChange(); // actualizează hint-ul km în formular
}

function renderMntList() {
  // Determină carId activ — din tab sau din select ca fallback
  const carId = window._mntActiveCarId || document.getElementById('mnt-car-sel')?.value;
  const el = document.getElementById('mnt-list');
  if(!el) return;

  // Asigură că taburile sunt randate
  renderMntCarTabs();

  if(!carId) {
    el.innerHTML = '<div class="empty"><div class="ei">🔧</div><p>Nu ai mașini în garaj. Adaugă una din secțiunea Garaj.</p></div>';
    return;
  }

  const list = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
  const car = cars.find(c=>c.id==carId);

  if(!list.length) {
    el.innerHTML = `<div class="empty"><div class="ei">🔧</div><p>Nicio intervenție înregistrată pentru ${car?car.plate:'această mașină'}.<br><span style="font-size:12px;color:var(--t3)">Adaugă prima intervenție folosind formularul de mai sus.</span></p></div>`;
    renderReminderAuto();
    return;
  }

  // Grafic costuri
  const withCost = list.filter(m=>m.cost&&parseFloat(m.cost)>0);
  let totalCost = withCost.reduce((s,m)=>s+parseFloat(m.cost),0);
  let graficHtml = '';
  if(withCost.length >= 2 && !isPremium()) {
    graficHtml = premLock('Grafic costuri service','Vezi cât ai cheltuit pe fiecare intervenție, într-un grafic. Disponibil în Premium.','grafice');
  } else if(withCost.length >= 2) {
    const maxC = Math.max(...withCost.map(m=>parseFloat(m.cost)));
    graficHtml = `<div style="margin-bottom:16px;padding:14px;background:var(--s2);border-radius:12px">
      <div style="font-size:12px;font-weight:700;color:var(--t3);letter-spacing:1px;margin-bottom:10px">📊 COSTURI SERVICE</div>
      <div style="display:flex;align-items:flex-end;gap:6px;height:60px">
        ${[...withCost].reverse().slice(-8).map(m=>{
          const pct = maxC>0?parseFloat(m.cost)/maxC*100:0;
          return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px" title="${m.tip}: ${m.cost} RON">
            <div style="width:100%;background:linear-gradient(to top,var(--accent),var(--accent2));border-radius:4px 4px 0 0;height:${pct}%;min-height:4px"></div>
            <div style="font-size:9px;color:var(--t3);white-space:nowrap;overflow:hidden;max-width:40px">${m.data?.slice(5)||''}</div>
          </div>`;
        }).join('')}
      </div>
      <div style="text-align:center;margin-top:8px">
        <span style="font-weight:800;color:var(--gold)">${totalCost.toLocaleString()} RON</span>
        <span style="font-size:11px;color:var(--t3)"> total cheltuieli service</span>
      </div>
    </div>`;
  }

  // Butoane raport
  const raportBtn = `<div style="display:flex;gap:8px;margin-bottom:12px">
    <button onclick="exportRaportService('${carId}')" class="btn btn-ghost btn-sm" style="flex:1;font-size:12px">📄 Descarcă PDF</button>
    <button onclick="copyRaportService('${carId}')" class="btn btn-ghost btn-sm" style="flex:1;font-size:12px">📋 Copiază text</button>
  </div>`;

  el.innerHTML = raportBtn + graficHtml + list.map(m => `
    <div onclick="openMntDetail('${carId}',${m.id})" style="background:var(--s2);border-radius:12px;padding:14px;margin-bottom:8px;border-left:3px solid var(--accent);cursor:pointer;transition:opacity 0.15s" onmouseover="this.style.opacity='0.85'" onmouseout="this.style.opacity='1'">
      <div style="display:flex;justify-content:space-between;align-items:start">
        <div style="flex:1">
          <div style="font-weight:700;font-size:13px">🔧 ${m.tip}</div>
          <div style="font-size:12px;color:var(--t2);margin-top:3px">
            📅 ${m.data}${m.km?' · 📍 '+Number(m.km).toLocaleString()+' km':''}${m.furnizor?' · 🏪 '+m.furnizor:''}
          </div>
          ${m.detalii?`<div style="font-size:11px;color:var(--t3);margin-top:4px;padding:6px;background:rgba(255,255,255,0.03);border-radius:6px">📝 ${m.detalii}</div>`:''}
          ${m.obs?`<div style="font-size:11px;color:var(--t3);margin-top:3px;padding:6px;background:rgba(255,255,255,0.03);border-radius:6px">${m.obs}</div>`:''}
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;margin-left:12px">
          ${m.cost?`<div style="font-weight:800;color:var(--amber);font-size:15px">${Number(m.cost).toLocaleString()} RON</div>`:''}
          ${m.factura?`<span style="font-size:10px;background:rgba(0,200,100,0.12);color:var(--green);padding:2px 6px;border-radius:6px;border:1px solid rgba(0,200,100,0.2)">📎 factură</span>`:''}
          <div style="font-size:10px;color:var(--t3)">detalii →</div>
        </div>
      </div>
    </div>`).join('');

  renderReminderAuto();
}

function openMntDetail(carId, id) {
  const list = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
  const m = list.find(x=>x.id===id);
  if(!m) return;
  const car = cars.find(c=>c.id==carId);

  const facturaHtml = m.factura ? `
    <div style="margin-top:10px;background:var(--s3);border-radius:10px;padding:12px">
      <div style="font-size:10px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:8px">📎 FACTURĂ / BON</div>
      ${m.factura.startsWith('data:image') 
        ? `<img src="${m.factura}" style="width:100%;border-radius:8px;cursor:pointer" onclick="openImgLightbox('${m.factura}')">`
        : `<button onclick="mntOpenFactura('${m.factura}','${m.facturaName||'factura'}')" class="btn btn-ghost btn-sm" style="width:100%">📄 ${m.facturaName||'Deschide factură'}</button>`
      }
    </div>` : '';

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:0';
  overlay.innerHTML = `
    <div style="background:var(--s1);border-radius:20px 20px 0 0;padding:24px;width:100%;max-width:480px;max-height:88vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
        <div style="font-family:'Bebas Neue';font-size:22px;letter-spacing:1.5px;color:var(--accent)">🔧 Detalii Intervenție</div>
        <button onclick="this.closest('div[style*=fixed]').remove()" style="background:var(--s2);border:none;color:var(--t2);font-size:20px;width:32px;height:32px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center">×</button>
      </div>
      <div style="background:var(--s2);border-radius:14px;padding:16px;margin-bottom:12px">
        <div style="font-size:18px;font-weight:800;color:var(--t1);margin-bottom:12px">${m.tip}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div style="background:var(--s3);border-radius:10px;padding:12px">
            <div style="font-size:10px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:4px">DATA</div>
            <div style="font-size:15px;font-weight:700">📅 ${m.data||'—'}</div>
          </div>
          <div style="background:var(--s3);border-radius:10px;padding:12px">
            <div style="font-size:10px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:4px">KILOMETRAJ</div>
            <div style="font-size:15px;font-weight:700">📍 ${m.km?Number(m.km).toLocaleString()+' km':'—'}</div>
          </div>
          <div style="background:var(--s3);border-radius:10px;padding:12px">
            <div style="font-size:10px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:4px">COST</div>
            <div style="font-size:15px;font-weight:800;color:var(--amber)">${m.cost?Number(m.cost).toLocaleString()+' RON':'—'}</div>
          </div>
          <div style="background:var(--s3);border-radius:10px;padding:12px">
            <div style="font-size:10px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:4px">SERVICE</div>
            <div style="font-size:13px;font-weight:700">🏪 ${m.furnizor||'—'}</div>
          </div>
        </div>
        ${m.detalii?`<div style="margin-top:10px;background:var(--s3);border-radius:10px;padding:12px">
          <div style="font-size:10px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:4px">DETALII LUCRĂRI</div>
          <div style="font-size:13px;color:var(--t2);line-height:1.5">${m.detalii}</div>
        </div>`:''}
        ${m.obs?`<div style="margin-top:10px;background:var(--s3);border-radius:10px;padding:12px">
          <div style="font-size:10px;color:var(--t3);font-weight:700;letter-spacing:1px;margin-bottom:4px">OBSERVAȚII</div>
          <div style="font-size:13px;color:var(--t2);line-height:1.5">${m.obs}</div>
        </div>`:''}
        ${facturaHtml}
      </div>
      <div style="font-size:11px;color:var(--t3);text-align:center;margin-bottom:14px">${car?car.plate+' — '+car.brand+' '+car.model:''}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button onclick="openEditMnt('${carId}',${m.id},this.closest('div[style*=fixed]'))" class="btn btn-ghost btn-sm" style="flex:1;min-width:100px">✏️ Editează</button>
        <button onclick="delMntConfirm('${carId}',${m.id},this)" class="btn btn-sm" style="flex:1;min-width:100px;background:rgba(255,71,87,0.15);color:var(--red);border:1px solid rgba(255,71,87,0.3)">🗑 Șterge</button>
        <button onclick="this.closest('div[style*=fixed]').remove()" class="btn btn-primary btn-sm" style="flex:2;min-width:120px">✓ Închide</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', e => { if(e.target === overlay) overlay.remove(); });
}

function mntOpenFactura(dataUrl, name) {
  const blob = fetch(dataUrl).then(r=>r.blob()).then(b=>{
    const url = URL.createObjectURL(b);
    window.open(url, '_blank');
  });
}

function openImgLightbox(src) {
  const lb = document.createElement('div');
  lb.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:99999;display:flex;align-items:center;justify-content:center;cursor:zoom-out';
  lb.innerHTML = `<img src="${src}" style="max-width:95vw;max-height:90vh;border-radius:10px;box-shadow:0 0 40px rgba(0,0,0,0.8)">`;
  lb.onclick = () => lb.remove();
  document.body.appendChild(lb);
}

function openEditMnt(carId, id, overlayEl) {
  const list = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
  const m = list.find(x=>x.id===id);
  if(!m) return;
  if(overlayEl) overlayEl.remove();

  const TIPURI = ['Schimb ulei + filtru','Schimb anvelope','Frâne față','Frâne spate','Distribuție','Filtru aer','Filtru habitaclu','Baterie','Bujii','Amortizoare','Revizie completă','Altele'];
  const showExtra = true;

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:0';
  overlay.innerHTML = `
    <div style="background:var(--s1);border-radius:20px 20px 0 0;padding:24px;width:100%;max-width:480px;max-height:92vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
        <div style="font-family:'Bebas Neue';font-size:22px;letter-spacing:1.5px;color:var(--accent)">✏️ Editează Intervenția</div>
        <button onclick="this.closest('div[style*=fixed]').remove()" style="background:var(--s2);border:none;color:var(--t2);font-size:20px;width:32px;height:32px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center">×</button>
      </div>
      <div class="fg"><label class="fl">Tip intervenție</label>
        <select class="fi" id="edit-mnt-tip" onchange="editMntTipChange(this)">
          ${TIPURI.map(t=>`<option ${t===m.tip?'selected':''}>${t}</option>`).join('')}
        </select>
      </div>
      <div id="edit-mnt-extra-div" style="display:${showExtra?'block':'none'}">
        <div class="fg"><label class="fl">Piese montate / lucrări efectuate <span style="color:var(--t3);font-weight:400">(apar în Raportul AutoAssist)</span></label>
          <textarea class="fi" id="edit-mnt-detalii" rows="3" placeholder="Ex: schimb ulei motor 5W40, filtru ulei, filtru aer, bujii NGK, verificare frâne...">${m.detalii||''}</textarea>
        </div>
      </div>
      <div class="fr">
        <div class="fg" style="margin:0"><label class="fl">Data</label><input class="fi" id="edit-mnt-data" type="date" value="${m.data||''}"></div>
        <div class="fg" style="margin:0"><label class="fl">Km</label><input class="fi" id="edit-mnt-km" type="number" value="${m.km||''}" placeholder="85000"></div>
      </div>
      <div class="fr">
        <div class="fg" style="margin:0"><label class="fl">Cost (RON)</label><input class="fi" id="edit-mnt-cost" type="number" value="${m.cost||''}" placeholder="350"></div>
        <div class="fg" style="margin:0"><label class="fl">Service / Furnizor</label><input class="fi" id="edit-mnt-furnizor" value="${m.furnizor||''}" placeholder="Service Auto X"></div>
      </div>
      <div class="fg"><label class="fl">Observații</label><input class="fi" id="edit-mnt-obs" value="${m.obs||''}" placeholder="Piesă originală, garanție 1 an..."></div>
      <div class="fg"><label class="fl">📎 Factură / Bon (opțional)</label>
        <div style="border:2px dashed var(--b1);border-radius:10px;padding:14px;text-align:center;cursor:pointer" onclick="document.getElementById('edit-mnt-factura-input').click()">
          <div style="font-size:24px">📎</div>
          <div style="font-size:12px;color:var(--t3)">${m.facturaName?'📄 '+m.facturaName:'Atașează factură sau bon (JPG, PNG, PDF)'}</div>
          <input type="file" id="edit-mnt-factura-input" accept="image/*,application/pdf" style="display:none" onchange="editMntFacturaUpload(this)">
        </div>
        <div id="edit-mnt-factura-preview"></div>
        <button type="button" class="btn btn-ghost btn-sm" style="margin-top:8px;width:100%" onclick="mntExtractParts('edit')">✨ Extrage piesele din factură (AI)</button>
      </div>
      <div style="display:flex;gap:8px;margin-top:4px">
        <button onclick="this.closest('div[style*=fixed]').remove()" class="btn btn-ghost btn-sm" style="flex:1">Anulează</button>
        <button onclick="saveEditMnt('${carId}',${m.id},this.closest('div[style*=fixed]'))" class="btn btn-primary btn-sm" style="flex:2">💾 Salvează modificările</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', e => { if(e.target === overlay) overlay.remove(); });
  window._editMntFactura = m.factura || null;
  window._editMntFacturaName = m.facturaName || null;
}

function editMntTipChange(sel) {
  const extra = document.getElementById('edit-mnt-extra-div');
  if(extra) extra.style.display = 'block';
}

function editMntFacturaUpload(input) {
  const file = input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    window._editMntFactura = e.target.result;
    window._editMntFacturaName = file.name;
    const prev = document.getElementById('edit-mnt-factura-preview');
    if(prev) prev.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:8px;background:rgba(0,200,100,0.1);border-radius:8px;margin-top:6px">
      <span>${file.type.includes('pdf')?'📄':'🖼️'}</span>
      <span style="font-size:12px;flex:1">${file.name}</span>
    </div>`;
  };
  reader.readAsDataURL(file);
}

function saveEditMnt(carId, id, overlayEl) {
  const tip = document.getElementById('edit-mnt-tip').value;
  const data = document.getElementById('edit-mnt-data').value;
  const km = document.getElementById('edit-mnt-km').value;
  const cost = document.getElementById('edit-mnt-cost').value;
  const furnizor = document.getElementById('edit-mnt-furnizor').value;
  const obs = document.getElementById('edit-mnt-obs').value;
  const detalii = document.getElementById('edit-mnt-detalii')?.value || '';
  if(!tip || !data) { showNotification('Completează','Tipul și data sunt obligatorii.'); return; }

  let list = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
  const idx = list.findIndex(x=>x.id===id);
  if(idx === -1) return;
  list[idx] = { ...list[idx], tip, data, km:km||null, cost:cost||null, furnizor, obs, detalii,
    factura: window._editMntFactura ?? list[idx].factura,
    facturaName: window._editMntFacturaName ?? list[idx].facturaName
  };
  localStorage.setItem('mnt_'+carId, JSON.stringify(list));
  if(overlayEl) overlayEl.remove();
  renderMntList();
  showNotification('✅ Actualizat!', tip + ' a fost modificată.');
}

function _buildRaportService(carId) {
  const list = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
  const car = cars.find(c=>c.id==carId);
  if(!car || !list.length) return null;
  const totalCost = list.filter(m=>m.cost).reduce((s,m)=>s+parseFloat(m.cost||0),0);
  const sorted = [...list].sort((a,b)=>new Date(a.data)-new Date(b.data));
  let txt = '';
  txt += '═══════════════════════════════════════════\n';
  txt += '   RAPORT ISTORIC SERVICE — AUTOASSIST\n';
  txt += '═══════════════════════════════════════════\n';
  txt += `Generat: ${new Date().toLocaleDateString('ro-RO')} | www.autoassist.ro\n\n`;
  txt += `VEHICUL: ${car.brand} ${car.model} ${car.year||''}\n`;
  txt += `NR. ÎNMATRICULARE: ${car.plate}\n`;
  txt += `KILOMETRAJ CURENT: ${car.km?car.km.toLocaleString()+' km':'—'}\n`;
  if(car.vin) txt += `VIN: ${car.vin}\n`;
  if(car.fuel) txt += `COMBUSTIBIL: ${car.fuel}\n`;
  txt += `TOTAL INTERVENȚII: ${list.length}\n`;
  txt += `TOTAL CHELTUIELI SERVICE: ${totalCost.toLocaleString()} RON\n`;
  txt += '\n───────────────────────────────────────────\n';
  txt += 'ISTORICUL INTERVENȚIILOR (cronologic):\n';
  txt += '───────────────────────────────────────────\n\n';
  sorted.forEach((m,i) => {
    txt += `${i+1}. ${m.tip}\n`;
    txt += `   Data: ${m.data||'—'}\n`;
    if(m.km) txt += `   Km la intervenție: ${Number(m.km).toLocaleString()} km\n`;
    if(m.cost) txt += `   Cost: ${Number(m.cost).toLocaleString()} RON\n`;
    if(m.furnizor) txt += `   Service: ${m.furnizor}\n`;
    if(m.detalii) txt += `   Lucrări: ${m.detalii}\n`;
    if(m.obs) txt += `   Observații: ${m.obs}\n`;
    if(m.factura) txt += `   📎 Factură atașată: DA\n`;
    txt += '\n';
  });
  txt += '═══════════════════════════════════════════\n';
  txt += `TOTAL CHELTUIELI: ${totalCost.toLocaleString()} RON\n`;
  txt += '═══════════════════════════════════════════\n';
  txt += 'AutoAssist — Asistentul & Managerul tău auto\n';
  txt += 'www.autoassist.ro\n';
  return { txt, car };
}

// Funcție publică folosită și din vanzare
function getRaportServiceText(carId) {
  const result = _buildRaportService(carId);
  return result ? result.txt : null;
}

async function exportRaportService(carId) {
  const list = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
  const car = cars.find(c=>c.id==carId);
  if(!car || !list.length) { showNotification('❌ Eroare', 'Nu există intervenții de exportat.'); return; }

  const totalCost = list.filter(m=>m.cost).reduce((s,m)=>s+parseFloat(m.cost||0),0);
  const sorted = [...list].sort((a,b)=>new Date(a.data)-new Date(b.data));
  const genDate = new Date().toLocaleDateString('ro-RO');

  const rows = sorted.map((m,i) => `
    <div class="row ${i%2===0?'row-odd':'row-even'}">
      <div class="row-num">${i+1}</div>
      <div class="row-body">
        <div class="row-tip">${m.tip}</div>
        <div class="row-meta">
          ${m.data ? `<span>📅 ${m.data}</span>` : ''}
          ${m.km ? `<span>📍 ${Number(m.km).toLocaleString()} km</span>` : ''}
          ${m.furnizor ? `<span>🏪 ${m.furnizor}</span>` : ''}
          ${m.factura ? `<span class="badge-factura">📎 Factură atașată</span>` : ''}
        </div>
        ${m.detalii ? `<div class="row-detalii"><strong>Lucrări:</strong> ${m.detalii}</div>` : ''}
        ${m.obs ? `<div class="row-obs"><strong>Observații:</strong> ${m.obs}</div>` : ''}
      </div>
      ${m.cost ? `<div class="row-cost">${Number(m.cost).toLocaleString()} RON</div>` : '<div class="row-cost-empty"></div>'}
    </div>`).join('');

  const html = `<!DOCTYPE html>
<html lang="ro">
<head>
<meta charset="UTF-8">
<title>Raport Service — ${car.plate}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; background:#f0f4ff; color:#1a1a2e; }
  .page { max-width:800px; margin:0 auto; background:#fff; }

  /* HEADER */
  .header { background:linear-gradient(135deg,#0f0f1e 0%,#1a1a3e 100%); padding:32px 36px 28px; position:relative; overflow:hidden; }
  .header::before { content:''; position:absolute; left:0; top:0; bottom:0; width:5px; background:linear-gradient(to bottom,#4f7dff,#a259ff); }
  .header-top { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:18px; }
  .logo { font-size:28px; font-weight:900; color:#f0b429; letter-spacing:-0.5px; }
  .logo span { color:#fff; font-weight:300; font-size:16px; display:block; margin-top:2px; letter-spacing:0; }
  .header-date { text-align:right; color:#8888aa; font-size:12px; }
  .header-date strong { color:#aaaacc; display:block; font-size:13px; }
  .header-title { color:#fff; font-size:22px; font-weight:700; letter-spacing:0.5px; }
  .header-sub { color:#6666aa; font-size:12px; margin-top:4px; }

  /* CARD VEHICUL */
  .vehicle-card { margin:24px 36px; background:linear-gradient(135deg,#f0f4ff,#e8eeff); border:1.5px solid #c0cfff; border-radius:14px; padding:20px 24px; display:flex; justify-content:space-between; align-items:center; gap:20px; }
  .vehicle-left .name { font-size:22px; font-weight:800; color:#1a1a3e; margin-bottom:8px; }
  .vehicle-left .details { display:flex; flex-wrap:wrap; gap:12px; }
  .vehicle-left .detail { font-size:13px; color:#4a4a6a; }
  .vehicle-left .detail strong { color:#1a1a3e; }
  .vehicle-left .vin { font-size:11px; color:#8888aa; margin-top:6px; font-family:monospace; }
  .vehicle-stats { display:flex; gap:16px; flex-shrink:0; }
  .stat-box { text-align:center; background:#fff; border-radius:10px; padding:12px 16px; border:1px solid #dde3ff; min-width:80px; }
  .stat-box .val { font-size:20px; font-weight:800; color:#4f7dff; }
  .stat-box .lbl { font-size:10px; color:#8888aa; margin-top:2px; text-transform:uppercase; letter-spacing:0.5px; }
  .stat-box.gold .val { color:#f0b429; }

  /* SECTIUNE TITLU */
  .section-title { margin:0 36px 0; background:linear-gradient(90deg,#4f7dff,#7c5cfc); border-radius:10px 10px 0 0; padding:10px 20px; color:#fff; font-size:13px; font-weight:700; letter-spacing:1px; text-transform:uppercase; }

  /* INTERVENTII */
  .rows-wrap { margin:0 36px; border:1px solid #dde3ff; border-top:none; border-radius:0 0 10px 10px; overflow:hidden; }
  .row { display:flex; align-items:flex-start; gap:14px; padding:14px 16px; border-bottom:1px solid #eeeeff; }
  .row:last-child { border-bottom:none; }
  .row-odd { background:#f8f9ff; }
  .row-even { background:#fff; }
  .row-num { width:28px; height:28px; background:linear-gradient(135deg,#4f7dff,#7c5cfc); color:#fff; border-radius:50%; font-size:12px; font-weight:800; display:flex; align-items:center; justify-content:center; flex-shrink:0; margin-top:1px; }
  .row-body { flex:1; min-width:0; }
  .row-tip { font-size:14px; font-weight:700; color:#1a1a3e; margin-bottom:5px; }
  .row-meta { display:flex; flex-wrap:wrap; gap:10px; font-size:12px; color:#6666aa; margin-bottom:4px; }
  .row-meta span { display:flex; align-items:center; gap:3px; }
  .badge-factura { background:#e6fff3; color:#00a86b; border:1px solid #b3f0d9; border-radius:4px; padding:1px 6px; font-size:11px; }
  .row-detalii { font-size:12px; color:#4a4a6a; margin-top:5px; line-height:1.5; }
  .row-obs { font-size:12px; color:#6a6a8a; margin-top:3px; font-style:italic; line-height:1.5; }
  .row-cost { flex-shrink:0; background:#f0b429; color:#1a1000; font-weight:800; font-size:13px; padding:6px 12px; border-radius:8px; text-align:center; white-space:nowrap; align-self:flex-start; margin-top:1px; }
  .row-cost-empty { width:80px; flex-shrink:0; }

  /* TOTAL */
  .total-bar { margin:0 36px; background:linear-gradient(135deg,#0f0f1e,#1a1a3e); border-radius:0 0 14px 14px; padding:16px 24px; display:flex; justify-content:space-between; align-items:center; margin-top:-1px; }
  .total-bar .lbl { color:#8888cc; font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:1px; }
  .total-bar .val { color:#f0b429; font-size:22px; font-weight:900; }

  /* FOOTER */
  .footer { margin:28px 36px 32px; display:flex; justify-content:space-between; align-items:center; padding-top:16px; border-top:1px solid #dde3ff; }
  .footer .left { font-size:11px; color:#8888aa; line-height:1.6; }
  .footer .left strong { color:#4f7dff; display:block; font-size:13px; margin-bottom:2px; }
  .footer .badge { background:linear-gradient(135deg,#4f7dff,#7c5cfc); color:#fff; font-size:11px; font-weight:700; padding:6px 14px; border-radius:20px; letter-spacing:0.5px; }

  @media print {
    body { background:#fff; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    .page { max-width:100%; }
    .header { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  }
</style>
</head>
<body>
<div class="page">
  <div class="header">
    <div class="header-top">
      <div class="logo">AutoAssist<span>www.autoassist.ro</span></div>
      <div class="header-date"><strong>Generat:</strong>${genDate}</div>
    </div>
    <div class="header-title">Raport Istoric Service</div>
    <div class="header-sub">Document generat automat — AutoAssist România</div>
  </div>

  <div class="vehicle-card">
    <div class="vehicle-left">
      <div class="name">${car.brand || ''} ${car.model || ''} ${car.year || ''}</div>
      <div class="details">
        <div class="detail">Nr. înmatriculare: <strong>${car.plate}</strong></div>
        <div class="detail">Kilometraj: <strong>${car.km ? Number(car.km).toLocaleString() + ' km' : '—'}</strong></div>
        ${car.fuel ? `<div class="detail">Combustibil: <strong>${car.fuel}</strong></div>` : ''}
        ${car.engine ? `<div class="detail">Motor: <strong>${car.engine} cm³</strong></div>` : ''}
        ${car.color ? `<div class="detail">Culoare: <strong>${car.color}</strong></div>` : ''}
      </div>
      ${car.vin ? `<div class="vin">VIN: ${car.vin}</div>` : ''}
    </div>
    <div class="vehicle-stats">
      <div class="stat-box">
        <div class="val">${list.length}</div>
        <div class="lbl">Intervenții</div>
      </div>
      <div class="stat-box gold">
        <div class="val">${totalCost.toLocaleString()}</div>
        <div class="lbl">RON total</div>
      </div>
    </div>
  </div>

  <div class="section-title">Istoricul intervențiilor (cronologic)</div>
  <div class="rows-wrap">${rows}</div>

  <div class="total-bar">
    <div class="lbl">Total cheltuieli service</div>
    <div class="val">${totalCost.toLocaleString()} RON</div>
  </div>

  <div class="footer">
    <div class="left">
      <strong>AutoAssist România</strong>
      Asistentul &amp; Managerul tău auto · www.autoassist.ro
    </div>
    <div class="badge">✓ Generat cu AutoAssist</div>
  </div>
</div>
</body>
</html>`;

  // Descarcă direct ca PDF fără dialog de printare
  const loadScript = src => new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); });

  try {
    if(!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    if(!window.jspdf) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');

    // Randează HTML-ul într-un iframe ascuns
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:2000px;border:none;visibility:hidden;pointer-events:none';
    document.body.appendChild(iframe);
    iframe.contentDocument.open();
    iframe.contentDocument.write(html);
    iframe.contentDocument.close();

    await new Promise(r => setTimeout(r, 700));

    const canvas = await window.html2canvas(iframe.contentDocument.body, {
      scale: 2, useCORS: true, allowTaint: true,
      width: 794, backgroundColor: '#ffffff'
    });
    document.body.removeChild(iframe);

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation:'portrait', unit:'px', format:'a4' });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight();
    const imgH = (canvas.height * pdfW) / canvas.width;

    if(imgH <= pdfH) {
      pdf.addImage(canvas.toDataURL('image/jpeg',0.95), 'JPEG', 0, 0, pdfW, imgH);
    } else {
      let srcY = 0;
      const pageH = Math.floor((pdfH * canvas.width) / pdfW);
      while(srcY < canvas.height) {
        const sliceH = Math.min(pageH, canvas.height - srcY);
        const c2 = document.createElement('canvas');
        c2.width = canvas.width; c2.height = sliceH;
        c2.getContext('2d').drawImage(canvas, 0, srcY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
        if(srcY > 0) pdf.addPage();
        pdf.addImage(c2.toDataURL('image/jpeg',0.95), 'JPEG', 0, 0, pdfW, (sliceH*pdfW)/canvas.width);
        srcY += pageH;
      }
    }

    const filename = `Raport_Service_${car.plate.replace(/\s/g,'_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(filename);
    showNotification('✅ PDF descărcat!', filename);
  } catch(e) {
    console.error('PDF error:', e);
    showNotification('❌ Eroare', 'Nu s-a putut genera PDF-ul. Încearcă din nou.');
  }
}

function copyRaportService(carId) {
  const result = _buildRaportService(carId);
  if(!result) { showNotification('❌ Eroare', 'Nu există intervenții de copiat.'); return; }
  navigator.clipboard.writeText(result.txt).then(()=>{
    showNotification('📋 Copiat!', 'Raportul service a fost copiat în clipboard.');
  }).catch(()=>{
    showNotification('❌ Eroare', 'Nu s-a putut copia. Încearcă exportul.');
  });
}

// ═══ REMINDERE AUTOMATE DIN KM ═══
function renderReminderAuto() {
  const sel = document.getElementById('mnt-car-sel');
  const carId = sel?.value;
  const el = document.getElementById('mnt-reminder-auto');
  if(!el || !carId) return;
  const car = cars.find(c=>c.id==carId);
  if(!car || !car.km) { el.innerHTML = ''; return; }
  if(!isPremium()){ el.innerHTML = premLock('Remindere automate din kilometri','Ulei, filtre, distribuție, plăcuțe și și alte intervale: te anunțăm când se apropie scadența, după kilometrii mașinii. Disponibil în Premium.','remindere'); return; }
  const mntList = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
  const remSave = JSON.parse(localStorage.getItem('rem_auto_'+carId)||'{}');

  const items = MNT_INTERVALE.map(int => {
    const lastEntry = mntList.find(m=>m.tip&&m.tip.toLowerCase().includes(int.label.toLowerCase().split(' ')[0]));
    const lastKm = lastEntry ? parseInt(lastEntry.km||0) : (int.id==='ulei'&&car.mnt?.oilLast ? car.mnt.oilLast : 0);
    const nextKm = lastKm + (remSave[int.id]?.interval || int.interval);
    const ramasi = nextKm - car.km;
    const pct = Math.min(100, Math.max(0, (car.km - lastKm) / (remSave[int.id]?.interval || int.interval) * 100));
    const col = ramasi <= 0 ? 'var(--red)' : ramasi <= 2000 ? 'var(--amber)' : 'var(--green)';
    return { ...int, lastKm, nextKm, ramasi, pct, col };
  });

  el.innerHTML = `<div style="margin-top:16px;padding:14px;background:var(--s2);border-radius:12px">
    <div style="font-size:12px;font-weight:700;color:var(--t3);letter-spacing:1px;margin-bottom:12px">🔔 REMINDER-URI AUTOMATE — ${car.plate} · ${car.km?.toLocaleString()} km</div>
    ${items.map(it=>`
      <div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="font-size:13px;font-weight:600">${it.icon} ${it.label}</span>
          <span style="font-size:12px;font-weight:700;color:${it.col}">${it.ramasi<=0?'⛔ Depășit cu '+Math.abs(it.ramasi).toLocaleString()+' km':it.ramasi.toLocaleString()+' km rămași'}</span>
        </div>
        <div style="background:var(--s3);border-radius:4px;height:5px;overflow:hidden">
          <div style="width:${it.pct}%;height:100%;background:${it.col};border-radius:4px;transition:width 0.5s"></div>
        </div>
        <div style="font-size:10px;color:var(--t3);margin-top:2px">Ultimul: ${it.lastKm?it.lastKm.toLocaleString()+' km':'necunoscut'} · Următor: ${it.nextKm.toLocaleString()} km · Interval: ${(it.interval/1000).toFixed(0)}k km</div>
      </div>`).join('')}
  </div>`;
}

function delMntConfirm(carId, id, btn) {
  if(!confirm('Ștergi această intrare din istoric?')) return;
  delMnt(carId, id);
  try{ const md = btn && btn.closest('div[style*=fixed]'); if(md) md.remove(); }catch(e){}
}

function delMnt(carId, id) {
  let list = JSON.parse(localStorage.getItem('mnt_'+carId)||'[]');
  list = list.filter(m => m.id !== id);
  localStorage.setItem('mnt_'+carId, JSON.stringify(list));
  renderMntList();
}

// ═══ REMINDERE MANUALE ═══
function addReminder() {
  const car = document.getElementById('rem-car-sel').value;
  const tip = document.getElementById('rem-tip').value;
  const km = document.getElementById('rem-km').value;
  const data = document.getElementById('rem-data').value;
  if(!car || !tip || (!km && !data)) { showNotification('Completează','Selectează mașina, tipul și km sau data.'); return; }
  const list = JSON.parse(localStorage.getItem('reminders_'+car)||'[]');
  list.push({ id: Date.now(), tip, km: km||null, data: data||null, activ: true });
  localStorage.setItem('reminders_'+car, JSON.stringify(list));
  document.getElementById('rem-km').value = '';
  document.getElementById('rem-data').value = '';
  renderReminderList();
  showNotification('🔔 Reminder setat!', tip);
}

function renderReminderList() {
  const sel = document.getElementById('rem-car-sel');
  const carId = sel?.value;
  const el = document.getElementById('rem-list');
  if(!el) return;
  if(!carId) { el.innerHTML = '<div class="empty"><div class="ei">⏰</div><p>Selectează o mașină.</p></div>'; return; }
  const list = JSON.parse(localStorage.getItem('reminders_'+carId)||'[]');
  const car = cars.find(c=>c.id==carId);
  if(!list.length) { el.innerHTML = '<div class="empty"><div class="ei">⏰</div><p>Niciun reminder activ.</p></div>'; return; }
  el.innerHTML = list.map(r => {
    const kmRamasi = r.km && car?.km ? parseInt(r.km) - car.km : null;
    const col = kmRamasi !== null ? (kmRamasi <= 0 ? 'var(--red)' : kmRamasi <= 2000 ? 'var(--amber)' : 'var(--green)') : 'var(--t2)';
    return `<div style="padding:14px;background:var(--s2);border-radius:12px;margin-bottom:8px;border-left:3px solid ${col}">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div style="font-weight:700;font-size:13px">🔔 ${r.tip}</div>
          <div style="font-size:12px;color:var(--t2);margin-top:3px">
            ${r.km?`📍 La ${Number(r.km).toLocaleString()} km`:''}${r.data?' · 📅 '+r.data:''}
            ${kmRamasi!==null?`<span style="color:${col};font-weight:700;margin-left:8px">${kmRamasi<=0?'⛔ Depășit!':kmRamasi.toLocaleString()+' km rămași'}</span>`:''}
          </div>
        </div>
        <button onclick="delReminder('${carId}',${r.id})" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:18px">🗑</button>
      </div>
    </div>`;
  }).join('');
}

function delReminder(carId, id) {
  let list = JSON.parse(localStorage.getItem('reminders_'+carId)||'[]');
  list = list.filter(r => r.id !== id);
  localStorage.setItem('reminders_'+carId, JSON.stringify(list));
  renderReminderList();
}

// ═══ JURNAL COMBUSTIBIL ═══
function addFuel() {
  const car = document.getElementById('fuel-car-sel').value;
  const data = document.getElementById('fuel-data').value;
  const km = document.getElementById('fuel-km').value;
  const litri = document.getElementById('fuel-litri').value;
  const pret = document.getElementById('fuel-pret').value;
  const statie = document.getElementById('fuel-statie').value;
  const plin = document.getElementById('fuel-plin')?.checked !== false;
  if(!car || !data || !km || !litri) { showNotification('Completează','Selectează mașina, data, km și litri.'); return; }
  const list = JSON.parse(localStorage.getItem('fuel_'+car)||'[]');
  list.unshift({ id: Date.now(), data, km: parseFloat(km), litri: parseFloat(litri), pret: parseFloat(pret||0), statie: statie||'', total: parseFloat(litri)*parseFloat(pret||0), plin });
  localStorage.setItem('fuel_'+car, JSON.stringify(list));
  // Actualizez km pe mașină
  const carObj = cars.find(c=>c.id==car);
  if(carObj && parseFloat(km) > (carObj.km||0)) { carObj.km = parseFloat(km); save(); }
  ['fuel-data','fuel-km','fuel-litri','fuel-pret','fuel-statie'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  renderFuelList();
  showNotification('⛽ Alimentare salvată!', litri + 'L la ' + pret + ' RON/L');
}

function renderFuelList() {
  const sel = document.getElementById('fuel-car-sel');
  const carId = sel?.value;
  const statsEl = document.getElementById('fuel-stats');
  const listEl = document.getElementById('fuel-list');
  if(!listEl) return;
  if(!carId) { listEl.innerHTML = '<div class="empty"><div class="ei">⛽</div><p>Selectează o mașină.</p></div>'; return; }
  const list = JSON.parse(localStorage.getItem('fuel_'+carId)||'[]');
  if(!list.length) { listEl.innerHTML = '<div class="empty"><div class="ei">⛽</div><p>Nicio alimentare înregistrată.</p></div>'; if(statsEl) statsEl.innerHTML = ''; return; }

  const sorted = [...list].sort((a,b) => a.km - b.km);

  // Consum doar între două plinuri complete; alimentările parțiale se adună
  const consumuri = [];
  let kmPlin = null, litriAcum = 0;
  for(const f of sorted){
    if(kmPlin !== null) litriAcum += Number(f.litri) || 0;
    if(f.plin && f.km){
      if(kmPlin !== null && f.km > kmPlin){
        const kmIntre = f.km - kmPlin;
        consumuri.push({ data: f.data, km: f.km, consum: parseFloat((litriAcum/kmIntre*100).toFixed(1)), kmIntre, litri: litriAcum });
      }
      kmPlin = Number(f.km); litriAcum = 0;
    }
  }
  const litriC = consumuri.reduce((s,c)=>s+c.litri,0), kmC = consumuri.reduce((s,c)=>s+c.kmIntre,0);
  const consumMediu = kmC ? (litriC/kmC*100).toFixed(1) : null;
  const litriTotal = list.reduce((s,f)=>s+f.litri,0);
  const costTotal = list.reduce((s,f)=>s+f.total,0);
  const kmTotal = sorted.length>=2 ? sorted[sorted.length-1].km - sorted[0].km : 0;

  if(statsEl) {
    statsEl.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px">
        <div style="padding:12px;background:var(--s2);border-radius:10px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--accent)">${consumMediu||'—'}L</div>
          <div style="font-size:11px;color:var(--t3)">Consum/100km</div>
        </div>
        <div style="padding:12px;background:var(--s2);border-radius:10px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--green)">${litriTotal.toFixed(0)}L</div>
          <div style="font-size:11px;color:var(--t3)">Total alimentat</div>
        </div>
        <div style="padding:12px;background:var(--s2);border-radius:10px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--amber)">${costTotal.toFixed(0)} RON</div>
          <div style="font-size:11px;color:var(--t3)">Total cheltuit</div>
        </div>
      </div>
      ${consumuri.length>=2&&!isPremium()?premLock('Grafic consum L/100 km','Urmărești cum evoluează consumul de la un plin la altul. Disponibil în Premium.','grafice'):''}
      ${consumuri.length>=2&&isPremium()?`
      <div style="padding:14px;background:var(--s2);border-radius:10px;margin-bottom:14px">
        <div style="font-size:11px;font-weight:700;color:var(--t3);letter-spacing:1px;margin-bottom:10px">📈 CONSUM PER PLIN (L/100km)</div>
        <div style="display:flex;align-items:flex-end;gap:4px;height:50px">
          ${consumuri.slice(-8).map(c=>{
            const maxC=Math.max(...consumuri.map(x=>x.consum));
            const pct=maxC>0?c.consum/maxC*100:50;
            const col=c.consum<7?'var(--green)':c.consum<9?'var(--amber)':'var(--red)';
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px" title="${c.data}: ${c.consum}L/100km">
              <div style="font-size:8px;color:var(--t3)">${c.consum}</div>
              <div style="width:100%;background:${col};border-radius:3px 3px 0 0;height:${pct}%;min-height:4px"></div>
            </div>`;
          }).join('')}
        </div>
      </div>`:''}`;
  }

  listEl.innerHTML = list.map(f => `
    <div style="padding:12px;background:var(--s2);border-radius:10px;margin-bottom:8px;display:flex;justify-content:space-between">
      <div>
        <div style="font-weight:700;font-size:13px">⛽ ${f.litri}L${f.statie?' — '+f.statie:''}${f.plin?'<span style="font-size:10px;background:rgba(0,200,100,0.15);color:var(--green);padding:1px 6px;border-radius:6px;margin-left:6px">Plin</span>':''}</div>
        <div style="font-size:12px;color:var(--t2)">📅 ${f.data} · 📍 ${Number(f.km).toLocaleString()} km${f.pret?' · '+f.pret+' RON/L':''}</div>
      </div>
      <div style="text-align:right">
        ${f.total?`<div style="font-weight:700;color:var(--amber)">${f.total.toFixed(2)} RON</div>`:''}
        <button onclick="delFuel('${carId}',${f.id})" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:16px">🗑</button>
      </div>
    </div>`).join('');
}

function delFuel(carId, id) {
  let list = JSON.parse(localStorage.getItem('fuel_'+carId)||'[]');
  list = list.filter(f => f.id !== id);
  localStorage.setItem('fuel_'+carId, JSON.stringify(list));
  renderFuelList();
}

// ═══ ANVELOPE 2.0 ═══
function renderAnvelope2() {
  const el = document.getElementById('mnt-panel-anvelope2');
  if(!el) return;
  populateMntSelects();
}

function saveAnvelope2() {
  const carId = document.getElementById('anv2-car')?.value;
  if(!carId) { showNotification('⚠️','Selectează mașina.'); return; }
  const car = cars.find(c=>c.id==carId);
  if(!car) return;
  const data = {
    sezon: document.getElementById('anv2-sezon')?.value,
    lat: document.getElementById('anv2-lat')?.value,
    prof: document.getElementById('anv2-prof')?.value,
    diam: document.getElementById('anv2-diam')?.value,
    dataMontare: document.getElementById('anv2-data-montare')?.value,
    uzura: document.getElementById('anv2-uzura')?.value,
    marca: document.getElementById('anv2-marca')?.value,
  };
  if(!car.anvelope) car.anvelope = {};
  car.anvelope[data.sezon] = data;
  // Marchez că a schimbat anvelopele - calculez când să alerteze din nou
  const luna = new Date().getMonth(); // 0-11
  const esteIarna = data.sezon === 'iarna';
  const dataUrmAvertizare = esteIarna
    ? new Date(new Date().getFullYear()+1, 2, 1).toISOString() // 1 martie an viitor
    : new Date(new Date().getFullYear(), 9, 1).toISOString(); // 1 octombrie an curent/viitor
  car.anvelope[data.sezon].urmatoareaAlerta = dataUrmAvertizare;
  save();
  showNotification('✅ Salvat!', `Anvelope ${data.sezon} înregistrate. Vei fi alertat la schimbul următor.`);
  renderAnvelope2();
}

// Toggle permanent, reversibil — apelabil din pagina mașinii
function setTireType(carId, isAllSeason) {
  const car = cars.find(c=>c.id==carId);
  if(!car) return;
  if(!car.anvelope) car.anvelope = {};
  car.anvelope.allSeason = isAllSeason;
  save();
  if(typeof saveCarsToCloud === 'function') saveCarsToCloud();
  if(typeof showSeasonalAlert === 'function') showSeasonalAlert();
  if(typeof renderCarPage === 'function') renderCarPage(car);
  showNotification(
    isAllSeason ? '🔄 All-Season activat' : '❄️☀️ Anvelope sezoniere activate',
    isAllSeason ? `${car.plate} nu va mai primi alerte de schimbare sezonieră.` : `${car.plate} va primi din nou alerte de schimbare sezonieră.`
  );
}

// ═══ ALERTĂ SEZONIERĂ ANVELOPE ═══
function showSeasonalAlert() {
  const el = document.getElementById('seasonal-banner');
  if(!el) return;
  const luna = new Date().getMonth(); // 0=ian, 11=dec
  const anCurent = new Date().getFullYear();

  // Iarnă: oct(9) - mar(2), Vară: apr(3) - sep(8)
  const trebuieIarna = luna >= 9 || luna <= 2;
  const sezonNecesar = trebuieIarna ? 'iarna' : 'vara';
  const sezonLabel = trebuieIarna ? 'Iarnă' : 'Vară';

  if(!cars || !cars.length) { el.style.display='none'; el.innerHTML=''; return; }

  // Mașinile care chiar trebuie alertate (nu All-Season, nu deja schimbate pt sezonul curent)
  const masiniDeSchimbat = cars.filter(car => {
    if(car.anvelope?.allSeason) return false;
    if(!car.anvelope) return true;
    const anv = car.anvelope[sezonNecesar];
    if(!anv) return true;
    if(anv.urmatoareaAlerta && new Date(anv.urmatoareaAlerta) > new Date()) return false;
    return true;
  });

  // Notificare nativă — o singură dată per sezon/an
  if(masiniDeSchimbat.length) {
    const notifKey = `aa_seasonal_notif_${sezonNecesar}_${anCurent}`;
    if(!localStorage.getItem(notifKey)) {
      localStorage.setItem(notifKey, '1');
      const listaMasini = masiniDeSchimbat.map(c=>c.plate).join(', ');
      if(typeof showNotification === 'function') {
        showNotification(
          `${trebuieIarna?'❄️':'☀️'} Schimbă anvelopele de ${trebuieIarna?'iarnă':'vară'}!`,
          `${listaMasini} — sezonul ${trebuieIarna?'de iarnă':'de vară'} a început. Deschide AutoAssist pentru detalii.`
        );
      }
    }
  }

  const areAlerta = masiniDeSchimbat.length > 0;

  // Nicio mașină de schimbat (toate schimbate sau All-Season): bara dispare complet până la sezonul următor
  if(!areAlerta) {
    el.style.display = 'none';
    el.innerHTML = '';
    return;
  }

  el.style.display = 'flex';
  el.style.flexDirection = 'row';
  el.style.flexWrap = 'wrap';
  el.style.alignItems = 'center';
  el.style.gap = '8px';
  el.style.background = areAlerta
    ? `linear-gradient(135deg,rgba(${trebuieIarna?'79,125,255':'240,180,41'},0.15),rgba(${trebuieIarna?'124,92,252':'255,140,0'},0.08))`
    : 'rgba(0,232,154,0.08)';
  el.style.borderColor = areAlerta ? `rgba(${trebuieIarna?'79,125,255':'240,180,41'},0.3)` : 'rgba(0,232,154,0.25)';

  const icon = `<span style="font-size:18px">${trebuieIarna?'❄️':'☀️'}</span><span style="font-size:12px;font-weight:700;color:var(--t2)">Anvelope ${trebuieIarna?'iarnă':'vară'}:</span>`;

  const chipsHtml = cars.map(car => {
    const isAllSeason = !!car.anvelope?.allSeason;
    const needsChange = masiniDeSchimbat.some(c=>c.id===car.id);
    let statusHtml;
    if(isAllSeason) {
      statusHtml = `<span style="font-size:11px;font-weight:700;color:var(--accent)">🔄 All-Season</span>`;
    } else if(needsChange) {
      statusHtml = `<button onclick="marcheazaSchimbatAnvelope('${sezonNecesar}','${car.id}')" class="btn btn-primary btn-sm" style="font-size:10px;padding:3px 8px">✅ Am schimbat</button>`;
    } else {
      statusHtml = `<span style="font-size:11px;font-weight:700;color:var(--green)">✅ Schimbate</span>`;
    }
    return `<div style="display:inline-flex;align-items:center;gap:8px;padding:5px 10px;background:${isAllSeason?'rgba(79,125,255,0.12)':'rgba(255,255,255,0.05)'};border-radius:20px;border:1px solid ${isAllSeason?'rgba(79,125,255,0.3)':'transparent'}">
      <span style="font-size:12px;font-weight:700;color:var(--text)">${car.plate}</span>
      ${statusHtml}
      <label style="display:flex;align-items:center;gap:4px;cursor:pointer;font-size:10px;font-weight:700;color:var(--text)" title="Bifează dacă mașina are anvelope All-Season — nu vei mai primi alerte de schimbare sezonieră">
        <input type="checkbox" ${isAllSeason?'checked':''} onchange="setTireType('${car.id}', this.checked)" style="width:14px;height:14px;cursor:pointer;accent-color:var(--accent)">
        All-Season
      </label>
    </div>`;
  }).join('');

  el.innerHTML = `${icon}${chipsHtml}`;

  // Populăm și popup-ul (deschis la click pe casetă)
  const modalTitle = document.getElementById('anvelope-sezon-title');
  if(modalTitle) modalTitle.innerHTML = `${trebuieIarna?'❄️':'☀️'} Anvelope ${trebuieIarna?'iarnă':'vară'}`;
  const modalList = document.getElementById('anvelope-sezon-list');
  if(modalList) modalList.innerHTML = chipsHtml;
}

// Click pe casetă = deschide popup, DAR nu dacă s-a dat click pe un buton/checkbox/label din interior
function handleSeasonalBannerClick(e){
  if(e.target.closest('button, label, input')) return;
  if(typeof openM === 'function') openM('anvelope-sezon');
}

function marcheazaSchimbatAnvelope(sezon, carId) {
  const trebuieIarna = sezon === 'iarna';
  const acum = new Date();
  const anCurent = acum.getFullYear();
  const luna = acum.getMonth();

  // Următoarea alertă REALĂ e pentru sezonul OPUS, nu pentru același sezon peste un an
  let labelUrmator;
  if (trebuieIarna) {
    const anAlerta = luna <= 2 ? anCurent : anCurent + 1;
    labelUrmator = `1 aprilie ${anAlerta}`;
  } else {
    labelUrmator = `1 octombrie ${anCurent}`;
  }

  // Data după care se poate repeta alerta PENTRU ACELAȘI sezon (peste un an)
  const urmatoareaAlerta = trebuieIarna
    ? new Date(anCurent + 1, 9, 1).toISOString() // oct an viitor
    : new Date(anCurent + 1, 2, 1).toISOString(); // mar an viitor

  const targetCars = carId ? cars.filter(c => c.id == carId) : cars;
  targetCars.forEach(car => {
    if(!car.anvelope) car.anvelope = {};
    if(!car.anvelope[sezon]) car.anvelope[sezon] = {};
    car.anvelope[sezon].schimbatLa = new Date().toISOString().split('T')[0];
    car.anvelope[sezon].urmatoareaAlerta = urmatoareaAlerta;
  });
  save();
  if(typeof saveCarsToCloud === 'function') saveCarsToCloud();
  showSeasonalAlert();
  showNotification('✅ Gata!', `Alerta dispare. Va reapărea în sezonul ${trebuieIarna?'cald':'rece'}, din ${labelUrmator}.`);
}

// ═══ CHECKLIST ═══
function renderChecklist() {
  const el = document.getElementById('checklist-items');
  const saved = JSON.parse(localStorage.getItem('checklist')||'{}');
  if(!el) return;
  el.innerHTML = CHECKLIST_ITEMS.map(item => `
    <label style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--s2);border-radius:var(--rs);cursor:pointer;margin-bottom:6px;${saved[item.id]?'opacity:0.6;':''}">
      <input type="checkbox" ${saved[item.id]?'checked':''} onchange="toggleChecklist('${item.id}',this.checked)" style="width:20px;height:20px;accent-color:var(--green);flex-shrink:0">
      <span style="font-size:18px">${item.icon}</span>
      <span style="font-size:14px;${saved[item.id]?'text-decoration:line-through;color:var(--t3)':''}">${item.text}</span>
    </label>`).join('');
  updateChecklistStatus();
}

function toggleChecklist(id, checked) {
  const saved = JSON.parse(localStorage.getItem('checklist')||'{}');
  saved[id] = checked;
  localStorage.setItem('checklist', JSON.stringify(saved));
  renderChecklist();
}

function updateChecklistStatus() {
  const saved = JSON.parse(localStorage.getItem('checklist')||'{}');
  const done = Object.values(saved).filter(Boolean).length;
  const total = CHECKLIST_ITEMS.length;
  const el = document.getElementById('checklist-status');
  if(!el) return;
  if(done === total) el.innerHTML = '<span style="color:var(--green)">✅ Totul verificat — drum bun!</span>';
  else el.innerHTML = `<span style="color:var(--t2)">${done}/${total} verificate</span>`;
}

function resetChecklist() {
  localStorage.removeItem('checklist');
  renderChecklist();
  showNotification('🔄 Resetat!', 'Checklist-ul a fost resetat.');
}

function shareChecklist() {
  const saved = JSON.parse(localStorage.getItem('checklist')||'{}');
  const text = '✅ Checklist AutoAssist:\n' + CHECKLIST_ITEMS.map(i => (saved[i.id]?'✅':'❌') + ' ' + i.text).join('\n');
  if(navigator.share) navigator.share({ title: 'Checklist AutoAssist', text });
  else navigator.clipboard?.writeText(text).then(() => showNotification('📋 Copiat!', 'Checklist-ul a fost copiat.'));
}

// ═══ ANVELOPE (VECHI - compatibilitate) ═══
function prefillAnvelope() {
  const carId = document.getElementById('anv-car')?.value;
  if(!carId) return;
  const car = cars.find(c => c.id == carId);
  if(car?.anv) {
    const parts = car.anv.split('/');
    if(parts[0]) document.getElementById('anv-lat').value = parts[0];
    if(parts[1]) document.getElementById('anv-prof').value = parts[1];
    if(parts[2]) document.getElementById('anv-diam').value = parts[2]?.replace('R','');
  }
  updateAnvLink();
}

function updateAnvLink() {
  const lat = document.getElementById('anv-lat')?.value;
  const prof = document.getElementById('anv-prof')?.value;
  const diam = document.getElementById('anv-diam')?.value;
  const sezon = document.getElementById('anv-sezon')?.value;
  const prev = document.getElementById('anv-preview');
  if(lat && prof && diam) {
    const dim = `${lat}/${prof} R${diam}`;
    if(prev) { prev.style.display='block'; prev.textContent = dim + (sezon==='vara'?' ☀️':sezon==='iarna'?' ❄️':' 🌤️'); }
  } else {
    if(prev) prev.style.display='none';
  }
}

// ═══ ANVELOPE — deschide magazinul ales, cu dimensiunea curentă calculată chiar la click (nu href static) ═══
function anvOpenStore(store) {
  const lat = document.getElementById('anv-lat')?.value?.trim();
  const prof = document.getElementById('anv-prof')?.value?.trim();
  const diam = document.getElementById('anv-diam')?.value?.trim();
  const sezon = document.getElementById('anv-sezon')?.value || 'vara';
  const areDimensiuni = !!(lat && prof && diam);
  const sezonSlug = sezon === 'iarna' ? 'iarna' : sezon === 'all' ? 'all-season' : 'vara';

  let url;
  if(store === 'janta') {
    // URL verificat direct pe janta.ro (magazin real de anvelope + jante, afiliat 2Performant)
    const path = areDimensiuni
      ? `/wheelsportal/84677/tyres/${lat}/${prof}R${diam}/${sezonSlug}`
      : `/wheelsportal/84677/products/anvelope/${sezonSlug === 'all-season' ? 'vara' : sezonSlug}`;
    url = (typeof buildJantaLink === 'function') ? buildJantaLink(path) : `https://www.janta.ro${path}`;
  } else if(store === 'janta-set') {
    // "Roți complete" (jantă + anvelopă gata montate) — pagina reală verificată pe janta.ro, filtrată pe marcă dacă o știm
    const carId = document.getElementById('anv-car')?.value;
    const car = (typeof cars !== 'undefined' ? cars : []).find(c => c.id == carId);
    const path = car?.brand ? `/wheelsportal/84677/home/${encodeURIComponent(car.brand.toUpperCase())}` : '/wheelsportal/84677/home';
    url = (typeof buildJantaLink === 'function') ? buildJantaLink(path) : `https://www.janta.ro${path}`;
  } else if(store === 'emag') {
    // Link de afiliat dedicat categoriei de anvelope pe eMAG (nu avem filtrare pe dimensiune, dar măcar deschide categoria corectă, nu homepage-ul)
    url = (typeof EMAG_ANVELOPE_LINK !== 'undefined') ? EMAG_ANVELOPE_LINK : 'https://l.profitshare.ro/l/16327523';
  } else if(store === 'automobilus') {
    const carId = document.getElementById('anv-car')?.value;
    const car = (typeof cars !== 'undefined' ? cars : []).find(c => c.id == carId);
    url = (typeof buildAutomobilusUrl === 'function') ? buildAutomobilusUrl(car?.brand, null) : 'https://automobilus.ro/piese-auto';
  }
  if(!url) return;

  if(!areDimensiuni && store !== 'automobilus' && store !== 'janta-set' && typeof showNotification === 'function') {
    showNotification('📐 Completează dimensiunile', 'Introdu lățime, profil și diametru pentru rezultate exacte — te trimit spre pagina generală de anvelope.');
  }

  if(typeof showCompatNotice === 'function') showCompatNotice(url);
  else window.open(url, '_blank');
}

// ═══ DASHBOARD CONFIGURABIL ═══
const DASH_ITEMS = [
  { id: 'garaj', icon: '🏠', label: 'Garajul meu', desc: 'Toate mașinile tale, cu pagină completă', gradient: 'linear-gradient(135deg,#4f7dff,#2f5bd6)', defaultOn: true },
  { id: 'documente', icon: '📋', label: 'Documente Mașină', desc: 'RCA, ITP, rovinietă, extinctor, trusă, cu alerte', gradient: 'linear-gradient(135deg,#00b8a9,#008f84)', defaultOn: true },
  { id: 'mentenanta', icon: '🔧', label: 'Mentenanță & Service', desc: 'Istoric service și jurnal combustibil', gradient: 'linear-gradient(135deg,#00c864,#00a352)', defaultOn: true },
  { id: 'itp', icon: '🔬', label: 'ITP & Service', desc: 'Când expiră, stații autorizate, acte necesare', gradient: 'linear-gradient(135deg,#26a69a,#00796b)', defaultOn: true },
  { id: 'asigurari', icon: '🛡️', label: 'Asigurări RCA', desc: 'Reînnoire RCA, oferte și alerte', gradient: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', defaultOn: true },
  { id: 'piese', icon: '🛒', label: 'Piese Auto', desc: 'Piese pentru mașina ta', gradient: 'linear-gradient(135deg,#8d6e63,#5d4037)', defaultOn: true },
  { id: 'flota', icon: '🚚', label: 'Flote', desc: 'Pentru firme cu mai multe vehicule', gradient: 'linear-gradient(135deg,#ffa726,#ef6c00)', defaultOn: true },
  { id: 'asistent', icon: '🎙️', label: 'Asistent Vocal AI', desc: 'Acces rapid la asistentul vocal', gradient: 'linear-gradient(135deg,#4f7dff,#a259ff)', defaultOn: false },
  { id: 'anvelope', icon: '🏎️', label: 'Anvelope', desc: 'Dimensiuni, calendar sezonier și comenzi', gradient: 'linear-gradient(135deg,#ff6b35,#f7931e)', defaultOn: false },
  { id: 'detailing', icon: '🧽', label: 'Detailing', desc: 'Polish, folii, huse și îngrijire auto', gradient: 'linear-gradient(135deg,#00c8c8,#0088aa)', defaultOn: false },
  { id: 'costuri', icon: '💸', label: 'Calculator Costuri', desc: 'Cât cheltuiești lunar cu mașina ta', gradient: 'linear-gradient(135deg,#ffb300,#ff8f00)', defaultOn: false },
  { id: 'electric', icon: '⚡', label: 'Mașini Electrice', desc: 'Stații EV și info hibrid', gradient: 'linear-gradient(135deg,#4fc3f7,#0288d1)', defaultOn: false },
  { id: 'verificare', icon: '🚘', label: 'Verificare second-hand', desc: 'Istoric complet al mașinii prin carVertical', gradient: 'linear-gradient(135deg,#7c5cfc,#a259ff)', defaultOn: false },
  { id: 'vanzare', icon: '💰', label: 'Vânzare Mașini', desc: 'Publică anunț și găsești cumpărători', gradient: 'linear-gradient(135deg,#ff4757,#ff6b81)', defaultOn: false },
  { id: 'agenti', icon: '🧠', label: 'Agenți AI', desc: 'Echipa ta de asistenți inteligenți', gradient: 'linear-gradient(135deg,#4f7dff,#7c5cfc)', defaultOn: false },
  { id: 'docpersonale', icon: '🪪', label: 'Documente Personale', desc: 'Buletin, permis, talon scanate și stocate', gradient: 'linear-gradient(135deg,#6c7a89,#44505c)', defaultOn: false },
  { id: 'piata', icon: '🏪', label: 'Piața Auto', desc: 'Anunțuri cu documente verificate', gradient: 'linear-gradient(135deg,#ec407a,#c2185b)', defaultOn: false },
  { id: 'peco', icon: '⛽', label: 'Prețuri Carburant', desc: 'Prețuri în România, stații pe hartă, traseu', gradient: 'linear-gradient(135deg,#ef5350,#c62828)', defaultOn: false },
  { id: 'servicii-stat', icon: '🏛️', label: 'Servicii de Stat', desc: 'Linkuri oficiale: amenzi, impozit, DRPCIV, RAR', gradient: 'linear-gradient(135deg,#5c6bc0,#303f9f)', defaultOn: false },
];

function getDashConfig() {
  const saved = JSON.parse(localStorage.getItem('dashConfig') || '{}');
  return DASH_ITEMS.map(item => ({ ...item, enabled: saved.hasOwnProperty(item.id) ? saved[item.id] : item.defaultOn }));
}

function saveDashConfig() {
  if(!isPremium()){ showUpgradeModal('dash'); return; }
  const config = {};
  DASH_ITEMS.forEach(item => { const cb = document.getElementById('dashcb-' + item.id); if(cb) config[item.id] = cb.checked; });
  localStorage.setItem('dashConfig', JSON.stringify(config));
  renderDashCustomCards();
  showNotification('✅ Dashboard salvat!', 'Configurarea ta a fost aplicată.');
}

function resetDashConfig() {
  localStorage.removeItem('dashConfig');
  renderDashConfigList();
  renderDashCustomCards();
  showNotification('🔄 Resetat!', 'Dashboard-ul a revenit la configurarea implicită.');
}

function renderDashConfigList() {
  const el = document.getElementById('dash-config-list');
  if(!el) return;
  const config = getDashConfig();
  el.innerHTML = config.map(item => `
    <label style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--s2);border-radius:var(--rs);cursor:pointer">
      <input type="checkbox" id="dashcb-${item.id}" ${item.enabled?'checked':''} style="width:18px;height:18px;accent-color:var(--accent);flex-shrink:0">
      <div style="width:36px;height:36px;border-radius:10px;background:${item.gradient};display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">${item.icon}</div>
      <div style="flex:1"><div style="font-weight:700;font-size:13px">${item.label}</div><div style="font-size:11px;color:var(--t2)">${item.desc}</div></div>
    </label>`).join('');
}

function renderDashCustomCards() {
  dashHintRender();
  const el = document.getElementById('dash-custom-cards');
  if(!el) return;
  const config = getDashConfig().filter(i => i.enabled);
  if(!config.length) { el.innerHTML = ''; return; }
  el.innerHTML = config.map(item => `
    <div class="card" style="margin-bottom:10px;cursor:pointer;background:linear-gradient(135deg,rgba(79,125,255,0.05),rgba(124,92,252,0.05));border-color:rgba(124,92,252,0.15)" onclick="goTo('${item.id}')">
      <div style="display:flex;align-items:center;gap:14px;padding:2px 0">
        <div style="width:48px;height:48px;background:${item.gradient};border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0;box-shadow:0 4px 14px rgba(0,0,0,0.25)">${item.icon}</div>
        <div style="flex:1;min-width:0">
          <div style="font-family:'Bebas Neue';font-size:16px;letter-spacing:1.5px;color:var(--t1)">${item.label}</div>
          <div style="font-size:12px;color:var(--t2);margin-top:2px">${item.desc}</div>
        </div>
        <span class="btn btn-sm" style="background:${item.gradient};color:#fff;font-weight:700;flex-shrink:0">→</span>
      </div>
    </div>`).join('');
}

// ═══ CALCULATOR COSTURI ═══
function calcCosturi() {
  const km = parseFloat(document.getElementById('cost-km')?.value) || 0;
  const consum = parseFloat(document.getElementById('cost-consum')?.value) || 0;
  const pretComb = parseFloat(document.getElementById('cost-pret-comb')?.value) || 0;
  const rca = parseFloat(document.getElementById('cost-rca')?.value) || 0;
  const casco = parseFloat(document.getElementById('cost-casco')?.value) || 0;
  const itp = parseFloat(document.getElementById('cost-itp')?.value) || 0;
  const rov = parseFloat(document.getElementById('cost-rov')?.value) || 0;
  const serv = parseFloat(document.getElementById('cost-serv')?.value) || 0;
  const anv = parseFloat(document.getElementById('cost-anv')?.value) || 0;
  const parc = parseFloat(document.getElementById('cost-parc')?.value) || 0;
  const spal = parseFloat(document.getElementById('cost-spal')?.value) || 0;
  const combustibil = (km * consum / 100) * pretComb;
  const parcare = parc * 12;
  const spalatorie = spal * 12;
  const total = combustibil + rca + casco + itp + rov + serv + anv + parcare + spalatorie;
  const totalLuna = total / 12;
  const perKm = km > 0 ? total / km : 0;
  const el = document.getElementById('cost-output');
  if(!el || total === 0) return;
  const items = [
    {label:'⛽ Combustibil', val:combustibil, pct:total>0?combustibil/total*100:0},
    {label:'🛡️ RCA + CASCO', val:rca+casco, pct:total>0?(rca+casco)/total*100:0},
    {label:'📋 ITP + Rovinietă', val:itp+rov, pct:total>0?(itp+rov)/total*100:0},
    {label:'🔧 Service + Anvelope', val:serv+anv, pct:total>0?(serv+anv)/total*100:0},
    {label:'🅿️ Parcare + Spălătorie', val:parcare+spalatorie, pct:total>0?(parcare+spalatorie)/total*100:0},
  ];
  el.innerHTML = `
    <div style="text-align:center;margin-bottom:20px">
      <div style="font-size:11px;color:var(--t3);font-weight:700;text-transform:uppercase;letter-spacing:1px">Total anual</div>
      <div style="font-family:'Bebas Neue';font-size:48px;letter-spacing:2px;color:var(--gold)">${Math.round(total).toLocaleString()} RON</div>
      <div style="display:flex;justify-content:center;gap:24px;margin-top:8px">
        <div style="text-align:center"><div style="font-size:11px;color:var(--t3)">Pe lună</div><div style="font-size:18px;font-weight:800;color:var(--accent)">${Math.round(totalLuna).toLocaleString()} RON</div></div>
        <div style="font-size:11px;color:var(--t3)">Per km</div><div style="font-size:18px;font-weight:800;color:var(--accent)">${perKm.toFixed(2)} RON</div></div>
    </div>
    ${items.filter(i=>i.val>0).map(i=>`
      <div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
          <span style="font-weight:600">${i.label}</span>
          <span style="font-weight:700">${Math.round(i.val).toLocaleString()} RON (${Math.round(i.pct)}%)</span>
        </div>
        <div style="background:var(--s3);border-radius:4px;height:6px;overflow:hidden">
          <div style="width:${i.pct}%;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent2));border-radius:4px;transition:width 0.5s"></div>
        </div>
      </div>`).join('')}`;
}

function populateCostCars() {
  const sel = document.getElementById('cost-car');
  if(!sel) return;
  sel.innerHTML = '<option value="">-- Selectează din garaj --</option>';
  cars.forEach(c => sel.innerHTML += `<option value="${c.id}">${c.plate} — ${c.brand} ${c.model}</option>`);
}

// ═══ ANVELOPE 2.0 ═══
function anvLoadStatus() {
  const carId = document.getElementById('anv-car')?.value;
  const body = document.getElementById('anv-status-body');
  const empty = document.getElementById('anv-status-empty');
  if (!carId) {
    if (body) body.style.display = 'none';
    if (empty) empty.style.display = 'block';
    return;
  }
  const car = cars.find(c => c.id == carId);
  if (!car) return;
  if (body) body.style.display = 'block';
  if (empty) empty.style.display = 'none';

  const anvData = car.anvData || {};
  const kmMontare = parseInt(anvData.kmMontare) || 0;
  const kmCurent = parseInt(car.km) || 0;
  const kmPeSet = kmMontare > 0 && kmCurent >= kmMontare ? kmCurent - kmMontare : 0;
  const kmTotal = 40000;
  const uzuraPct = Math.min(100, Math.round((kmPeSet / kmTotal) * 100));
  const kmRamasi = Math.max(0, kmTotal - kmPeSet);

  // km pe set
  const elKm = document.getElementById('anv-km-set');
  if (elKm) elKm.textContent = kmPeSet.toLocaleString('ro-RO');

  // uzură
  const elUz = document.getElementById('anv-uzura-pct');
  if (elUz) {
    elUz.textContent = kmPeSet > 0 ? uzuraPct + '%' : '—';
    elUz.style.color = uzuraPct > 80 ? 'var(--red)' : uzuraPct > 60 ? 'var(--gold)' : 'var(--green)';
  }

  // km rămași
  const elRam = document.getElementById('anv-km-ramasi');
  if (elRam) elRam.textContent = kmPeSet > 0 ? (kmRamasi / 1000).toFixed(0) + 'k' : '—';

  // bara uzură
  const bar = document.getElementById('anv-uzura-bar');
  if (bar) {
    bar.style.width = uzuraPct + '%';
    bar.style.background = uzuraPct > 80 ? 'var(--red)' : uzuraPct > 60 ? 'var(--gold)' : 'var(--green)';
  }

  // presiune
  const pf = anvData.presFata || '';
  const ps = anvData.presSpate || '';
  const elPfShow = document.getElementById('anv-pres-f-show');
  const elPsShow = document.getElementById('anv-pres-s-show');
  if (elPfShow) elPfShow.textContent = pf ? pf + ' bar' : '—';
  if (elPsShow) elPsShow.textContent = ps ? ps + ' bar' : '—';
  const inpF = document.getElementById('anv-pres-f');
  const inpS = document.getElementById('anv-pres-s');
  if (inpF) inpF.value = pf;
  if (inpS) inpS.value = ps;

  // montare
  const inpDt = document.getElementById('anv-dt-montare');
  const inpKm = document.getElementById('anv-km-montare');
  const inpMm = document.getElementById('anv-profil-mm');
  if (inpDt) inpDt.value = anvData.dataMontare || '';
  if (inpKm) inpKm.value = anvData.kmMontare || '';
  if (inpMm) inpMm.value = anvData.profilMm || '';
}

function anvSavePres() {
  const carId = document.getElementById('anv-car')?.value;
  if (!carId) return;
  const car = cars.find(c => c.id == carId);
  if (!car) return;
  if (!car.anvData) car.anvData = {};
  const pf = document.getElementById('anv-pres-f')?.value;
  const ps = document.getElementById('anv-pres-s')?.value;
  if (pf) { car.anvData.presFata = pf; document.getElementById('anv-pres-f-show').textContent = pf + ' bar'; }
  if (ps) { car.anvData.presSpate = ps; document.getElementById('anv-pres-s-show').textContent = ps + ' bar'; }
  _anvSaveToSupabase(car);
}

function anvSaveMontare() {
  const carId = document.getElementById('anv-car')?.value;
  if (!carId) return;
  const car = cars.find(c => c.id == carId);
  if (!car) return;
  if (!car.anvData) car.anvData = {};
  car.anvData.dataMontare = document.getElementById('anv-dt-montare')?.value || '';
  car.anvData.kmMontare = document.getElementById('anv-km-montare')?.value || '';
  car.anvData.profilMm = document.getElementById('anv-profil-mm')?.value || '';
  anvLoadStatus();
  _anvSaveToSupabase(car);
}

function anvResetSet() {
  const carId = document.getElementById('anv-car')?.value;
  if (!carId) return;
  const car = cars.find(c => c.id == carId);
  if (!car) return;
  if (!car.anvData) car.anvData = {};
  const today = new Date().toISOString().split('T')[0];
  car.anvData.dataMontare = today;
  car.anvData.kmMontare = car.km || 0;
  if (document.getElementById('anv-dt-montare')) document.getElementById('anv-dt-montare').value = today;
  if (document.getElementById('anv-km-montare')) document.getElementById('anv-km-montare').value = car.km || 0;
  anvLoadStatus();
  _anvSaveToSupabase(car);
  if (typeof showNotification === 'function') showNotification('✅ Set nou înregistrat!', 'Km de start: ' + (car.km || 0).toLocaleString('ro-RO'));
}

async function _anvSaveToSupabase(car) {
  const uid = typeof currentUser !== 'undefined' && currentUser?.id;
  if (!uid || typeof supabaseClient === 'undefined') {
    localStorage.setItem('autoassist-cars-' + uid, JSON.stringify(cars));
    return;
  }
  try {
    { let _q = supabaseClient.from('cars').update({ anvData: car.anvData }).eq('id', car.id); if(!car.fleet_id) _q = _q.eq('user_id', uid); await _q; }
    localStorage.setItem('autoassist-cars-' + uid, JSON.stringify(cars));
  } catch(e) { console.log('anvSave error:', e); }
}


// ═══ Extrage DOAR piesele/lucrările din poza facturii (fără firme, adrese, CUI, nume, numere de înmatriculare, prețuri) ═══
async function _mntResizeImg(dataUrl, maxSide){
  return await new Promise((res,rej)=>{
    const img=new Image();
    img.onload=()=>{
      const k=Math.min(1,maxSide/Math.max(img.width,img.height));
      const c=document.createElement('canvas'); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      res(c.toDataURL('image/jpeg',0.85).split(',')[1]);
    };
    img.onerror=()=>rej(new Error('img'));
    img.src=dataUrl;
  });
}
async function mntExtractParts(mode){
  const isEdit=mode==='edit';
  const src=isEdit?window._editMntFactura:window._mntFacturaData;
  const ta=document.getElementById(isEdit?'edit-mnt-detalii':'mnt-detalii');
  if(!src||!String(src).startsWith('data:image')){
    showNotification('Încarcă o poză a facturii','Extragerea automată funcționează doar cu poză (JPG/PNG), nu cu PDF. Poți scrie piesele și manual.');
    return;
  }
  if(!ta) return;
  const old=ta.value; ta.value='✨ Citesc piesele din factură...'; ta.disabled=true;
  try{
    const b64=await _mntResizeImg(src,1600);
    const res=await fetch('https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/asistent',{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':await aaAuthHeader()},
      body:JSON.stringify({
        model:'claude-sonnet-4-5', max_tokens:600,
        system:'Ești un sistem OCR pentru facturi de service auto. Extragi DOAR piesele și lucrările efectuate. NU scrii: numele firmei sau al clientului, adrese, CUI/CIF, telefoane, IBAN, numere de înmatriculare, serii de șasiu, prețuri sau totaluri. Răspunzi doar cu lista, în română.',
        messages:[{role:'user',content:[
          {type:'image',source:{type:'base64',media_type:'image/jpeg',data:b64}},
          {type:'text',text:'Din factura din imagine scrie o listă scurtă, câte o linie, cu piesele montate și lucrările efectuate (denumire, cod piesă dacă apare, cantitate dacă e mai mare de 1). Fără prețuri, fără date despre firme sau persoane. Dacă nu se citește nimic util, răspunde exact: NECITIBIL.'}
        ]}]
      })
    });
    const d=await res.json();
    if(d.error) throw new Error(d.error);
    const t=(d.reply||'').trim();
    if(!t||/^NECITIBIL/i.test(t)){ ta.value=old; showNotification('Nu am putut citi factura','Încearcă o poză mai clară sau scrie piesele manual.'); }
    else { ta.value=t; showNotification('✅ Piese extrase','Verifică lista și corectează dacă e nevoie înainte să salvezi.'); }
  }catch(e){
    ta.value=old; showNotification('⚠️ Extragerea a eșuat',(e&&e.message)||'Încearcă din nou sau scrie piesele manual.');
  }
  ta.disabled=false;
}


function dashHintRender(){
  var t=document.getElementById('dash-config-hint-txt'), b=document.getElementById('dash-config-hint-btn');
  if(!t||!b) return;
  var prem=false; try{ prem=isPremium(); }catch(e){}
  if(prem){
    t.innerHTML='🎛️ <strong style="color:var(--text)">Poți alege ce funcții apar pe această pagină.</strong> Le bifezi sau le debifezi din Setări → Configurare Dashboard.';
    b.textContent='Deschide Setări →';
    b.onclick=function(){ goTo('setari'); setTimeout(function(){var e=document.getElementById('dash-config-list');if(e&&e.scrollIntoView)e.scrollIntoView({behavior:'smooth',block:'center'});},350); };
  } else {
    t.innerHTML='🎛️ <strong style="color:var(--text)">Pentru configurarea dashboardului este necesar Premium.</strong> Cu Premium alegi ce funcții apar pe această pagină.';
    b.textContent='Vezi Premium →';
    b.onclick=function(){ showUpgradeModal('dash'); };
  }
}
document.addEventListener('DOMContentLoaded',function(){ setTimeout(dashHintRender,800); setTimeout(dashHintRender,3000); });
