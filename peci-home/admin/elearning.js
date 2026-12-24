/* E-Learning (brief 3.6, layout E1): one page = hero panel (title, intro ID/EN, LMS URL) on top of an orderable course list.
   A course card is a small entity (photo, topic, title, description), edited in a side panel. Preview = the website page.
   PROTOTYPE: data in localStorage. Samples = the 4 courses on the public E-Learning page (courses-data.js), labelled "Contoh".
   English text of samples is a translation of the existing Indonesian text.
   Decisions 23 Des 2026: bilingual, manual order (drag), max 20 published cards, LMS URL required, hero text editable here.
   No organizer and no link per card (DR-008): the hero button is the only way into the LMS. */
window.PECI_ELEARNING = (function(){
  'use strict';
  /* brief 3.9: 'Edit draft' role cannot publish, archive, or delete live items */
  function canPub(){ return typeof A === 'undefined' || !A || !A.level || A.level('e-learning') === 'publish'; }
  var UI = PECI_UI, esc = UI.esc, I = UI.icon, TAX = PECI_TAX;
  var KEY = 'peci-admin-elearning-v2', MAX = 3 * 1024 * 1024, LIMIT = 20;
  var A, heroLang = 'id';
  function catName(id){ return TAX.catName(id); }

  /* ---------- seed ---------- */
  var EN = [
    ['Human-Elephant Conflict Mitigation for Village Teams', 'Safe steps to drive elephants away and how to report when a herd approaches farms.'],
    ['Agroforestry Basics on Buffer Land', 'Combining tree crops and food crops so farms stay productive and elephant-friendly.'],
    ['Wildlife Monitoring with Camera Traps', 'Setting up camera traps, reading the footage, and recording findings in the field.'],
    ['Habitat and Wildlife Corridor Restoration', 'Choosing sites and seedlings, and caring for restored land.']
  ];
  var STAT = ['published', 'published', 'published', 'published'], AGO = [30, 75, 160, 4];
  var uid = 0; function nid(){ return 'c' + Date.now().toString(36) + (uid++); }
  function seed(){
    return {
      hero:{title:{id:'E-Learning', en:'E-Learning'}, sub:{id:'Belajar dari Lapangan Peusangan', en:'Learning from the Peusangan Field'}, intro:{id:'Kelas daring tentang mitigasi konflik, patroli, dan agroforestri dari WWF-Indonesia.',
        en:'Online classes on conflict mitigation, patrols, and agroforestry from WWF-Indonesia.'}, url:'https://learning.wwf.id/', slides:[{img:'../assets/habitat/efg.webp', pos:'50% 50%', alt:{id:'Petugas dan warga menanam bibit di kebun ramah gajah', en:'Staff and villagers planting seedlings in an elephant-friendly garden'}}], updatedAt:Date.now() - 900 * 3600000, sample:true},
      courses:(window.COURSES || []).map(function(c, i){
        return {id:nid(), cat:c.topic, img:'../' + c.image, pos:c.pos || '50% 50%', status:STAT[i] || 'draft', sample:true, pending:false,
          updatedAt:Date.now() - (AGO[i] || 10) * 3600000, title:{id:c.title, en:(EN[i] || [''])[0]}, desc:{id:c.desc, en:(EN[i] || ['', ''])[1]}};
      })
    };
  }
  var db;
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.courses){ db = seed(); save(); } if (db.hero && !db.hero.sub) db.hero.sub = seed().hero.sub; }
  function save(){ localStorage.setItem(KEY, JSON.stringify(db)); }
  function find(id){ for (var i = 0; i < db.courses.length; i++) if (db.courses[i].id === id) return db.courses[i]; return null; }
  function short(s, n){ s = s || ''; return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }
  function titleOf(c){ return c.title.id || 'Tanpa judul'; }
  function named(c, n){ return '\u201c' + esc(short(titleOf(c), n || 40)) + '\u201d'; }
  function live(){ return db.courses.filter(function(c){ return c.status === 'published'; }).length; }
  function missing(c, l){ var m = []; if (!(c.title[l] || '').trim()) m.push('judul'); if (!(c.desc[l] || '').trim()) m.push('deskripsi'); return m; }
  function validUrl(u){ return /^https:\/\/[^\s/$.?#][^\s]*\.[^\s]+$/i.test(u); }

  /* ---------- PAGE ---------- */
  var F = {status:'all', q:'', cat:''}, listState = 'normal';
  function page(){
    A.setCrumbs(['Publikasi', 'E-Learning']); document.title = 'E-Learning \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:200px;height:32px"></div>' +
      '<div class="skel" style="height:96px;margin-top:36px;border-radius:8px"></div><div class="skel" style="height:280px;margin-top:24px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) render(); }, 350);
  }
  function chip(id, label, val, opts){
    return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '">' +
      '<option value="">' + label + '</option>' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') +
      '</select>' + I('chev', 'ic chip-chev') + (val ? '<button type="button" class="chip-x" data-clear aria-label="Hapus filter ' + label + '">' + I('x') + '</button>' : '') + '</span>';
  }
  function render(focusSel){
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">E-Learning</h1>' +
      '<p class="page-desc">Halaman rekomendasi course. Course-nya sendiri ada di LMS WWF.</p></div>' +
      '<button type="button" class="btn btn-primary" id="el-new" data-tt="Tambah course (N)">' + I('plus') + 'Tambah course</button></div>';
    if (listState === 'gagal'){
      A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Halaman E-Learning belum bisa dimuat</h2><p>Koneksi ke server terputus. Halaman di website tetap tayang seperti biasa. Coba muat ulang.</p>' +
        '<button type="button" class="btn" id="el-retry">Muat ulang</button></section>' + demoBar() + '</div>';
      return bind();
    }
    var hr = db.hero, enMiss = !hr.title.en.trim() || !hr.intro.en.trim();
    h += PECI_HERO.card(hr, {page:'E-Learning', edit:'#/e-learning/hero', sub:true, button:{label:{id:'BUKA E-LEARNING WWF', en:'OPEN WWF E-LEARNING'}, url:true}}, heroLang, canPub());

    var items = listState === 'kosong' ? [] : db.courses;
    var c = {all:items.length, draft:0, published:0, archived:0}; items.forEach(function(x){ c[x.status]++; });
    if (F.cat && !TAX.cat(F.cat)) F.cat = '';
    var q = F.q.trim().toLowerCase(), filtered = F.status !== 'all' || F.q || F.cat, noOrder = filtered || !canPub();
    var rows = items.filter(function(x){ return (F.status === 'all' || x.status === F.status) && (!F.cat || x.cat === F.cat) && (!q || (x.title.id + ' ' + x.title.en).toLowerCase().indexOf(q) > -1); });
    var n = live();
    h += '<section class="lp el-list" aria-labelledby="el-lh"><div class="el-list-head"><h2 id="el-lh">Kartu course</h2><span class="el-count' + (n >= LIMIT ? ' full' : '') + '">' + n + ' / ' + LIMIT + ' tayang</span></div>';
    if (!items.length){
      h += '<div class="lp-empty"><h2>Belum ada course</h2><p>Kartu course merekomendasikan kelas di LMS WWF. Setelah dipublikasi, kartu tampil di halaman E-Learning.</p><button type="button" class="btn btn-primary btn-sm" id="el-new2">Tambah course</button></div></section>';
    } else {
      h += '<div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Saring status">' +
        [['all','Semua'], ['draft','Draft'], ['published','Published'], ['archived','Archived']].map(function(t){
          return '<button type="button" class="tab" data-st="' + t[0] + '" aria-pressed="' + (F.status === t[0]) + '">' + t[1] + ' <span class="tab-n">' + c[t[0]] + '</span></button>'; }).join('') + '</div>' +
        '<div class="filters"><label class="sr-only" for="el-q">Cari course</label><span class="search">' + I('search') +
        '<input id="el-q" class="input input-search" type="search" placeholder="Cari course" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
        chip('el-cat', 'Topik', F.cat, TAX.cats().map(function(x){ return [x.id, x.name.id]; })) +
        (F.q || F.cat ? '<button type="button" class="link-btn" id="el-reset">Reset</button>' : '') +
        '<button type="button" class="icon-btn icon-btn-line" id="el-cats" data-tt="Kelola kategori & label" aria-label="Kelola kategori & label">' + I('tag') + '</button></div></div>';
      if (!rows.length){
        h += '<div class="lp-empty"><h2>Tidak ada course yang cocok</h2><p>Coba kata kunci lain atau longgarkan filter.</p><button type="button" class="btn btn-sm" id="el-reset2">Reset filter</button></div></section>';
      } else {
        h += '<p class="el-order-hint">' + (!canPub() ? 'Urutan kartu langsung berubah di website, jadi perlu izin Edit + Publish. Role Anda hanya bisa melihat urutan.' : filtered ? 'Urutan hanya bisa diubah saat tab Semua dipilih dan filter kosong.' : 'Seret baris untuk mengubah urutan kartu di website. Kartu Draft dan Archived tidak tampil.') + '</p>' +
          '<table class="table el-table"><caption class="sr-only">Daftar course, urut seperti di website</caption><thead><tr><th scope="col" class="col-grip"><span class="sr-only">Urutan</span></th><th scope="col" class="col-thumb"><span class="sr-only">Foto</span></th>' +
          '<th scope="col">Judul</th><th scope="col" class="c-cat">Topik</th><th scope="col" class="c-status">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
        var pos = 0;
        rows.forEach(function(x){
          var notes = [], num = x.status === 'published' ? ++pos : 0;
          if (missing(x, 'en').length) notes.push('English belum lengkap');
          if (x.pending) notes.push('Perubahan belum tayang');
          h += '<tr data-id="' + x.id + '"' + (noOrder ? '' : ' draggable="true"') + '><td class="col-grip">' + (noOrder ? '' : '<span class="el-grip" aria-hidden="true">' + I('grip') + '</span>') +
            (num && !filtered ? '<span class="el-num" title="Posisi di website">' + num + '</span>' : '') + '</td>' +
            '<td class="col-thumb">' + (x.img ? '<img class="thumb" src="' + esc(x.img) + '" alt="" style="object-position:' + esc(x.pos) + '">' : '<span class="thumb thumb-empty"></span>') + '</td>' +
            '<td class="col-title"><button type="button" class="row-link el-open" data-open="' + x.id + '" title="' + esc(titleOf(x)) + '">' + esc(titleOf(x)) + '</button><span class="row-meta">' + esc(short(x.desc.id, 90)) + (notes.length ? ' \u00b7 ' + notes.join(' \u00b7 ') : '') + '</span></td>' +
            '<td>' + UI.catTag(x.cat, catName(x.cat)) + '</td><td>' + UI.statusBadge(x.status) + '</td>' +
            '<td class="col-when"><span class="who"><span class="av" aria-hidden="true">SA</span><span>' + esc(UI.byOf(x)) + '<span class="row-meta">' + UI.when(x.updatedAt) + '</span></span></span></td>' +
            '<td class="col-menu"><div class="row-actions">' + (noOrder ? '' :
              '<button type="button" class="icon-btn row-quick" data-up="' + x.id + '" data-tt="Naikkan" aria-label="Naikkan ' + esc(titleOf(x)) + '">' + I('chevu') + '</button>' +
              '<button type="button" class="icon-btn row-quick" data-down="' + x.id + '" data-tt="Turunkan" aria-label="Turunkan ' + esc(titleOf(x)) + '">' + I('chev') + '</button>') +
            '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(titleOf(x)) + '">' + I('more', 'ic') + '</button></div></td></tr>';
        });
        h += '</tbody></table></section>';
        if (db.courses.some(function(x){ return x.sample; }) || db.hero.sample) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Course dan teks halaman dari halaman E-Learning publik.</p>';
      }
    }
    A.main.innerHTML = h + demoBar() + '</div>';
    bind();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="el-state"><span class="tag-demo">Demo</span> State</label><select id="el-state">' +
      [['normal','Normal'], ['kosong','Belum ada course'], ['gagal','Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="d-save"' + (demoFailSave ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="el-seed">Kembalikan data contoh</button></div>';
  }
  function move(id, d){ if (!canPub()) return;
    var i = db.courses.indexOf(find(id)), j = i + d;
    if (j < 0 || j >= db.courses.length) return;
    var x = db.courses.splice(i, 1)[0]; db.courses.splice(j, 0, x); save();
    render('[data-' + (d < 0 ? 'up' : 'down') + '="' + id + '"]'); A.toast('Urutan kartu diubah.');
  }
  function bind(){
    var m = A.main;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#el-new', 'click', function(){ openCourse(null); }); on('#el-new2', 'click', function(){ openCourse(null); });
    A.main.querySelectorAll('[data-hl]').forEach(function(b){ b.addEventListener('click', function(){ heroLang = b.dataset.hl; render('[data-hl="' + heroLang + '"]'); }); });
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.status = b.dataset.st; render('.tab[data-st="' + F.status + '"]'); }); });
    on('#el-q', 'input', function(e){ F.q = e.target.value; render('#el-q'); var n = m.querySelector('#el-q'); n.setSelectionRange(n.value.length, n.value.length); });
    on('#el-cat', 'change', function(e){ F.cat = e.target.value; render('#el-cat'); });
    on('[data-clear]', 'click', function(){ F.cat = ''; render('#el-q'); });
    function reset(){ F = {status:'all', q:'', cat:''}; render('#el-q'); }
    on('#el-reset', 'click', reset); on('#el-reset2', 'click', reset);
    on('#el-cats', 'click', function(){ TAX.open(A, function(){ if (location.hash === '#/e-learning') render('#el-cats'); }); });
    on('#el-retry', 'click', function(){ listState = 'normal'; page(); });
    on('#el-state', 'change', function(e){ listState = e.target.value; render('#el-state'); });
    on('#d-save', 'change', function(e){ demoFailSave = e.target.checked; });
    on('#el-seed', 'click', function(){
      UI.modal({title:'Kembalikan data contoh?', body:'<p>Semua perubahan di demo E-Learning (kartu course dan teks halaman) diganti dengan isi contoh dari halaman E-Learning.</p>',
        actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ db = seed(); save(); listState = 'normal'; reset(); A.toast('Data contoh dikembalikan.'); }}]});
    });
    m.querySelectorAll('[data-open]').forEach(function(b){ b.addEventListener('click', function(){ openCourse(b.dataset.open); }); });
    m.querySelectorAll('tbody tr').forEach(function(tr){ tr.addEventListener('click', function(e){ if (!e.target.closest('a, button')) openCourse(tr.dataset.id); }); });
    m.querySelectorAll('[data-up]').forEach(function(b){ b.addEventListener('click', function(){ move(b.dataset.up, -1); }); });
    m.querySelectorAll('[data-down]').forEach(function(b){ b.addEventListener('click', function(){ move(b.dataset.down, 1); }); });
    var dragId = null;
    m.querySelectorAll('tbody tr[draggable="true"]').forEach(function(tr){
      tr.addEventListener('dragstart', function(e){ dragId = tr.dataset.id; tr.classList.add('is-drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); });
      tr.addEventListener('dragend', function(){ tr.classList.remove('is-drag'); dragId = null; });
      tr.addEventListener('dragover', function(e){ if (dragId && dragId !== tr.dataset.id){ e.preventDefault(); tr.classList.add('is-target'); } });
      tr.addEventListener('dragleave', function(){ tr.classList.remove('is-target'); });
      tr.addEventListener('drop', function(e){
        if (!dragId) return; e.preventDefault();
        var from = db.courses.indexOf(find(dragId)), to = db.courses.indexOf(find(tr.dataset.id));
        var x = db.courses.splice(from, 1)[0]; db.courses.splice(to, 0, x); save(); render(); A.toast('Urutan kartu diubah.');
      });
    });
    m.querySelectorAll('.row-more').forEach(function(btn){
      btn.addEventListener('click', function(e){
        e.stopPropagation(); var x = find(btn.closest('tr').dataset.id);
        var it = [{label:'Sunting', icon:'edit', onClick:function(){ openCourse(x.id); }},
          {label:'Preview halaman', icon:'eye', onClick:function(){ location.hash = '#/e-learning/preview'; }}, {sep:true}];
        if (x.status === 'archived') it.push({label:'Pulihkan ke Draft', icon:'restore', onClick:function(){ restore(x); }});
        else if (canPub()) it.push({label:'Arsipkan', icon:'archive', onClick:function(){ archive(x); }});
        if (canPub() || x.status !== 'published') it.push({label:'Hapus', icon:'trash', onClick:function(){ remove(x); }});
        UI.rowMenu(btn, it);
      });
    });
  }

  /* ---------- actions ---------- */
  function touch(x){ x.updatedAt = Date.now(); x.sample = false; }
  function after(){ UI.closePanel && forceClose(); render(); }
  function archive(x){
    UI.modal({title:'Arsipkan ' + named(x) + '?', body:(x.status === 'published' ? '<p>Kartu ini sedang tayang dan akan hilang dari halaman E-Learning. Kartu di bawahnya naik satu posisi.</p>' : '<p>Draft ini dipindah ke tab Archived.</p>') +
      '<p>Anda bisa memulihkannya kapan saja dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan', kind:'primary', onClick:function(){ x.status = 'archived'; x.pending = false; touch(x); save(); after(); A.toast('Course diarsipkan.'); }}]});
  }
  function restore(x){ x.status = 'draft'; touch(x); save(); after(); A.toast('Course dipulihkan ke Draft.'); }
  function remove(x){
    UI.modal({title:'Hapus ' + named(x) + '?', body:'<p>Hapus permanen tidak bisa dibatalkan. Foto dan teks ID/EN kartu ini ikut terhapus.</p>' +
      (x.status === 'published' ? '<p>Kartu ini sedang tayang dan akan hilang dari halaman E-Learning.</p>' : '') + '<p>Kalau hanya ingin menurunkannya, pilih Arsipkan.</p>',
      actions:[{label:'Batal'}, x.status === 'archived' ? null : {label:'Arsipkan saja', onClick:function(){ x.status = 'archived'; touch(x); save(); after(); A.toast('Course diarsipkan.'); }},
        {label:'Hapus ' + named(x, 28), kind:'danger', onClick:function(){ db.courses = db.courses.filter(function(y){ return y !== x; }); save(); after(); A.toast('Course dihapus.'); }}].filter(Boolean)});
  }

  /* ---------- side panels: course and hero ---------- */
  var W = null, dirty = false, lang = 'id', tried = false, demoFailSave = false, body = null, upErr = '';
  function forceClose(){ var p = document.getElementById('ui-panel'); if (p){ p._force = true; UI.closePanel(); } W = null; dirty = false; }
  function guardPanel(){
    var p = document.getElementById('ui-panel');
    p._beforeClose = function(){
      if (!dirty) return true;
      UI.modal({title:'Tutup tanpa menyimpan?', body:'<p>Perubahan pada ' + (W && W.hero ? 'teks halaman' : named(W)) + ' belum disimpan dan akan hilang.</p>',
        actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tutup', onClick:function(){ forceClose(); }}]});
      return false;
    };
  }
  function langTabs(fields){
    return '<div class="lang-tabs"><div role="tablist" aria-label="Bahasa">' + ['id', 'en'].map(function(l){
      var n = fields.filter(function(f){ return !(W[f][l] || '').trim(); }).length;
      return '<button type="button" role="tab" class="ltab" id="tab-' + l + '" aria-selected="' + (lang === l) + '">' + (l === 'id' ? 'Indonesia' : 'English') +
        ' <span class="ltab-n' + (n ? ' has' : '') + '">' + (n ? n + ' kosong' : 'Lengkap') + '</span></button>'; }).join('') + '</div></div>';
  }
  function openCourse(id){
    var x = id ? find(id) : null;
    W = x ? JSON.parse(JSON.stringify(x)) : {id:nid(), isNew:true, cat:'', img:'', pos:'50% 50%', status:'draft', pending:false, sample:false, updatedAt:null, title:{id:'', en:''}, desc:{id:'', en:''}};
    dirty = false; lang = 'id'; tried = false; upErr = '';
    body = UI.sidePanel(x ? 'Sunting course' : 'Course baru', '', function(){ W = null; dirty = false; if (location.hash === '#/e-learning') render(); });
    guardPanel(); drawCourse();
  }
  function drawCourse(focusSel){
    var w = W, pub = w.status === 'published', arch = w.status === 'archived', saved = find(w.id);
    var h = '<div class="el-sp-status">' + UI.statusBadge(w.status) + '<span>' + (pub ? 'Tayang di halaman E-Learning, posisi ' + (db.courses.filter(function(c){ return c.status === 'published'; }).indexOf(saved) + 1) + '.' : arch ? 'Tidak tayang.' : 'Belum tayang. Kartu publik, tanpa tautan.') + '</span></div>' +
      (w.pending || (pub && dirty) ? '<p class="sp-note">Perubahan belum tayang. Klik Publish ulang untuk menayangkannya.</p>' : '') +
      '<div class="sp-actions">' + (arch ? '<button type="button" class="btn btn-primary" id="c-restore">' + I('restore') + 'Pulihkan ke Draft</button>' :
        (canPub() ? '<button type="button" class="btn btn-primary" id="c-publish">' + I('send') + (pub ? 'Publish ulang' : 'Publish') + '</button>' : '<p class="sp-note nopub">' + PECI_UI.icon('lock') + '<span>Role Anda hanya bisa menyimpan draft. Minta rekan dengan izin Publish untuk menayangkan.</span></p>') +
        '<button type="button" class="btn" id="c-save">' + I('save') + (pub ? 'Simpan' : 'Simpan draft') + '</button>' +
        '<button type="button" class="btn" id="c-preview">' + I('eye') + 'Preview</button>') + '</div>' +
      '<div class="sp-msg" id="c-msg" role="alert" hidden></div>' +
      '<fieldset class="el-sp-form"' + (arch ? ' disabled' : '') + '><legend class="sr-only">Isi kartu</legend>' +
      '<div class="field"><span class="sub-label">Foto</span>' + (w.img ?
        '<div class="gi-media gi-focus el-media" id="c-media"><img src="' + esc(w.img) + '" alt="" style="object-position:' + esc(w.pos) + '"><span class="gi-dot" style="left:' + w.pos.split(' ')[0] + ';top:' + w.pos.split(' ')[1] + '"></span></div>' +
        '<p class="hint">Klik foto untuk memilih titik fokus. <label class="link-btn" for="c-file">Ganti foto</label></p>' :
        '<label class="gx-drop el-drop" for="c-file">' + I('image', 'ic') + '<strong>Unggah foto</strong><span>JPG, PNG, atau WebP, maks. 3 MB.</span></label>') +
        '<input type="file" id="c-file" class="sr-only" accept="image/jpeg,image/png,image/webp">' + (upErr ? '<p class="field-err" role="alert">' + esc(upErr) + '</p>' : '') + '</div>' +
      '<div class="field"><label class="sub-label" for="c-cat">Topik</label><select id="c-cat" class="input"><option value="">Pilih topik</option>' +
        TAX.cats().map(function(c){ return '<option value="' + c.id + '"' + (w.cat === c.id ? ' selected' : '') + '>' + esc(c.name.id) + '</option>'; }).join('') + '</select></div>' +
      langTabs(['title', 'desc']) +
      ['id', 'en'].map(function(l){
        return '<div class="lang-pane"' + (lang === l ? '' : ' hidden') + '><div class="field"><label class="sub-label" for="c-title-' + l + '">Judul course</label><input id="c-title-' + l + '" class="input" data-k="title" data-l="' + l + '" maxlength="90" value="' + esc(w.title[l]) + '"></div>' +
          '<div class="field"><label class="sub-label" for="c-desc-' + l + '">Deskripsi <span class="opt">satu kalimat</span></label><textarea id="c-desc-' + l + '" class="input" rows="3" maxlength="160" data-k="desc" data-l="' + l + '">' + esc(w.desc[l]) + '</textarea>' +
          '<p class="counter"><span data-count="' + l + '">' + (w.desc[l] || '').length + '</span>/160</p></div></div>';
      }).join('') + '</fieldset>' +
      (w.isNew ? '' : '<div class="sp-more">' + (arch || !canPub() ? '' : '<button type="button" class="link-btn" id="c-archive">' + I('archive') + 'Arsipkan</button>') + (canPub() || w.status !== 'published' ? '<button type="button" class="link-btn" id="c-delete">' + I('trash') + 'Hapus</button>' : '') + '</div>');
    body.innerHTML = h; bindCourse();
    if (tried) validate(false);
    if (focusSel){ var f = body.querySelector(focusSel); if (f) f.focus(); }
  }
  function bindCourse(){
    function $(s){ return body.querySelector(s); }
    function on(s, fn){ var el = $(s); if (el) el.addEventListener('click', fn); }
    body.querySelectorAll('.ltab').forEach(function(b){ b.addEventListener('click', function(){ lang = b.id.slice(4); drawCourse('#tab-' + lang); }); });
    body.querySelectorAll('[data-k]').forEach(function(el){ el.addEventListener('input', function(){
      W[el.dataset.k][el.dataset.l] = el.value; dirty = true;
      if (el.dataset.k === 'desc') body.querySelector('[data-count="' + el.dataset.l + '"]').textContent = el.value.length;
      body.querySelectorAll('.ltab').forEach(function(t){ var l = t.id.slice(4), n = missing(W, l).length, s = t.querySelector('.ltab-n'); s.textContent = n ? n + ' kosong' : 'Lengkap'; s.classList.toggle('has', !!n); });
      if (tried) validate(false);
    }); });
    $('#c-cat').addEventListener('change', function(e){ W.cat = e.target.value; dirty = true; if (tried) validate(false); });
    $('#c-file').addEventListener('change', function(e){
      var f = e.target.files[0]; if (!f) return;
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)){ upErr = '\u201c' + f.name + '\u201d bukan JPG, PNG, atau WebP.'; return drawCourse(); }
      if (f.size > MAX){ upErr = '\u201c' + f.name + '\u201d lebih dari 3 MB (' + (f.size / 1048576).toFixed(1) + ' MB). Kecilkan dulu, lalu unggah lagi.'; return drawCourse(); }
      var r = new FileReader(); r.onload = function(){ if (!W) return; W.img = r.result; W.pos = '50% 50%'; upErr = ''; dirty = true; drawCourse(); A.toast('Foto diunggah.'); }; r.readAsDataURL(f);
    });
    var med = $('#c-media');
    if (med) med.addEventListener('click', function(e){
      var b = med.getBoundingClientRect(), x = Math.round((e.clientX - b.left) / b.width * 100), y = Math.round((e.clientY - b.top) / b.height * 100);
      W.pos = x + '% ' + y + '%'; med.querySelector('img').style.objectPosition = W.pos; var d = med.querySelector('.gi-dot'); d.style.left = x + '%'; d.style.top = y + '%'; dirty = true;
    });
    on('#c-save', function(){ persist(W.status === 'published' ? 'Perubahan disimpan. Belum tayang sampai Publish ulang.' : 'Draft disimpan.'); });
    on('#c-publish', publish);
    on('#c-preview', function(){ pvDraft = JSON.parse(JSON.stringify(W)); pvDraft._dirty = dirty; forceClose(); location.hash = '#/e-learning/preview'; });
    on('#c-restore', function(){ restore(find(W.id)); });
    on('#c-archive', function(){ archive(find(W.id)); });
    on('#c-delete', function(){ remove(find(W.id)); });
  }
  function validate(focus){
    var g = [], box = body.querySelector('#c-msg');
    if (!W.img) g.push('Foto belum diunggah.');
    if (!W.cat) g.push('Topik belum dipilih.');
    var id = missing(W, 'id'), en = missing(W, 'en');
    if (id.length) g.push('Indonesia belum lengkap: ' + id.join(', ') + '.');
    if (en.length) g.push('English belum lengkap: ' + en.join(', ') + '.');
    if (W.status !== 'published' && live() >= LIMIT) g.push('Sudah ada ' + LIMIT + ' kartu tayang, batas maksimal. Arsipkan satu kartu dulu.');
    if (!g.length){ box.hidden = true; return true; }
    box.className = 'sp-msg err'; box.hidden = false; box.innerHTML = '<p><strong>Belum bisa dipublikasi.</strong></p><ul>' + g.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>';
    if (focus){ box.setAttribute('tabindex', '-1'); box.focus(); }
    return false;
  }
  function failBox(sel){ var b = body.querySelector(sel); b.className = 'sp-msg err'; b.hidden = false; b.innerHTML = '<p>Belum tersimpan karena koneksi terputus. Isian Anda masih ada. Coba simpan lagi.</p>'; }
  function persist(msg, then){
    if (demoFailSave){ failBox('#c-msg'); return; }
    if (!W.title.id.trim()){ var b = body.querySelector('#c-msg'); b.className = 'sp-msg err'; b.hidden = false; b.innerHTML = '<p>Isi judul Indonesia dulu supaya draft bisa disimpan.</p>'; return; }
    var copy = JSON.parse(JSON.stringify(W)); delete copy.isNew;
    if (copy.status === 'published' && !then) copy.pending = true;
    copy.updatedAt = Date.now(); copy.sample = false;
    var i = db.courses.indexOf(find(W.id)); if (i > -1) db.courses[i] = copy; else db.courses.push(copy);
    save(); W = JSON.parse(JSON.stringify(copy)); dirty = false;
    if (then) then(); else A.toast(msg);
    render(); drawCourse();
  }
  function publish(){
    tried = true; if (!validate(true)) return;
    var re = W.status === 'published', pos = re ? db.courses.filter(function(c){ return c.status === 'published'; }).indexOf(find(W.id)) + 1 : null;
    UI.modal({title:(re ? 'Publish ulang ' : 'Publish ') + named(W) + '?', body:'<p>Kartu tampil di halaman E-Learning dalam bahasa Indonesia dan English' + (pos ? ', di posisi ' + pos : ', sesuai urutannya di daftar') + '. Kartu tidak punya tautan; pengunjung masuk ke LMS lewat tombol "Buka E-Learning WWF".</p>',
      actions:[{label:'Batal'}, {label:re ? 'Publish ulang' : 'Publish', kind:'primary', onClick:function(){ W.status = 'published'; W.pending = false; persist('', function(){ A.toast(re ? 'Course dipublikasi ulang.' : 'Course dipublikasi.'); }); }}]});
  }
  function openHero(){
    W = {hero:true, title:JSON.parse(JSON.stringify(db.hero.title)), intro:JSON.parse(JSON.stringify(db.hero.intro)), url:db.hero.url};
    dirty = false; lang = 'id';
    body = UI.sidePanel('Halaman E-Learning', '', function(){ W = null; dirty = false; if (location.hash === '#/e-learning') render('#el-hero-edit'); });
    guardPanel(); drawHero();
  }
  function drawHero(focusSel){
    var h = '<p class="sp-intro">Bagian atas halaman E-Learning. Disimpan langsung tayang.</p>' + langTabs(['title', 'intro']) +
      ['id', 'en'].map(function(l){
        return '<div class="lang-pane"' + (lang === l ? '' : ' hidden') + '><div class="field"><label class="sub-label" for="h-title-' + l + '">Judul halaman</label><input id="h-title-' + l + '" class="input" data-k="title" data-l="' + l + '" maxlength="60" value="' + esc(W.title[l]) + '"></div>' +
          '<div class="field"><label class="sub-label" for="h-intro-' + l + '">Paragraf pembuka</label><textarea id="h-intro-' + l + '" class="input" rows="3" maxlength="240" data-k="intro" data-l="' + l + '">' + esc(W.intro[l]) + '</textarea></div></div>';
      }).join('') +
      '<div class="field"><label class="sub-label" for="h-url">Tautan tombol "Buka E-Learning WWF"</label><input id="h-url" class="input" type="url" spellcheck="false" value="' + esc(W.url) + '" aria-describedby="h-url-err">' +
      '<p class="field-err" id="h-url-err" hidden></p><p class="hint">Wajib diisi. Satu-satunya jalan pengunjung ke LMS. <a href="' + esc(W.url) + '" target="_blank" rel="noopener" id="h-check">Buka untuk cek</a></p></div>' +
      '<div class="sp-msg" id="h-msg" role="alert" hidden></div><div class="tx-edit-act"><button type="button" class="btn btn-primary" id="h-save">' + I('send') + 'Simpan dan tayangkan</button><button type="button" class="btn" id="h-cancel">Batal</button></div>';
    body.innerHTML = h;
    body.querySelectorAll('.ltab').forEach(function(b){ b.addEventListener('click', function(){ lang = b.id.slice(4); drawHero('#tab-' + lang); }); });
    body.querySelectorAll('[data-k]').forEach(function(el){ el.addEventListener('input', function(){ W[el.dataset.k][el.dataset.l] = el.value; dirty = true; }); });
    var u = body.querySelector('#h-url');
    u.addEventListener('input', function(){ W.url = u.value.trim(); dirty = true; u.removeAttribute('aria-invalid'); body.querySelector('#h-url-err').hidden = true; body.querySelector('#h-check').href = W.url || '#'; });
    body.querySelector('#h-cancel').addEventListener('click', function(){ UI.closePanel(); });
    body.querySelector('#h-save').addEventListener('click', function(){
      var err = body.querySelector('#h-url-err');
      if (!validUrl(W.url)){ err.hidden = false; err.textContent = W.url ? 'Tautan harus diawali https:// dan berupa alamat lengkap, misalnya https://learning.wwf.id/' : 'Isi tautan LMS. Tanpa tautan, pengunjung tidak bisa membuka course.'; u.setAttribute('aria-invalid', 'true'); u.focus(); return; }
      var miss = []; ['id', 'en'].forEach(function(l){ if (!W.title[l].trim() || !W.intro[l].trim()) miss.push(l === 'id' ? 'Indonesia' : 'English'); });
      var box = body.querySelector('#h-msg');
      if (miss.length){ box.className = 'sp-msg err'; box.hidden = false; box.innerHTML = '<p>Judul dan paragraf pembuka ' + miss.join(' dan ') + ' belum lengkap.</p>'; return; }
      if (demoFailSave){ failBox('#h-msg'); return; }
      db.hero = {title:W.title, intro:W.intro, url:W.url, updatedAt:Date.now(), sample:false}; save(); dirty = false; UI.closePanel(); A.toast('Halaman E-Learning disimpan dan tayang.');
    });
    if (focusSel){ var f = body.querySelector(focusSel); if (f) f.focus(); }
  }

  /* ---------- PREVIEW: the website page ---------- */
  var pvDraft = null, pvLang = 'id';
  function preview(){
    A.setCrumbs(['Publikasi', 'E-Learning', 'Preview']); document.title = 'Preview \u00b7 E-Learning \u00b7 PECI Admin';
    var l = pvLang, en = l === 'en', d = pvDraft;
    var cards = db.courses.map(function(c){ return d && d.id === c.id ? d : c; }).filter(function(c){ return c.status === 'published' || (d && c.id === d.id); });
    if (d && !find(d.id)) cards.push(d);
    var h = '<div class="pv"><div class="pv-bar"><strong>Preview, belum tayang</strong><span class="pv-sub">' + (d ? 'Termasuk kartu \u201c' + esc(short(titleOf(d), 40)) + '\u201d yang sedang disunting.' : 'Kartu Published, sesuai urutan.') + '</span>' +
      '<div class="pv-seg" role="group" aria-label="Bahasa">' + [['id', 'Indonesia'], ['en', 'English']].map(function(o){ return '<button type="button" data-pl="' + o[0] + '" aria-pressed="' + (l === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<a class="btn btn-sm" href="#/e-learning" id="pv-back">' + I('back') + 'Kembali</a></div>' +
      '<div class="epv" lang="' + l + '"><div class="epv-hero"><h1>' + esc(db.hero.title[l] || db.hero.title.id) + '</h1><p>' + esc(db.hero.intro[l]) + '</p>' +
      (db.hero.slides && db.hero.slides[0] ? '' : '') + '<span class="btn btn-primary">' + (en ? 'OPEN WWF E-LEARNING' : 'BUKA E-LEARNING WWF') + '</span></div>' +
      '<h2 class="epv-h">' + (en ? 'Recommended courses' : 'Rekomendasi course') + '</h2><ul class="epv-grid">' + cards.map(function(c){
        var t = c.title[l], ds = c.desc[l], tc = TAX.cat(c.cat);
        return '<li class="epv-card' + (d && c.id === d.id ? ' is-edit' : '') + '"><div class="epv-img">' + (c.img ? '<img src="' + esc(c.img) + '" alt="" style="object-position:' + esc(c.pos) + '">' : '') + '</div>' +
          '<p class="epv-k">' + esc(tc ? (en ? tc.name.en || tc.name.id : tc.name.id) : '\u2013') + '</p><h3>' + (t ? esc(t) : '<span class="cmp-empty">' + (en ? 'Judul English belum diisi' : 'Judul belum diisi') + '</span>') + '</h3>' +
          '<p>' + (ds ? esc(ds) : '<span class="cmp-empty">' + (en ? 'Deskripsi English belum diisi' : 'Deskripsi belum diisi') + '</span>') + '</p></li>';
      }).join('') + '</ul></div></div>';
    A.main.innerHTML = h;
    A.main.querySelectorAll('[data-pl]').forEach(function(b){ b.addEventListener('click', function(){ pvLang = b.dataset.pl; preview(); A.main.querySelector('[data-pl="' + pvLang + '"]').focus(); }); });
    A.main.querySelector('#pv-back').addEventListener('click', function(e){
      if (!pvDraft) return; e.preventDefault(); var keep = pvDraft; pvDraft = null; location.hash = '#/e-learning';
      setTimeout(function(){ openCourse(find(keep.id) ? keep.id : null); var d = keep._dirty; delete keep._dirty; W = keep; dirty = d; drawCourse(); }, 450);
    });
  }

  TAX.register({noun:'course',
    count:function(cid, lid){ if (!db) load(); return lid == null ? db.courses.filter(function(c){ return c.cat === cid; }).length : 0; },
    move:function(cid, lid, toC){ if (!db) load(); if (lid != null) return; db.courses.forEach(function(c){ if (c.cat === cid){ c.cat = toC; touch(c); } }); save(); }});

  function entry(sub, helpers){
    A = helpers; load();
    if (sub === 'preview') return preview();
    if (sub === 'hero' && !canPub()){ A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Hero E-Learning perlu izin Publish</h1><p>Perubahan hero langsung tayang saat disimpan. Role Anda hanya punya izin Edit draft untuk E-Learning. Minta Super Admin menaikkan izin, atau minta rekan dengan izin Publish.</p><a class="btn" href="#/e-learning">Kembali ke E-Learning</a></section></div>'; return; }
    if (sub === 'hero') return PECI_HERO.render(A, {crumbs:['Publikasi', 'E-Learning', 'Hero halaman'], back:'#/e-learning', backLabel:'E-Learning', page:'E-Learning',
      sub:true, hero:db.hero, button:{label:{id:'BUKA E-LEARNING WWF', en:'OPEN WWF E-LEARNING'}, url:true},
      onSave:function(h){ db.hero = {title:h.title, sub:h.sub, intro:h.intro, url:h.url, slides:h.slides, updatedAt:Date.now(), sample:false}; save(); }});
    if (sub) { A.setCrumbs(['Publikasi', 'E-Learning']); A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Halaman tidak ditemukan</h1><a class="btn" href="#/e-learning">Kembali ke E-Learning</a></section></div>'; return; }
    pvDraft = null; page();
  }
  document.addEventListener('keydown', function(e){
    if (!/^#\/e-learning$/.test(location.hash) || document.getElementById('ui-modal')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && document.getElementById('ui-panel')){ var s = document.getElementById('c-save') || document.getElementById('h-save'); if (s){ e.preventDefault(); s.click(); } return; }
    if (document.getElementById('ui-panel')) return;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/' && document.getElementById('el-q')){ e.preventDefault(); document.getElementById('el-q').focus(); }
    else if (e.key === 'n' || e.key === 'N'){ e.preventDefault(); openCourse(null); }
  });
  return {render:entry, guard:{dirty:function(){ return PECI_HERO.guard.dirty(); }, allows:function(){ return false; }, ask:function(p){ PECI_HERO.guard.ask(p); }}};
})();
