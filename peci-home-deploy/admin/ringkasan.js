/* Ringkasan (brief 3.2, opsi A): inbox pekerjaan, satu kolom.
   Contoh isi diambil dari konten yang sudah ada di website publik (keputusan 23 Des 2026, opsi a)
   dan diberi label "Contoh". Nama orang = "Superadmin", waktu ditandai contoh (tidak dikarang).
   Isi mengikuti permission: item dari modul tanpa izin tidak dirender. */
window.PECI_RINGKASAN = (function(){
  'use strict';
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  /* urut risiko: impor gagal (1), draft (2), kedaluwarsa (3) */
  var TASKS = [
    {kind:'impor', label:'Impor gagal', perm:'data', module:'Dataset Statistik', href:'#/dataset',
     title:'Tren tutupan lahan (CSV)', note:'Validasi gagal. Data lama tetap tayang.', action:'Lihat error', ago:3},
    {kind:'impor', label:'Impor gagal', perm:'data', module:'Layer Peta', href:'#/layer-peta',
     title:'Tutupan hutan (GeoJSON)', note:'Validasi gagal. Layer lama tetap tayang.', action:'Lihat error', ago:20},
    {kind:'draft', label:'Draft', perm:'konten', module:'Berita & Artikel', href:'#/berita',
     title:'Secangkir kopi dari kebun yang berbagi ruang dengan gajah', note:'Belum dipublikasi.', action:'Lanjutkan', ago:5},
    {kind:'draft', label:'Draft', perm:'konten', module:'Knowledge', href:'#/knowledge',
     title:'Lampiran Data Monitoring Q2 2026', note:'Belum dipublikasi.', action:'Lanjutkan', ago:52}
  ];
  var SHORTCUTS = [
    {perm:'konten', label:'Tulis berita', href:'#/berita/baru', icon:'plus', kbd:''},
    {perm:'data', label:'Impor dataset', href:'#/dataset', icon:'upload'},
    {perm:'data', label:'Upload layer peta', href:'#/layer-peta', icon:'upload'},
    {perm:'konten', label:'Upload foto ke Gallery', href:'#/gallery', icon:'image'},
    {perm:'super', label:'Tambah pengguna', href:'#/pengguna', icon:'plus'}
  ];
  var ACTIVITY = [
    {perm:'konten', verb:'memperbarui', obj:'Mengenal Gajah Sumatera di Koridor Peusangan', module:'Knowledge', ago:1},
    {perm:'konten', verb:'mempublikasi', obj:'Kelompok mitigasi desa belajar menghalau gajah tanpa melukai', module:'Berita & Artikel', ago:2},
    {perm:'data', verb:'mengimpor', obj:'Tren tutupan lahan (CSV)', module:'Dataset Statistik', ago:4},
    {perm:'konten', verb:'mengarsipkan', obj:'Usulan desa ramah gajah dibawa ke musrenbang desa', module:'Berita & Artikel', ago:26},
    {perm:'data', verb:'memperbarui', obj:'Populasi gajah', module:'Angka Kunci', ago:75},
    {perm:'super', verb:'mengubah izin', obj:'Admin Konten', module:'Pengguna', ago:140}
  ];

  function greet(){
    var h = new Date().getHours();
    return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
  }

  /* state: 'contoh' | 'beres' | 'aktivitas-kosong' | 'ga4-error' */
  var UI = window.PECI_UI, NOW = Date.now();
  function ago(h){ return UI.when(NOW - h * 3600000); }
  function render(can, state){
    /* kedaluwarsa: dibaca langsung dari Angka Kunci (periode lewat lebih dari 12 bulan) */
    var stale = window.PECI_ANGKA ? PECI_ANGKA.staleItems().map(function(it){
      return {kind:'stale', label:'Kedaluwarsa', perm:'data', module:'Angka Kunci', href:'#/angka-kunci/' + it.key, live:true,
        title:it.name, note:'Periode ' + it.periodText + ' sudah lewat lebih dari 12 bulan', action:'Perbarui', at:it.updatedAt}; }) : [];
    var tasks = state === 'beres' ? [] : TASKS.concat(stale).filter(function(t){ return can(t.href?.split('/')[1] || PECI.accounts.modules[t.module] || 'super'); });
    var shortcuts = SHORTCUTS.filter(function(s){ return can(s.href?.split('/')[1] || PECI.accounts.modules[s.module] || 'super'); }).slice(0, 4);
    var acts = state === 'aktivitas-kosong' ? [] : ACTIVITY.filter(function(a){ return can(a.href?.split('/')[1] || PECI.accounts.modules[a.module] || 'super'); }).slice(0, 8);
    const recent=JSON.parse(localStorage.getItem('peci-admin-log-v1')||'null')?.entries||[];
    const verbs={create:'menambahkan',update:'memperbarui',publish:'menerbitkan',archive:'mengarsipkan',delete:'menghapus',import:'mengimpor',restore:'memulihkan',disable:'menonaktifkan',enable:'mengaktifkan kembali'};
    if(state!=='aktivitas-kosong')acts=recent.filter(e=>!e.sample&&e.action!=='login_fail'&&(can('super')||can(PECI.accounts.modules[e.module]))).slice(0,6).map(e=>({
      actor:e.actor,verb:verbs[e.action]||e.action,obj:e.target||e.module,module:e.module,time:e.t
    }));
    var n = tasks.length;

    var html = '<div class="page rk">';
    html += '<h1 class="page-title" tabindex="-1">' + greet() + ', ' + PECI_UI.esc(((function(){ try { return PECI.accounts.current() || {}; } catch (e){ return {}; } })().name) || 'Superadmin') + '</h1>';
    html += '<p class="page-desc">' + (n ? n + ' hal perlu perhatian, diurutkan dari yang paling berisiko.' : 'Semua beres. Tidak ada yang perlu ditindaklanjuti.') + '</p>';

    const cards=[];
    function card(module,key,label,count){
      if(!can(module))return;
      const db=JSON.parse(localStorage.getItem('peci-admin-'+key)||'null');
      cards.push('<a class="rk-box" style="padding:16px;background:white;border:1px solid #ddd;border-radius:10px" href="#/'+module+'">'+label+'<strong style="display:block;font-size:24px">'+count(db)+'</strong></a>');
    }
    const live=x=>x.status==='published';
    card('katalog-gajah','katalog-v1','Profil gajah terbit',d=>d?d.items.filter(live).length:PECI_KATALOG.exampleCount());
    card('knowledge','knowledge-v1','Dokumen terbit',d=>(d||seedknowledge()).docs.filter(live).length);
    card('berita','berita-v1','Artikel terbit',d=>(d?d.items.filter(live):window.NEWS||[]).filter(x=>x.kind==='artikel').length);
    card('layer-peta','layer-v2','Layer terbit',d=>(d||seedLayers()).items.filter(live).length);
    if(cards.length)html+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(160px,100%),1fr));gap:12px;margin:20px 0">'+cards.join('')+'</div>';
    /* 2. perlu tindakan */
    html += '<section class="rk-sec rk-box" aria-labelledby="rk-task-h"><div class="rk-head"><h2 id="rk-task-h">Perlu tindakan</h2>' +
      (n ? '<span class="rk-n">' + n + '</span><span class="tag-demo">Contoh</span>' : '') + '</div>';
    if (!n){
      html += '<div class="rk-panel rk-ok"><p><strong>Semua beres.</strong> Tidak ada impor gagal, draft, atau data kedaluwarsa' + (state === 'beres' ? '' : ' di modul yang bisa Anda akses') + '.</p></div>';
    } else {
      html += '<ul class="rk-panel rk-list">';
      tasks.slice(0, 5).forEach(function(t){
        html += '<li class="rk-task">' +
          '<span class="rk-kind rk-' + t.kind + '"><i aria-hidden="true"></i>' + t.label + '</span>' +
          '<div class="rk-main"><a class="rk-title" href="' + t.href + '" title="' + esc(t.title) + '">' + esc(t.title) + '</a>' +
          '<span class="rk-meta">' + t.module + ' · ' + esc(t.note) + ' \u00b7 ' + (t.kind === 'stale' ? 'diperbarui ' : 'diubah ') + (t.at ? UI.when(t.at) : ago(t.ago)) + '</span></div>' +
          '<a class="btn btn-sm btn-soft" href="' + t.href + '">' + t.action + '<span class="sr-only">: ' + esc(t.title) + '</span>' + UI.icon('chevr') + '</a></li>';
      });
      html += '</ul>';
      if (n > 5) html += '<a class="rk-more" href="#/ringkasan">Lihat semua (' + n + ')</a>';
    }
    html += '</section>';

    /* 3. pintasan + aktivitas */
    html += '<div class="rk-grid">';
    html += '<section class="rk-sec rk-box" aria-labelledby="rk-sc-h"><div class="rk-head"><h2 id="rk-sc-h">Pintasan</h2></div>';
    html += shortcuts.length ? '<ul class="rk-panel rk-short">' + shortcuts.map(function(s){
      return '<li><a href="' + s.href + '"><span class="rk-sc-ic">' + UI.icon(s.icon) + '</span>' + s.label + UI.icon('chevr', 'ic ic-sm rk-chev') + '</a></li>'; }).join('') + '</ul>'
      : '<div class="rk-panel rk-ok"><p>Belum ada pintasan untuk role Anda.</p></div>';
    html += '</section>';

    html += '<section class="rk-sec rk-box" aria-labelledby="rk-act-h"><div class="rk-head"><h2 id="rk-act-h">Aktivitas terbaru</h2>' +
      (acts.length ? '<span class="tag-demo">Contoh</span>' : '') +
      (can('activity-log') ? '<a class="rk-link" href="#/activity-log">Lihat Activity Log</a>' : '') + '</div>';
    if (!acts.length){
      html += '<div class="rk-panel rk-ok"><p>Belum ada aktivitas di modul yang bisa Anda akses. Perubahan pertama akan tercatat di sini.</p>' +
        (shortcuts[0] ? '<a class="btn btn-sm" href="' + shortcuts[0].href + '">' + shortcuts[0].label + '</a>' : '') + '</div>';
    } else {
      html += '<ul class="rk-panel rk-act">' + acts.map(function(a){
        return '<li><span class="av" aria-hidden="true">' + esc(String(a.actor).slice(0,2)) + '</span><div class="rk-main"><p><strong>' + esc(a.actor) + '</strong> ' + esc(a.verb) + ' <span class="rk-obj" title="' + esc(a.obj) + '">' + esc(a.obj) + '</span></p>' +
          '<span class="rk-meta">' + esc(a.module) + '</span></div><span class="rk-time">' + UI.when(a.time) + '</span></li>'; }).join('') + '</ul>';
    }
    html += '</section></div>';

    /* 4. analytics: hanya untuk izin Analytics */
    if (can('analytics')){
      html += '<section class="rk-analytics" aria-label="Analytics">';
      if (state === 'ga4-error'){
        html += '<p class="rk-err">Data pengunjung belum bisa diambil dari GA4. Halaman lain tidak terpengaruh. Coba muat ulang nanti, atau minta Super Admin memeriksa koneksi GA4.</p>';
      } else {
        html += window.PECI_ANALYTICS.summary();
      }
      html += '<a class="rk-link" href="#/analytics">Lihat Analytics</a></section>';
    }

    /* demo control */
    html += '<div class="rk-demo"><label for="rk-state"><span class="tag-demo">Demo</span> State Ringkasan</label>' +
      '<select id="rk-state">' +
      [['contoh','Isi contoh'],['beres','Semua beres'],['aktivitas-kosong','Aktivitas kosong'],['ga4-error','GA4 gagal']].map(function(o){
        return '<option value="' + o[0] + '"' + (o[0] === state ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select></div>';
    return html + '</div>';
  }

  function skeleton(){
    var row = '<div class="skel" style="height:56px;margin-top:1px;border-radius:0"></div>';
    return '<div class="page" aria-busy="true" aria-label="Memuat Ringkasan">' +
      '<div class="skel" style="width:320px;height:32px"></div><div class="skel" style="width:260px;height:14px;margin-top:14px"></div>' +
      '<div class="skel" style="width:120px;height:16px;margin-top:40px"></div><div style="margin-top:12px">' + row + row + row + '</div>' +
      '<div class="rk-grid" style="margin-top:40px"><div class="skel" style="height:160px"></div><div class="skel" style="height:160px"></div></div></div>';
  }
  return {render:render, skeleton:skeleton};
})();
