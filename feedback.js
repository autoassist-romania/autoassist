// feedback.js — butonul „Feedback” din aplicație. Agentul (funcția agent-feedback) răspunde pe loc
// și anunță proprietarul doar la probleme. Depinde de core.js (supabaseClient, openM, closeM).
(function(){
  var EDGE = 'https://zspcknjuqdjfxtqrqhhm.supabase.co/functions/v1/agent-feedback';
  var rating = 0, busy = false;
  function $(id){ return document.getElementById(id); }

  function build(){
    if($('mo-feedback')) return;
    var d = document.createElement('div'); d.className='mo'; d.id='mo-feedback';
    d.innerHTML =
      '<div class="md" style="max-width:460px"><div class="md-handle"></div>'+
      '<div class="md-h"><div class="md-t">📝 Spune-ne părerea ta</div><div class="md-x" onclick="closeM(\'feedback\')">✕</div></div>'+
      '<div style="font-size:13px;color:var(--t2);margin-bottom:8px">Cum ți se pare AutoAssist?</div>'+
      '<div id="fb-stars" style="display:flex;gap:6px;justify-content:center;margin-bottom:12px"></div>'+
      '<div class="fg"><textarea class="fi" id="fb-text" rows="4" maxlength="2000" style="resize:vertical" placeholder="Ce îți place, ce nu merge, ce ai vrea în plus (opțional)"></textarea></div>'+
      '<div id="fb-msg" style="font-size:13px;min-height:18px;margin-bottom:8px;color:var(--t2)"></div>'+
      '<button class="btn btn-primary" id="fb-send" style="width:100%">Trimite</button></div>';
    document.body.appendChild(d);
    for(var i=1;i<=5;i++){
      var b=document.createElement('button'); b.type='button'; b.textContent='★'; b.dataset.n=i; b.setAttribute('aria-label', i+' din 5');
      b.style.cssText='background:none;border:none;font-size:36px;cursor:pointer;color:var(--t3);padding:2px 4px';
      b.onclick=function(){ setStars(+this.dataset.n); };
      $('fb-stars').appendChild(b);
    }
    $('fb-send').onclick = send;
  }

  function setStars(n){
    rating = n;
    $('fb-stars').querySelectorAll('button').forEach(function(b){ b.style.color = +b.dataset.n<=n ? '#f0b429' : 'var(--t3)'; });
  }

  window.feedbackOpen = function(){
    build(); setStars(0);
    $('fb-text').value=''; $('fb-msg').textContent='';
    $('fb-send').disabled=false; $('fb-send').textContent='Trimite';
    openM('feedback');
  };

  async function send(){
    if(busy) return;
    var msg=$('fb-msg'), btn=$('fb-send');
    if(!rating){ msg.textContent='Alege întâi o notă (stelele de sus).'; return; }
    var s = await supabaseClient.auth.getSession();
    var token = s.data && s.data.session && s.data.session.access_token;
    if(!token){ msg.textContent='Intră în cont ca să trimiți feedback.'; return; }
    busy=true; btn.disabled=true; btn.textContent='⏳ Se trimite...'; msg.textContent='';
    try{
      var sec = document.querySelector('.sec.active');
      var r = await fetch(EDGE, { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
        body: JSON.stringify({ rating:rating, message:$('fb-text').value, page: sec ? sec.id.replace('sec-','') : '' }) });
      var d = await r.json();
      if(r.status===429){ msg.textContent='Ai trimis deja mai multe păreri azi. Mulțumim!'; btn.textContent='Trimis'; }
      else if(!r.ok || !d.ok) throw new Error(d.error||r.status);
      else { msg.textContent='✅ '+d.reply; btn.textContent='Trimis'; }
    }catch(e){
      msg.textContent='Nu s-a putut trimite. Încearcă din nou.'; btn.disabled=false; btn.textContent='Trimite';
    }
    busy=false;
  }

  function addNav(){
    // Buton în Setări (card „Despre AutoAssist & Contact”), nu în bara din stânga
    var sec=$('sec-setari');
    if(sec && !$('settings-feedback-btn')){
      var cards=sec.querySelectorAll('.card'), host=null;
      for(var i=0;i<cards.length;i++){ if((cards[i].textContent||'').indexOf('Despre AutoAssist')>-1){ host=cards[i]; break; } }
      if(!host && cards.length) host=cards[cards.length-1];
      if(host){
        var fb=document.createElement('button'); fb.id='settings-feedback-btn'; fb.type='button'; fb.className='btn btn-primary';
        fb.style.cssText='width:100%;margin-top:14px'; fb.textContent='📝 Trimite feedback';
        fb.onclick=function(){ feedbackOpen(); };
        host.appendChild(fb);
      }
    }
    var grid=document.querySelector('#msheet .mgrid');
    if(grid && !$('mitem-feedback')){
      var m=document.createElement('div'); m.className='mitem'; m.id='mitem-feedback';
      m.innerHTML='<div class="mi-i">📝</div><div class="mi-l">Feedback</div>';
      m.onclick=function(){ if(typeof closeMD==='function') closeMD(); feedbackOpen(); };
      grid.appendChild(m);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', addNav); else addNav();
})();
