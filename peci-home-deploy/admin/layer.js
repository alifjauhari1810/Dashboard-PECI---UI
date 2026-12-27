/* Layer Peta (layout L1): list of layers -> detail page with tabs Data / Popup / Gaya / Tayang, live map preview, status panel.
   DRD tab 06 Geospatial: GS-001..016, GV-001.., GIS-001..008; DD-009/010/019/020/021/026 still pending.
   Two maps only (user decision, DRD not updated): Peta Wilayah Kerja (Home) and Peta Interaktif (own page peta-interaktif.html, under Topik).
   Seed: two real files from the website (assets/js/desa-data.js, hutan-data.js) + six DRD candidate layers without a file.
   Preview is drawn as SVG from the GeoJSON (no basemap). SHP ZIP requires server processing; the prototype validates GeoJSON only. */
window.PECI_LAYER = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-layer-v2', FEAT = 'layer-peta', MOD = 'Layer Peta', MAXB = 25 * 1048576;
  var MAPS = [['wk', 'Peta Wilayah Kerja', 'Home'], ['pi', 'Peta Interaktif', 'Peta Interaktif']];
  var PALETTE = ['#007932', '#3E9B4F', '#9CCB5B', '#0B5A2E', '#9A681C', '#00728F', '#812990', '#8A1F1F', '#444444', '#C9C6BC'];
  var ACC = {public:'Public', internal:'Internal'};
  var A, db, F = {tab:'all', q:'', map:'', acc:''}, listState = 'normal', demoFail = false;
  var W = null, cur = null, tab = 'data', imp = null, sel = null, UP = {};

  /* ---------- data ---------- */
  const seed=window.seedLayers;

  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.items){ db = seed(); try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (x){} }  db.items.forEach(x=>{
    if(x.access!=='public')x.access='internal';
    x.topic ||= PeciGIS.topic(x.id); x.order ??= 10; x.area ??= null;
  }); }
  function save(){ const latest=JSON.parse(localStorage.getItem(KEY)||'null');
    if(latest && (latest.rev||0)!==(db.rev||0)){A.toast('Data berubah di tab lain. Muat ulang dan tinjau kembali.');return false;}
    if (demoFail){ A.toast('Belum tersimpan karena koneksi terputus. Peta di website tidak berubah; coba lagi.'); return false; } try { localStorage.setItem(KEY, JSON.stringify({...db,rev:(db.rev||0)+1}));db.rev=(db.rev||0)+1;return true; } catch (e){ A.toast('Belum tersimpan. Penyimpanan penuh.'); return false; } }
  function find(id){ return db.items.filter(function(x){ return x.id === id; })[0]; }
  function canEdit(){ var l = A.level ? A.level(FEAT) : 'publish'; return l === 'publish' || l === 'edit'; }
  function canPublish(){ return !A.level || A.level(FEAT) === 'publish'; }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function ini(n){ n = String(n || '?').replace(/^Contoh\s+/i, ''); var w = n.split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  function log(action, x, ch){ if (window.PECI_LOG) PECI_LOG.add({action:action, module:MOD, target:x.name.id, changes:ch || [], result:'Berhasil'}); }
  function fmtN(n){ return typeof n === 'number' ? n.toLocaleString('id-ID', {maximumFractionDigits:2}) : (n == null || n === '' ? '\u2013' : String(n)); }
  function kb(b){ return b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function andList(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1]; }
  function places(x){ return MAPS.filter(function(m){ return x.place[m[0]].on; }); }

  /* geometry source: website files are loaded on demand; uploads live in memory (+ localStorage when it fits) */
  var GEO_SRC = {desa:['../assets/js/desa-data.js', 'DESA_GEOJSON'], hutan:['../assets/js/hutan-data.js', 'HUTAN_GEOJSON']};
  function geoOf(file){ if (!file) return null; if (GEO_SRC[file.src]) return window[GEO_SRC[file.src][1]] || null;
    if (UP[file.src]) return UP[file.src]; try { var g = JSON.parse(localStorage.getItem('peci-admin-geo-' + file.src)); if (g) UP[file.src] = g; return g; } catch (e){ return null; } }
  function ensureGeo(cb){ var need = Object.keys(GEO_SRC).filter(function(k){ return !window[GEO_SRC[k][1]]; }), left = need.length; if (!left) return cb(true);
    need.forEach(function(k){ var s = document.createElement('script'); s.src = GEO_SRC[k][0]; s.onload = function(){ if (!--left) cb(true); }; s.onerror = function(){ if (!--left) cb(false); }; document.head.appendChild(s); }); }

  /* ---------- SVG preview ---------- */
  function walk(c, fn){ if (typeof c[0] === 'number') fn(c); else c.forEach(function(x){ walk(x, fn); }); }
  function colorOf(st, props){ if (st.mode === 'cat'){ var c = st.cats.filter(function(z){ return String(props[st.attr]) === String(z.v); })[0]; return c ? c.color : '#B8B8B8'; } return st.fill; }
  function svgMap(geo, st, hiIdx){
    if (!geo || !geo.features || !geo.features.length) return '<div class="lyr-nomap">' + I('image') + '<span>Belum ada file. Unggah GeoJSON untuk melihat pratinjau.</span></div>';
    var b = [180, 90, -180, -90];
    geo.features.forEach(function(f){ if (f.geometry) walk(f.geometry.coordinates, function(p){ b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; }); });
    var Wd = 800, Ht = 460, pad = 24, k = Math.cos((b[1] + b[3]) / 2 * Math.PI / 180), w = (b[2] - b[0]) * k || 1e-6, h = (b[3] - b[1]) || 1e-6;
    var s = Math.min((Wd - pad * 2) / w, (Ht - pad * 2) / h), ox = (Wd - w * s) / 2, oy = (Ht - h * s) / 2;
    function P(p){ return ((p[0] - b[0]) * k * s + ox).toFixed(1) + ' ' + ((b[3] - p[1]) * s + oy).toFixed(1); }
    function ring(r){ return 'M' + r.map(P).join('L') + 'Z'; }
    var out = '';
    geo.features.forEach(function(f, i){
      var g = f.geometry; if (!g) return; var col = colorOf(st, f.properties || {}), hi = i === hiIdx;
      var attr = ' data-i="' + i + '" fill="' + col + '" fill-opacity="' + st.opacity + '" stroke="' + (hi ? '#1A1A1A' : st.line) + '" stroke-width="' + (hi ? st.width + 1.5 : st.width) + '"';
      if (g.type === 'Polygon') out += '<path' + attr + ' d="' + g.coordinates.map(ring).join('') + '"/>';
      else if (g.type === 'MultiPolygon') out += '<path' + attr + ' d="' + g.coordinates.map(function(pl){ return pl.map(ring).join(''); }).join('') + '"/>';
      else if (g.type === 'Point' || g.type === 'MultiPoint') (g.type === 'Point' ? [g.coordinates] : g.coordinates).forEach(function(p){ var xy = P(p).split(' '); if(st.icon==='diamond')out+='<path'+attr+' transform="translate('+xy.join(' ')+')" d="M0 -8L8 0L0 8L-8 0Z"/>';else out += '<circle' + attr + ' cx="' + xy[0] + '" cy="' + xy[1] + '" r="6" fill-opacity="1"/>'; });
    });
    return '<svg class="lyr-svg" viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img" aria-label="Pratinjau bentuk layer, tanpa peta dasar" preserveAspectRatio="xMidYMid meet">' + out + '</svg>';
  }
  function legend(st, lang){ if (st.mode !== 'cat' || !st.cats.length) return '';
    return '<ul class="lyr-legend">' + st.cats.map(function(c){ return '<li><i style="background:' + c.color + '"></i>' + esc(c.label[lang] || c.label.id || c.v) + '</li>'; }).join('') + '</ul>'; }
  function popupHtml(x, props, lang){
    var rows = x.attrs.filter(function(a){ return a.show && a.k !== x.titleAttr; });
    return '<div class="lyr-pop"><strong>' + esc(x.titleAttr ? fmtN(props[x.titleAttr]) : x.name[lang] || x.name.id) + '</strong>' +
      (rows.length ? '<dl>' + rows.map(function(a){ return '<dt>' + esc(a.label[lang] || a.label.id || a.k) + '</dt><dd>' + esc(fmtN(props[a.k])) + '</dd>'; }).join('') + '</dl>' : '<p class="row-meta">Belum ada atribut yang ditampilkan.</p>') + '</div>';
  }

  /* ---------- routing ---------- */
  function render(sub, helpers){
    A = helpers; load(); imp = null; sel = null;
    var tok = A.token(), id = sub ? sub.split('/')[0] : '';
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true" aria-label="Memuat"><div class="skel" style="width:220px;height:32px"></div><div class="skel" style="height:420px;margin-top:36px;border-radius:8px"></div></div>';
    ensureGeo(function(ok){ if (tok !== A.current()) return;
      if (!id){ W = null; cur = null; A.setCrumbs(['Data & peta', MOD]); document.title = MOD + ' \u00b7 PECI Admin'; return drawList(); }
      var x = id === 'baru' ? null : find(id);
      if (id !== 'baru' && !x){ A.setCrumbs(['Data & peta', MOD, 'Tidak ditemukan']); A.main.innerHTML = '<div class="page"><section class="empty"><h2>Layer tidak ditemukan</h2><p>Layer ini mungkin sudah dihapus.</p><a class="btn" href="#/layer-peta">Kembali ke daftar layer</a></section></div>'; return; }
      cur = x; W = x ? clone(x) : {id:null, gis:'', name:{id:'', en:''}, file:null, source:'', attrs:[], titleAttr:'', style:{mode:'single', fill:'#3E9B4F', opacity:.45, line:'#1A1A1A', width:1, attr:'', cats:[]},
        place:{wk:{on:false, visible:true}, pi:{on:false, visible:true}}, access:'internal',topic:'habitat',order:10,area:null, status:'draft', note:''};
      W._dirty = false; W._lang = 'id'; tab = x && x.file ? 'data' : 'data'; W.area ||= PeciGIS.area(geoOf(W.file));W.approved=!!W.approved||!!(W.sample&&W.status==='published');
      A.setCrumbs(['Data & peta', MOD, x ? x.name.id : 'Layer baru']); document.title = (x ? x.name.id : 'Layer baru') + ' \u00b7 PECI Admin';
      if (!ok) A.toast('Sebagian file peta contoh gagal dimuat. Pratinjau mungkin kosong.');
      drawDetail();
    });
  }

  /* ---------- list ---------- */
  function drawList(focusSel){
    var ed = canEdit();
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">' + MOD + '</h1>' +
      '<p class="page-desc">File GeoJSON atau SHP ZIP per layer, lalu atur popup, warna, akses, dan peta tempat layer tampil.</p></div>' +
      (ed ? '<a class="btn btn-primary" href="#/layer-peta/baru" data-tt="Tambah layer">' + I('plus') + 'Tambah layer</a>' : '') + '</div>';
    if (listState === 'gagal'){ A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Daftar layer belum bisa dimuat</h2><p>Koneksi ke server terputus. Peta di website tetap tampil seperti terakhir. Coba muat ulang.</p><button type="button" class="btn" id="ly-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bindList(); }
    var all = listState === 'kosong' ? [] : db.items;
    if (!all.length){ A.main.innerHTML = h + '<section class="empty"><h2>Belum ada layer peta</h2><p>Peta Wilayah Kerja dan Peta Interaktif hanya menampilkan peta dasar sampai ada layer yang tayang.</p>' + (ed ? '<a class="btn btn-primary" href="#/layer-peta/baru">' + I('plus') + 'Tambah layer</a>' : '') + '</section>' + demoBar() + '</div>'; return bindList(); }
    var c = {all:0, published:0, draft:0, archived:0}; all.forEach(function(x){ c[x.status]++; if (x.status !== 'archived') c.all++; });
    var q = F.q.trim().toLowerCase();
    var rows = all.filter(function(x){
      return (F.tab === 'all' ? x.status !== 'archived' : x.status === F.tab) && (!q || (x.name.id + ' ' + x.name.en + ' ' + (x.file ? x.file.name : '')).toLowerCase().indexOf(q) > -1) &&
        (!F.map || (F.map === 'none' ? !places(x).length : x.place[F.map].on)) && (!F.acc || x.access === F.acc);
    });
    function chip(id, label, val, opts){
      return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '"><option value="">' + label + '</option>' +
        opts.map(function(o){ return '<option value="' + o[0] + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
        I('chev', 'ic chip-chev') + (val ? '<button type="button" class="chip-x" data-clear="' + id + '" aria-label="Hapus filter ' + label + '">' + I('x') + '</button>' : '') + '</span>';
    }
    h += '<section class="lp" aria-label="Daftar layer"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Status">' +
      [['all', 'Aktif', c.all], ['published', 'Published', c.published], ['draft', 'Draft', c.draft], ['archived', 'Archived', c.archived]].map(function(t){
        return '<button type="button" class="tab" data-tab="' + t[0] + '" aria-pressed="' + (F.tab === t[0]) + '">' + t[1] + ' <span class="tab-n">' + t[2] + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters"><label class="sr-only" for="ly-q">Cari layer</label><span class="search">' + I('search') + '<input id="ly-q" class="input input-search" type="search" placeholder="Cari layer atau file" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      chip('ly-map', 'Peta', F.map, [['wk', 'Wilayah Kerja'], ['pi', 'Interaktif'], ['none', 'Belum dipasang']]) + chip('ly-acc', 'Akses', F.acc, [['public', 'Public'], ['internal', 'Internal']]) +
      (F.q || F.map || F.acc ? '<button type="button" class="link-btn" id="ly-reset">Reset</button>' : '') + '</div></div>';
    if (!rows.length){
      h += '<div class="lp-empty">' + (F.q || F.map || F.acc ? '<h2>Tidak ada layer yang cocok</h2><p>Coba kata kunci lain atau longgarkan filter.</p><button type="button" class="btn btn-sm" id="ly-reset2">Reset filter</button>' :
        F.tab === 'archived' ? '<h2>Tidak ada layer di arsip</h2><p>Layer yang diarsipkan hilang dari peta dan bisa dipulihkan dari sini.</p>' : '<h2>Belum ada layer ' + (F.tab === 'draft' ? 'draft' : 'tayang') + '</h2><p>Buka tab Aktif untuk melihat semua layer.</p>') + '</div></section>';
    } else {
      h += '<table class="table lyr-table"><caption class="sr-only">Daftar layer peta</caption><thead><tr><th scope="col">Layer</th><th scope="col" class="lyr-c-map">Tampil di</th><th scope="col" class="lyr-c-acc">Akses</th>' +
        '<th scope="col" class="kg-c-st">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(x){
        var pl = x.access==='internal'?[]:places(x);
        h += '<tr data-id="' + x.id + '"><td class="col-title"><a class="row-link" href="#/layer-peta/' + x.id + '">' + esc(x.name.id) + '</a>' +
          '<span class="row-meta">' + (x.file ? fmtN(x.file.features) + ' fitur \u00b7 ' + esc(x.file.geom) + ' \u00b7 ' + esc(x.file.name) : '<span class="tx-warn">Belum ada file</span>' + (x.gis ? ' \u00b7 ' + x.gis : '')) + '</span></td>' +
          '<td>' + (pl.length ? '<span class="lyr-maps">' + pl.map(function(m){ return '<span class="lyr-map">' + I(m[0] === 'wk' ? 'home' : 'globe') + m[1].replace('Peta ', '') + (x.place[m[0]].visible ? '' : '<span class="row-meta" data-tt="Pengunjung menyalakannya dari daftar layer">\u00b7 tersembunyi</span>') + '</span>'; }).join('') + '</span>' : '<span class="nil">Belum dipasang</span>') + '</td>' +
          '<td>' + UI.accTag(x.access, ACC[x.access]) + '</td><td>' + UI.statusBadge(x.status) + '</td>' +
          '<td class="col-when"><span class="who"><span class="av" aria-hidden="true">' + ini(x.by) + '</span><span>' + esc(x.by) + '<span class="row-meta">' + UI.when(x.at) + '</span></span></span></td>' +
          '<td class="col-menu"><div class="row-actions"><a class="icon-btn row-quick" href="#/layer-peta/' + x.id + '" data-tt="Buka" aria-label="Buka ' + esc(x.name.id) + '">' + I('edit') + '</a>' +
          (ed ? '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(x.name.id) + '">' + I('more', 'ic') + '</button>' : '') + '</div></td></tr>';
      });
      h += '</tbody></table></section>';
      if (all.some(function(x){ return x.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Desa dampingan dan kawasan hutan memakai file yang tayang di Home saat ini. Layer lain diambil dari daftar kandidat di DRD dan belum punya file.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>'; bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el){ el.focus(); if (el.type === 'search') el.setSelectionRange(el.value.length, el.value.length); } }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="ly-state"><span class="tag-demo">Demo</span> State</label><select id="ly-state">' +
      [['normal', 'Normal'], ['kosong', 'Belum ada layer'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="ly-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="ly-seed">Kembalikan data contoh</button></div>';
  }
  function bindList(){
    var m = A.main;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#ly-retry', 'click', function(){ listState = 'normal'; render('', A); });
    on('#ly-state', 'change', function(e){ listState = e.target.value; drawList('#ly-state'); });
    on('#ly-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#ly-seed', 'click', function(){ db = seed(); localStorage.setItem(KEY, JSON.stringify(db)); drawList(); A.toast('Data contoh dikembalikan.'); });
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.tab = b.dataset.tab; drawList('.tab[data-tab="' + F.tab + '"]'); }); });
    on('#ly-q', 'input', function(e){ F.q = e.target.value; drawList('#ly-q'); });
    on('#ly-map', 'change', function(e){ F.map = e.target.value; drawList('#ly-map'); });
    on('#ly-acc', 'change', function(e){ F.acc = e.target.value; drawList('#ly-acc'); });
    m.querySelectorAll('[data-clear]').forEach(function(x){ x.addEventListener('click', function(){ if (x.dataset.clear === 'ly-map') F.map = ''; else F.acc = ''; drawList('#ly-q'); }); });
    function reset(){ F.q = ''; F.map = ''; F.acc = ''; drawList('#ly-q'); } on('#ly-reset', 'click', reset); on('#ly-reset2', 'click', reset);
    m.querySelectorAll('.lyr-table tbody tr').forEach(function(tr){ tr.addEventListener('click', function(ev){ if (ev.target.closest('a,button')) return; location.hash = '#/layer-peta/' + tr.dataset.id; }); });
    m.querySelectorAll('.row-more').forEach(function(btn){ btn.addEventListener('click', function(ev){
      ev.stopPropagation(); var x = find(btn.closest('tr').dataset.id), it = [{label:'Buka', icon:'edit', onClick:function(){ location.hash = '#/layer-peta/' + x.id; }}];
      if (x.status === 'archived'){ it.push({label:'Pulihkan ke draft', icon:'restore', onClick:function(){ restore(x); }}); it.push({sep:true}); it.push({label:'Hapus', icon:'trash', onClick:function(){ remove(x); }}); }
      else { if (x.status === 'published' && canPublish()) it.push({label:'Jadikan draft', icon:'undo', onClick:function(){ unpublish(x); }}); it.push({sep:true}); it.push({label:'Arsipkan', icon:'archive', onClick:function(){ archive(x); }}); }
      UI.rowMenu(btn, it);
    }); });
  }

  /* ---------- risky actions ---------- */
  function where(x){ var pl = x.access==='internal'?[]:places(x); return pl.length ? pl.map(function(m){ return m[1]; }).join(' dan ') : 'peta mana pun'; }
  function setStatus(x, to, verb){ var from = x.status; x.status = to; x.at = Date.now(); x.by = PECI.accounts.current()?.name||'Admin'; if (!save()){ x.status = from; return false; } log(verb, x, [['Status', from, to]]); return true; }
  function after(x, t){ if (W && cur === x){ W = clone(x); W._dirty = false; W._lang = 'id'; drawDetail(); } else if (!find(x.id) && W){ location.hash = '#/layer-peta'; } else drawList(); A.toast(t); }
  function archive(x){ UI.modal({title:'Arsipkan \u201c' + esc(x.name.id) + '\u201d?', body:'<p>' + (x.status === 'published' ? 'Layer hilang dari ' + where(x) + '. ' : '') + 'File dan pengaturannya tetap tersimpan.</p><p class="hint">Bisa dipulihkan dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan \u201c' + x.name.id + '\u201d', kind:'primary', onClick:function(){ if (setStatus(x, 'archived', 'Mengarsipkan')) after(x, x.name.id + ' diarsipkan.'); }}]}); }
  function unpublish(x){ UI.modal({title:'Jadikan \u201c' + esc(x.name.id) + '\u201d draft?', body:'<p>Layer hilang dari ' + where(x) + ' sampai dipublikasikan lagi.</p>',
      actions:[{label:'Batal'}, {label:'Jadikan draft', kind:'primary', onClick:function(){ if (setStatus(x, 'draft', 'Menjadikan draft')) after(x, x.name.id + ' dijadikan draft.'); }}]}); }
  function restore(x){ if (setStatus(x, 'draft', 'Memulihkan')) after(x, x.name.id + ' dipulihkan sebagai draft.'); }
  function remove(x){ UI.modal({title:'Hapus \u201c' + esc(x.name.id) + '\u201d permanen?', body:'<p>File' + (x.file ? ' ' + esc(x.file.name) : '') + ' dan semua pengaturan popup, warna, dan penempatan dihapus. Tidak bisa dipulihkan.</p>',
      actions:[{label:'Batal'}, {label:'Hapus \u201c' + x.name.id + '\u201d', kind:'danger', onClick:function(){ var i = db.items.indexOf(x); db.items.splice(i, 1); if (!save()){ db.items.splice(i, 0, x); return; } log('Menghapus', x); after(x, x.name.id + ' dihapus.'); }}]}); }

  /* ---------- detail ---------- */
  function problems(x){ var p = [];
    if (!x.name.id.trim()) p.push(['data', 'nama layer']); if (!x.name.en.trim()) p.push(['data', 'nama English']);
    if (x.file && !geoOf(x.file))p.push(['data','berkas yang dapat dibaca']); if (!x.file) p.push(['data', 'file']); else if (x.access==='public' && !x.titleAttr) p.push(['popup', 'judul popup']);
    if (x.style.mode === 'cat' && !x.style.attr) p.push(['gaya', 'atribut warna']);
    if (x.style.mode === 'cat' && x.style.cats.some(function(c){ return !c.label.en.trim(); })) p.push(['gaya', 'legenda English']);
    if(!Number.isInteger(x.order)||x.order<1)p.push(['data','urutan layer']);
    if(x.access==='public'){
      if(PeciGIS.sensitive(x.titleAttr)||x.attrs.some(a=>a.show&&PeciGIS.sensitive(a.k)))p.push(['popup','hapus atribut sensitif']);
      if(!x.approved)p.push(['tayang','konfirmasi kelayakan publik']);
      if(!places(x).length)p.push(['tayang','penempatan peta']);
      if(x.attrs.some(a=>a.show&&(!a.label.en.trim()||!a.label.id.trim())))p.push(['popup','label dua bahasa']);
      if(x.style.mode==='cat'&&!x.attrs.some(a=>a.k===x.style.attr&&(a.show||a.k===x.titleAttr)))p.push(['popup','atribut kategori publik']);
    }
    return p;}
  function drawDetail(focusSel){
    var x = W, ed = canEdit(), arch = x.status === 'archived', live = x.status === 'published', prob = problems(x), geo = geoOf(x.file), lang = x._lang || 'id';
    var TABS = [['data', 'Data'], ['popup', 'Popup'], ['gaya', 'Gaya'], ['tayang', 'Tayang']];
    var h = '<div class="page page-wide lyr-page"><a class="back-link" href="#/layer-peta">' + I('back') + 'Layer Peta</a>' +
      '<div class="form-grid"><div class="form-main"><h1 class="page-title" tabindex="-1">' + esc(x.name.id || 'Layer baru') + '</h1>' +
      '<p class="page-desc">' + (x.file ? fmtN(x.file.features) + ' fitur \u00b7 ' + esc(x.file.geom) + (x.source ? ' \u00b7 Sumber: ' + esc(x.source) : '') : 'Belum ada file') + '</p>' +
      (ed ? '' : '<p class="nopub">' + I('lock', 'ic') + 'Anda hanya bisa melihat. Mengubah layer perlu izin Edit.</p>') +
      '<div class="lyr-tabs" role="tablist" aria-label="Pengaturan layer">' + TABS.map(function(t){ var n = prob.filter(function(p){ return p[0] === t[0]; }).length;
        return '<button type="button" role="tab" id="lt-' + t[0] + '" aria-selected="' + (tab === t[0]) + '" aria-controls="lp-' + t[0] + '" data-t="' + t[0] + '">' + t[1] + (n ? ' <span class="kg-miss">' + n + '</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="lyr-work"><div class="lyr-pane" role="tabpanel" id="lp-' + tab + '" aria-labelledby="lt-' + tab + '"><fieldset class="lyr-fs"' + (ed && !arch ? '' : ' disabled') + '>' + pane(tab, x, geo) + '</fieldset></div>' +
      '<div class="lyr-prev"><div class="lyr-prev-h"><span>Pratinjau</span><div class="pv-seg kg-lang" role="group" aria-label="Bahasa pratinjau">' + [['id', 'ID'], ['en', 'EN']].map(function(l){ return '<button type="button" data-pl="' + l[0] + '" aria-pressed="' + (lang === l[0]) + '">' + l[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="lyr-canvas">' + (imp && imp.geo ? svgMap(imp.geo, x.style, -1) : svgMap(geo, x.style, sel ? sel.i : -1)) + (sel && geo && !imp ? popupHtml(x, geo.features[sel.i].properties || {}, lang) : '') + '</div>' +
      legend(x.style, lang) + '<p class="hint lyr-prev-note">' + (imp && imp.geo ? 'Menampilkan file baru yang belum dipasang.' : geo ? 'Klik bentuk untuk melihat popup. Pratinjau bentuk saja, tanpa peta dasar.' : '') + '</p></div></div></div>' +
      statusPanel(x, prob, live, arch, ed) + '</div></div>';
    A.main.innerHTML = h; bindDetail();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function statusPanel(x, prob, live, arch, ed){
    function prop(ic, k, v){ return '<div class="pr"><span class="pr-k">' + I(ic) + k + '</span><div class="pr-v"><span class="pr-txt">' + v + '</span></div></div>'; }
    var pl = x.access==='internal'?[]:places(x);
    return '<aside class="status-panel" aria-label="Status layer"><div class="sp-sec sp-head2">' + UI.statusBadge(x.status) +
      '<p class="sp-v">' + (live ? (cur?.pub||cur||x).access==='internal'?'Hanya tersedia di dashboard.':'Tayang di '+where(cur?.pub||cur||x)+'.' : arch ? 'Diarsipkan. Tidak tampil di peta.' : 'Belum tampil di peta.') + '</p>' +
      (live && (x._dirty||x.pending) ? '<p class="sp-note">Perubahan belum tayang.</p>' : '') +
      (ed && !arch ? '<div class="sp-actions">' + (canPublish() ? '<button type="button" class="btn btn-primary" id="ly-pub">' + I('send') + (live ? 'Tayangkan perubahan' : 'Publish') + '</button>' : '') +
        ('<button type="button" class="btn" id="ly-save">' + I('save') + 'Simpan draf</button>') + '</div>' : '') +
      (arch && ed ? '<div class="sp-actions"><button type="button" class="btn btn-primary" id="ly-restore">' + I('restore') + 'Pulihkan ke draft</button></div>' : '') +
      (prob.length && !arch ? '<p class="sp-note lyr-need">Sebelum Publish: ' + prob.map(function(p){ return '<button type="button" class="link-btn" data-go="' + p[0] + '">' + p[1] + '</button>'; }).join(', ') + '.</p>' : '') +
      (!canPublish() && ed ? '<p class="hint">Anda bisa menyimpan draft. Publish perlu izin Publish.</p>' : '') +
      '<div class="sp-msg" id="ly-msg" role="alert" hidden></div></div>' +
      '<div class="sp-sec sp-props">' + prop('globe', 'Akses', UI.accTag(x.access, ACC[x.access])) +
      prop('home', 'Tampil di', pl.length ? pl.map(function(m){ return m[1].replace('Peta ', ''); }).join(', ') : '<span class="nil">Belum dipasang</span>') +
      prop('doc', 'File', x.file ? esc(x.file.name) : '<span class="nil">\u2013</span>') +
      prop('clock', 'Diubah', x.id ? esc(x.by || '') + ' \u00b7 ' + UI.when(x.at) : 'Belum disimpan') + '</div>' +
      (ed && x.id ? '<div class="sp-more">' + (arch ? '<button type="button" class="link-btn" id="ly-del">' + I('trash') + 'Hapus permanen</button>' :
        (live && canPublish() ? '<button type="button" class="link-btn" id="ly-unpub">' + I('undo') + 'Jadikan draft</button>' : '') + '<button type="button" class="link-btn" id="ly-arch">' + I('archive') + 'Arsipkan</button>') + '</div>' : '') +
      '<div class="rk-demo sp-demo"><span class="tag-demo">Demo</span><label><input type="checkbox" id="ly-fail2"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label></div></aside>';
  }

  /* panes */
  function pane(t, x, geo){
    if (t === 'data') return paneData(x, geo);
    if (t === 'popup') return panePopup(x, geo);
    if (t === 'gaya') return paneStyle(x, geo);
    return panePlace(x);
  }
  function paneData(x){
    var h = '<div class="sp-props lyr-props">' +
      '<div class="pr"><label class="pr-k" for="ly-nid">' + I('edit') + 'Nama layer</label><div class="pr-v"><input id="ly-nid" class="pr-in" maxlength="60" value="' + esc(x.name.id) + '" placeholder="Misal: Tutupan hutan"></div></div>' +
      '<div class="pr"><label class="pr-k" for="ly-nen">' + I('globe') + 'Nama English</label><div class="pr-v"><input id="ly-nen" class="pr-in" maxlength="60" value="' + esc(x.name.en) + '" placeholder="Forest cover"></div></div>' +
      '<div class="pr"><label class="pr-k" for="ly-src">' + I('doc') + 'Sumber data</label><div class="pr-v"><input id="ly-src" class="pr-in" maxlength="120" value="' + esc(x.source) + '" placeholder="Misal: SIGAP Kemenhut 2026"></div></div></div>' +
      (x.note ? '<p class="hint lyr-note">' + I('lock', 'ic') + esc(x.note) + '</p>' : '');
    h += '<h2 class="lyr-h2">File</h2>';
    if (x.file && !imp) h += '<div class="kx-file"><span class="kx-fmt">' + (/zip$/i.test(x.file.name) ? 'ZIP' : 'JSON') + '</span><div class="kx-file-b"><strong>' + esc(x.file.name) + '</strong>' +
      '<span class="row-meta">' + kb(x.file.size) + ' \u00b7 ' + fmtN(x.file.features) + ' fitur \u00b7 ' + esc(x.file.geom) + ' \u00b7 CRS ' + esc(x.file.crs) + ' \u00b7 diunggah ' + esc(x.file.by) + ', ' + UI.when(x.file.at) + '</span></div>' +
      '<button type="button" class="btn btn-sm" id="ly-replace">' + I('upload') + 'Ganti file</button></div>';
    if (!x.file || imp) h += importer(x);
    h+='<div class="sp-props lyr-props"><label class="field">Topik<select class="input" id="ly-topic">'+Object.entries(PeciGIS.topics).map(([k,n])=>'<option value="'+k+'" '+(x.topic===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
       '<label class="field">Urutan layer<input class="input" type="number" min="1" step="1" id="ly-order" value="'+x.order+'"></label></div>';
    if(x.area){
      h+='<h2 class="lyr-h2">Luas layer</h2><p>Dari berkas · '+PeciGIS.display({calculated:x.area.file})+'<br>Perhitungan demo · '+PeciGIS.display({calculated:x.area.calculated})+'</p>'+
        '<p class="hint">Perkiraan jumlah luas poligon, tanpa menghapus tumpang tindih. Luas resmi menggantikan angka tampilan tanpa mengubah geometri.</p>'+
        [['official','Luas resmi (ha), opsional'],['source','Sumber luas resmi'],['period','Periode'],['reason','Alasan penggunaan']].map(([id,title])=>'<label class="field">'+title+'<input class="input" data-area="'+id+'" '+(id==='official'?'type="number" min="0" step="any"':'maxlength="240"')+' value="'+esc(x.area[id])+'"></label>').join('')+
        '<p>Luas yang ditampilkan · <strong id="ly-ha">'+PeciGIS.display(x.area)+'</strong></p>';
    }
    return h;
  }
  function importer(x){
    var s = imp ? imp.step : 1, v = imp && imp.v;
    var h = '<div class="lyr-imp">' + (x.file ? '<p class="lyr-active">' + I('check', 'ic') + '<span>Data aktif: <strong>' + esc(x.file.name) + '</strong>, ' + fmtN(x.file.features) + ' fitur. Data lama tetap tayang sampai proses selesai.</span></p>' : '') +
      '<ol class="lyr-steps">' + ['Syarat file', 'Unggah', 'Validasi', x.file ? 'Ganti data aktif' : 'Pasang'].map(function(n, i){ return '<li class="' + (i + 1 < s ? 'done' : i + 1 === s ? 'now' : '') + '">' + n + '</li>'; }).join('') + '</ol>';
    if (!v){
      h += '<ul class="lyr-req"><li>GeoJSON (FeatureCollection) atau SHP ZIP berisi .shp, .shx, .dbf, .prj dengan nama sama</li><li>GeoJSON maksimal 25 MB. ZIP maksimal 25 MB dan 100 MB setelah ekstraksi. ZIP hanya memeriksa daftar berkas dan ukuran deklaratif. Pratinjau ZIP memakai poligon contoh. Koordinat WGS 84 (EPSG:4326)</li><li>Titik atau poligon. Geometri tidak valid ditolak dan diperbaiki di QGIS, tidak diperbaiki otomatis</li><li>Satu file untuk satu layer. Pisahkan bagian sensitif ke file sendiri</li></ul>' +
        '<label class="lyr-drop" id="ly-drop">' + I('upload') + '<span><strong>Pilih file</strong> atau tarik ke sini</span><span class="row-meta">.geojson, .json, .zip</span><input type="file" id="ly-file" accept=".geojson,.json,.zip,application/geo+json,application/json,application/zip" class="sr-only"></label>' +
        (imp && imp.err ? '<div class="sp-msg err" role="alert">' + esc(imp.err) + '</div>' : '') +
        (x.file ? '<button type="button" class="link-btn" id="ly-imp-cancel">Batal, tetap pakai data aktif</button>' : '');
    } else {
      if(imp.simulated)h+='<p class="hint" role="status">Simulasi ZIP · Geometri, atribut dan luas berikut adalah contoh, bukan hasil pembacaan SHP.</p>';
      var bad = v.errs.length;
      h += '<div class="lyr-sum"><span class="lyr-sum-i ' + (bad ? 'is-err' : 'is-ok') + '">' + I(bad ? 'x' : 'check', 'ic') + '<strong>' + fmtN(v.n - v.badN) + '</strong> fitur valid' + (bad ? ', <strong>' + v.badN + '</strong> bermasalah' : '') + '</span>' +
        '<span class="row-meta">' + esc(imp.name) + ' \u00b7 ' + kb(imp.size) + ' \u00b7 ' + esc(v.geom) + ' \u00b7 CRS ' + esc(v.crs) + '</span></div>';
    if(v.area)h+='<p>Luas terhitung (perkiraan) · '+PeciGIS.display(v.area)+'</p>';
      if (v.fatal) h += '<div class="sp-msg err" role="alert">' + esc(v.fatal) + '</div>';
      if (bad) h += '<table class="table ds-tbl ds-errs lyr-errs"><thead><tr><th scope="col">Fitur</th><th scope="col">Masalah</th></tr></thead><tbody>' + v.errs.slice(0, 8).map(function(e){ return '<tr><td>' + esc(e[0]) + '</td><td>' + esc(e[1]) + '</td></tr>'; }).join('') + '</tbody></table>' +
        (v.errs.length > 8 ? '<p class="hint">' + (v.errs.length - 8) + ' masalah lain tidak ditampilkan.</p>' : '') + '<p class="hint">Perbaiki di QGIS lalu unggah ulang. ' + (x.file ? 'Data aktif tetap tayang.' : '') + '</p>';
      if (!bad && !v.fatal && v.lost.length) h += '<p class="kg-warn" role="status">' + I('tag', 'ic') + '<span>Atribut ' + v.lost.map(esc).join(', ') + ' dipakai di popup atau warna tapi tidak ada di file baru. Pengaturannya dikosongkan setelah diganti.</span></p>';
      if (!bad && !v.fatal && v.added.length) h += '<p class="hint">Atribut baru: ' + v.added.map(esc).join(', ') + '. Belum tampil di popup sampai dicentang.</p>';
      h += '<div class="lyr-imp-act">' + (!bad && !v.fatal ? '<button type="button" class="btn btn-primary" id="ly-apply">' + I('check') + (x.file ? 'Ganti ' + fmtN(x.file.features) + ' fitur dengan ' + fmtN(v.n) + ' fitur baru' : 'Pasang ' + fmtN(v.n) + ' fitur') + '</button>' : '') +
        '<button type="button" class="btn" id="ly-imp-again">' + I('upload') + 'Unggah file lain</button>' + (x.file ? '<button type="button" class="link-btn" id="ly-imp-cancel">Batal</button>' : '') + '</div>';
    }
    return h + '</div>';
  }
  function panePopup(x, geo){
    if (!x.file) return '<div class="lp-empty"><h2>Belum ada atribut</h2><p>Unggah file di tab Data. Atribut file muncul di sini untuk dipilih.</p><button type="button" class="btn btn-sm" data-go="data">Buka tab Data</button></div>';
    var p = geo && geo.features[0] ? geo.features[0].properties || {} : {}, L = x._lang || 'id';
    return '<p class="lyr-intro">Pilih atribut yang tampil saat pengunjung mengklik bentuk di peta. Atribut yang tidak dicentang tidak dikirim ke website.</p>' +
      '<div class="sp-props lyr-props"><div class="pr"><label class="pr-k" for="ly-title">' + I('heading') + 'Judul popup</label><div class="pr-v"><select id="ly-title" class="pr-in"><option value="">Pilih atribut</option>' +
      x.attrs.filter(a=>!PeciGIS.sensitive(a.k)).map(function(a){ return '<option value="' + esc(a.k) + '"' + (x.titleAttr === a.k ? ' selected' : '') + '>' + esc(a.k) + '</option>'; }).join('') + '</select></div></div></div>' +
      '<div class="pv-seg kg-lang lyr-lang" role="group" aria-label="Bahasa label">' + [['id', 'Label Indonesia'], ['en', 'Label English']].map(function(l){ var miss = l[0] === 'en' && x.attrs.some(function(a){ return a.show && !a.label.en.trim(); });
        return '<button type="button" data-ll="' + l[0] + '" aria-pressed="' + (L === l[0]) + '">' + l[1] + (miss ? ' <span class="kg-miss">kosong</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<table class="table lyr-attr"><thead><tr><th scope="col" class="lyr-c-chk"><span class="sr-only">Tampil</span></th><th scope="col">Atribut di file</th><th scope="col">Label di popup</th><th scope="col">Contoh nilai</th></tr></thead><tbody>' +
      x.attrs.map(function(a,i){var coord=PeciGIS.sensitive(a.k),isT=a.k===x.titleAttr;
        return '<tr' + (a.show || isT ? '' : ' class="is-off"') + '><td class="lyr-c-chk"><input type="checkbox" data-a="' + i + '" aria-label="Tampilkan ' + esc(a.k) + '"' + (a.show || isT ? ' checked' : '') + (coord || isT ? ' disabled' : '') + '></td>' +
          '<td><code>' + esc(a.k) + '</code>' + (coord ? '<span class="row-meta">Koordinat, tidak ditampilkan (DD-026)</span>' : isT ? '<span class="row-meta">Dipakai sebagai judul</span>' : '') + '</td>' +
          '<td><input class="input input-sm" data-al="' + i + '" value="' + esc(a.label[L]) + '" placeholder="' + (L === 'en' ? esc(a.label.id || a.k) : esc(a.k)) + '"' + (coord ? ' disabled' : '') + ' aria-label="Label ' + esc(a.k) + '"></td>' +
          '<td class="lyr-val">' + esc(fmtN(p[a.k])) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function paneStyle(x, geo){
    if (!x.file) return '<div class="lp-empty"><h2>Belum ada bentuk untuk diwarnai</h2><p>Unggah file di tab Data dulu.</p><button type="button" class="btn btn-sm" data-go="data">Buka tab Data</button></div>';
    var st = x.style, L = x._lang || 'id';
    function sw(id, val){ return '<span class="lyr-sw" role="radiogroup" aria-label="Warna">' + PALETTE.map(function(c){ return '<button type="button" class="lyr-swb" data-sw="' + id + '" data-c="' + c + '" style="background:' + c + '" aria-label="' + c + '" aria-pressed="' + (val === c) + '"></button>'; }).join('') + '</span>'; }
    var h = '<div class="seg lyr-mode" role="radiogroup" aria-label="Cara mewarnai">' + [['single', 'Satu warna'], ['cat', 'Warna per kategori']].map(function(m){
      return '<label class="seg-i"><input type="radio" name="ly-mode" value="' + m[0] + '"' + (st.mode === m[0] ? ' checked' : '') + '><span>' + m[1] + '</span></label>'; }).join('') + '</div>';
    if (st.mode === 'single') h += '<div class="sp-props lyr-props"><div class="pr"><span class="pr-k">' + I('image') + 'Warna isi</span><div class="pr-v">' + sw('fill', st.fill) + '</div></div></div>';
    else {
      h += '<div class="sp-props lyr-props"><div class="pr"><label class="pr-k" for="ly-sattr">' + I('tag') + 'Atribut kategori</label><div class="pr-v"><select id="ly-sattr" class="pr-in"><option value="">Pilih atribut</option>' +
        x.attrs.filter(a=>!PeciGIS.sensitive(a.k)).map(function(a){ return '<option value="' + esc(a.k) + '"' + (st.attr === a.k ? ' selected' : '') + '>' + esc(a.k) + '</option>'; }).join('') + '</select></div></div></div>';
      if (st.attr){
        h += '<div class="pv-seg kg-lang lyr-lang" role="group" aria-label="Bahasa legenda">' + [['id', 'Legenda Indonesia'], ['en', 'Legenda English']].map(function(l){ var miss = l[0] === 'en' && st.cats.some(function(c){ return !c.label.en.trim(); });
          return '<button type="button" data-ll="' + l[0] + '" aria-pressed="' + (L === l[0]) + '">' + l[1] + (miss ? ' <span class="kg-miss">kosong</span>' : '') + '</button>'; }).join('') + '</div>' +
          '<table class="table lyr-cats"><thead><tr><th scope="col">Nilai di file</th><th scope="col">Warna</th><th scope="col">Teks legenda</th></tr></thead><tbody>' +
          st.cats.map(function(c, i){ return '<tr><td><code>' + esc(c.v) + '</code></td><td><span class="lyr-catc"><input type="color" data-cc="' + i + '" value="' + c.color + '" aria-label="Warna ' + esc(c.v) + '"></span></td>' +
            '<td><input class="input input-sm" data-cl="' + i + '" value="' + esc(c.label[L]) + '" placeholder="' + esc(L === 'en' ? c.label.id || c.v : c.v) + '" aria-label="Legenda ' + esc(c.v) + '"></td></tr>'; }).join('') +
          '<tr class="is-off"><td><span class="row-meta">Nilai kosong atau lainnya</span></td><td><span class="lyr-catc"><i style="background:#B8B8B8"></i></span></td><td><span class="row-meta">Tidak tampil di legenda</span></td></tr></tbody></table>' +
          (st.cats.length > 10 ? '<p class="kg-warn" role="status">' + I('tag', 'ic') + '<span>' + st.cats.length + ' kategori. Lebih dari 10 warna sulit dibedakan; pertimbangkan atribut lain.</span></p>' : '');
      }
    }
    h += '<div class="sp-props lyr-props"><div class="pr"><label class="pr-k" for="ly-op">' + I('eye') + 'Transparansi isi</label><div class="pr-v lyr-range"><input type="range" id="ly-op" min="0.1" max="1" step="0.05" value="' + st.opacity + '"><span id="ly-opv">' + Math.round(st.opacity * 100) + '%</span></div></div>' +
      '<div class="pr"><label class="pr-k" for="ly-lw">' + I('edit') + 'Tebal garis tepi</label><div class="pr-v lyr-range"><input type="range" id="ly-lw" min="0" max="3" step="0.2" value="' + st.width + '"><span id="ly-lwv">' + st.width + ' px</span></div></div></div>' +
      '<p class="hint">Palet warna mengikuti warna topik dan hijau WWF. Palet resmi untuk peta perlu konfirmasi.</p>';
    if(/Point/.test(x.file.geom))h+='<label class="field">Ikon titik<select id="ly-icon" class="input"><option value="circle">Lingkaran</option><option value="diamond" '+(st.icon==='diamond'?'selected':'')+'>Belah ketupat</option></select></label>';
    return h;
  }
  function panePlace(x){
    return '<p class="lyr-intro">Satu file bisa tampil di dua peta tanpa diunggah ulang.</p>' +
      MAPS.map(function(m){ var p = x.place[m[0]];
        return '<div class="lyr-place' + (p.on ? ' on' : '') + '"><label class="lyr-place-h"><input type="checkbox" data-pm="' + m[0] + '"' + (p.on ? ' checked' : '') + '><span class="lyr-place-ic" aria-hidden="true">' + I(m[0] === 'wk' ? 'pin' : 'layers') + '</span><span><strong>' + m[1] + '</strong><span class="row-meta">' + (m[0] === 'pi' ? 'Halaman Peta Interaktif, tab per topik' : 'Halaman Home') + '</span></span></label>' +
          (p.on ? '<label class="lyr-vis"><input type="checkbox" data-pv="' + m[0] + '"' + (p.visible ? ' checked' : '') + '> Langsung terlihat saat peta dibuka <span class="row-meta">Bila tidak dicentang, pengunjung menyalakannya dari daftar layer di peta.</span></label>' : '') + '</div>'; }).join('') +
      '<h2 class="lyr-h2">Siapa yang bisa melihat</h2><div class="lyr-acc" role="radiogroup" aria-label="Akses">' +
      [['public','Publik dan Donor melihat layer yang sama.'],['internal','Hanya di dashboard pengelola berizin.']].map(function(a){
        return '<label class="lyr-acc-i"><input type="radio" name="ly-acc" value="' + a[0] + '"' + (x.access === a[0] ? ' checked' : '') + '>' + UI.accTag(a[0], ACC[a[0]]) + '<span class="row-meta">' + a[1] + '</span></label>'; }).join('') + '</div>' +
      (x.access==='public'?'<label class="lyr-place-h"><input id="ly-approved" type="checkbox" '+(x.approved?'checked':'')+'> Layak untuk publik. Lokasi sensitif telah digeneralisasi dan disetujui tim WebGIS WWF.</label>':'<p class="hint">Layer internal tidak akan muncul pada kedua peta.</p>');
  }

  /* ---------- GeoJSON validation (client-side, prototype) ---------- */
  function validate(text, x){
    var v = {n:0, badN:0, errs:[], geom:'\u2013', crs:'\u2013', fatal:'', keys:[], lost:[], added:[]}, j;
    try { j = JSON.parse(text); } catch (e){ v.fatal = 'File tidak bisa dibaca sebagai GeoJSON. Ekspor ulang dari QGIS sebagai GeoJSON.'; return v; }
    if (!j || j.type !== 'FeatureCollection' || !Array.isArray(j.features)){ v.fatal = 'Isi file bukan FeatureCollection. Ekspor ulang layer dari QGIS sebagai GeoJSON.'; return v; }
    if (!j.features.length){ v.fatal = 'File tidak berisi fitur.'; return v; }
    var cn = j.crs && j.crs.properties && j.crs.properties.name || '';
    if (cn && !/(^|[:/])(4326|CRS84)$/i.test(cn)){ v.crs = cn.split(':').pop(); v.fatal = 'Koordinat memakai ' + cn.replace(/^urn:ogc:def:crs:/, '') + '. Ubah ke WGS 84 (EPSG:4326) di QGIS lalu unggah ulang.'; return v; }
    v.crs = 'WGS 84'; var types = {}, keys = {}, out = false;
    j.features.forEach(function(f, i){
      const coord=(c,n)=>Array.isArray(c)&&(n?c.length>0&&c.every(p=>coord(p,n-1)):c.length>=2&&c.every(Number.isFinite));
      if(f?.type!=='Feature'||(f.geometry&&!coord(f.geometry.coordinates,({Point:0,MultiPoint:1,Polygon:2,MultiPolygon:3})[f.geometry.type]??0))){v.badN++;v.errs.push(['#'+(i+1),'Struktur fitur atau koordinat tidak valid']);return;}
      var g = f && f.geometry, props = (f && f.properties) || {}, lab = '#' + (i + 1) + (props.nama || props.Desa || props.name ? ' ' + (props.nama || props.Desa || props.name) : ''), bad = [];
      Object.keys(props).forEach(function(k){ keys[k] = 1; });
      if (!g){ bad.push('Tanpa geometri'); }
      else if (/LineString/.test(g.type)) bad.push('Garis belum didukung (DD-023). Pakai titik atau poligon');
      else if (['Point', 'MultiPoint', 'Polygon', 'MultiPolygon'].indexOf(g.type) < 0) bad.push('Jenis geometri ' + g.type + ' tidak didukung');
      else {
        types[g.type.replace('Multi', '')] = 1;
        walk(g.coordinates, function(p){ if (Math.abs(p[0]) > 180 || Math.abs(p[1]) > 90) out = true; });
        var polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
        polys.forEach(function(pl){ pl.forEach(function(r){ if (r.length < 4) bad.push('Poligon terlalu sedikit titik'); else { var a = r[0], z = r[r.length - 1]; if (a[0] !== z[0] || a[1] !== z[1]) bad.push('Poligon tidak tertutup'); } }); });
      }
      v.n++; if (bad.length){ v.badN++; v.errs.push([lab, bad.filter(function(b, k){ return bad.indexOf(b) === k; }).join('; ')]); }
    });
    if (out){ v.fatal = 'Koordinat di luar rentang bujur/lintang. File kemungkinan memakai UTM atau CRS lain. Ubah ke WGS 84 (EPSG:4326) di QGIS.'; }
    v.geom = Object.keys(types).join(', ') || '\u2013'; v.keys = Object.keys(keys);
    var used = x.attrs.filter(function(a){ return a.show; }).map(function(a){ return a.k; }).concat(x.titleAttr ? [x.titleAttr] : []).concat(x.style.mode === 'cat' && x.style.attr ? [x.style.attr] : []);
    v.lost = used.filter(function(k, i){ return used.indexOf(k) === i && v.keys.indexOf(k) < 0; });
    v.added = x.attrs.length ? v.keys.filter(function(k){ return !x.attrs.some(function(a){ return a.k === k; }); }) : [];
    if(Object.keys(types).length>1)v.fatal='Pisahkan titik dan poligon menjadi layer tersendiri.';
    if(!v.fatal&&!v.badN){v.area=PeciGIS.area(j);v.json=j;}return v;
  }
  function catsFor(geo, attr, old){ var seen = [];
    geo.features.forEach(function(f){ var val = f.properties ? f.properties[attr] : null; if (val != null && val !== '' && seen.indexOf(String(val)) < 0) seen.push(String(val)); });
    return seen.slice(0, 30).map(function(val, i){ var o = (old || []).filter(function(c){ return String(c.v) === val; })[0]; return o || {v:val, color:PALETTE[i % PALETTE.length], label:{id:val, en:''}}; }); }

  /* ---------- detail bindings ---------- */
  function dirty(){ W._dirty = true; }
  function bindDetail(){
    var m = A.main, x = W;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    function all(s, ev, fn){ m.querySelectorAll(s).forEach(function(el){ el.addEventListener(ev, function(e){ fn(el, e); }); }); }
    function msg(t){ var el = m.querySelector('#ly-msg'); el.className = 'sp-msg err'; el.hidden = false; el.textContent = t; }
    function redrawPrev(){ var c = m.querySelector('.lyr-canvas'), geo = geoOf(x.file); if (!c) return; c.innerHTML = (imp && imp.geo ? svgMap(imp.geo, x.style, -1) : svgMap(geo, x.style, sel ? sel.i : -1)) + (sel && geo && !imp ? popupHtml(x, geo.features[sel.i].properties || {}, x._lang) : '');
      var lg = m.querySelector('.lyr-legend'), nl = legend(x.style, x._lang); if (lg) lg.outerHTML = nl || '<span></span>'; else if (nl) c.insertAdjacentHTML('afterend', nl); bindCanvas(); }
    function bindCanvas(){ m.querySelectorAll('.lyr-svg [data-i]').forEach(function(p){ p.addEventListener('click', function(){ sel = {i:+p.dataset.i}; redrawPrev(); }); }); }
    bindCanvas();
    all('[data-t]', 'click', function(b){ tab = b.dataset.t; drawDetail('#lt-' + tab); });
    all('[data-go]', 'click', function(b){ tab = b.dataset.go; drawDetail('#lt-' + tab); });
    all('[data-pl]', 'click', function(b){ x._lang = b.dataset.pl; drawDetail('[data-pl="' + x._lang + '"]'); });
    all('[data-ll]', 'click', function(b){ x._lang = b.dataset.ll; drawDetail('[data-ll="' + x._lang + '"]'); });
    /* data */
    on('#ly-topic','change',e=>{x.topic=e.target.value;dirty()});
    on('#ly-order','input',e=>{x.order=Number(e.target.value);dirty()});
    on('#ly-approved','change',e=>{x.approved=e.target.checked;dirty();drawDetail()});
    on('#ly-icon','change',e=>{x.style.icon=e.target.value;dirty();drawDetail()});
    all('[data-area]','input',el=>{x.area[el.dataset.area]=el.value.trim();dirty();m.querySelector('#ly-ha').textContent=PeciGIS.display(x.area)});
    on('#ly-nid', 'input', function(e){ x.name.id = e.target.value; dirty(); });
    on('#ly-nen', 'input', function(e){ x.name.en = e.target.value; dirty(); });
    on('#ly-src', 'input', function(e){ x.source = e.target.value; dirty(); });
    on('#ly-replace', 'click', function(){ imp = {step:1}; drawDetail('#ly-file'); });
    on('#ly-imp-cancel', 'click', function(){ imp = null; drawDetail('#ly-replace'); });
    on('#ly-imp-again', 'click', function(){ imp = {step:1}; drawDetail('#ly-file'); });
    function takeFile(f){
      if (!f) return;
    if(/\.zip$/i.test(f.name)&&f.size>MAXB){imp={step:1,err:'ZIP melebihi 25 MB.'};return drawDetail();}
      if (/\.zip$/i.test(f.name)){
        // Demo: inspect directory metadata only. Never extract submitted files.
        const ticket=imp={step:2};
        drawDetail();
        f.arrayBuffer().then(buffer=>{
          if(W!==x||imp!==ticket)return;
          const view=new DataView(buffer),u16=n=>view.getUint16(n,true),u32=n=>view.getUint32(n,true);
          let pos=buffer.byteLength-22;
          while(pos>=0&&pos>=buffer.byteLength-65557&&u32(pos)!==0x06054b50)pos--;
          if(pos<0||pos<buffer.byteLength-65557)throw Error();
          const count=u16(pos+10),groups=new Map();
          let cursor=u32(pos+16),total=0;
          if(count>1000)throw Error();
          for(let n=0;n<count;n++){
            if(u32(cursor)!==0x02014b50||u16(cursor+8)&1)throw Error();
            total+=u32(cursor+24);
            if(total>100*1048576)throw Error('size');
            const len=u16(cursor+28);
            const path=new TextDecoder().decode(new Uint8Array(buffer,cursor+46,len)).toLowerCase();
            if(path.includes('..')||/^[/\\]/.test(path))throw Error();
            const match=path.match(/^(.+)\.(shp|shx|prj|dbf)$/);
            if(match&&!path.startsWith('__macosx/')){
              if(!groups.has(match[1]))groups.set(match[1],new Set());
              groups.get(match[1]).add(match[2]);
            }
            cursor+=46+len+u16(cursor+30)+u16(cursor+32);
          }
          if(groups.size!==1||[...groups.values()][0].size!==4)throw Error();
          const example={type:'FeatureCollection',features:[{type:'Feature',properties:{nama:'Simulasi ZIP',kategori:'Contoh'},geometry:{type:'Polygon',coordinates:[[[96.7,4.7],[96.71,4.7],[96.71,4.71],[96.7,4.71],[96.7,4.7]]]}}]};
          const v=validate(JSON.stringify(example),x);
          imp={step:3,v,name:'[Simulasi ZIP] '+f.name,size:f.size,geo:v.json,simulated:true};
          drawDetail('#ly-apply');
        }).catch(e=>{
          if(W!==x||imp!==ticket)return;
          imp={step:1,err:e.message==='size'?'Ukuran setelah ekstraksi melebihi 100 MB.':'Pilih ZIP standar berisi satu set .shp, .shx, .dbf dan .prj dengan nama yang sama.'};
          drawDetail();
        });
        return;
      }

      if (!/\.(geo)?json$/i.test(f.name)){ imp = {step:1, err:'"' + f.name + '" bukan GeoJSON atau SHP ZIP.'}; return drawDetail('#ly-file'); }
      if (f.size > MAXB){ imp = {step:1, err:'"' + f.name + '" ' + kb(f.size) + ', lebih dari 25 MB. Sederhanakan geometri di QGIS atau pecah per wilayah.'}; return drawDetail('#ly-file'); }
      var r = new FileReader(); r.onload = function(){ if(W!==x||imp?.reader!==r)return;var v;try{v=validate(r.result,x)}catch(e){imp={step:1,err:'Struktur atau luas GeoJSON tidak valid.'};return drawDetail()} imp = {step:3, v:v, name:f.name, size:f.size, geo:v.json && !v.fatal ? v.json : null}; drawDetail('#ly-apply'); }; imp={step:2,reader:r};r.onerror=()=>{imp={step:1,err:'Gagal membaca berkas.'};drawDetail()};r.readAsText(f);
    }
    on('#ly-file', 'change', function(e){ takeFile(e.target.files[0]); });
    var drop = m.querySelector('#ly-drop'); if (drop){ drop.addEventListener('dragover', function(e){ e.preventDefault(); drop.classList.add('is-over'); }); drop.addEventListener('dragleave', function(){ drop.classList.remove('is-over'); });
      drop.addEventListener('drop', function(e){ e.preventDefault(); drop.classList.remove('is-over'); takeFile(e.dataTransfer.files[0]); }); }
    on('#ly-apply', 'click', function(){
      var v = imp.v, key = 'u' + Date.now().toString(36), old = x.file;
      try {localStorage.setItem('peci-admin-geo-'+key,JSON.stringify(v.json));}catch(e){msg('Penyimpanan browser penuh. Gunakan berkas contoh lebih kecil.');return;}
      UP[key]=v.json;x.area=v.area||null;x.approved=false;
      x.file = {simulated:!!imp.simulated,name:imp.name, src:key, size:imp.size, features:v.n, geom:v.geom, crs:'WGS 84', at:Date.now(), by:PECI.accounts.current()?.name||'Admin'};
      var oldA = x.attrs; x.attrs = v.keys.map(function(k){ var o = oldA.filter(function(a){ return a.k === k; })[0]; return o || {k:k, show:false, label:{id:k, en:''}}; });
      if (x.titleAttr && v.keys.indexOf(x.titleAttr) < 0) x.titleAttr = '';
      if (x.style.mode === 'cat'){ if (v.keys.indexOf(x.style.attr) < 0){ x.style.attr = ''; x.style.cats = []; } else x.style.cats = catsFor(v.json, x.style.attr, x.style.cats); }
      imp = null; sel = null; dirty(); drawDetail();
      A.toast(old ? 'File diganti di draft. Klik ' + (x.status === 'published' ? 'Tayangkan perubahan' : 'Publish') + ' untuk menayangkan.' : 'File dipasang. Lanjut atur popup.');
    });
    /* popup */
    on('#ly-title', 'change', function(e){ x.titleAttr = e.target.value; dirty(); drawDetail('#ly-title'); });
    all('[data-a]', 'change', function(el){ x.attrs[+el.dataset.a].show = el.checked; dirty(); el.closest('tr').classList.toggle('is-off', !el.checked); redrawPrev(); });
    all('[data-al]', 'input', function(el){ x.attrs[+el.dataset.al].label[x._lang] = el.value; dirty(); redrawPrev(); });
    /* style */
    all('input[name="ly-mode"]', 'change', function(el){ x.style.mode = el.value; if (el.value === 'cat' && x.style.attr && !x.style.cats.length) x.style.cats = catsFor(geoOf(x.file), x.style.attr); dirty(); drawDetail('input[name="ly-mode"]:checked'); });
    on('#ly-sattr', 'change', function(e){ x.style.attr = e.target.value; x.style.cats = e.target.value ? catsFor(geoOf(x.file), e.target.value, x.style.cats) : []; dirty(); drawDetail('#ly-sattr'); });
    all('[data-sw]', 'click', function(b){ x.style[b.dataset.sw] = b.dataset.c; dirty(); drawDetail('[data-c="' + b.dataset.c + '"]'); });
    all('[data-cc]', 'input', function(el){ x.style.cats[+el.dataset.cc].color = el.value; dirty(); redrawPrev(); });
    all('[data-cl]', 'input', function(el){ x.style.cats[+el.dataset.cl].label[x._lang] = el.value; dirty(); redrawPrev(); });
    on('#ly-op', 'input', function(e){ x.style.opacity = +e.target.value; m.querySelector('#ly-opv').textContent = Math.round(x.style.opacity * 100) + '%'; dirty(); redrawPrev(); });
    on('#ly-lw', 'input', function(e){ x.style.width = +e.target.value; m.querySelector('#ly-lwv').textContent = x.style.width + ' px'; dirty(); redrawPrev(); });
    /* placement + access */
    all('[data-pm]', 'change', function(el){ x.place[el.dataset.pm].on = el.checked; dirty(); drawDetail('[data-pm="' + el.dataset.pm + '"]'); });
    all('[data-pv]', 'change', function(el){ x.place[el.dataset.pv].visible = el.checked; dirty(); });
    all('input[name="ly-acc"]', 'change', function(el){ var from = x.access; x.access = el.value; dirty();
      x.approved=false;
      drawDetail('input[name="ly-acc"]:checked'); });
    /* status */
    on('#ly-fail2', 'change', function(e){ demoFail = e.target.checked; });
    on('#ly-save', 'click', function(){ commit(null); });
    on('#ly-pub', 'click', function(){ var p = problems(x); if (p.length){ msg('Lengkapi ' + andList(p.map(function(z){ return z[1]; })) + ' sebelum Publish.'); return; } commit('published'); });
    on('#ly-restore', 'click', function(){ restore(cur); });
    on('#ly-arch', 'click', function(){ archive(cur); });
    on('#ly-unpub', 'click', function(){ unpublish(cur); });
    on('#ly-del', 'click', function(){ remove(cur); });
  }
  function commit(toStatus){
    if(W.area && W.area.official!==''&&(!(Number(W.area.official)>0)||!W.area.source||!W.area.period||!W.area.reason)){tab='data';drawDetail();const err=A.main.querySelector('#ly-msg');err.hidden=false;err.className='sp-msg err';err.textContent='Isi luas positif, sumber, periode dan alasan atau kosongkan luas resmi.';return;}
    var x = W; if (!x.name.id.trim()){ tab = 'data'; drawDetail('#ly-nid'); var el = A.main.querySelector('#ly-msg'); el.className = 'sp-msg err'; el.hidden = false; el.textContent = 'Isi nama layer sebelum menyimpan.'; return; }
    var dup = db.items.some(function(o){ return o.id !== x.id && o.name.id.trim().toLowerCase() === x.name.id.trim().toLowerCase(); });
    if (dup){ tab = 'data'; drawDetail('#ly-nid'); var e2 = A.main.querySelector('#ly-msg'); e2.className = 'sp-msg err'; e2.hidden = false; e2.textContent = '"' + x.name.id + '" sudah ada. Pakai nama lain.'; return; }
    if(imp){A.toast('Selesaikan atau batalkan impor terlebih dahulu.');return;}
    var isNew = !x.id, status = toStatus || (x.status === 'published' ? 'draft' : x.status);
    function apply(){
      var before = cur ? clone(cur) : null, rec = cur || {id:'l' + Date.now().toString(36)};
      ['gis', 'name', 'file', 'source', 'attrs', 'titleAttr', 'style', 'place', 'access', 'note','topic','order','area','approved'].forEach(function(k){ rec[k] = clone(x[k]??null); });
      const active=before?.pending?before.pub:before;
      if(!toStatus && before?.status==='published'){rec.status='published';rec.pending=true;rec.pub=clone(active);delete rec.pub.previous;}
      else{
        rec.status=status;rec.pending=false;delete rec.pub;
        if(active?.status==='published'&&active.file?.src!==rec.file?.src){rec.previous=clone(active);delete rec.previous.previous;delete rec.previous.pub;}
      }
      rec.by=PECI.accounts.current()?.name||'Admin';rec.at=Date.now();rec.sample=false;
      if (isNew) db.items.push(rec);
      if (!save()){ if (isNew) db.items.pop(); else Object.assign(cur, before); return; }
      var ch = [['Status', before ? before.status : '\u2014', status]];
      if (before){ if (before.file?.src!==rec.file?.src) ch.push(['File', (before.file || {}).name || '\u2014', rec.file.name]); if (before.access !== rec.access) ch.push(['Akses', ACC[before.access], ACC[rec.access]]);
        MAPS.forEach(function(mp){ if (before.place[mp[0]].on !== rec.place[mp[0]].on) ch.push([mp[1], before.place[mp[0]].on ? 'tampil' : '\u2014', rec.place[mp[0]].on ? 'tampil' : '\u2014']); }); }
      if(before && before.area?.official!==rec.area?.official)ch.push(['Luas resmi (ha)',before.area?.official||'—',rec.area?.official||'—']);
      log(isNew ? 'Menambah' : status === 'published' ? (before && before.status === 'published' ? 'Mengubah' : 'Mempublikasikan') : 'Menyimpan draft', rec, ch);
      cur = rec; W = clone(rec); W._dirty = false; W._lang = x._lang;
      if (isNew) history.replaceState(null, '', '#/layer-peta/' + rec.id);
      A.setCrumbs(['Data & peta', MOD, rec.name.id]); drawDetail();
      A.toast(rec.name.id + (status === 'published' ? (rec.access==='internal'?' disimpan internal.':' ditayangkan di '+where(rec)) + '.' : ' disimpan sebagai draft.'));
    }
    if (toStatus === 'published'){
      var pl = places(x), lost = cur && cur.status === 'published' ? MAPS.filter(function(mp){ return cur.place[mp[0]].on && !x.place[mp[0]].on; }) : [];
      UI.modal({title:(cur && cur.status === 'published' ? 'Tayangkan perubahan \u201c' : 'Publish \u201c') + esc(x.name.id) + '\u201d?',
        body:'<p>'+fmtN(x.file.features)+(x.access==='internal'?' fitur hanya tersedia di dashboard.':' fitur untuk publik dan Donor di '+where(x)+'.')+'</p>'+
          (lost.length ? '<p class="hint">Layer dilepas dari ' + lost.map(function(mp){ return mp[1]; }).join(' dan ') + '.</p>' : '') +
          (cur && cur.status === 'published' && cur.access !== x.access ? '<p class="hint">Akses berubah dari ' + ACC[cur.access] + ' ke ' + ACC[x.access] + '.</p>' : '') +
          '',
        actions:[{label:'Batal'}, {label:(cur && cur.status === 'published' ? 'Tayangkan perubahan' : 'Publish \u201c' + x.name.id + '\u201d'), kind:'primary', onClick:apply}]});
    } else if (cur && cur.status === 'published'){
      UI.modal({title:'Simpan sebagai draf?',body:'<p>Versi aktif tetap tersedia sampai perubahan diterbitkan.</p>',
        actions:[{label:'Batal'}, {label:'Simpan sebagai draf', kind:'primary', onClick:apply}]});
    } else apply();
  }

  return {render:render, guard:{dirty:function(){ return !!(W && W._dirty); }, allows:function(h){ return !!(W && W.id && h.indexOf('#/layer-peta/' + W.id) === 0); },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pada ' + esc(W && W.name.id || 'layer baru') + ' belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ W = null; imp = null; proceed(); }}]}); }}};
})();
