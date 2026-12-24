/* Knowledge (brief 3.5): List -> Form (F1: file card on top, ID/EN text, status panel right with Access choice) -> Preview -> Publish.
   Settings (P1): side panel from the list toolbar: document types + request-form recipients.
   PROTOTYPE: data in localStorage. Samples = documents of the public Knowledge page (docs-data.js), labelled "Contoh".
   English text for published samples is a translation of the existing Indonesian text.
   Decisions 23 Des 2026: bilingual title + summary, one file (not per language), types editable, access only Public / Donor-only,
   request-form recipient editable here, file limit 50 MB. Requests are emailed, never stored in the dashboard. */
window.PECI_KNOWLEDGE = (function(){
  'use strict';
  /* brief 3.9: 'Edit draft' role cannot publish, archive, or delete live items */
  function canPub(){ return typeof A === 'undefined' || !A || !A.level || A.level('knowledge') === 'publish'; }
  var UI = PECI_UI, esc = UI.esc, I = UI.icon, TAX = PECI_TAX;
  var KEY = 'peci-admin-knowledge-v1', MAX = 50 * 1024 * 1024, EXT = ['pdf', 'docx', 'zip'];
  var A;
  function cat(id){ return TAX.cat(id); }
  function catName(id){ return TAX.catName(id); }

  /* ---------- seed ---------- */
  var STATUS = {'mitigasi-blang-rheum':'published', 'mengenal-gajah-koridor':'published', 'status-populasi-2026':'published', 'lampiran-monitoring-q2':'published',
    'tutupan-lahan-2020-2025':'published', 'panduan-efg':'published', 'peta-koridor-detail':'published', 'laporan-tahunan-2025':'published',
    'skema-karbon-desa':'draft', 'drone-termal-artikel':'draft', 'agroforestri-kopi-jahe':'draft', 'usaha-desa-2025':'archived'};
  var EN = {
    'mitigasi-blang-rheum':['The Blang Rheum Village mitigation group', 'How villagers in one village share night watches and drive elephants away without hurting them.'],
    'mengenal-gajah-koridor':['Getting to know Sumatran elephants in the Peusangan corridor', 'A popular summary of the behaviour, diet, and ranging paths of Sumatran elephants in the Peusangan landscape.'],
    'status-populasi-2026':['Peusangan Elephant Population Status 2026', 'Herd monitoring results for 2026: number of individuals, group distribution, and the latest GPS collar locations.'],
    'lampiran-monitoring-q2':['Monitoring Data Annex Q2 2026', 'Raw monitoring data for the second quarter: GPS points, camera trap photos, and patrol notes.'],
    'tutupan-lahan-2020-2025':['Land Cover Change in the Peusangan Landscape 2020 to 2025', 'Satellite image analysis of changes in forest, plantations, and open land in the Peusangan landscape over five years.'],
    'panduan-efg':['Planting Elephant-Friendly Gardens: Notes from the Field', 'Plant species, planting methods, and lessons from elephant-friendly gardens built with villagers.'],
    'peta-koridor-detail':['Detailed Map of the Corridor and Conflict Hotspots', 'High-resolution map of corridor paths and conflict hotspots. Not public because it shows herd locations.'],
    'laporan-tahunan-2025':['PECI Annual Report 2025', '']
  };
  var AGO = {'mitigasi-blang-rheum':5, 'skema-karbon-desa':2, 'drone-termal-artikel':20, 'status-populasi-2026':28, 'agroforestri-kopi-jahe':50, 'lampiran-monitoring-q2':75,
    'mengenal-gajah-koridor':120, 'tutupan-lahan-2020-2025':200, 'panduan-efg':300, 'peta-koridor-detail':420, 'laporan-tahunan-2025':700, 'usaha-desa-2025':1000};
  var uid = 0; function nid(p){ return (p || 'k') + Date.now().toString(36) + (uid++); }
  function seed(){
    var types = (window.DOC_TYPES || [{id:'laporan', name:'Laporan'}, {id:'riset', name:'Riset Populer'}, {id:'artikel', name:'Artikel'}])
      .map(function(t){ return {id:t.id, name:{id:t.name, en:{laporan:'Report', riset:'Popular Research', artikel:'Article'}[t.id] || ''}}; });
    var docs = (window.DOCS || []).filter(function(d){ return STATUS[d.id]; }).map(function(d){
      var en = EN[d.id] || ['', ''];
      return {id:d.id, cat:d.topic, type:d.type, author:d.author, date:d.date, access:d.sensitive ? 'donor' : 'public', status:STATUS[d.id], sample:true, pending:false,
        updatedAt:Date.now() - AGO[d.id] * 3600000, title:{id:d.title, en:en[0]}, summary:{id:d.summary, en:en[1]},
        file:{name:d.id + '.' + d.format, format:d.format, size:d.size, pages:d.pages || null, files:d.files || null}};
    });
    if (window.PECI_EXTRA) docs = docs.concat(PECI_EXTRA.knowledge());   /* samples-more.js */
    return {docs:docs, types:types, emails:[]};
  }
  var db;
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.docs){ db = seed(); save(); } }
  function save(){ localStorage.setItem(KEY, JSON.stringify(db)); }
  function find(id){ for (var i = 0; i < db.docs.length; i++) if (db.docs[i].id === id) return db.docs[i]; return null; }
  function type(id){ for (var i = 0; i < db.types.length; i++) if (db.types[i].id === id) return db.types[i]; return null; }
  function typeName(id){ var t = type(id); return t ? t.name.id : 'Tanpa jenis'; }
  function short(s, n){ s = s || ''; return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }
  function titleOf(d){ return d.title.id || 'Tanpa judul'; }
  function named(d, n){ return '\u201c' + esc(short(titleOf(d), n || 40)) + '\u201d'; }
  function mb(b){ return b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function fmtDate(s){ if (!s) return '\u2013'; var d = new Date(s + 'T00:00:00'); return d.getDate() + ' ' + ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][d.getMonth()] + ' ' + d.getFullYear(); }
  function fileInfo(f){ return f.format.toUpperCase() + ' \u00b7 ' + mb(f.size) + (f.pages ? ' \u00b7 ' + f.pages + ' halaman' : f.files ? ' \u00b7 ' + f.files.length + ' file' : ''); }
  function missing(d, l){
    var m = [];
    if (!(d.title[l] || '').trim()) m.push('judul');
    if (!(d.summary[l] || '').trim()) m.push('ringkasan');
    return m;
  }
  var ACC = {
    public:{name:'Public', see:'Semua pengunjung melihat dan bisa membuka pratinjau.', dl:'Tidak bisa diunduh. Pengunjung bisa mengajukan permintaan lewat formulir.'},
    donor:{name:'Donor-only', see:'Hanya Donor yang login yang melihat dokumen ini. Publik tidak tahu dokumen ini ada.', dl:'Donor bisa mengunduh.'}
  };

  /* ---------- LIST ---------- */
  var F = {status:'all', q:'', cat:'', type:'', access:''}, listState = 'normal';
  function list(){
    A.setCrumbs(['Publikasi', 'Knowledge']); document.title = 'Knowledge \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:200px;height:32px"></div>' +
      '<div class="skel" style="height:320px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) renderList(); }, 350);
  }
  function chip(id, label, val, opts){
    return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '">' +
      '<option value="">' + label + '</option>' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') +
      '</select>' + I('chev', 'ic chip-chev') + (val ? '<button type="button" class="chip-x" data-clear="' + id + '" aria-label="Hapus filter ' + label + '">' + I('x') + '</button>' : '') + '</span>';
  }
  function renderList(focusSel){
    var items = listState === 'kosong' ? [] : db.docs;
    var c = {all:items.length, draft:0, published:0, archived:0}; items.forEach(function(d){ c[d.status]++; });
    if (F.cat && !cat(F.cat)) F.cat = '';
    if (F.type && !type(F.type)) F.type = '';
    var q = F.q.trim().toLowerCase();
    var rows = items.filter(function(d){
      return (F.status === 'all' || d.status === F.status) && (!F.cat || d.cat === F.cat) && (!F.type || d.type === F.type) && (!F.access || d.access === F.access) &&
        (!q || (d.title.id + ' ' + d.title.en + ' ' + d.author).toLowerCase().indexOf(q) > -1);
       }).sort(function(x, y){ return (y.updatedAt || 0) - (x.updatedAt || 0); });
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Knowledge</h1>' +
      '<p class="page-desc">Dokumen untuk halaman Knowledge & Download Center, dengan hak akses per dokumen.</p></div>' +
      '<a class="btn btn-primary" href="#/knowledge/baru" data-tt="Unggah dokumen (N)">' + I('upload') + 'Unggah dokumen</a></div>';
    if (listState === 'gagal'){
      A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Daftar dokumen belum bisa dimuat</h2><p>Koneksi ke server terputus. Dokumen di website tetap tayang seperti biasa. Coba muat ulang.</p>' +
        '<button type="button" class="btn" id="kl-retry">Muat ulang</button></section>' + demoBar() + '</div>';
      return bindList();
    }
    if (!items.length){
      A.main.innerHTML = h + '<section class="empty"><h2>Belum ada dokumen</h2><p>Unggah laporan, riset populer, atau versi PDF artikel. Setelah dipublikasi, dokumen tampil di halaman Knowledge.</p>' +
        '<a class="btn btn-primary" href="#/knowledge/baru">Unggah dokumen</a></section>' + demoBar() + '</div>';
      return bindList();
    }
    h += '<section class="lp" aria-label="Daftar dokumen"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Saring status">' +
      [['all','Semua'], ['draft','Draft'], ['published','Published'], ['archived','Archived']].map(function(t){
        return '<button type="button" class="tab" data-st="' + t[0] + '" aria-pressed="' + (F.status === t[0]) + '">' + t[1] + ' <span class="tab-n">' + c[t[0]] + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters"><label class="sr-only" for="kl-q">Cari dokumen</label><span class="search">' + I('search') +
      '<input id="kl-q" class="input input-search" type="search" placeholder="Cari dokumen" title="Cari judul atau penulis" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      chip('kl-cat', 'Kategori', F.cat, TAX.cats().map(function(x){ return [x.id, x.name.id]; })) +
      chip('kl-type', 'Jenis', F.type, db.types.map(function(x){ return [x.id, x.name.id]; })) +
      chip('kl-acc', 'Akses', F.access, [['public', 'Public'], ['donor', 'Donor-only']]) +
      ((F.q || F.cat || F.type || F.access) ? '<button type="button" class="link-btn" id="kl-reset">Reset</button>' : '') +
      '<button type="button" class="icon-btn icon-btn-line" id="kl-cats" data-tt="Kelola kategori & label" aria-label="Kelola kategori & label">' + I('tag') + '</button>' +
      '<button type="button" class="icon-btn icon-btn-line" id="kl-set" data-tt="Pengaturan Knowledge" aria-label="Pengaturan Knowledge">' + I('settings') + '</button></div></div>';
    if (!rows.length){
      h += '<div class="lp-empty"><h2>Tidak ada dokumen yang cocok</h2><p>Coba kata kunci lain atau longgarkan filter.</p><button type="button" class="btn btn-sm" id="kl-reset2">Reset filter</button></div></section>';
    } else {
      h += '<table class="table kl-table"><caption class="sr-only">Daftar dokumen</caption><thead><tr><th scope="col" class="col-thumb"><span class="sr-only">Format</span></th>' +
        '<th scope="col">Judul</th><th scope="col" class="c-cat">Kategori</th><th scope="col" class="c-acc">Akses</th><th scope="col" class="c-status">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(d){
        var notes = [typeName(d.type), d.file ? fileInfo(d.file) : 'Belum ada file', fmtDate(d.date)];
        if (missing(d, 'en').length) notes.push('English belum lengkap');
        if (d.pending) notes.push('Perubahan belum tayang');
        var href = '#/knowledge/' + encodeURIComponent(d.id);
        h += '<tr data-id="' + esc(d.id) + '"><td class="col-thumb"><span class="kx-fmt' + (d.file ? ' f-' + d.file.format : '') + '">' + (d.file ? d.file.format.toUpperCase() : '\u2013') + '</span></td>' +
          '<td class="col-title"><a class="row-link" href="' + href + '" title="' + esc(titleOf(d)) + '">' + esc(titleOf(d)) + '</a><span class="row-meta">' + esc(notes.join(' \u00b7 ')) + '</span></td>' +
          '<td>' + UI.catTag(d.cat, catName(d.cat)) + '</td><td>' + accDot(d.access) + '</td><td>' + UI.statusBadge(d.status) + '</td>' +
          '<td class="col-when"><span class="who"><span class="av" aria-hidden="true">SA</span><span>' + esc(UI.byOf(d)) + '<span class="row-meta">' + UI.when(d.updatedAt) + '</span></span></span></td>' +
          '<td class="col-menu"><div class="row-actions">' +
          '<a class="icon-btn row-quick" href="' + href + '" data-tt="Sunting" aria-label="Sunting ' + esc(titleOf(d)) + '">' + I('edit') + '</a>' +
          '<a class="icon-btn row-quick" href="' + href + '/preview" data-tt="Preview" aria-label="Preview ' + esc(titleOf(d)) + '">' + I('eye') + '</a>' +
          '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(titleOf(d)) + '">' + I('more', 'ic') + '</button></div></td></tr>';
      });
      h += '</tbody></table></section>';
      if (db.docs.some(function(d){ return d.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Dokumen dari halaman Knowledge publik. File contoh tidak bisa dibuka.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>';
    bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function accDot(a){ return UI.accTag(a, ACC[a].name); }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="kl-state"><span class="tag-demo">Demo</span> State daftar</label><select id="kl-state">' +
      [['normal','Normal'], ['kosong','Belum ada dokumen'], ['gagal','Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><button type="button" class="link-btn" id="kl-seed">Kembalikan data contoh</button></div>';
  }
  function bindList(){
    var m = A.main;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.status = b.dataset.st; renderList('.tab[data-st="' + F.status + '"]'); }); });
    on('#kl-q', 'input', function(e){ F.q = e.target.value; renderList('#kl-q'); var n = m.querySelector('#kl-q'); n.setSelectionRange(n.value.length, n.value.length); });
    on('#kl-cat', 'change', function(e){ F.cat = e.target.value; renderList('#kl-cat'); });
    on('#kl-type', 'change', function(e){ F.type = e.target.value; renderList('#kl-type'); });
    on('#kl-acc', 'change', function(e){ F.access = e.target.value; renderList('#kl-acc'); });
    m.querySelectorAll('[data-clear]').forEach(function(x){ x.addEventListener('click', function(){ F[{'kl-cat':'cat', 'kl-type':'type', 'kl-acc':'access'}[x.dataset.clear]] = ''; renderList('#kl-q'); }); });
    function reset(){ F = {status:'all', q:'', cat:'', type:'', access:''}; renderList('#kl-q'); }
    on('#kl-reset', 'click', reset); on('#kl-reset2', 'click', reset);
    on('#kl-cats', 'click', function(){ TAX.open(A, function(){ if (location.hash === '#/knowledge') renderList('#kl-cats'); }); });
    on('#kl-set', 'click', openSettings);
    on('#kl-retry', 'click', function(){ listState = 'normal'; list(); });
    on('#kl-state', 'change', function(e){ listState = e.target.value; renderList('#kl-state'); });
    on('#kl-seed', 'click', function(){
      UI.modal({title:'Kembalikan data contoh?', body:'<p>Semua perubahan di demo Knowledge (dokumen, jenis dokumen, email penerima) diganti dengan data contoh dari halaman Knowledge.</p>',
        actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ db = seed(); save(); listState = 'normal'; reset(); A.toast('Data contoh dikembalikan.'); }}]});
    });
    m.querySelectorAll('tbody tr').forEach(function(tr){
      tr.addEventListener('click', function(e){ if (!e.target.closest('a, button')) location.hash = '#/knowledge/' + encodeURIComponent(tr.dataset.id); });
    });
    m.querySelectorAll('.row-more').forEach(function(btn){
      btn.addEventListener('click', function(e){
        e.stopPropagation(); var d = find(btn.closest('tr').dataset.id);
        var it = [{label:'Sunting', icon:'edit', onClick:function(){ location.hash = '#/knowledge/' + encodeURIComponent(d.id); }},
          {label:'Preview', icon:'eye', onClick:function(){ location.hash = '#/knowledge/' + encodeURIComponent(d.id) + '/preview'; }}, {sep:true}];
        if (d.status === 'archived') it.push({label:'Pulihkan ke Draft', icon:'restore', onClick:function(){ restore(d, renderList); }});
        else if (canPub()) it.push({label:'Arsipkan', icon:'archive', onClick:function(){ archive(d, renderList); }});
        if (canPub() || d.status !== 'published') it.push({label:'Hapus', icon:'trash', onClick:function(){ remove(d, renderList); }});
        UI.rowMenu(btn, it);
      });
    });
  }

  /* ---------- shared actions ---------- */
  function touch(d){ d.updatedAt = Date.now(); d.sample = false; }
  function archive(d, after){
    var live = d.status === 'published';
    UI.modal({title:'Arsipkan ' + named(d) + '?', body:(live ? '<p>Dokumen ini sedang tayang' + (d.access === 'donor' ? ' untuk Donor' : '') + '. Setelah diarsipkan, dokumen hilang dari halaman Knowledge dan tautan unduhannya berhenti bekerja.</p>' : '<p>Draft ini dipindah ke tab Archived.</p>') +
      '<p>Anda bisa memulihkannya kapan saja dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan', kind:'primary', onClick:function(){ d.status = 'archived'; d.pending = false; touch(d); save(); after(); A.toast('Dokumen diarsipkan.'); }}]});
  }
  function restore(d, after){ d.status = 'draft'; touch(d); save(); after(); A.toast('Dokumen dipulihkan ke Draft.'); }
  function remove(d, after){
    var live = d.status === 'published';
    UI.modal({title:'Hapus ' + named(d) + '?', body:'<p>Hapus permanen tidak bisa dibatalkan. File ' + (d.file ? esc(d.file.name) + ' (' + mb(d.file.size) + ')' : '') + ' dan metadata ID/EN ikut terhapus.</p>' +
      (live ? '<p>Dokumen ini sedang tayang dan akan hilang dari halaman Knowledge.</p>' : '') + '<p>Kalau hanya ingin menurunkannya, pilih Arsipkan.</p>',
      actions:[{label:'Batal'}, d.status === 'archived' ? null : {label:'Arsipkan saja', onClick:function(){ d.status = 'archived'; touch(d); save(); after(); A.toast('Dokumen diarsipkan.'); }},
        {label:'Hapus ' + named(d, 28), kind:'danger', onClick:function(){ db.docs = db.docs.filter(function(x){ return x !== d; }); save(); if (W && W.id === d.id){ W = null; dirty = false; location.hash = '#/knowledge'; } else after(); A.toast('Dokumen dihapus.'); }}].filter(Boolean)});
  }

  /* ---------- FORM ---------- */
  var W = null, saved = null, dirty = false, lang = 'id', tried = false, demoFailSave = false, demoFailUpload = false, up = null;
  function blank(){
    var today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    return {id:nid('k'), isNew:true, cat:'', type:'', author:'', date:today, access:'public', status:'draft', sample:false, pending:false, updatedAt:null,
      title:{id:'', en:''}, summary:{id:'', en:''}, file:null};
  }
  function form(id, keep){
    if (!keep){
      if (id === 'baru'){ W = (W && W.isNew && dirty) ? W : blank(); saved = null; }
      else { var d = find(id); if (!d) return notFound(); W = JSON.parse(JSON.stringify(d)); saved = d; dirty = false; }
      tried = false; lang = 'id'; up = null;
    }
    A.setCrumbs(['Publikasi', 'Knowledge', W.isNew ? 'Dokumen baru' : short(titleOf(W), 50)]);
    document.title = (W.isNew ? 'Dokumen baru' : short(titleOf(W), 50)) + ' \u00b7 PECI Admin';
    renderForm();
  }
  function notFound(){
    A.setCrumbs(['Publikasi', 'Knowledge']);
    A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Dokumen tidak ditemukan</h1><p>Dokumen ini mungkin sudah dihapus.</p><a class="btn" href="#/knowledge">Kembali ke Knowledge</a></section></div>';
  }
  function fileCard(){
    var live = saved && saved.status === 'published';
    if (up && up.state === 'uploading') return '<div class="kx-file is-up" aria-live="polite"><span class="kx-fmt kx-fmt-lg f-' + up.ext + '">' + up.ext.toUpperCase() + '</span><div class="kx-file-b"><strong>' + esc(short(up.name, 60)) + '</strong>' +
      '<span class="gx-prog kx-prog"><span style="width:' + up.progress + '%"></span></span><span class="row-meta">Mengunggah\u2026 ' + up.progress + '%</span></div></div>';
    var err = up && up.state === 'error' ? '<p class="field-err kx-ferr" role="alert">' + esc(up.msg) + '</p>' : '';
    if (!W.file) return '<label class="gx-drop kx-drop" for="kx-file" id="kx-drop">' + I('upload', 'ic') + '<strong>Unggah dokumen</strong><span>PDF, DOCX, atau ZIP, maks. 50 MB. Seret file ke sini atau klik untuk memilih.</span></label>' +
      '<input type="file" id="kx-file" class="sr-only" accept=".pdf,.docx,.zip">' + err;
    var f = W.file, replaced = saved && saved.file && saved.file.name !== f.name;
    return '<div class="kx-file"><span class="kx-fmt kx-fmt-lg f-' + f.format + '">' + f.format.toUpperCase() + '</span><div class="kx-file-b"><strong title="' + esc(f.name) + '">' + esc(f.name) + '</strong>' +
      '<span class="row-meta">' + fileInfo(f).replace(/^[A-Z]+ · /, '') + '</span></div><label class="btn btn-sm" for="kx-file">' + I('upload') + 'Ganti file</label><input type="file" id="kx-file" class="sr-only" accept=".pdf,.docx,.zip"></div>' + err +
      (replaced && live ? '<p class="sp-note kx-note">File baru belum tayang. File lama tetap tayang sampai Anda klik Publish ulang.</p>' : '') +
      (f.files ? '<details class="kx-zip"><summary>Isi ZIP (' + f.files.length + ' file)</summary><ul>' + f.files.map(function(x){ return '<li><span>' + esc(x[0]) + '</span><span class="row-meta">' + mb(x[1]) + '</span></li>'; }).join('') + '</ul></details>' : '');
  }
  function renderForm(){
    var live = W.status === 'published', arch = W.status === 'archived';
    var h = '<div class="page page-wide"><a class="back" href="#/knowledge">' + I('back') + 'Knowledge</a><div class="form-grid"><div class="form-main">' +
      '<h1 class="page-title" id="f-h1" tabindex="-1">' + (W.isNew ? 'Dokumen baru' : esc(titleOf(W))) + '</h1>' +
      (arch ? '<p class="note-arch">Dokumen ini diarsipkan dan tidak tayang. Pulihkan ke Draft untuk menyunting.</p>' : '') +
      '<fieldset class="form-body"' + (arch ? ' disabled' : '') + '><legend class="sr-only">Isi dokumen</legend>' +
      '<section class="kx-fsec" aria-labelledby="kx-fh"><h2 id="kx-fh" class="kx-h2">File</h2><div id="kx-fwrap">' + fileCard() + '</div><p class="hint">Satu file untuk kedua bahasa.</p></section>' +
      '<div class="lang-tabs"><div role="tablist" aria-label="Bahasa">' + ['id', 'en'].map(function(l){
        var n = missing(W, l).length;
        return '<button type="button" role="tab" class="ltab" id="tab-' + l + '" aria-selected="' + (lang === l) + '" aria-controls="pane-' + l + '">' + (l === 'id' ? 'Indonesia' : 'English') +
          ' <span class="ltab-n' + (n ? ' has' : '') + '">' + (n ? n + ' kosong' : 'Lengkap') + '</span></button>'; }).join('') + '</div></div>' +
      ['id', 'en'].map(function(l){
        return '<div class="lang-pane" role="tabpanel" id="pane-' + l + '" aria-labelledby="tab-' + l + '"' + (lang === l ? '' : ' hidden') + '>' +
          '<div class="field"><label for="f-title-' + l + '">Judul dokumen</label><input id="f-title-' + l + '" class="input input-lg" data-k="title" data-l="' + l + '" value="' + esc(W.title[l]) + '" maxlength="160"></div>' +
          '<div class="field"><label for="f-sum-' + l + '">Ringkasan <span class="opt">tampil di kartu dan pratinjau</span></label><textarea id="f-sum-' + l + '" class="input" rows="3" maxlength="300" data-k="summary" data-l="' + l + '">' + esc(W.summary[l]) + '</textarea>' +
          '<p class="counter"><span data-count="' + l + '">' + (W.summary[l] || '').length + '</span>/300</p></div></div>';
      }).join('') + '</fieldset></div>';

    function prop(ic, label, forId, ctl){
      return '<div class="pr"><' + (forId ? 'label for="' + forId + '"' : 'span') + ' class="pr-k">' + I(ic) + label + '</' + (forId ? 'label' : 'span') + '><div class="pr-v">' + ctl + '</div></div>';
    }
    h += '<aside class="status-panel" aria-label="Status dan pengaturan"><div class="sp-sec sp-head2">' + UI.statusBadge(W.status) +
      '<p class="sp-v">' + (live ? (W.access === 'donor' ? 'Tayang untuk Donor yang login.' : 'Tayang di halaman Knowledge.') : arch ? 'Tidak tayang.' : 'Belum tayang.') + '</p>' +
      (W.pending || (live && dirty) ? '<p class="sp-note">Perubahan belum tayang. Klik Publish ulang untuk menayangkannya.</p>' : '') +
      '<div class="sp-actions">' + (arch ? '<button type="button" class="btn btn-primary" id="a-restore">' + I('restore') + 'Pulihkan ke Draft</button>' :
        (canPub() ? '<button type="button" class="btn btn-primary" id="a-publish">' + I('send') + (live ? 'Publish ulang' : 'Publish') + '</button>' : '<p class="sp-note nopub">' + PECI_UI.icon('lock') + '<span>Role Anda hanya bisa menyimpan draft. Minta rekan dengan izin Publish untuk menayangkan.</span></p>') +
        '<button type="button" class="btn" id="a-save" data-tt="Ctrl+S">' + I('save') + (live ? 'Simpan' : 'Simpan draft') + '</button>' +
        '<button type="button" class="btn" id="a-preview">' + I('eye') + 'Preview</button>') + '</div>' +
      '<div class="sp-msg" id="sp-msg" role="alert" hidden></div></div>' +
      '<fieldset class="sp-sec kx-access"' + (arch ? ' disabled' : '') + '><legend class="kx-leg">Siapa yang bisa melihat</legend>' +
      ['public', 'donor'].map(function(a){
        return '<label class="kx-opt"><input type="radio" name="f-acc" value="' + a + '"' + (W.access === a ? ' checked' : '') + '><span><strong>' + ACC[a].name + '</strong>' +
          '<span>' + ACC[a].see + ' ' + ACC[a].dl + '</span></span></label>'; }).join('') + '</fieldset>' +
      '<fieldset class="sp-sec sp-props"' + (arch ? ' disabled' : '') + '><legend class="sr-only">Metadata</legend>' +
      prop('folder', 'Kategori', 'f-cat', '<select id="f-cat" class="pr-in"><option value="">Pilih kategori</option>' +
        TAX.cats().map(function(x){ return '<option value="' + x.id + '"' + (W.cat === x.id ? ' selected' : '') + '>' + esc(x.name.id) + '</option>'; }).join('') + '</select>') +
      prop('doc', 'Jenis', 'f-type', '<select id="f-type" class="pr-in"><option value="">Pilih jenis</option>' +
        db.types.map(function(x){ return '<option value="' + x.id + '"' + (W.type === x.id ? ' selected' : '') + '>' + esc(x.name.id) + '</option>'; }).join('') + '</select>') +
      prop('edit', 'Penulis', 'f-author', '<input id="f-author" class="pr-in" value="' + esc(W.author) + '" placeholder="Misal Tim Monitoring">') +
      prop('cal', 'Tanggal', 'f-date', '<input id="f-date" class="pr-in" type="date" value="' + esc(W.date) + '">') +
      prop('clock', 'Diubah', '', '<span class="pr-txt">' + (W.isNew ? 'Belum disimpan' : esc(UI.byOf(W)) + ' \u00b7 ' + UI.when(W.updatedAt)) + '</span>') +
      '</fieldset>' +
      (W.isNew ? '' : '<div class="sp-more">' + (arch || !canPub() ? '' : '<button type="button" class="link-btn" id="a-archive">' + I('archive') + 'Arsipkan</button>') +
        (canPub() || W.status !== 'published' ? '<button type="button" class="link-btn" id="a-delete">' + I('trash') + 'Hapus</button>' : '') + '</div>') +
      '<div class="rk-demo sp-demo"><span class="tag-demo">Demo</span><label><input type="checkbox" id="d-save"' + (demoFailSave ? ' checked' : '') + '> Gagal simpan</label>' +
      '<label><input type="checkbox" id="d-upload"' + (demoFailUpload ? ' checked' : '') + '> Gagal upload</label></div></aside></div></div>';
    A.main.innerHTML = h;
    bindForm();
    if (tried) validate(false);
  }
  function refreshTabs(){
    ['id', 'en'].forEach(function(l){ var n = missing(W, l).length, el = A.main.querySelector('#tab-' + l + ' .ltab-n');
      if (el){ el.textContent = n ? n + ' kosong' : 'Lengkap'; el.classList.toggle('has', !!n); } });
  }
  function bindFile(){
    var m = A.main, fi = m.querySelector('#kx-file');
    if (fi) fi.addEventListener('change', function(){ if (fi.files[0]) addFile(fi.files[0]); });
    var drop = m.querySelector('#kx-drop');
    if (drop){
      ['dragover', 'dragenter'].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.classList.add('is-over'); }); });
      drop.addEventListener('dragleave', function(){ drop.classList.remove('is-over'); });
      drop.addEventListener('drop', function(e){ e.preventDefault(); drop.classList.remove('is-over'); if (e.dataTransfer.files[0]) addFile(e.dataTransfer.files[0]); });
    }
  }
  function drawFile(){ var w = A.main.querySelector('#kx-fwrap'); if (w){ w.innerHTML = fileCard(); bindFile(); } }
  function addFile(f){
    var ext = (f.name.split('.').pop() || '').toLowerCase();
    if (EXT.indexOf(ext) < 0){ up = {state:'error', msg:'\u201c' + f.name + '\u201d bukan PDF, DOCX, atau ZIP. Simpan dokumen dalam salah satu format itu, lalu unggah lagi.'}; return drawFile(); }
    if (f.size > MAX){ up = {state:'error', msg:'\u201c' + f.name + '\u201d berukuran ' + mb(f.size) + ', lebih dari 50 MB. Kecilkan atau pisahkan dulu, lalu unggah lagi.'}; return drawFile(); }
    var fail = demoFailUpload, me = up = {state:'uploading', name:f.name, ext:ext, progress:10};
    drawFile();
    [40, 75].forEach(function(p, k){ setTimeout(function(){ if (up === me){ me.progress = p; drawFile(); } }, 250 * (k + 1)); });
    setTimeout(function(){
      if (up !== me || !W) return;
      if (fail){ up = {state:'error', msg:'Unggahan \u201c' + f.name + '\u201d terputus.' + (W.file ? ' File sebelumnya tetap dipakai.' : '') + ' Coba unggah lagi.'}; return drawFile(); }
      up = null; W.file = {name:f.name, format:ext, size:f.size, pages:null, files:null}; dirty = true;
      if (!W.title.id.trim()){ W.title.id = f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '); }
      renderForm(); A.toast('File diunggah.');
    }, 800);
  }
  function bindForm(){
    var m = A.main;
    function $(s){ return m.querySelector(s); }
    m.querySelectorAll('.ltab').forEach(function(b){ b.addEventListener('click', function(){ lang = b.id.slice(4); renderForm(); m.querySelector('#tab-' + lang).focus(); }); });
    m.querySelectorAll('[data-k]').forEach(function(el){
      el.addEventListener('input', function(){
        W[el.dataset.k][el.dataset.l] = el.value; dirty = true; refreshTabs();
        if (el.dataset.k === 'summary') m.querySelector('[data-count="' + el.dataset.l + '"]').textContent = el.value.length;
        if (el.dataset.k === 'title' && el.dataset.l === 'id') m.querySelector('#f-h1').textContent = el.value.trim() || 'Dokumen baru';
        if (tried) validate(false);
      });
    });
    bindFile();
    m.querySelectorAll('input[name="f-acc"]').forEach(function(r){ r.addEventListener('change', function(){ setAccess(r.value); }); });
    $('#f-cat').addEventListener('change', function(e){ W.cat = e.target.value; dirty = true; if (tried) validate(false); });
    $('#f-type').addEventListener('change', function(e){ W.type = e.target.value; dirty = true; if (tried) validate(false); });
    $('#f-author').addEventListener('input', function(e){ W.author = e.target.value; dirty = true; });
    $('#f-date').addEventListener('change', function(e){ W.date = e.target.value; dirty = true; });
    function on(s, fn){ var el = $(s); if (el) el.addEventListener('click', fn); }
    on('#a-save', function(){ persist(W.status === 'published' ? 'Perubahan disimpan. Belum tayang sampai Publish ulang.' : 'Draft disimpan.'); });
    on('#a-preview', function(){ location.hash = '#/knowledge/' + encodeURIComponent(W.id) + '/preview'; });
    on('#a-publish', publish);
    on('#a-restore', function(){ var d = find(W.id); restore(d, function(){ form(d.id); }); });
    on('#a-archive', function(){ var d = find(W.id); archive(d, function(){ dirty = false; form(d.id); }); });
    on('#a-delete', function(){ remove(find(W.id), function(){}); });
    $('#d-save').addEventListener('change', function(e){ demoFailSave = e.target.checked; });
    $('#d-upload').addEventListener('change', function(e){ demoFailUpload = e.target.checked; });
  }
  /* Donor-only -> Public on a published document exposes it to everyone: confirm, naming the impact. */
  function setAccess(v){
    function apply(){ W.access = v; dirty = true; renderForm(); A.main.querySelector('input[name="f-acc"][value="' + v + '"]').focus(); }
    if (v === 'public' && saved && saved.status === 'published' && saved.access === 'donor'){
      UI.modal({title:'Buka ' + named(W) + ' untuk publik?', body:'<p>Dokumen ini sekarang hanya terlihat oleh Donor. Setelah Publish ulang, <strong>semua pengunjung</strong> akan melihat judul, ringkasan, dan pratinjaunya, dan bisa mengajukan permintaan file.</p>' +
        '<p>Pastikan dokumen tidak memuat data sensitif, misalnya lokasi kawanan atau data penerima manfaat.</p>',
        actions:[{label:'Tetap Donor-only', kind:'primary', onClick:function(){ renderForm(); }}, {label:'Ubah ke Public', onClick:apply}]});
      return;
    }
    apply();
  }
  function general(d){
    var g = [];
    if (!d.file) g.push('File belum diunggah.');
    if (!d.cat) g.push('Kategori belum dipilih.');
    if (!d.type) g.push('Jenis belum dipilih.');
    return g;
  }
  function validate(focus){
    var gen = general(W), id = missing(W, 'id'), en = missing(W, 'en'), box = A.main.querySelector('#sp-msg');
    if (!gen.length && !id.length && !en.length){ if (box){ box.hidden = true; } return true; }
    if (box){
      box.className = 'sp-msg err'; box.hidden = false;
      box.innerHTML = '<p><strong>Belum bisa dipublikasi.</strong></p><ul>' + gen.map(function(g){ return '<li>' + g + '</li>'; }).join('') +
        (id.length ? '<li>Indonesia belum lengkap: ' + id.join(', ') + '.</li>' : '') +
        (en.length ? '<li>English belum lengkap: ' + en.join(', ') + '. <button type="button" class="link-btn" id="go-en">Buka tab English</button></li>' : '') + '</ul>';
      var g = box.querySelector('#go-en'); if (g) g.addEventListener('click', function(){ lang = 'en'; renderForm(); A.main.querySelector('#tab-en').focus(); });
      if (focus){ box.setAttribute('tabindex', '-1'); box.focus(); }
    }
    return false;
  }
  function persist(msg, then){
    if (demoFailSave){
      var box = A.main.querySelector('#sp-msg'); box.className = 'sp-msg err'; box.hidden = false;
      box.innerHTML = '<p>Dokumen belum tersimpan karena koneksi terputus. Isian dan file Anda masih ada di layar. Coba simpan lagi.</p>'; return false;
    }
    if (up && up.state === 'uploading'){ A.toast('Tunggu unggahan selesai, lalu simpan lagi.'); return false; }
    if (!W.title.id.trim() && !W.file){ var b = A.main.querySelector('#sp-msg'); b.className = 'sp-msg err'; b.hidden = false; b.innerHTML = '<p>Isi judul atau unggah file dulu supaya draft bisa disimpan.</p>'; return false; }
    var wasNew = W.isNew, live = W.status === 'published';
    var copy = JSON.parse(JSON.stringify(W)); delete copy.isNew;
    if (live && !then) copy.pending = true;
    copy.updatedAt = Date.now(); copy.sample = false;
    var i = db.docs.indexOf(find(W.id)); if (i > -1) db.docs[i] = copy; else db.docs.unshift(copy);
    save(); dirty = false;
    if (then) then(); else A.toast(msg);
    if (wasNew){ history.replaceState(null, '', '#/knowledge/' + encodeURIComponent(copy.id)); A.syncHash(); }
    form(copy.id); return true;
  }
  function publish(){
    tried = true;
    if (!validate(true)) return;
    var live = W.status === 'published', a = ACC[W.access];
    UI.modal({title:(live ? 'Publish ulang ' : 'Publish ') + named(W) + '?', body:'<p>Dokumen tampil di halaman Knowledge dalam bahasa Indonesia dan English, sebagai <strong>' + a.name + '</strong>.</p>' +
      '<p>' + a.see + ' ' + a.dl + '</p>',
      actions:[{label:'Batal'}, {label:live ? 'Publish ulang' : 'Publish', kind:'primary', onClick:function(){
        W.status = 'published'; W.pending = false;
        persist('', function(){ A.toast(live ? 'Dokumen dipublikasi ulang.' : 'Dokumen dipublikasi.'); });
      }}]});
  }

  /* ---------- PREVIEW ---------- */
  var pv = {lang:'id', aud:'public'};
  function preview(id){
    var d = (W && W.id === id) ? W : find(id);
    if (!d) return notFound();
    A.setCrumbs(['Publikasi', 'Knowledge', short(titleOf(d), 40), 'Preview']);
    document.title = 'Preview \u00b7 ' + short(titleOf(d), 40) + ' \u00b7 PECI Admin';
    var l = pv.lang, en = l === 'en', t = type(d.type), c = cat(d.cat);
    var bar = '<div class="pv-bar"><strong>Preview, belum tayang</strong><span class="pv-sub">' + (dirty && W === d ? 'Termasuk perubahan yang belum disimpan.' : d.status === 'published' ? 'Sama dengan versi yang tayang.' : 'Dokumen ini belum tayang.') + '</span>' +
      '<div class="pv-seg" role="group" aria-label="Bahasa">' + [['id', 'Indonesia'], ['en', 'English']].map(function(o){ return '<button type="button" data-pl="' + o[0] + '" aria-pressed="' + (l === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<div class="pv-seg" role="group" aria-label="Dilihat sebagai">' + [['public', 'Public'], ['donor', 'Donor']].map(function(o){ return '<button type="button" data-pa="' + o[0] + '" aria-pressed="' + (pv.aud === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<a class="btn btn-sm" href="#/knowledge/' + encodeURIComponent(d.id) + '">' + I('back') + 'Kembali ke form</a></div>';
    var body;
    if (pv.aud === 'public' && d.access === 'donor'){
      body = '<div class="kpv-hidden" role="status"><h2>Dokumen ini tidak tampil untuk publik</h2><p>Aksesnya Donor-only. Pengunjung publik tidak melihat kartu, judul, atau pratinjaunya, dan tidak tahu dokumen ini ada. Pilih Donor untuk melihat tampilannya.</p></div>';
    } else {
      var title = d.title[l], sum = d.summary[l], f = d.file;
      body = '<article class="kpv-card" lang="' + l + '"><p class="kpv-k">' + (d.access === 'donor' ? '<span class="kpv-sens">' + (en ? 'SENSITIVE' : 'SENSITIF') + '</span>' : '') +
        esc(t ? (en ? t.name.en || t.name.id : t.name.id) : '\u2013') + (f ? ' \u00b7 ' + f.format.toUpperCase() : '') + ' \u00b7 ' + esc(c ? (en ? c.name.en || c.name.id : c.name.id) : '\u2013') + '</p>' +
        '<h1 class="kpv-t">' + (title ? esc(title) : '<span class="cmp-empty">' + (en ? 'Judul English belum diisi' : 'Judul belum diisi') + '</span>') + '</h1>' +
        '<p class="kpv-d">' + (sum ? esc(sum) : '<span class="cmp-empty">' + (en ? 'Ringkasan English belum diisi' : 'Ringkasan belum diisi') + '</span>') + '</p>' +
        '<p class="kpv-m">' + esc(d.author || '\u2013') + ' \u00b7 ' + fmtDate(d.date) + (f ? ' \u00b7 ' + mb(f.size) + (f.pages ? ' \u00b7 ' + f.pages + (en ? ' pages' : ' halaman') : '') : '') + '</p>' +
        '<div class="kpv-act"><span class="btn btn-sm">' + I('eye') + (en ? 'Preview' : 'Pratinjau') + '</span>' +
        (pv.aud === 'donor' ? '<span class="btn btn-sm btn-primary">' + I('download') + (en ? 'Download' : 'Unduh') + '</span>' : '<span class="btn btn-sm">' + (en ? 'Request document' : 'Ajukan permintaan') + '</span>') + '</div>' +
        (pv.aud === 'public' ? '<p class="kpv-note">' + (en ? 'The file cannot be downloaded directly. Submit a request and the PECI team will contact you.' : 'File belum bisa diunduh langsung. Ajukan permintaan, tim PECI akan menghubungi Anda.') + '</p>' : '') +
        (d.access === 'donor' ? '<p class="kpv-note">' + (en ? 'Sensitive document. Please do not share without permission from the PECI team.' : 'Dokumen sensitif. Mohon tidak disebarkan tanpa izin tim PECI.') + '</p>' : '') + '</article>';
    }
    A.main.innerHTML = '<div class="pv">' + bar + '<div class="kpv">' + body + '</div></div>';
    A.main.querySelectorAll('[data-pl]').forEach(function(b){ b.addEventListener('click', function(){ pv.lang = b.dataset.pl; preview(id); A.main.querySelector('[data-pl="' + pv.lang + '"]').focus(); }); });
    A.main.querySelectorAll('[data-pa]').forEach(function(b){ b.addEventListener('click', function(){ pv.aud = b.dataset.pa; preview(id); A.main.querySelector('[data-pa="' + pv.aud + '"]').focus(); }); });
  }

  /* ---------- SETTINGS (P1): list -> detail, same pattern as Kategori & label ---------- */
  var S = {body:null, view:null, editing:null};
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function openSettings(){
    S.view = null; S.editing = null;
    S.body = UI.sidePanel('Pengaturan Knowledge', '', function(){ if (location.hash === '#/knowledge') renderList('#kl-set'); });
    drawSet();
  }
  function used(tid){ return db.docs.filter(function(d){ return d.type === tid; }).length; }
  function moreBtn(key, name){ return '<button type="button" class="icon-btn tx-more" data-more="' + key + '" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi untuk ' + esc(name) + '">' + I('more', 'ic') + '</button>'; }
  function editRow(key, idv, env, isEmail){
    return '<li class="tx-row tx-editing"><div class="tx-edit">' + (isEmail ?
      '<label class="sub-label" for="tx-id">Alamat email</label><input id="tx-id" class="input" type="email" value="' + esc(idv) + '" placeholder="nama@wwf.id" spellcheck="false">' :
      '<div class="two"><div><label class="sub-label" for="tx-id">Nama Indonesia</label><input id="tx-id" class="input" value="' + esc(idv) + '"></div>' +
      '<div><label class="sub-label" for="tx-en">Nama English</label><input id="tx-en" class="input" value="' + esc(env) + '" placeholder="Bisa diisi nanti"></div></div>') +
      '<p class="field-err" id="tx-err" hidden></p><div class="tx-edit-act"><button type="button" class="btn btn-sm btn-primary" data-ok>' + (key.indexOf('new') === 0 ? (isEmail ? 'Tambah email' : 'Tambah jenis') : 'Simpan') + '</button>' +
      '<button type="button" class="btn btn-sm" data-cancel>Batal</button><span class="tx-keys">Enter untuk simpan, Esc untuk batal</span></div></div></li>';
  }
  function drawSet(focusSel){
    var h, E = S.editing;
    if (!S.view){
      h = '<ul class="tx-list">' +
        '<li class="tx-row"><button type="button" class="tx-open" data-view="types"><span class="tx-name">Jenis dokumen</span><span class="tx-meta">' + db.types.length + ' jenis</span>' + I('chevr', 'ic tx-chev') + '</button></li>' +
        '<li class="tx-row"><button type="button" class="tx-open" data-view="emails"><span class="tx-name">Email penerima permintaan' + (db.emails.length ? '' : '<span class="tx-warn">Belum diisi</span>') + '</span><span class="tx-meta">' + (db.emails.length ? db.emails.length + ' alamat' : '') + '</span>' + I('chevr', 'ic tx-chev') + '</button></li></ul>';
    } else if (S.view === 'types'){
      h = '<button type="button" class="tx-back" data-back>' + I('back') + 'Pengaturan</button><div class="tx-title"><div><h3 tabindex="-1" id="tx-h">Jenis dokumen</h3><p>Dipakai sebagai filter di halaman Knowledge.</p></div></div><ul class="tx-list">' +
        db.types.map(function(t){
          if (E === 'type:' + t.id) return editRow(E, t.name.id, t.name.en);
          var n = used(t.id);
          return '<li class="tx-row"><div class="tx-static"><span class="tx-name">' + esc(t.name.id) + (t.name.en ? '<span class="tx-sub">' + esc(t.name.en) + '</span>' : '<span class="tx-warn">EN belum diisi</span>') + '</span>' +
            '<span class="tx-meta">' + (n ? n + ' dokumen' : 'belum dipakai') + '</span></div>' + moreBtn('type:' + t.id, t.name.id) + '</li>';
        }).join('') + (E === 'new-type' ? editRow('new-type', '', '') : '<li class="tx-row"><button type="button" class="tx-add" data-add>' + I('plus') + 'Tambah jenis</button></li>') + '</ul>';
    } else {
      h = '<button type="button" class="tx-back" data-back>' + I('back') + 'Pengaturan</button><div class="tx-title"><div><h3 tabindex="-1" id="tx-h">Email penerima permintaan</h3>' +
        '<p>Formulir "Ajukan permintaan" di halaman Knowledge dikirim ke alamat ini. Permintaan tidak disimpan di dashboard.</p></div></div>' +
        (db.emails.length ? '' : '<p class="sp-note">Belum ada penerima. Selama kosong, permintaan dokumen dari pengunjung tidak terkirim ke siapa pun.</p>') + '<ul class="tx-list">' +
        db.emails.map(function(e, i){
          if (E === 'mail:' + i) return editRow(E, e, '', true);
          return '<li class="tx-row"><div class="tx-static"><span class="tx-name">' + esc(e) + '</span></div>' + moreBtn('mail:' + i, e) + '</li>';
        }).join('') + (E === 'new-mail' ? editRow('new-mail', '', '', true) : '<li class="tx-row"><button type="button" class="tx-add" data-add>' + I('plus') + 'Tambah email</button></li>') + '</ul>';
    }
    S.body.innerHTML = h; bindSet();
    var f = focusSel && S.body.querySelector(focusSel); if (!f && E) f = S.body.querySelector('#tx-id');
    if (f){ f.focus(); if (f.id === 'tx-id' && f.select) f.select(); }
  }
  function commitSet(){
    var b = S.body, v = b.querySelector('#tx-id').value.trim(), en = b.querySelector('#tx-en'), err = b.querySelector('#tx-err'), E = S.editing, sel;
    function bad(m){ err.textContent = m; err.hidden = false; b.querySelector('#tx-id').setAttribute('aria-invalid', 'true'); b.querySelector('#tx-id').focus(); }
    if (S.view === 'types'){
      if (!v) return bad('Isi nama Indonesia.');
      var self = E === 'new-type' ? null : type(E.slice(5));
      if (db.types.some(function(t){ return t !== self && t.name.id.toLowerCase() === v.toLowerCase(); })) return bad('Jenis \u201c' + v + '\u201d sudah ada.');
      if (self){ self.name = {id:v, en:en.value.trim()}; A.toast('Jenis dokumen disimpan.'); sel = '[data-more="type:' + self.id + '"]'; }
      else { db.types.push({id:'t' + Date.now().toString(36), name:{id:v, en:en.value.trim()}}); A.toast('Jenis dokumen ditambahkan.'); sel = '[data-add]'; }
    } else {
      if (!EMAIL_RE.test(v)) return bad(v ? 'Alamat email belum benar. Contoh: nama@wwf.id' : 'Isi alamat email.');
      var idx = E === 'new-mail' ? -1 : +E.slice(5);
      if (db.emails.some(function(x, i){ return i !== idx && x.toLowerCase() === v.toLowerCase(); })) return bad('Alamat ini sudah ada.');
      if (idx > -1){ db.emails[idx] = v; A.toast('Email penerima disimpan.'); sel = '[data-more="mail:' + idx + '"]'; }
      else { db.emails.push(v); A.toast('Email penerima ditambahkan.'); sel = '[data-add]'; }
    }
    S.editing = null; save(); drawSet(sel);
  }
  function delType(t){
    var n = used(t.id), others = db.types.filter(function(x){ return x !== t; });
    if (!others.length){ A.toast('Minimal harus ada satu jenis dokumen.'); return; }
    UI.modal({title:'Hapus jenis \u201c' + esc(t.name.id) + '\u201d?',
      body: n ? '<p>Jenis ini dipakai ' + n + ' dokumen. Pilih jenis pengganti untuk dokumen tersebut.</p><label class="sub-label" for="m-move">Pindahkan ke</label><select id="m-move" class="input">' +
        others.map(function(o){ return '<option value="' + o.id + '">' + esc(o.name.id) + '</option>'; }).join('') + '</select>' : '<p>Jenis ini belum dipakai dokumen mana pun.</p>',
      actions:[{label:'Batal'}, {label:'Hapus \u201c' + esc(short(t.name.id, 24)) + '\u201d', kind:'danger', onClick:function(w){
        if (n){ var to = w.querySelector('#m-move').value; db.docs.forEach(function(d){ if (d.type === t.id){ d.type = to; touch(d); } }); }
        db.types = others; save(); drawSet('[data-add]'); A.toast('Jenis dokumen dihapus' + (n ? ', ' + n + ' dokumen dipindah.' : '.'));
      }}]});
  }
  function bindSet(){
    var b = S.body;
    function on(sel, fn){ b.querySelectorAll(sel).forEach(function(el){ el.addEventListener('click', function(e){ fn(el, e); }); }); }
    on('[data-view]', function(el){ S.view = el.dataset.view; S.editing = null; drawSet('#tx-h'); });
    on('[data-back]', function(){ var from = S.view; S.view = null; S.editing = null; drawSet('[data-view="' + from + '"]'); });
    on('[data-add]', function(){ S.editing = S.view === 'types' ? 'new-type' : 'new-mail'; drawSet(); });
    on('[data-ok]', commitSet);
    on('[data-cancel]', function(){ var k = S.editing; S.editing = null; drawSet(k.indexOf('new') === 0 ? '[data-add]' : '[data-more="' + k + '"]'); });
    var ed = b.querySelector('.tx-edit');
    if (ed) ed.addEventListener('keydown', function(e){
      if (e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); commitSet(); }
      else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); b.querySelector('[data-cancel]').click(); }
    });
    on('[data-more]', function(el, e){
      e.stopPropagation();
      var k = el.dataset.more, items = [{label:k.indexOf('mail:') === 0 ? 'Ubah alamat' : 'Ubah nama', icon:'edit', onClick:function(){ S.editing = k; drawSet(); }}, {sep:true}];
      if (k.indexOf('type:') === 0) items.push({label:'Hapus jenis', icon:'trash', onClick:function(){ delType(type(k.slice(5))); }});
      else items.push({label:'Hapus email', icon:'trash', onClick:function(){
        var i = +k.slice(5), e = db.emails[i], last = db.emails.length === 1;
        UI.modal({title:'Hapus ' + esc(e) + '?', body:'<p>Alamat ini tidak lagi menerima permintaan dokumen.' + (last ? ' Ini penerima terakhir: setelah dihapus, permintaan dari pengunjung tidak terkirim ke siapa pun.' : '') + '</p>',
          actions:[{label:'Batal'}, {label:'Hapus email', kind:'danger', onClick:function(){ db.emails.splice(i, 1); save(); drawSet('[data-add]'); A.toast('Email penerima dihapus.'); }}]});
      }});
      UI.rowMenu(el, items);
    });
  }

  /* ---------- shared taxonomy usage ---------- */
  TAX.register({noun:'dokumen',
    count:function(cid, lid){ if (!db) load(); return lid == null ? db.docs.filter(function(d){ return d.cat === cid; }).length : 0; },
    move:function(cid, lid, toC){ if (!db) load(); if (lid != null) return; db.docs.forEach(function(d){ if (d.cat === cid){ d.cat = toC; touch(d); } }); save(); }});

  /* ---------- entry ---------- */
  function render(sub, helpers){
    A = helpers; load();
    var p = sub ? sub.split('/') : [];
    if (!p.length) return list();
    var id = decodeURIComponent(p[0]);
    if (p[1] === 'preview') return preview(id);
    if (p.length > 1) return notFound();
    form(id, W && W.id === id && dirty || (id === 'baru' && W && W.isNew && dirty));
  }
  var guard = {
    dirty: function(){ return !!(W && dirty); },
    allows: function(t){ return W && (t === '#/knowledge/' + encodeURIComponent(W.id) + '/preview' || t === '#/knowledge/' + encodeURIComponent(W.id) || (W.isNew && t === '#/knowledge/baru')); },
    ask: function(proceed){
      UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pada ' + named(W) + ' belum disimpan dan akan hilang, termasuk file yang baru diunggah.</p>',
        actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tinggalkan', onClick:function(){ dirty = false; W = null; proceed(); }}]});
    }
  };
  document.addEventListener('keydown', function(e){
    if (!/^#\/knowledge/.test(location.hash) || document.getElementById('ui-modal') || document.getElementById('ui-panel')) return;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ var s = document.getElementById('a-save'); if (s){ e.preventDefault(); s.click(); } return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/' && document.getElementById('kl-q')){ e.preventDefault(); document.getElementById('kl-q').focus(); }
    else if ((e.key === 'n' || e.key === 'N') && document.getElementById('kl-q')){ e.preventDefault(); location.hash = '#/knowledge/baru'; }
  });
  window.addEventListener('beforeunload', function(e){ if (W && dirty && /^#\/knowledge/.test(location.hash)){ e.preventDefault(); e.returnValue = ''; } });
  return {render:render, guard:guard};
})();
