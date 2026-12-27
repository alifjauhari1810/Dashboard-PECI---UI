// PECI UI demo only. Use fictional data. All state is client controlled.
window.PECI = window.PECI || {};
PECI.accounts = (function(){
  'use strict';
  const key='peci-demo-users-v3', sid='peci-demo-session-v3';
  const features={cms:'Content Management (CMS)',berita:'News & Article','e-learning':'E-Learning',stats:'Statistik','data-petani':'Data Petani',catalog:'Catalog Management','layer-peta':'GIS Management',knowledge:'Knowledge Management',gallery:'Gallery Management','master-data':'Master Data',analytics:'Website Analytics',site:'Site Configuration','activity-log':'Activity Log',pengguna:'Donor Account Management'};
  const mapping={home:'cms',about:'cms',profil:'cms',faq:'cms',topik:'cms',contact:'site',dataset:'stats','angka-kunci':'stats','katalog-gajah':'catalog','katalog-pakan':'catalog',teknologi:'catalog'};
  const modules={'Site Configuration':'site','Topik Wildlife':'cms','Topik Habitat':'cms','Topik Community':'cms','Topik Livelihood':'cms','Berita & Artikel':'berita',Knowledge:'knowledge',Gallery:'gallery','Layer Peta':'layer-peta','Dataset Statistik':'stats','Angka Kunci':'stats','Data Petani':'data-petani','Akun Donor':'pengguna',Home:'cms','Profil Program':'cms',FAQ:'cms','Katalog Gajah':'catalog','Katalog Pakan':'catalog','Teknologi Konservasi':'catalog','Master Data':'master-data','E-Learning':'e-learning','Contact Us':'site'};
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date());
  const list=()=>JSON.parse(localStorage.getItem(key)||'[]');
  const get=id=>list().find(u=>u.id===id);
  const save=u=>localStorage.setItem(key,JSON.stringify(list().filter(a=>a.id!==u.id).concat(u)));
  if(!localStorage.getItem(key)){
    for(const [id,name,role,perms] of [['super','Super Admin','super',[]],['gis','Admin GIS','admin',['layer-peta','activity-log']],['cs','Petugas CS','admin',['pengguna']],['konten','Admin Konten','admin',['cms','berita','analytics']],['donor','Donor Demo','donor',[]]]){
      save({id,name,role,username:role==='donor'?id:id+'@wwf.id',label:name,perms,start:today(),rev:0});
    }
  }
  const active=u=>!!u&&!u.disabled&&(!u.end||u.end>=today());
  function current(){
    const s=JSON.parse(sessionStorage.getItem(sid)||'null');
    if(!s)return null;
    const u=get(s.id), donor=u?.role==='donor', now=Date.now();
    if(!active(u)||!u.start||s.rev!==u.rev||now-s.last>=(donor?60:30)*60000||now-s.at>=(donor?12:8)*3600000)return null;
    return u;
  }
  function audit(u,action,note=''){
    const entry={actor:u.name,action,module:u.role==='donor'?'Akun Donor':'Login',target:u.username,note};
    if(window.PECI_LOG)return PECI_LOG.add(entry);
    const key='peci-admin-log-v1';
    const history=JSON.parse(localStorage.getItem(key)||'{"entries":[]}');
    history.entries.unshift({...entry,id:crypto.randomUUID(),t:Date.now(),result:'ok',changes:[]});
    localStorage.setItem(key,JSON.stringify(history));
  }
  function event(u,action){
    audit(u,action);
    document.dispatchEvent(new CustomEvent('peci:role',{detail:{role:current()?.role||'publik'}}));
  }
  function login(u){
    if(!active(u)||u.mfaReset)return false;
    if(!u.start){u.start=today();save(u)}
    sessionStorage.setItem(sid,JSON.stringify({id:u.id,rev:u.rev,at:Date.now(),last:Date.now()}));
    event(u,'login');return true;
  }
  function logout(){const u=current();sessionStorage.removeItem(sid);if(u)event(u,'logout')}
  function allowed(k){
    const u=current();
    return !!u&&u.role!=='donor'&&(k==='all'||k==='ringkasan'||u.role==='super'||u.perms.includes(mapping[k]||k));
  }
  function check(){
    const u=current();
    if(!u&&sessionStorage.getItem(sid)){sessionStorage.removeItem(sid);location.reload()}
  }
  for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{
    check();
    if(current()){const s=JSON.parse(sessionStorage.getItem(sid));s.last=Date.now();sessionStorage.setItem(sid,JSON.stringify(s))}
  },true);
  setInterval(check,10000);
  addEventListener('pageshow',check);
  addEventListener('storage',e=>{
    if(e.key!==key&&e.key)return;
    check();
    const u=current();
    if(!u)return;
    const old=JSON.parse(e.oldValue||'[]').find(a=>a.id===u.id);
    if(!old||old.role!==u.role||JSON.stringify(old.perms)!==JSON.stringify(u.perms))location.reload();
  });
  return {audit,features,modules,today,list,get,save,active,current,login,logout,allowed};
})();
PECI.role={get:()=>PECI.accounts.current()?.role||'publik',isDonor:()=>PECI.accounts.current()?.role==='donor'};

// Demo only. Production access checks belong in the File API.
PECI.media = {
  visible(level, module) {
    return level==='public' || (level==='donor' && (PECI.role.isDonor() || PECI.accounts.allowed(module)));
  },
  async pdf(key, file) {
    const db = await new Promise((resolve,reject)=>{
      const req=indexedDB.open('peci-demo-pdf',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('files');
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
    try {
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('files',file?'readwrite':'readonly');
        const store=tx.objectStore('files');
        const req=file?store.put(file,key):store.get(key);
        tx.oncomplete=()=>resolve(req.result);
        tx.onabort=()=>reject(tx.error);
      });
    } finally { db.close(); }
  }
};
