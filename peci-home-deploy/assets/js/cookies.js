/* Cookie consent, every page (layout after wwf.id).
   1. First visit: a black panel along the bottom of the screen, text on the left, three equal buttons on the right:
      Pengaturan cookie / Tolak semua / Terima semua (rejecting is exactly as easy as accepting). The page stays usable.
   2. "Pengaturan cookie" opens a window: categories as tabs on the left, the picked one's text and switch on the right,
      and Tolak semua / Terima semua / Simpan at the bottom.
   Choices are kept in localStorage 'peci-consent' = {analytics, media, date}. Necessary cookies are always on.
   A "Pengaturan Cookie" link in the footer opens the window again.
   Other scripts can read PECI.consent.get() and listen for the 'peci:consent' event.
   PROTOTYPE: no analytics or trackers are loaded yet; this only records the choice. */
(function(){
  var KEY = 'peci-consent';
  window.PECI = window.PECI || {};

  function get(){ try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e){ return null; } }
  function save(c){
    var d = new Date(); c.date = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);   /* local date */
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e){}
    document.dispatchEvent(new CustomEvent('peci:consent', {detail:c}));
  }

  var GROUPS = [
    {id:'necessary', name:'Diperlukan', always:true,
     text:'Cookie ini membuat situs bisa berjalan: menyimpan pilihan bahasa, status login donor, dan pilihan cookie Anda. Tanpa cookie ini situs tidak bekerja dengan benar, jadi selalu aktif.'},
    {id:'analytics', name:'Analitik',
     text:'Menghitung jumlah kunjungan dan halaman yang paling sering dibuka, agar tim PECI tahu bagian mana yang perlu diperbaiki. Data digabung dan tidak dipakai untuk mengenali Anda.'},
    {id:'media', name:'Media pihak ketiga',
     text:'Memutar video YouTube di Galeri. YouTube bisa menyimpan cookie sendiri saat video diputar. Jika dimatikan, video tidak diputar di situs ini.'}
  ];
  var X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>';

  /* ---------- 1. bottom panel ---------- */
  var bar = null;
  function showBar(){
    if (bar) return;
    bar = document.createElement('section');
    bar.className = 'ck-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Persetujuan cookie');
    bar.innerHTML =
      '<div class="ck-bar-in">' +
        '<div class="ck-bar-text">' +
          '<p>Kami memakai cookie agar situs PECI berjalan dengan baik dan untuk memahami cara situs ini digunakan. ' +
          'Cookie yang diperlukan selalu aktif. Cookie lain hanya dipakai jika Anda mengizinkan, dan pilihan bisa diubah kapan saja di Pengaturan Cookie.</p>' +
          '<a href="#">Kebijakan Cookie</a>' +
        '</div>' +
        '<div class="ck-bar-actions">' +
          '<button type="button" class="ck-btn ck-line" data-ck="settings">PENGATURAN COOKIE</button>' +
          '<button type="button" class="ck-btn" data-ck="reject">TOLAK SEMUA</button>' +
          '<button type="button" class="ck-btn" data-ck="accept">TERIMA SEMUA</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);
    requestAnimationFrame(function(){ bar.classList.add('on'); });
    bar.addEventListener('click', function(e){
      var b = e.target.closest('[data-ck]'); if (!b) return;
      if (b.dataset.ck === 'settings') openSettings();
      else done({analytics:b.dataset.ck === 'accept', media:b.dataset.ck === 'accept'});
    });
  }
  function hideBar(){
    if (!bar) return;
    var b = bar; bar = null;
    b.classList.remove('on');
    setTimeout(function(){ b.remove(); }, 300);
  }
  function done(choice){
    save(choice);
    hideBar();
    var d = document.querySelector('.ck-dlg');
    if (d){ d.close(); }
  }

  /* ---------- 2. settings window ---------- */
  function openSettings(){
    if (document.querySelector('.ck-dlg')) return;
    var c = get() || {}, pick = {analytics:!!c.analytics, media:!!c.media};
    var dlg = document.createElement('dialog');
    dlg.className = 'ck-dlg';
    dlg.setAttribute('aria-labelledby', 'ck-title');
    dlg.innerHTML =
      '<div class="ck-top"><h2 id="ck-title">Pengaturan cookie</h2>' +
        '<button type="button" class="ck-x" data-ck="close" aria-label="Tutup">' + X + '</button></div>' +
      '<div class="ck-mid">' +
        '<div class="ck-tabs" role="tablist" aria-label="Jenis cookie" aria-orientation="vertical">' + GROUPS.map(function(g, i){
          return '<button type="button" role="tab" id="ck-tab-' + g.id + '" aria-controls="ck-panel" aria-selected="' + (i === 0) + '"' +
            (i === 0 ? '' : ' tabindex="-1"') + ' data-g="' + i + '"><span>' + g.name + '</span><em data-state="' + g.id + '"></em></button>';
        }).join('') + '</div>' +
        '<div class="ck-panel" id="ck-panel" role="tabpanel" tabindex="0"></div>' +
      '</div>' +
      '<div class="ck-foot"><span>Berlaku untuk semua layanan di situs PECI</span>' +
        '<button type="button" class="ck-btn ck-y" data-ck="reject">TOLAK SEMUA</button>' +
        '<button type="button" class="ck-btn ck-y" data-ck="accept">TERIMA SEMUA</button>' +
        '<button type="button" class="ck-btn ck-dark" data-ck="save">SIMPAN</button></div>';
    document.body.appendChild(dlg);
    var panel = dlg.querySelector('#ck-panel'), cur = 0;

    function states(){
      GROUPS.forEach(function(g){
        dlg.querySelector('[data-state="' + g.id + '"]').textContent = g.always ? 'Selalu aktif' : (pick[g.id] ? 'Aktif' : 'Nonaktif');
      });
    }
    function show(i){
      cur = i;
      var g = GROUPS[i];
      dlg.querySelectorAll('[role="tab"]').forEach(function(t, k){
        t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', 'ck-tab-' + g.id);
      panel.innerHTML = '<h3>' + g.name + '</h3><p>' + g.text + '</p>' +
        '<div class="ck-row"><span id="ck-sw-label">' + (g.always ? 'Cookie ' + g.name.toLowerCase() : 'Izinkan cookie ' + g.name.toLowerCase()) + '</span>' +
        (g.always ? '<span class="ck-always">Selalu aktif</span>'
          : '<input type="checkbox" role="switch" class="ck-switch" aria-labelledby="ck-sw-label"' + (pick[g.id] ? ' checked' : '') + '>') + '</div>';
      var sw = panel.querySelector('.ck-switch');
      if (sw) sw.addEventListener('change', function(){ pick[g.id] = sw.checked; states(); });
    }
    dlg.addEventListener('click', function(e){
      var t = e.target.closest('[role="tab"]');
      if (t){ show(+t.dataset.g); return; }
      var b = e.target.closest('[data-ck]'); if (!b) return;
      var a = b.dataset.ck;
      if (a === 'close') dlg.close();
      else if (a === 'accept') done({analytics:true, media:true});
      else if (a === 'reject') done({analytics:false, media:false});
      else if (a === 'save') done({analytics:pick.analytics, media:pick.media});
    });
    dlg.querySelector('.ck-tabs').addEventListener('keydown', function(e){
      var n = GROUPS.length, k = {ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1}[e.key];
      if (!k) return;
      e.preventDefault(); show((cur + k + n) % n);
      dlg.querySelector('[data-g="' + cur + '"]').focus();
    });
    dlg.addEventListener('close', function(){
      dlg.remove();
      var back = bar ? bar.querySelector('[data-ck="settings"]') : document.querySelector('.ck-open');
      if (back) back.focus();
    });
    states(); show(0);
    dlg.showModal();
    dlg.querySelector('[role="tab"]').focus();
  }

  function footerLink(){
    var box = document.querySelector('.footer-legal .right');
    if (!box || box.querySelector('.ck-open')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ck-open'; b.textContent = 'Pengaturan Cookie';
    b.addEventListener('click', openSettings);
    box.appendChild(b);
  }

  function init(){
    footerLink();
    if (!get()) showBar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.PECI.consent = {get:get, open:openSettings};
})();

// Simulasi event saja. Tidak ada pengiriman, penyimpanan, atau parameter dari pengguna.
(()=>{
  if(window.self!==window.top)return;
  const events=new Set(['page_view','donate_click','learning_click','pdf_view','pdf_download','photo_view','photo_download','volunteer_accepted','contact_accepted','layer_select','map_info','language_change']);
  const enabled=()=>window.PECI.consent.get()?.analytics===true;
  window.PECI.track=name=>{
    if(events.has(name)&&enabled())document.dispatchEvent(new CustomEvent('peci:metric',{detail:name}));
  };
  let seen=false;
  function page(){
    if(!seen&&enabled()){seen=true;PECI.track('page_view')}
  }
  page();
  document.addEventListener('peci:consent',page);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||e.defaultPrevented)return;
    if(a.closest('.el-cta'))PECI.track('learning_click');
    else if(a.matches('[data-donate]'))PECI.track('donate_click');
  });
})();
