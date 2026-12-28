// Present the same permission-filtered navigation in a compact, read-only shell.
window.PeciMobile=(()=>{
  const mq=matchMedia('(max-width:1023px)'),main=document.querySelector('#main');
  const select=document.querySelector('#mobile-route');
  select.onchange=()=>{location.hash=select.value};
  function details(title,rows){
    const d=document.createElement('details'),s=document.createElement('summary');
    d.className='mobile-info';s.textContent=title;d.append(s);
    for(const value of rows.filter(Boolean)){const p=document.createElement('p');p.textContent=value;d.append(p)}
    main.append(d);
  }
  function render(path,ok){
    select.replaceChildren(new Option('Pilih menu',''));
    for(const a of document.querySelectorAll('#nav a[href^="#/"]')){
      const href=a.getAttribute('href');
      const opt=new Option(a.querySelector('.nav-label')?.textContent||a.textContent,href);
      select.add(opt);if(href==='#/'+path)opt.selected=true;
    }
    if(!ok||!mq.matches)return false;
    const base=path.split('/')[0],db=PECI.accounts;
    if(!['pengguna','layer-peta'].includes(base))return false;
    main.innerHTML='<h1 class="page-title" tabindex="-1"></h1>';
    main.firstChild.textContent=base==='pengguna'?'Pengguna':'Layer Peta';
    document.title=main.firstChild.textContent+' · PECI Admin';
    if(base==='pengguna'){
      for(const u of db.list().filter(u=>u.role==='donor'||db.allowed('super'))){
        const status=u.disabled?'Nonaktif':!db.active(u)?'Kedaluwarsa':!u.start?'Menunggu aktivasi':'Aktif';
        details(u.name+' · '+status,[u.username,{super:'Super Admin',admin:'Admin',donor:'Donor'}[u.role],u.org,u.end&&'Akses sampai '+u.end,(u.perms||[]).map(k=>db.features[k]).join(', ')]);
      }
    }else{
      const data=JSON.parse(localStorage.getItem('peci-admin-layer-v2')||'null')||seedLayers();
      for(const x of data.items)details(x.name.id+' · '+({published:'Terbit',archived:'Arsip',draft:'Draf'}[x.status]||x.status),
        [x.gis,x.access==='public'?'Publik':'Internal',x.file?.name||'Belum ada berkas',x.source,x.area&&PeciGIS.display(x.area)]);
    }
    return true;
  }
  function lock(){
    if(!mq.matches)return;
    for(const el of main.querySelectorAll('input,textarea,select,button,[contenteditable],a,iframe')){
      if(el.closest('#ana')||el.matches('[role=tab],.tab,[data-tab],a[href^="#/"]:not([href*="/baru"]):not(.btn-primary)'))continue;
      if(!el.hasAttribute('data-mobile-lock'))el.dataset.mobileLock=String(el.inert);
      el.inert=true;
      if(el.matches('button,a'))el.dataset.mobileOff='';
    }
  }
  new MutationObserver(lock).observe(main,{childList:true,subtree:true});
  mq.addEventListener('change',()=>{
    for(const el of main.querySelectorAll('[data-mobile-lock]')){
      el.inert=el.dataset.mobileLock==='true';delete el.dataset.mobileLock;delete el.dataset.mobileOff;
    }
    if(/^#\/(pengguna|layer-peta)(\/|$)/.test(location.hash)&&!document.querySelector('#app').hidden){
      if(!mq.matches||!main.querySelector('input,textarea'))window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    lock();
  });
  return {render};
})();
