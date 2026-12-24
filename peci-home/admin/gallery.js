/* Gallery (brief 3.4): List (L1, table like Berita) -> Form (F1: album info + album contents on one page,
   status panel right) -> item side panel -> Preview -> Publish. Plus Kategori (side panel).
   PROTOTYPE: data in localStorage. Sample albums = albums on the public Galeri page (gallery-data.js), labelled "Contoh".
   English text for published samples is a translation of the existing Indonesian text.
   Decisions 23 Des 2026: bilingual, all albums Public (Donor may download photos), categories editable,
   Home "Dokumentasi" takes albums from here, photo limit 3 MB. */
window.PECI_GALLERY = (function(){
  'use strict';
  /* brief 3.9: 'Edit draft' role cannot publish, archive, or delete live items */
  function canPub(){ return typeof A === 'undefined' || !A || !A.level || A.level('gallery') === 'publish'; }
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-gallery-v2', MAX = 3 * 1024 * 1024;
  var A;

  /* ---------- seed ---------- */
  var SAMPLE = {'mengenal-tubuh-gajah':'published', 'kebun-ramah-gajah':'published', 'sungai-peusangan':'published', 'salt-lick':'published',
    'patroli-malam-hari':'draft', 'pakan-alami':'draft', 'video-profil-peci':'draft', 'dialog-desa':'archived'};
  var HOME = {'mengenal-tubuh-gajah':1, 'kebun-ramah-gajah':1, 'sungai-peusangan':1};
  var EN = {
    'mengenal-tubuh-gajah':{title:'Getting to know an elephant\u2019s body', desc:'Body features the team uses to recognise each individual elephant.',
      caps:['Ear tears and patterns differ on every elephant.', 'The trunk, used to eat, drink, and greet.', 'Footprints help estimate age.', 'A broken tail tip becomes an identifying mark.']},
    'kebun-ramah-gajah':{title:'Elephant-friendly garden in Blang Rheum Village', desc:'Villagers plant crops elephants dislike around their farms.',
      caps:['The elephant-friendly garden after six months.', 'Forage plants grown outside the farm boundary.', 'The corridor path is left open.']},
    'sungai-peusangan':{title:'The herd on the banks of the Peusangan River', desc:'Moments when the herd comes down to the river to drink and bathe.',
      caps:['The herd comes down to the river.', 'Wallowing in mud to cool down.', 'A calf never strays far from its mother.', 'Climbing back up the hill.']},
    'salt-lick':{title:'A natural salt lick', desc:'A natural salt spot the herd visits regularly.', caps:['A salt lick in the middle of the forest.']},
    'patroli-malam-hari':{title:'Night patrol in the elephant corridor', desc:'', caps:[]}
  };
  var AGO = {'mengenal-tubuh-gajah':30, 'kebun-ramah-gajah':54, 'sungai-peusangan':170, 'salt-lick':400, 'patroli-malam-hari':3, 'pakan-alami':8, 'video-profil-peci':26, 'dialog-desa':900};
  var LABEL = {'patroli-malam-hari':'patroli', 'kebun-ramah-gajah':'restorasi'};
  var uid = 0; function nid(p){ return (p || 'i') + Date.now().toString(36) + (uid++); }

  function seed(){
    var cats = (window.NEWS_TOPICS || [{id:'wildlife',name:'Wildlife'},{id:'habitat',name:'Habitat'},{id:'community',name:'Community'},{id:'livelihood',name:'Livelihood'}])
      .map(function(t){ return {id:t.id, base:true, name:{id:t.name, en:t.name}}; });
    var albums = (window.GALLERY || []).filter(function(g){ return SAMPLE[g.id]; }).map(function(g){
      var en = EN[g.id] || {title:'', desc:'', caps:[]};
      return {id:g.id, cat:g.topic, label:LABEL[g.id] || '', date:g.date, status:SAMPLE[g.id], home:!!HOME[g.id], cover:null, pending:false, sample:true,
        updatedAt:Date.now() - AGO[g.id] * 3600000,
        title:{id:g.title, en:en.title}, desc:{id:g.desc, en:en.desc},
        items:g.items.map(function(it, i){
          return it.type === 'video'
            ? {id:nid(), type:'video', youtube:it.youtube || '', poster:it.poster, duration:it.duration || '', caption:{id:it.caption, en:en.caps[i] || ''}}
            : {id:nid(), type:'foto', src:it.src, credit:it.credit || '', pos:it.pos || '50% 50%', caption:{id:it.caption, en:en.caps[i] || ''}};
        })};
    });
    if (window.PECI_EXTRA) albums = albums.concat(PECI_EXTRA.gallery());   /* samples-more.js */
    return {albums:albums};
  }
  var db;
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.albums){ db = seed(); save(); } }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e){} }
  function find(id){ for (var i = 0; i < db.albums.length; i++) if (db.albums[i].id === id) return db.albums[i]; return null; }
  var TAX = PECI_TAX;
  function cat(id){ return TAX.cat(id); }
  function catName(id){ return TAX.catName(id); }
  function labelName(cid, lid){ return TAX.labelName(cid, lid); }
  function titleOf(a){ return (a.title.id || '').trim() || '(Tanpa judul)'; }
  function short(s, n){ s = String(s); return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }
  function named(a, n){ var t = (a.title.id || '').trim(); return t ? '\u201c' + short(t, n || 60) + '\u201d' : 'album tanpa judul'; }
  function src(p){ return /^(blob:|data:|https?:|\.\.\/)/.test(p) ? p : '../' + p; }
  function fmtDate(d){ if (!d) return 'Tanpa tanggal'; var x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'}); }
  function ytId(u){
    u = String(u || '').trim(); if (!u) return '';
    var m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(u) ? u : null);
  }
  function thumbOf(it){
    if (it.type === 'foto') return it.src ? src(it.src) : '';
    var id = ytId(it.youtube);
    return id ? 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg' : (it.poster ? src(it.poster) : '');
  }
  function coverOf(a){
    var c = null; a.items.forEach(function(it){ if (it.id === a.cover) c = it; });
    return c || a.items.filter(function(it){ return !it.uploading && !it.failed; })[0] || null;
  }
  function counts(a){
    var f = 0, v = 0; a.items.forEach(function(it){ if (it.failed || it.uploading) return; if (it.type === 'foto') f++; else v++; });
    return [f ? f + ' foto' : '', v ? v + ' video' : ''].filter(Boolean).join(' \u00b7 ') || 'Kosong';
  }

  /* completeness: per language, plus language-free problems */
  function missing(a, l){
    var out = [];
    if (!(a.title[l] || '').trim()) out.push('Judul');
    if (!(a.desc[l] || '').trim()) out.push('Deskripsi');
    var n = a.items.filter(function(it){ return !it.failed && !it.uploading && !(it.caption[l] || '').trim(); }).length;
    if (n) out.push(n + ' keterangan item');
    return out;
  }
  function general(a){
    var out = [], ok = a.items.filter(function(it){ return !it.failed && !it.uploading; });
    if (!ok.length) out.push('Album masih kosong. Unggah foto atau tempel tautan YouTube.');
    var nolink = ok.filter(function(it){ return it.type === 'video' && !ytId(it.youtube); }).length;
    if (nolink) out.push(nolink + ' video belum punya tautan YouTube.');
    if (a.items.some(function(it){ return it.uploading; })) out.push('Tunggu unggahan selesai.');
    if (!a.cat) out.push('Pilih kategori.');
    if (!a.date) out.push('Isi tanggal.');
    return out;
  }

  /* ---------- LIST ---------- */
  var F = {status:'all', q:'', cat:'', isi:''}, listState = 'normal';
  function list(){
    A.setCrumbs(['Publikasi', 'Gallery']); document.title = 'Gallery \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:200px;height:32px"></div>' +
      '<div class="skel" style="height:320px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) renderList(); }, 350);
  }
  function renderList(focusSel){
    var items = listState === 'kosong' ? [] : db.albums;
    var c = {all:items.length, draft:0, published:0, archived:0}; items.forEach(function(a){ c[a.status]++; });
    if (F.cat && !cat(F.cat)) F.cat = '';
    var q = F.q.trim().toLowerCase();
    var rows = items.filter(function(a){
      var vid = a.items.some(function(it){ return it.type === 'video'; });
      return (F.status === 'all' || a.status === F.status) && (!F.cat || a.cat === F.cat) &&
        (!F.isi || (F.isi === 'video' ? vid : !vid)) && (!q || (a.title.id + ' ' + a.title.en).toLowerCase().indexOf(q) > -1);
    });
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Gallery</h1>' +
      '<p class="page-desc">Album foto dan video YouTube untuk halaman Galeri dan Home. Semua tayang untuk publik.</p></div>' +
      '<a class="btn btn-primary" href="#/gallery/baru" data-tt="Buat album (N)">' + I('plus') + 'Buat album</a></div>';
    if (listState === 'gagal'){
      A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Daftar album belum bisa dimuat</h2><p>Koneksi ke server terputus. Album di website tetap tayang seperti biasa. Coba muat ulang.</p>' +
        '<button type="button" class="btn" id="gl-retry">Muat ulang</button></section>' + demoBar() + '</div>';
      return bindList();
    }
    if (!items.length){
      A.main.innerHTML = h + '<section class="empty"><h2>Belum ada album</h2><p>Album berisi foto dan video YouTube dari lapangan. Setelah dipublikasi, album tampil di halaman Galeri.</p>' +
        '<a class="btn btn-primary" href="#/gallery/baru">Buat album</a></section>' + demoBar() + '</div>';
      return bindList();
    }
    function chip(id, label, val, opts){
      return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '">' +
        '<option value="">' + label + '</option>' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') +
        '</select>' + I('chev', 'ic chip-chev') + (val ? '<button type="button" class="chip-x" data-clear="' + id + '" aria-label="Hapus filter ' + label + '">' + I('x') + '</button>' : '') + '</span>';
    }
    h += '<section class="lp" aria-label="Daftar album"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Saring status">' +
      [['all','Semua'], ['draft','Draft'], ['published','Published'], ['archived','Archived']].map(function(t){
        return '<button type="button" class="tab" data-st="' + t[0] + '" aria-pressed="' + (F.status === t[0]) + '">' + t[1] + ' <span class="tab-n">' + c[t[0]] + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters"><label class="sr-only" for="gl-q">Cari album</label><span class="search">' + I('search') +
      '<input id="gl-q" class="input input-search" type="search" placeholder="Cari album" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      chip('gl-cat', 'Kategori', F.cat, TAX.cats().map(function(x){ return [x.id, x.name.id]; })) +
      chip('gl-isi', 'Isi', F.isi, [['video', 'Ada video'], ['foto', 'Foto saja']]) +
      ((F.q || F.cat || F.isi) ? '<button type="button" class="link-btn" id="gl-reset">Reset</button>' : '') +
      '<button type="button" class="icon-btn icon-btn-line" id="gl-cats" data-tt="Kelola kategori & label" aria-label="Kelola kategori & label">' + I('tag') + '</button></div></div>';
    if (!rows.length){
      h += '<div class="lp-empty"><h2>Tidak ada album yang cocok</h2><p>Coba kata kunci lain atau longgarkan filter.</p><button type="button" class="btn btn-sm" id="gl-reset2">Reset filter</button></div></section>';
    } else {
      h += '<table class="table gl-table"><caption class="sr-only">Daftar album</caption><thead><tr><th scope="col" class="col-thumb"><span class="sr-only">Sampul</span></th>' +
        '<th scope="col">Judul</th><th scope="col" class="c-cat">Kategori</th><th scope="col" class="c-label">Label</th><th scope="col" class="c-status">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(a){
        var cv = coverOf(a), notes = [counts(a), fmtDate(a.date)];
        if (missing(a, 'en').length) notes.push('English belum lengkap');
        if (a.home) notes.push('Tampil di Home');
        if (a.pending) notes.push('Perubahan belum tayang');
        var href = '#/gallery/' + encodeURIComponent(a.id);
        h += '<tr data-id="' + esc(a.id) + '"><td class="col-thumb">' + (cv && thumbOf(cv) ? '<img class="thumb" src="' + esc(thumbOf(cv)) + '" alt="" onerror="this.outerHTML=\'<span class=&quot;thumb thumb-empty&quot;></span>\'">' : '<span class="thumb thumb-empty"></span>') + '</td>' +
          '<td class="col-title"><a class="row-link" href="' + href + '" title="' + esc(titleOf(a)) + '">' + esc(titleOf(a)) + '</a><span class="row-meta">' + notes.join(' \u00b7 ') + '</span></td>' +
          '<td>' + UI.catTag(a.cat, catName(a.cat)) + '</td><td class="col-label">' + (a.label && labelName(a.cat, a.label) ? esc(labelName(a.cat, a.label)) : '<span class="nil">\u2013</span>') + '</td><td>' + UI.statusBadge(a.status) + '</td>' +
          '<td class="col-when"><span class="who"><span class="av" aria-hidden="true">SA</span><span>' + esc(UI.byOf(a)) + '<span class="row-meta">' + UI.when(a.updatedAt) + '</span></span></span></td>' +
          '<td class="col-menu"><div class="row-actions">' +
          '<a class="icon-btn row-quick" href="' + href + '" data-tt="Sunting" aria-label="Sunting ' + esc(titleOf(a)) + '">' + I('edit') + '</a>' +
          '<a class="icon-btn row-quick" href="' + href + '/preview" data-tt="Preview" aria-label="Preview ' + esc(titleOf(a)) + '">' + I('eye') + '</a>' +
          '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(titleOf(a)) + '">' + I('more', 'ic') + '</button></div></td></tr>';
      });
      h += '</tbody></table></section>';
      if (db.albums.some(function(a){ return a.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Album dari halaman Galeri publik. Video contoh memakai video publik WWF untuk menguji embed YouTube.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>';
    bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="gl-state"><span class="tag-demo">Demo</span> State daftar</label><select id="gl-state">' +
      [['normal','Normal'], ['kosong','Belum ada album'], ['gagal','Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><button type="button" class="link-btn" id="gl-seed">Kembalikan data contoh</button></div>';
  }
  function bindList(){
    var m = A.main;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.status = b.dataset.st; renderList('.tab[data-st="' + F.status + '"]'); }); });
    on('#gl-q', 'input', function(e){ F.q = e.target.value; renderList('#gl-q'); var n = m.querySelector('#gl-q'); n.setSelectionRange(n.value.length, n.value.length); });
    on('#gl-cat', 'change', function(e){ F.cat = e.target.value; renderList('#gl-cat'); });
    on('#gl-isi', 'change', function(e){ F.isi = e.target.value; renderList('#gl-isi'); });
    m.querySelectorAll('[data-clear]').forEach(function(x){ x.addEventListener('click', function(){ if (x.dataset.clear === 'gl-cat') F.cat = ''; else F.isi = ''; renderList('#gl-q'); }); });
    function reset(){ F = {status:'all', q:'', cat:'', isi:''}; renderList('#gl-q'); }
    on('#gl-reset', 'click', reset); on('#gl-reset2', 'click', reset);
    on('#gl-cats', 'click', openCats);
    on('#gl-retry', 'click', function(){ listState = 'normal'; list(); });
    on('#gl-state', 'change', function(e){ listState = e.target.value; renderList('#gl-state'); });
    on('#gl-seed', 'click', function(){
      UI.modal({title:'Kembalikan data contoh?', body:'<p>Semua perubahan album di demo Gallery diganti dengan album contoh dari halaman Galeri. Kategori dan label bersama (juga dipakai Berita) dikembalikan ke bawaan.</p>',
        actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ db = seed(); save(); TAX.reset(); listState = 'normal'; reset(); A.toast('Data contoh dikembalikan.'); }}]});
    });
    m.querySelectorAll('tbody tr').forEach(function(tr){
      tr.addEventListener('click', function(e){ if (!e.target.closest('a, button')) location.hash = '#/gallery/' + encodeURIComponent(tr.dataset.id); });
    });
    m.querySelectorAll('.row-more').forEach(function(btn){
      btn.addEventListener('click', function(e){
        e.stopPropagation(); var a = find(btn.closest('tr').dataset.id);
        var it = [{label:'Sunting', icon:'edit', onClick:function(){ location.hash = '#/gallery/' + encodeURIComponent(a.id); }},
          {label:'Preview', icon:'eye', onClick:function(){ location.hash = '#/gallery/' + encodeURIComponent(a.id) + '/preview'; }}, {sep:true}];
        if (a.status === 'archived') it.push({label:'Pulihkan ke Draft', icon:'restore', onClick:function(){ restore(a, renderList); }});
        else if (canPub()) it.push({label:'Arsipkan', icon:'archive', onClick:function(){ archive(a, renderList); }});
        if (canPub() || a.status !== 'published') it.push({label:'Hapus', icon:'trash', onClick:function(){ remove(a, renderList); }});
        UI.rowMenu(btn, it);
      });
    });
  }

  /* ---------- shared actions ---------- */
  function touch(a){ a.updatedAt = Date.now(); a.sample = false; }
  function archive(a, after){
    var live = a.status === 'published';
    UI.modal({title:'Arsipkan ' + named(a) + '?', body:(live ? '<p>Album ini sedang tayang. Setelah diarsipkan, album hilang dari halaman Galeri' + (a.home ? ' dan dari section Dokumentasi di Home' : '') + '.</p>' : '<p>Draft ini dipindah ke tab Archived.</p>') +
      '<p>Anda bisa memulihkannya kapan saja dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan', kind:'primary', onClick:function(){ a.status = 'archived'; a.pending = false; touch(a); save(); after(); A.toast('Album diarsipkan.'); }}]});
  }
  function restore(a, after){ a.status = 'draft'; touch(a); save(); after(); A.toast('Album dipulihkan ke Draft.'); }
  function remove(a, after){
    var n = a.items.length, live = a.status === 'published';
    UI.modal({title:'Hapus ' + named(a) + '?', body:'<p>Hapus permanen tidak bisa dibatalkan. ' + n + ' item (foto, tautan video, dan keterangan ID/EN) ikut terhapus.</p>' +
      (live ? '<p>Album ini sedang tayang dan akan hilang dari halaman Galeri' + (a.home ? ' serta Home' : '') + '.</p>' : '') + '<p>Kalau hanya ingin menurunkannya, pilih Arsipkan.</p>',
      actions:[{label:'Batal'}, a.status === 'archived' ? null : {label:'Arsipkan saja', onClick:function(){ a.status = 'archived'; touch(a); save(); after(); A.toast('Album diarsipkan.'); }},
        {label:'Hapus ' + named(a, 28), kind:'danger', onClick:function(){ db.albums = db.albums.filter(function(x){ return x !== a; }); save(); if (W && W.id === a.id){ W = null; dirty = false; location.hash = '#/gallery'; } else after(); A.toast('Album dihapus.'); }}].filter(Boolean)});
  }

  /* ---------- FORM ---------- */
  var W = null, dirty = false, lang = 'id', tried = false, demoFailSave = false, demoFailUpload = false;
  function blank(){
    var today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    return {id:nid('a'), isNew:true, cat:'', label:'', date:today, status:'draft', home:false, cover:null, pending:false, sample:false, updatedAt:null,
      title:{id:'', en:''}, desc:{id:'', en:''}, items:[]};
  }
  function form(id, keep){
    if (!keep){
      if (id === 'baru'){ W = (W && W.isNew && dirty) ? W : blank(); }
      else { var a = find(id); if (!a) return notFound(); W = JSON.parse(JSON.stringify(a)); dirty = false; }
      tried = false; lang = 'id';
    }
    A.setCrumbs(['Publikasi', 'Gallery', W.isNew ? 'Album baru' : short(titleOf(W), 50)]);
    document.title = (W.isNew ? 'Album baru' : short(titleOf(W), 50)) + ' \u00b7 PECI Admin';
    renderForm();
  }
  function notFound(){
    A.setCrumbs(['Publikasi', 'Gallery']);
    A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Album tidak ditemukan</h1><p>Album ini mungkin sudah dihapus.</p><a class="btn" href="#/gallery">Kembali ke Gallery</a></section></div>';
  }
  function renderForm(){
    var live = W.status === 'published', arch = W.status === 'archived', cv = coverOf(W);
    var h = '<div class="page page-wide"><a class="back" href="#/gallery">' + I('back') + 'Gallery</a><div class="form-grid"><div class="form-main">' +
      '<h1 class="page-title" id="f-h1" tabindex="-1">' + (W.isNew ? 'Album baru' : esc(titleOf(W))) + '</h1>' +
      (arch ? '<p class="note-arch">Album ini diarsipkan dan tidak tayang. Pulihkan ke Draft untuk menyunting.</p>' : '') +
      '<fieldset class="form-body"' + (arch ? ' disabled' : '') + '><legend class="sr-only">Isi album</legend>' +
      '<div class="lang-tabs"><div role="tablist" aria-label="Bahasa">' + ['id', 'en'].map(function(l){
        var n = missing(W, l).length;
        return '<button type="button" role="tab" class="ltab" id="tab-' + l + '" aria-selected="' + (lang === l) + '" aria-controls="pane-' + l + '">' + (l === 'id' ? 'Indonesia' : 'English') +
          ' <span class="ltab-n' + (n ? ' has' : '') + '">' + (n ? n + ' kosong' : 'Lengkap') + '</span></button>'; }).join('') + '</div></div>' +
      ['id', 'en'].map(function(l){
        return '<div class="lang-pane" role="tabpanel" id="pane-' + l + '" aria-labelledby="tab-' + l + '"' + (lang === l ? '' : ' hidden') + '>' +
          '<div class="field"><label for="f-title-' + l + '">Judul album</label><input id="f-title-' + l + '" class="input input-lg" data-k="title" data-l="' + l + '" value="' + esc(W.title[l]) + '" maxlength="120"></div>' +
          '<div class="field"><label for="f-desc-' + l + '">Deskripsi <span class="opt">satu kalimat</span></label><textarea id="f-desc-' + l + '" class="input" rows="2" maxlength="200" data-k="desc" data-l="' + l + '">' + esc(W.desc[l]) + '</textarea>' +
          '<p class="counter"><span data-count="' + l + '">' + (W.desc[l] || '').length + '</span>/200</p></div></div>';
      }).join('') +
      '<section class="gx" aria-labelledby="gx-h"><div class="gx-head"><h2 id="gx-h">Isi album <span class="rk-n">' + W.items.length + '</span></h2>' +
      '<div class="gx-tools"><label class="btn btn-sm" for="gx-file">' + I('upload') + 'Unggah foto</label><input type="file" id="gx-file" class="sr-only" accept="image/jpeg,image/png,image/webp" multiple>' +
      '<button type="button" class="btn btn-sm" id="gx-yt">' + I('plus') + 'Tautan YouTube</button></div></div>' +
      '<p class="hint">JPG, PNG, atau WebP, maks. 3 MB per foto. Seret untuk mengurutkan. Klik item untuk menyunting keterangan ' + (lang === 'id' ? 'Indonesia' : 'English') + ' dan detailnya.</p>' +
      (W.items.length ? '<ol class="gx-grid" id="gx-grid">' + W.items.map(function(it, i){ return tile(it, i, cv); }).join('') +
        '<li class="gx-add"><label for="gx-file">' + I('plus', 'ic') + '<span>Tambah foto</span></label></li></ol>'
        : '<label class="gx-drop" for="gx-file" id="gx-drop">' + I('image', 'ic') + '<strong>Unggah foto atau tempel tautan YouTube</strong><span>Seret foto ke sini, atau klik untuk memilih. Bisa banyak sekaligus.</span></label>') +
      '</section></fieldset></div>';

    function prop(ic, label, forId, ctl, extra){
      return '<div class="pr"><' + (forId ? 'label for="' + forId + '"' : 'span') + ' class="pr-k">' + I(ic) + label + '</' + (forId ? 'label' : 'span') + '><div class="pr-v">' + ctl + '</div>' + (extra || '') + '</div>';
    }
    h += '<aside class="status-panel" aria-label="Status dan pengaturan"><div class="sp-sec sp-head2">' + UI.statusBadge(W.status) +
      '<p class="sp-v">' + (live ? 'Tayang di halaman Galeri' + (W.home ? ' dan Home.' : '.') : arch ? 'Tidak tayang.' : 'Belum tayang.') + '</p>' +
      (W.pending || (live && dirty) ? '<p class="sp-note">Perubahan belum tayang. Klik Publish ulang untuk menayangkannya.</p>' : '') +
      '<div class="sp-actions">' + (arch ? '<button type="button" class="btn btn-primary" id="a-restore">' + I('restore') + 'Pulihkan ke Draft</button>' :
        (canPub() ? '<button type="button" class="btn btn-primary" id="a-publish">' + I('send') + (live ? 'Publish ulang' : 'Publish') + '</button>' : '<p class="sp-note nopub">' + PECI_UI.icon('lock') + '<span>Role Anda hanya bisa menyimpan draft. Minta rekan dengan izin Publish untuk menayangkan.</span></p>') +
        '<button type="button" class="btn" id="a-save" data-tt="Ctrl+S">' + I('save') + (live ? 'Simpan' : 'Simpan draft') + '</button>' +
        '<button type="button" class="btn" id="a-preview">' + I('eye') + 'Preview</button>') + '</div>' +
      '<div class="sp-msg" id="sp-msg" role="alert" hidden></div></div>' +
      '<fieldset class="sp-sec sp-props"' + (arch ? ' disabled' : '') + '><legend class="sr-only">Pengaturan</legend>' +
      prop('folder', 'Kategori', 'f-cat', '<select id="f-cat" class="pr-in"><option value="">Pilih kategori</option>' +
        TAX.cats().map(function(x){ return '<option value="' + x.id + '"' + (W.cat === x.id ? ' selected' : '') + '>' + esc(x.name.id) + '</option>'; }).join('') + '</select>') +
      prop('tag', 'Label', 'f-label', '<select id="f-label" class="pr-in"' + (W.cat ? '' : ' disabled') + '><option value="">' + (W.cat ? 'Tanpa label' : '\u2013') + '</option>' +
        TAX.labels(W.cat).map(function(l){ return '<option value="' + l.id + '"' + (W.label === l.id ? ' selected' : '') + '>' + esc(l.name.id) + '</option>'; }).join('') + '</select>') +
      prop('cal', 'Tanggal', 'f-date', '<input id="f-date" class="pr-in" type="date" value="' + esc(W.date) + '">') +
      prop('image', 'Sampul', '', '<span class="pr-txt">' + (cv ? (W.cover && cv.id === W.cover ? 'Item ' + (W.items.indexOf(cv) + 1) : 'Item pertama (otomatis)') : '\u2013') + '</span>') +
      prop('home', 'Tampil di Home', 'f-home', '<span class="pr-switch"><input type="checkbox" id="f-home" role="switch"' + (W.home ? ' checked' : '') + '><span aria-hidden="true"></span></span>',
        W.home ? '<p class="hint pr-hint">Muncul di section Dokumentasi. Jumlah maksimal di Home <span class="tag-confirm">perlu konfirmasi</span></p>' : '') +
      prop('globe', 'Akses', '', '<span class="pr-txt" data-tt="Semua album untuk semua pengunjung">Public</span>') +
      prop('download', 'Unduh foto', '', '<span class="pr-txt" data-tt="Pengunjung publik tidak melihat tombol unduh">Donor saja</span>') +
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
  function tile(it, i, cv){
    var cap = (it.caption[lang] || '').trim(), t = thumbOf(it), isCover = cv && cv.id === it.id;
    var warn = it.failed ? '' : (it.type === 'video' && !ytId(it.youtube)) ? 'Tautan YouTube belum diisi' : !cap ? 'Keterangan ' + (lang === 'id' ? 'ID' : 'EN') + ' kosong' : '';
    var label = (it.type === 'video' ? 'Video' : 'Foto') + ' ' + (i + 1) + (cap ? ': ' + cap : '') + (warn ? '. ' + warn : '');
    return '<li class="gx-tile' + (it.failed ? ' is-failed' : '') + (it.uploading ? ' is-up' : '') + '" data-id="' + it.id + '" draggable="' + !(it.uploading || it.failed) + '">' +
      (it.failed ? '<div class="gx-fail" role="alert">' + I('x') + '<p><strong>' + esc(short(it.name || 'Foto', 24)) + '</strong>' + esc(it.failed) + '</p>' +
        '<button type="button" class="link-btn" data-dismiss="' + it.id + '">Tutup</button></div>' :
      '<button type="button" class="gx-open" data-open="' + it.id + '" aria-label="' + esc(label) + '">' +
        (t ? '<img src="' + esc(t) + '" alt="" style="object-position:' + esc(it.pos || '50% 50%') + '" onerror="this.remove()">' : '') +
        (it.type === 'video' ? '<span class="gx-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>' + (it.duration ? '<span class="gx-dur">' + esc(it.duration) + '</span>' : '') : '') +
        (it.uploading ? '<span class="gx-prog"><span style="width:' + (it.progress || 10) + '%"></span></span>' : '') +
        (isCover ? '<span class="gx-cover">Sampul</span>' : '') + '</button>' +
      '<p class="gx-cap' + (warn ? ' warn' : '') + '">' + (it.uploading ? 'Mengunggah\u2026' : warn ? '<i aria-hidden="true"></i>' + warn : esc(cap)) + '</p>' +
      (it.uploading ? '' : '<div class="gx-acts"><button type="button" class="icon-btn" data-cover="' + it.id + '" data-tt="Jadikan sampul" aria-label="Jadikan sampul">' + I('image') + '</button>' +
        '<button type="button" class="icon-btn" data-del="' + it.id + '" data-tt="Hapus dari album" aria-label="Hapus item ' + (i + 1) + ' dari album">' + I('trash') + '</button></div>')) + '</li>';
  }
  function markDirty(){ dirty = true; }
  function refreshTabs(){
    ['id', 'en'].forEach(function(l){ var n = missing(W, l).length, el = A.main.querySelector('#tab-' + l + ' .ltab-n');
      if (el){ el.textContent = n ? n + ' kosong' : 'Lengkap'; el.classList.toggle('has', !!n); } });
  }
  function itemById(id){ for (var i = 0; i < W.items.length; i++) if (W.items[i].id === id) return W.items[i]; return null; }
  function bindForm(){
    var m = A.main;
    function $(s){ return m.querySelector(s); }
    m.querySelectorAll('.ltab').forEach(function(b){ b.addEventListener('click', function(){ lang = b.id.slice(4); renderForm(); m.querySelector('#tab-' + lang).focus(); }); });
    m.querySelectorAll('[data-k]').forEach(function(el){
      el.addEventListener('input', function(){
        W[el.dataset.k][el.dataset.l] = el.value; markDirty(); refreshTabs();
        if (el.dataset.k === 'desc') m.querySelector('[data-count="' + el.dataset.l + '"]').textContent = el.value.length;
        if (el.dataset.k === 'title' && el.dataset.l === 'id') m.querySelector('#f-h1').textContent = el.value.trim() || 'Album baru';
        if (tried) validate(false);
      });
    });
    var fi = $('#gx-file'); if (fi) fi.addEventListener('change', function(){ addFiles(fi.files); fi.value = ''; });
    var drop = $('#gx-drop') || $('#gx-grid');
    if (drop){
      ['dragover', 'dragenter'].forEach(function(ev){ drop.addEventListener(ev, function(e){ if (e.dataTransfer && [].indexOf.call(e.dataTransfer.types, 'Files') > -1){ e.preventDefault(); drop.classList.add('is-over'); } }); });
      drop.addEventListener('dragleave', function(){ drop.classList.remove('is-over'); });
      drop.addEventListener('drop', function(e){ if (e.dataTransfer.files.length){ e.preventDefault(); drop.classList.remove('is-over'); addFiles(e.dataTransfer.files); } });
    }
    var yt = $('#gx-yt'); if (yt) yt.addEventListener('click', addVideo);
    m.querySelectorAll('[data-open]').forEach(function(b){ b.addEventListener('click', function(){ openItem(b.dataset.open); }); });
    m.querySelectorAll('[data-cover]').forEach(function(b){ b.addEventListener('click', function(){ W.cover = b.dataset.cover; markDirty(); renderForm(); A.toast('Sampul diganti.'); }); });
    m.querySelectorAll('[data-del]').forEach(function(b){ b.addEventListener('click', function(){ removeItem(b.dataset.del); }); });
    m.querySelectorAll('[data-dismiss]').forEach(function(b){ b.addEventListener('click', function(){ W.items = W.items.filter(function(x){ return x.id !== b.dataset.dismiss; }); renderForm(); }); });
    /* drag to reorder */
    var dragId = null;
    m.querySelectorAll('.gx-tile[draggable="true"]').forEach(function(li){
      li.addEventListener('dragstart', function(e){ dragId = li.dataset.id; li.classList.add('is-drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); });
      li.addEventListener('dragend', function(){ li.classList.remove('is-drag'); dragId = null; });
      li.addEventListener('dragover', function(e){ if (dragId && dragId !== li.dataset.id){ e.preventDefault(); li.classList.add('is-target'); } });
      li.addEventListener('dragleave', function(){ li.classList.remove('is-target'); });
      li.addEventListener('drop', function(e){
        if (!dragId) return; e.preventDefault(); e.stopPropagation();
        var from = W.items.indexOf(itemById(dragId)), to = W.items.indexOf(itemById(li.dataset.id));
        var it = W.items.splice(from, 1)[0]; W.items.splice(to, 0, it); markDirty(); renderForm();
      });
    });
    $('#f-cat').addEventListener('change', function(e){ var had = W.label; W.cat = e.target.value; W.label = ''; markDirty(); renderForm(); m.querySelector('#f-cat').focus(); if (had) A.toast('Label dikosongkan karena kategori berubah.'); });
    $('#f-label').addEventListener('change', function(e){ W.label = e.target.value; markDirty(); });
    $('#f-date').addEventListener('change', function(e){ W.date = e.target.value; markDirty(); });
    $('#f-home').addEventListener('change', function(e){ W.home = e.target.checked; markDirty(); renderForm(); m.querySelector('#f-home').focus(); });
    function on(s, fn){ var el = $(s); if (el) el.addEventListener('click', fn); }
    on('#a-save', function(){ persist(W.status === 'published' ? 'Perubahan disimpan. Belum tayang sampai Publish ulang.' : 'Draft disimpan.'); });
    on('#a-preview', function(){ location.hash = '#/gallery/' + encodeURIComponent(W.id) + '/preview'; });
    on('#a-publish', publish);
    on('#a-restore', function(){ var a = find(W.id); restore(a, function(){ form(a.id); }); });
    on('#a-archive', function(){ var a = find(W.id); archive(a, function(){ dirty = false; form(a.id); }); });
    on('#a-delete', function(){ remove(find(W.id), function(){}); });
    $('#d-save').addEventListener('change', function(e){ demoFailSave = e.target.checked; });
    $('#d-upload').addEventListener('change', function(e){ demoFailUpload = e.target.checked; });
  }

  function addFiles(files){
    [].forEach.call(files, function(f){
      var it = {id:nid(), type:'foto', name:f.name, src:'', credit:'', pos:'50% 50%', caption:{id:'', en:''}, uploading:true, progress:10};
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)){ it.uploading = false; it.failed = ' Bukan JPG, PNG, atau WebP.'; }
      else if (f.size > MAX){ it.uploading = false; it.failed = ' Lebih dari 3 MB (' + (f.size / 1048576).toFixed(1) + ' MB). Kecilkan dulu, lalu unggah lagi.'; }
      W.items.push(it);
      if (it.failed) return;
      var fail = demoFailUpload;
      var r = new FileReader();
      r.onload = function(){
        var steps = [45, 80];
        steps.forEach(function(p, k){ setTimeout(function(){ if (W && itemById(it.id)){ it.progress = p; var bar = A.main.querySelector('.gx-tile[data-id="' + it.id + '"] .gx-prog span'); if (bar) bar.style.width = p + '%'; } }, 250 * (k + 1)); });
        setTimeout(function(){
          if (!W || !itemById(it.id)) return;
          it.uploading = false;
          if (fail){ it.failed = ' Unggahan terputus. Foto lain tidak terpengaruh. Coba unggah lagi.'; }
          else { it.src = r.result; delete it.progress; }
          markDirty(); renderForm();
        }, 800);
      };
      r.readAsDataURL(f);
    });
    markDirty(); renderForm();
  }
  function addVideo(){
    var wrap = UI.modal({title:'Tambah video YouTube', body:
      '<div class="field"><label for="yt-url">Tautan YouTube</label><input id="yt-url" class="input" placeholder="https://www.youtube.com/watch?v=..." spellcheck="false" aria-describedby="yt-err">' +
      '<p class="field-err" id="yt-err" hidden></p><p class="hint" style="margin-top:6px">Video tetap di YouTube. Website menampilkannya lewat pemutar YouTube.</p></div>' +
      '<div class="field"><label for="yt-cap">Keterangan Indonesia</label><input id="yt-cap" class="input"></div>',
      actions:[{label:'Batal'}, {label:'Tambah video', kind:'primary', onClick:function(w){
        var u = w.querySelector('#yt-url'), err = w.querySelector('#yt-err'), id = ytId(u.value);
        if (!id){ err.hidden = false; err.textContent = u.value.trim() ? 'Tautan ini bukan video YouTube. Salin tautan dari tombol Bagikan di YouTube.' : 'Tempel tautan video YouTube.'; u.setAttribute('aria-invalid', 'true'); u.focus(); return true; }
        W.items.push({id:nid(), type:'video', youtube:u.value.trim(), duration:'', caption:{id:w.querySelector('#yt-cap').value.trim(), en:''}});
        markDirty(); renderForm(); A.toast('Video ditambahkan.');
      }}]});
    wrap.querySelector('#yt-url').addEventListener('input', function(e){ e.target.removeAttribute('aria-invalid'); wrap.querySelector('#yt-err').hidden = true; });
  }
  function removeItem(id){
    var idx = W.items.indexOf(itemById(id)), it = W.items[idx], wasCover = W.cover === id;
    W.items.splice(idx, 1); if (wasCover) W.cover = null; markDirty(); renderForm();
    A.toast((it.type === 'video' ? 'Video' : 'Foto') + ' dihapus dari album.', {label:'Urungkan', onClick:function(){
      if (!W) return; W.items.splice(idx, 0, it); if (wasCover) W.cover = id; renderForm(); A.toast('Dikembalikan.');
    }});
  }

  /* item side panel */
  function openItem(id){
    var it = itemById(id); if (!it) return;
    var i = W.items.indexOf(it), arch = W.status === 'archived', t = thumbOf(it);
    var body = UI.sidePanel((it.type === 'video' ? 'Video ' : 'Foto ') + (i + 1) + ' dari ' + W.items.length,
      '<fieldset class="gi"' + (arch ? ' disabled' : '') + '><legend class="sr-only">Detail item</legend>' +
      '<div class="gi-media' + (it.type === 'foto' ? ' gi-focus' : '') + '" id="gi-media">' + (t ? '<img src="' + esc(t) + '" alt="" style="object-position:' + esc(it.pos || '50% 50%') + '">' : '<span class="gi-none">Belum ada gambar</span>') +
      (it.type === 'foto' ? '<span class="gi-dot" style="left:' + (it.pos || '50% 50%').split(' ')[0] + ';top:' + (it.pos || '50% 50%').split(' ')[1] + '"></span>' : '') + '</div>' +
      (it.type === 'foto' ? '<p class="hint">Klik foto untuk menentukan titik fokus. Titik ini tetap terlihat saat foto dipotong menjadi thumbnail.</p>' :
        '<div class="field"><label for="gi-yt">Tautan YouTube</label><input id="gi-yt" class="input" value="' + esc(it.youtube) + '" placeholder="https://www.youtube.com/watch?v=..." spellcheck="false"><p class="field-err" id="gi-yt-err" hidden></p></div>') +
      '<div class="field"><label for="gi-id">Keterangan Indonesia</label><textarea id="gi-id" class="input" rows="2" maxlength="200">' + esc(it.caption.id) + '</textarea></div>' +
      '<div class="field"><label for="gi-en">Keterangan English</label><textarea id="gi-en" class="input" rows="2" maxlength="200">' + esc(it.caption.en) + '</textarea>' +
      '<p class="hint" style="margin-top:6px">Keterangan juga dipakai sebagai teks alternatif untuk pembaca layar.</p></div>' +
      (it.type === 'foto' ? '<div class="field"><label for="gi-credit">Kredit foto <span class="opt">opsional</span></label><input id="gi-credit" class="input" value="' + esc(it.credit || '') + '" placeholder="Tim PECI / WWF-Indonesia"></div>' : '') +
      '<div class="gi-row"><button type="button" class="btn btn-sm" id="gi-left"' + (i === 0 ? ' disabled' : '') + '>' + I('back') + 'Geser ke kiri</button>' +
      '<button type="button" class="btn btn-sm" id="gi-right"' + (i === W.items.length - 1 ? ' disabled' : '') + '>Geser ke kanan' + I('chevr') + '</button></div>' +
      '<div class="gi-row"><button type="button" class="btn btn-sm" id="gi-cover">' + I('image') + 'Jadikan sampul</button>' +
      '<button type="button" class="link-btn gi-del" id="gi-del">' + I('trash') + 'Hapus dari album</button></div></fieldset>',
      function(){ if (!W) return; renderForm(); var o = A.main.querySelector('[data-open="' + id + '"]'); if (o) o.focus(); });
    function q(s){ return body.querySelector(s); }
    q('#gi-id').addEventListener('input', function(e){ it.caption.id = e.target.value; markDirty(); });
    q('#gi-en').addEventListener('input', function(e){ it.caption.en = e.target.value; markDirty(); });
    if (q('#gi-credit')) q('#gi-credit').addEventListener('input', function(e){ it.credit = e.target.value; markDirty(); });
    if (q('#gi-yt')) q('#gi-yt').addEventListener('change', function(e){
      var err = q('#gi-yt-err'), v = e.target.value.trim();
      if (v && !ytId(v)){ err.hidden = false; err.textContent = 'Tautan ini bukan video YouTube.'; e.target.setAttribute('aria-invalid', 'true'); return; }
      err.hidden = true; e.target.removeAttribute('aria-invalid'); it.youtube = v; markDirty();
    });
    var media = q('.gi-focus');
    if (media && !arch) media.addEventListener('click', function(e){
      var r = media.getBoundingClientRect(), x = Math.round((e.clientX - r.left) / r.width * 100), y = Math.round((e.clientY - r.top) / r.height * 100);
      it.pos = x + '% ' + y + '%'; q('.gi-dot').style.left = x + '%'; q('.gi-dot').style.top = y + '%'; markDirty();
    });
    function move(d){ var a = W.items.indexOf(it); W.items.splice(a, 1); W.items.splice(a + d, 0, it); markDirty(); renderForm(); openItem(it.id); }
    q('#gi-left').addEventListener('click', function(){ move(-1); });
    q('#gi-right').addEventListener('click', function(){ move(1); });
    q('#gi-cover').addEventListener('click', function(){ W.cover = it.id; markDirty(); UI.closePanel(); A.toast('Sampul diganti.'); });
    q('#gi-del').addEventListener('click', function(){ UI.closePanel(); removeItem(it.id); });
  }

  /* save / publish */
  function validate(focus){
    var gen = general(W), en = missing(W, 'en'), id = missing(W, 'id'), box = A.main.querySelector('#sp-msg');
    if (!gen.length && !id.length && !en.length){ if (box) box.hidden = true; return true; }
    if (box){
      box.className = 'sp-msg err'; box.hidden = false;
      box.innerHTML = '<p><strong>Belum bisa dipublikasi.</strong></p><ul>' + gen.map(function(g){ return '<li>' + g + '</li>'; }).join('') +
        (id.length ? '<li>Indonesia belum lengkap: ' + id.join(', ') + '.</li>' : '') +
        (en.length ? '<li>English belum lengkap: ' + en.join(', ') + '. <button type="button" class="link-btn" id="go-en">Buka tab English</button></li>' : '') + '</ul>';
      var g = box.querySelector('#go-en'); if (g) g.addEventListener('click', function(){ lang = 'en'; renderForm(); A.main.querySelector('#tab-en').focus(); });
      if (focus) box.focus && box.setAttribute('tabindex', '-1'), box.focus();
    }
    return false;
  }
  function persist(msg, then){
    if (demoFailSave){
      var box = A.main.querySelector('#sp-msg'); box.className = 'sp-msg err'; box.hidden = false;
      box.innerHTML = '<p>Album belum tersimpan karena koneksi terputus. Isian dan foto Anda masih ada di layar. Coba simpan lagi.</p>'; return false;
    }
    if (W.items.some(function(it){ return it.uploading; })){ A.toast('Tunggu unggahan selesai, lalu simpan lagi.'); return false; }
    var wasNew = W.isNew, live = W.status === 'published';
    var copy = JSON.parse(JSON.stringify(W)); delete copy.isNew;
    copy.items = copy.items.filter(function(it){ return !it.failed; });
    if (live && !then) copy.pending = true;
    copy.updatedAt = Date.now(); copy.sample = false;
    var i = db.albums.indexOf(find(W.id)); if (i > -1) db.albums[i] = copy; else db.albums.unshift(copy);
    save(); W = JSON.parse(JSON.stringify(copy)); dirty = false;
    if (then) then(); else A.toast(msg);
    if (wasNew){ history.replaceState(null, '', '#/gallery/' + encodeURIComponent(W.id)); A.syncHash(); }
    form(W.id); return true;
  }
  function publish(){
    tried = true;
    if (!validate(true)) return;
    var live = W.status === 'published';
    UI.modal({title:(live ? 'Publish ulang ' : 'Publish ') + named(W) + '?', body:'<p>Album tampil di halaman Galeri' + (W.home ? ' dan section Dokumentasi di Home' : '') + ', dalam bahasa Indonesia dan English. ' +
      counts(W) + '. Donor yang login bisa mengunduh fotonya.</p>',
      actions:[{label:'Batal'}, {label:live ? 'Publish ulang' : 'Publish', kind:'primary', onClick:function(){
        W.status = 'published'; W.pending = false;
        persist('', function(){ A.toast(live ? 'Album dipublikasi ulang.' : 'Album dipublikasi.'); });
      }}]});
  }

  /* ---------- PREVIEW ---------- */
  var pv = {lang:'id', aud:'public'};
  function preview(id){
    var a = (W && W.id === id) ? W : find(id);
    if (!a) return notFound();
    A.setCrumbs(['Publikasi', 'Gallery', short(titleOf(a), 40), 'Preview']);
    document.title = 'Preview \u00b7 ' + short(titleOf(a), 40) + ' \u00b7 PECI Admin';
    var l = pv.lang, title = a.title[l], desc = a.desc[l], ok = a.items.filter(function(it){ return !it.failed && !it.uploading; });
    var h = '<div class="pv"><div class="pv-bar"><strong>Preview, belum tayang</strong><span class="pv-sub">' + (dirty && W === a ? 'Termasuk perubahan yang belum disimpan.' : a.status === 'published' ? 'Sama dengan versi yang tayang.' : 'Album ini belum tayang.') + '</span>' +
      '<div class="pv-seg" role="group" aria-label="Bahasa">' + [['id', 'Indonesia'], ['en', 'English']].map(function(o){ return '<button type="button" data-pl="' + o[0] + '" aria-pressed="' + (l === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<div class="pv-seg" role="group" aria-label="Dilihat sebagai">' + [['public', 'Public'], ['donor', 'Donor']].map(function(o){ return '<button type="button" data-pa="' + o[0] + '" aria-pressed="' + (pv.aud === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<a class="btn btn-sm" href="#/gallery/' + encodeURIComponent(a.id) + '">' + I('back') + 'Kembali ke form</a></div>' +
      '<div class="gpv" lang="' + l + '"><div class="gpv-in"><p class="gpv-k">' + esc(catName(a.cat)) + (a.label && labelName(a.cat, a.label) ? ' \u00b7 ' + esc(labelName(a.cat, a.label)) : '') + ' \u00b7 ' + fmtDate(a.date) + ' \u00b7 ' + counts(a) + '</p>' +
      '<h1 class="gpv-t">' + (title ? esc(title) : '<span class="cmp-empty">' + (l === 'en' ? 'Judul English belum diisi' : 'Judul belum diisi') + '</span>') + '</h1>' +
      (desc ? '<p class="gpv-d">' + esc(desc) + '</p>' : '') +
      (ok.length ? '<ul class="gpv-grid">' + ok.map(function(it){
        var t = thumbOf(it), cap = it.caption[l];
        return '<li><div class="gpv-m">' + (t ? '<img src="' + esc(t) + '" alt="' + esc(cap || '') + '" style="object-position:' + esc(it.pos || '50% 50%') + '">' : '') +
          (it.type === 'video' ? '<span class="gx-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>' + (!ytId(it.youtube) ? '<span class="gpv-nolink">Tautan YouTube belum diisi</span>' : '') : '') +
          (it.type === 'foto' && pv.aud === 'donor' ? '<span class="gpv-dl">' + I('download') + (l === 'en' ? 'Download' : 'Unduh') + '</span>' : '') + '</div>' +
          '<p>' + (cap ? esc(cap) : '<span class="cmp-empty">' + (l === 'en' ? 'No caption yet' : 'Keterangan kosong') + '</span>') + (it.credit ? ' <span class="gpv-cr">\u00a9 ' + esc(it.credit) + '</span>' : '') + '</p></li>';
      }).join('') + '</ul>' : '<p class="gpv-d">Album masih kosong.</p>') + '</div></div></div>';
    A.main.innerHTML = h;
    A.main.querySelectorAll('[data-pl]').forEach(function(b){ b.addEventListener('click', function(){ pv.lang = b.dataset.pl; preview(id); A.main.querySelector('[data-pl="' + pv.lang + '"]').focus(); }); });
    A.main.querySelectorAll('[data-pa]').forEach(function(b){ b.addEventListener('click', function(){ pv.aud = b.dataset.pa; preview(id); A.main.querySelector('[data-pa="' + pv.aud + '"]').focus(); }); });
  }

  /* ---------- KATEGORI & LABEL: shared with Berita (taxonomy.js) ---------- */
  function openCats(){ TAX.open(A, function(){ if (location.hash === '#/gallery') renderList('#gl-cats'); }); }
  TAX.register({noun:'album',
    count:function(cid, lid){ if (!db) load(); return db.albums.filter(function(a){ return a.cat === cid && (lid == null || a.label === lid); }).length; },
    move:function(cid, lid, toC, toL){ if (!db) load(); db.albums.forEach(function(a){ if (a.cat === cid && (lid == null || a.label === lid)){ a.cat = toC; a.label = toL; touch(a); } }); save(); }});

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
    allows: function(t){ return W && (t === '#/gallery/' + encodeURIComponent(W.id) + '/preview' || t === '#/gallery/' + encodeURIComponent(W.id) || (W.isNew && t === '#/gallery/baru')); },
    ask: function(proceed){
      UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pada ' + named(W) + ' belum disimpan dan akan hilang, termasuk foto yang baru diunggah.</p>',
        actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tinggalkan', onClick:function(){ dirty = false; W = null; proceed(); }}]});
    }
  };
  document.addEventListener('keydown', function(e){
    if (!/^#\/gallery/.test(location.hash) || document.getElementById('ui-modal') || document.getElementById('ui-panel')) return;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ var s = document.getElementById('a-save'); if (s){ e.preventDefault(); s.click(); } return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/' && document.getElementById('gl-q')){ e.preventDefault(); document.getElementById('gl-q').focus(); }
    else if ((e.key === 'n' || e.key === 'N') && document.getElementById('gl-q')){ e.preventDefault(); location.hash = '#/gallery/baru'; }
  });
  window.addEventListener('beforeunload', function(e){ if (W && dirty && /^#\/gallery/.test(location.hash)){ e.preventDefault(); e.returnValue = ''; } });
  return {render:render, guard:guard};
})();
