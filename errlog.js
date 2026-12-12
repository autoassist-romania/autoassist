// errlog.js — trimite în Supabase erorile JS ale clientului logat, ca să vedem ce nu merge (Admin → 🩺 Diagnostic).
// Max 8 erori/sesiune, fără duplicate, fără date personale în afară de utilizator.
(function(){
  var sent={}, n=0;
  function report(msg,src){
    try{
      msg=String(msg||'').slice(0,400); if(!msg||n>=8||sent[msg]) return;
      if(/ResizeObserver|Script error\.?$|extension:\/\//i.test(msg)) return;
      var sb=(typeof supabaseClient!=='undefined')?supabaseClient:null, u=(typeof currentUser!=='undefined')?currentUser:null;
      if(!sb||!u||!u.id) return;
      sent[msg]=1; n++;
      sb.from('app_errors').insert({user_id:u.id,email:u.email||null,msg:msg,src:String(src||'').slice(0,200),
        page:String(localStorage.getItem('aa_last_sec')||'').slice(0,60),ua:String(navigator.userAgent||'').slice(0,200)}).then(function(){},function(){});
    }catch(e){}
  }
  window.addEventListener('error',function(e){ report(e.message,(e.filename||'').split('/').pop()+':'+(e.lineno||'')); });
  window.addEventListener('unhandledrejection',function(e){ var r=e.reason; report((r&&r.message)||r,'promise'); });
})();
