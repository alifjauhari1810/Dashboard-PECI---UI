/* Master Data (layout M1): category types left, values right, edit in side panel.
   DRD DS-OPS-008 (category_type, stable_code, label_id, label_en, active_status), DD-012 (allowed values, Proposed), BR-09, F-ADM-10.
   Seed values come from lists already used in this prototype (website topics, Knowledge, Katalog Gajah) and DRD enums.
   Seed values count as "in use": they can be deactivated, not deleted. Usage counts per item are not shown (no real data). */
window.PECI_MASTER = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-master-v1', FEAT = 'master-data', MOD = 'Master Data';
  var A, db, cur = 'topik', state = 'normal', demoFail = false, draft = null, body = null;

  function v(code, id, en){ return {code:code, id:id, en:en, active:true, seed:true}; }
  function galleryCategory(){
    return {key:'galeri',name:'Kategori Gallery',icon:'image',desc:'Kategori album foto dan video.',used:['Gallery'],src:'Gallery',
      values:['Wildlife','Habitat','Community','Livelihood'].map(name=>v(name.toLowerCase(),name,name))};
  }
  function seed(){
    var t = new Date('2026-12-05T10:00:00').getTime();
    return {at:t, types:[galleryCategory(),
      {key:'topik', name:'Topik', icon:'tag', desc:'Pilar program untuk mengelompokkan konten.', used:['Berita & Artikel', 'Gallery', 'Knowledge', 'E-Learning', 'Layer Peta'], src:'Website',
        values:[v('wildlife', 'Wildlife', 'Wildlife'), v('habitat', 'Habitat', 'Habitat'), v('community', 'Community', 'Community'), v('livelihood', 'Livelihood', 'Livelihood')]},
      {key:'dokumen', name:'Kategori dokumen', icon:'doc', desc:'Kategori PDF di Knowledge.', used:['Knowledge'], src:'Modul Knowledge', note:'Digunakan pada formulir dan filter Knowledge.',
        values:[v('laporan', 'Laporan', 'Report'), v('riset', 'Riset Populer', 'Popular Research'), v('artikel', 'Artikel', 'Article')]},
      {key:'tubuh', name:'Bagian tubuh gajah', icon:'image', desc:'Label foto detail di Katalog Gajah.', used:['Katalog Gajah'], src:'Modul Katalog Gajah',
        values:[v('telinga_kiri', 'Telinga kiri', 'Left ear'), v('telinga_kanan', 'Telinga kanan', 'Right ear'), v('belalai', 'Belalai', 'Trunk'), v('gading', 'Gading', 'Tusk'), v('kaki', 'Kaki', 'Leg'),
          v('ekor', 'Ekor', 'Tail'), v('kepala', 'Kepala atau dahi', 'Head or forehead'), v('tubuh', 'Tubuh atau bekas luka', 'Body or scar'), v('lainnya', 'Lainnya', 'Other')]},
      {key:'kelompok', name:'Jenis kelompok dampingan', icon:'users', desc:'Kategori kelompok warga di Community.', used:['Angka Kunci'], src:'DRD DS-COM-001',
        values:[v('mitigasi_konflik', 'Mitigasi konflik', 'Conflict mitigation'), v('petani', 'Petani dan petani perempuan', 'Farmers and women farmers'), v('lphd', 'LPHD', 'LPHD'), v('usaha', 'Kelompok usaha', 'Business group')]},
      {key:'desa', name:'Status desa ramah gajah', icon:'home', desc:'Nilai kolom status di CSV Progres desa ramah gajah.', used:['Dataset Statistik (CSV-005)'], src:'DRD DS-COM-003',
        values:[v('planned', 'Direncanakan', 'Planned'), v('prepared', 'Disiapkan', 'Prepared'), v('running', 'Berjalan', 'Running')]},
      {key:'gender', name:'Jenis kelamin penerima manfaat', icon:'users', desc:'Nilai kolom jenis kelamin di CSV Penerima manfaat.', used:['Dataset Statistik (CSV-004)'], src:'DRD DS-COM-002', note:'Kategori lain menunggu DD-004.',
        values:[v('female', 'Perempuan', 'Female'), v('male', 'Laki-laki', 'Male')]},
      {key:'zona', name:'Zona tanam', icon:'folder', desc:'Nilai kolom zona tanam di CSV Data Petani.', used:['Data Petani (CSV-007)'], src:'DRD DS-AGR-001', note:'Kategori belum disetujui (DD-005 sampai DD-008).', values:[]}
    ].map(function(ty){ ty.values.forEach(function(x){ x.by = PECI_UI.editor(x.id || x.label || JSON.stringify(x)); x.at = t; }); return ty; })};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.types){ db = seed(); try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (x){} } }
  function save(){ if (demoFail){ A.toast('Belum tersimpan karena koneksi terputus. Daftar lama tetap dipakai; coba lagi.'); return false; } try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ A.toast('Belum tersimpan. Penyimpanan penuh.'); return false; } }
  function type(k){ return db.types.filter(function(t){ return t.key === k; })[0]; }
  function canEdit(){ var l = A.level ? A.level(FEAT) : 'publish'; return l === 'publish' || l === 'edit'; }
  function log(action, ty, x, ch){ if (window.PECI_LOG) PECI_LOG.add({action:action, module:MOD, target:ty.name + ': ' + x.id, changes:ch || [], result:'Berhasil'}); }
  function ini(n){ n = String(n || '?').replace(/^Contoh\s+/i, ''); var w = n.split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }

  function render(sub, helpers){
    A = helpers; load(); if(!type('galeri'))db.types.push(galleryCategory()); var tok = A.token();
    if (sub && type(sub)) cur = sub; else if (!type(cur)) cur = db.types[0].key;
    A.setCrumbs(['Data & peta', MOD]); document.title = MOD + ' \u00b7 PECI Admin';
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true" aria-label="Memuat"><div class="skel" style="width:200px;height:32px"></div><div class="skel" style="height:380px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) draw(); }, 150);
  }
  function draw(focusSel){
    var ed = canEdit();
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">' + MOD + '</h1>' +
      '<p class="page-desc">Daftar pilihan baku untuk dropdown dan validasi CSV. Ubah label di sini, semua modul ikut berubah.</p></div></div>' +
      (ed ? '' : '<p class="nopub">' + I('lock', 'ic') + 'Anda hanya bisa melihat. Mengubah daftar perlu izin Edit untuk Master Data.</p>');
    if (state === 'gagal'){ A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Master data belum bisa dimuat</h2><p>Koneksi ke server terputus. Dropdown di modul lain tetap memakai daftar terakhir. Coba muat ulang.</p><button type="button" class="btn" id="md-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bind(); }
    var ty = type(cur);
    h += '<section class="lp md-wrap" aria-label="Master data"><nav class="md-types" aria-label="Tipe daftar"><p class="md-types-h">Tipe daftar</p><ul>' + db.types.map(function(t){
      var act = t.values.filter(function(x){ return x.active; }).length;
      return '<li><a href="#/master-data/' + t.key + '" class="md-type"' + (t.key === cur ? ' aria-current="true"' : '') + '>' + I(t.icon) + '<span class="md-type-n">' + esc(t.name) + '</span><span class="md-type-c">' + (t.values.length ? act : '\u2013') + '</span></a></li>'; }).join('') + '</ul>' + (ed ? '<button type="button" class="md-addtype" id="md-addtype">' + I('plus') + 'Tambah tipe</button>' : '') + '</nav>' +
      '<div class="md-main"><div class="md-head"><div><h2 class="md-title">' + I(ty.icon, 'ic') + esc(ty.name) + (ed ? '<button type="button" class="icon-btn md-edittype" id="md-edittype" data-tt="Ubah tipe" aria-label="Ubah tipe ' + esc(ty.name) + '">' + I('edit') + '</button>' : '') + '</h2><p class="row-meta">' + esc(ty.desc) + '</p>' +
      '<p class="md-used">' + I('link', 'ic') + (ty.used.length ? 'Dipakai di ' + ty.used.map(esc).join(', ') : 'Belum terhubung ke modul mana pun') + '</p></div>' +
      (ed ? '<button type="button" class="btn btn-primary" id="md-add">' + I('plus') + 'Tambah nilai</button>' : '') + '</div>' +
      (ty.note ? '<p class="md-note">' + I('tag', 'ic') + '<span>' + esc(ty.note) + '</span></p>' : '');
    if (!ty.values.length){
      h += '<div class="lp-empty"><h2>Belum ada nilai</h2><p>Selama kosong, kolom ini belum bisa divalidasi saat impor CSV.</p>' + (ed ? '<button type="button" class="btn btn-sm" id="md-add2">' + I('plus') + 'Tambah nilai</button>' : '') + '</div>';
    } else {
      var miss = ty.values.filter(function(x){ return !x.en.trim(); }).length;
      h += '<table class="table md-table"><caption class="sr-only">Nilai ' + esc(ty.name) + '</caption><thead><tr><th scope="col">Kode</th><th scope="col">Label Indonesia</th><th scope="col">Label English</th><th scope="col">Status</th><th scope="col" class="c-when">Diubah</th></tr></thead><tbody>' +
        ty.values.map(function(x, i){
          return '<tr data-i="' + i + '" tabindex="0" class="' + (x.active ? '' : 'is-off') + '" aria-label="' + esc(x.id) + ', buka"><td><code>' + esc(x.code) + '</code></td><td class="col-title">' + esc(x.id) + '</td>' +
            '<td>' + (x.en.trim() ? esc(x.en) : '<span class="tx-warn">Kosong</span>') + '</td>' +
            '<td><span class="badge md-st ' + (x.active ? 'st-published' : 'st-archived') + '">' + (x.active ? 'Aktif' : 'Nonaktif') + '</span></td>' +
            '<td class="col-when"><span class="who"><span class="av" aria-hidden="true">' + ini(x.by) + '</span><span>' + esc(x.by) + '<span class="row-meta">' + UI.when(x.at) + '</span></span></span></td></tr>'; }).join('') + '</tbody></table>' +
        (miss ? '<p class="md-foot tx-warn">' + miss + ' label English kosong. Website versi English menampilkan label Indonesia sampai diisi.</p>' : '') +
        '<p class="md-foot row-meta">Nilai nonaktif tidak bisa dipilih lagi, tetapi item lama yang memakainya tetap tampil.</p>';
    }
    h += '</div></section>' + (db.types.some(function(t){ return t.values.some(function(x){ return x.seed; }); }) ? '<p class="table-note"><span class="tag-demo">Contoh</span> Isi awal diambil dari daftar yang sudah dipakai modul lain dan dari usulan DRD (DD-012, belum final).</p>' : '') + demoBar() + '</div>';
    A.main.innerHTML = h; bind();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="md-state"><span class="tag-demo">Demo</span> State</label><select id="md-state">' +
      [['normal', 'Normal'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === state ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="md-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="md-seed">Kembalikan data contoh</button></div>';
  }
  function bind(){
    var m = A.main; function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#md-retry', 'click', function(){ state = 'normal'; draw(); });
    on('#md-state', 'change', function(e){ state = e.target.value; draw('#md-state'); });
    on('#md-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#md-seed', 'click', function(){ db = seed(); localStorage.setItem(KEY, JSON.stringify(db)); draw(); A.toast('Data contoh dikembalikan.'); });
    on('#md-addtype', 'click', function(){ typePanel(null); });
    on('#md-edittype', 'click', function(){ typePanel(type(cur)); });
    on('#md-add', 'click', function(){ panel(-1); }); on('#md-add2', 'click', function(){ panel(-1); });
    m.querySelectorAll('.md-table tbody tr').forEach(function(tr){
      function go(){ panel(+tr.dataset.i); }
      tr.addEventListener('click', go); tr.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); go(); } });
    });
  }

  /* ---------- side panel ---------- */
  function panel(i){
    var ty = type(cur), x = i > -1 ? ty.values[i] : null, ed = canEdit();
    draft = x ? {code:x.code, id:x.id, en:x.en, active:x.active, dirty:false} : {code:'', id:'', en:'', active:true, dirty:false};
    body = UI.sidePanel(x ? x.id : 'Tambah nilai ' + ty.name.toLowerCase(), '', function(){ draft = null; });
    var p = document.getElementById('ui-panel'); if (p) p._beforeClose = function(){ if (draft && draft.dirty){ UI.modal({title:'Tutup tanpa menyimpan?', body:'<p>Perubahan pada nilai ini belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tutup', kind:'primary', onClick:function(){ p._force = true; UI.closePanel(); }}]}); return false; } };
    function f(id, label, val, extra, hint){ return '<div class="tk-field" id="fw-' + id + '"><label for="' + id + '">' + label + '</label><input id="' + id + '" class="input" value="' + esc(val) + '"' + (extra || '') + '>' + (hint || '') + '<p class="field-err" id="err-' + id + '" hidden></p></div>'; }
    body.innerHTML = '<fieldset class="md-fs"' + (ed ? '' : ' disabled') + '>' +
      '<p class="md-ctx">' + I(ty.icon, 'ic') + esc(ty.name) + (ty.used.length ? ' \u00b7 dipakai di ' + ty.used.map(esc).join(', ') : '') + '</p>' +
      f('md-code', 'Kode', draft.code, (x ? ' disabled' : ' maxlength="40" spellcheck="false" placeholder="huruf_kecil_tanpa_spasi"') + ' aria-describedby="err-md-code"',
        '<p class="hint">' + (x ? 'Kode tidak bisa diubah karena dipakai di template CSV dan data yang tersimpan.' : 'Huruf kecil, angka, dan garis bawah. Tidak bisa diubah setelah disimpan. Nilai ini yang ditulis di file CSV.') + '</p>') +
      f('md-id', 'Label Indonesia', draft.id, ' maxlength="60" aria-describedby="err-md-id"') +
      f('md-en', 'Label English', draft.en, ' maxlength="60" aria-describedby="err-md-en"', x && x.seed ? '<p class="hint">Label baru tampil di semua item yang memakai nilai ini.</p>' : '') +
      (x ? '<div class="md-status"><span>Status</span>' + UI.statusBadge(x.active ? 'published' : 'archived').replace('Published', 'Aktif').replace('Archived', 'Nonaktif') + '</div>' : '') +
      '</fieldset><div class="sp-msg" id="md-msg" role="alert" hidden></div>' +
      (ed ? '<div class="md-actions"><button type="button" class="btn btn-primary" id="md-save">' + I('save') + (x ? 'Simpan' : 'Tambah nilai') + '</button><button type="button" class="btn" id="md-cancel">Batal</button></div>' +
        (x ? '<div class="sp-more md-more">' + (x.active ? '<button type="button" class="link-btn" id="md-off">' + I('archive') + 'Nonaktifkan</button>' : '<button type="button" class="link-btn" id="md-on">' + I('restore') + 'Aktifkan lagi</button>') +
          (x.seed ? '' : '<button type="button" class="link-btn" id="md-del">' + I('trash') + 'Hapus</button>') + '</div>' +
          (x.seed ? '<p class="hint md-nodel">Nilai ini sudah dipakai, jadi tidak bisa dihapus. Nonaktifkan bila tidak dipakai lagi.</p>' : '') : '') : '');
    function q(s){ return body.querySelector(s); }
    ['md-code', 'md-id', 'md-en'].forEach(function(id){ var el = q('#' + id); if (el) el.addEventListener('input', function(){ draft[{'md-code':'code', 'md-id':'id', 'md-en':'en'}[id]] = el.value; draft.dirty = true; err(id, ''); }); });
    function err(id, t){ var e = q('#err-' + id), w = q('#fw-' + id); if (!e) return; e.hidden = !t; e.textContent = t; w.classList.toggle('has-err', !!t); }
    function msg(t){ var e = q('#md-msg'); e.className = 'sp-msg err'; e.hidden = false; e.textContent = t; }
    var c = q('#md-cancel'); if (c) c.addEventListener('click', function(){ UI.closePanel(); });
    var s = q('#md-save'); if (s) s.addEventListener('click', function(){
      var code = draft.code.trim(), lid = draft.id.trim(), len = draft.en.trim(), bad = false;
      if (!x){ if (!code){ err('md-code', 'Isi kode.'); bad = true; } else if (!/^[a-z0-9_]+$/.test(code)){ err('md-code', 'Pakai huruf kecil, angka, atau garis bawah saja.'); bad = true; }
        else if (ty.values.some(function(o){ return o.code === code; })){ err('md-code', 'Kode "' + code + '" sudah ada di ' + ty.name + '.'); bad = true; } }
      if (!lid){ err('md-id', 'Isi label Indonesia.'); bad = true; }
      else if (ty.values.some(function(o){ return o !== x && o.id.trim().toLowerCase() === lid.toLowerCase(); })){ err('md-id', '"' + lid + '" sudah ada. Pakai label lain.'); bad = true; }
      if (bad){ var fe = body.querySelector('.has-err input'); if (fe) fe.focus(); return; }
      var before = x ? {id:x.id, en:x.en} : null, rec = x || {code:code, active:true, seed:false};
      rec.id = lid; rec.en = len; rec.by = 'Superadmin'; rec.at = Date.now();
      if (!x) ty.values.push(rec);
      if (!save()){ if (!x) ty.values.pop(); else { rec.id = before.id; rec.en = before.en; } msg('Belum tersimpan. Daftar lama tetap dipakai. Coba lagi.'); return; }
      var ch = x ? [['Label ID', before.id, lid], ['Label EN', before.en || '\u2014', len || '\u2014']].filter(function(z){ return z[1] !== z[2]; }) : [['Kode', '\u2014', code]];
      log(x ? 'Mengubah' : 'Menambah', ty, rec, ch);
      draft.dirty = false; UI.closePanel(); draw(); A.toast(x ? lid + ' disimpan.' : lid + ' ditambahkan ke ' + ty.name + '.');
    });
    function setActive(on){
      if (!on){
        UI.modal({title:'Nonaktifkan \u201c' + esc(x.id) + '\u201d?', body:'<p>Tidak bisa dipilih lagi' + (ty.used.length ? ' di ' + ty.used.map(esc).join(', ') : '') + ', dan baris CSV dengan kode <code>' + esc(x.code) + '</code> akan ditolak saat impor.</p><p class="hint">Item yang sudah memakainya tetap tampil. Bisa diaktifkan lagi kapan saja.</p>',
          actions:[{label:'Batal'}, {label:'Nonaktifkan \u201c' + x.id + '\u201d', kind:'primary', onClick:function(){ apply(false); }}]});
      } else apply(true);
      function apply(val){ x.active = val; x.by = 'Superadmin'; x.at = Date.now(); if (!save()){ x.active = !val; return; } log(val ? 'Mengaktifkan' : 'Menonaktifkan', ty, x, [['Status', val ? 'Nonaktif' : 'Aktif', val ? 'Aktif' : 'Nonaktif']]);
        draft.dirty = false; UI.closePanel(); draw(); A.toast(x.id + (val ? ' diaktifkan lagi.' : ' dinonaktifkan.')); }
    }
    var off = q('#md-off'); if (off) off.addEventListener('click', function(){ setActive(false); });
    var onb = q('#md-on'); if (onb) onb.addEventListener('click', function(){ setActive(true); });
    var del = q('#md-del'); if (del) del.addEventListener('click', function(){
      UI.modal({title:'Hapus \u201c' + esc(x.id) + '\u201d?', body:'<p>Nilai ini belum pernah dipakai. Kode <code>' + esc(x.code) + '</code> dihapus dari daftar ' + esc(ty.name) + '. Tidak bisa dipulihkan.</p>',
        actions:[{label:'Batal'}, {label:'Hapus \u201c' + x.id + '\u201d', kind:'danger', onClick:function(){ var k = ty.values.indexOf(x); ty.values.splice(k, 1); if (!save()){ ty.values.splice(k, 0, x); return; } log('Menghapus', ty, x); draft.dirty = false; UI.closePanel(); draw(); A.toast(x.id + ' dihapus.'); }}]});
    });
    var first = q(x ? '#md-id' : '#md-code'); if (first && ed) first.focus();
  }

  /* ---------- type panel (add / edit a category type, pick its icon) ---------- */
  function typePanel(ty){
    var d = {name:ty ? ty.name : '', desc:ty ? ty.desc : '', icon:ty ? ty.icon : 'tag', dirty:false};
    draft = d;
    body = UI.sidePanel(ty ? 'Ubah tipe' : 'Tambah tipe daftar', '', function(){ draft = null; });
    var p = document.getElementById('ui-panel'); if (p) p._beforeClose = function(){ if (d.dirty){ UI.modal({title:'Tutup tanpa menyimpan?', body:'<p>Perubahan pada tipe ini belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tutup', kind:'primary', onClick:function(){ p._force = true; UI.closePanel(); }}]}); return false; } };
    var inUse = ty && (!ty.custom || ty.values.some(function(x){ return x.seed; }));
    body.innerHTML = '<div class="tk-field" id="fw-mt-name"><label for="mt-name">Nama tipe</label><input id="mt-name" class="input" maxlength="50" value="' + esc(d.name) + '" placeholder="Misal: Jenis kegiatan lapangan" aria-describedby="err-mt-name"><p class="field-err" id="err-mt-name" hidden></p></div>' +
      '<div class="tk-field"><label for="mt-desc">Deskripsi</label><input id="mt-desc" class="input" maxlength="120" value="' + esc(d.desc) + '" placeholder="Untuk apa daftar ini dipakai"></div>' +
      '<div class="tk-field"><span class="md-lab" id="mt-ic-l">Ikon</span><div class="md-icons" role="radiogroup" aria-labelledby="mt-ic-l">' + UI.PICK.map(function(n){
        return '<button type="button" class="md-ic" role="radio" aria-checked="' + (d.icon === n) + '" data-ic="' + n + '" data-tt="' + n + '" aria-label="' + n + '">' + I(n, 'ic') + '</button>'; }).join('') + '</div></div>' +
      '<p class="hint md-hint">' + (ty && ty.used.length ? 'Dipakai di ' + ty.used.map(esc).join(', ') + '.' : 'Tipe baru belum muncul sebagai dropdown di modul lain. Menghubungkannya ke modul atau kolom CSV dikerjakan tim developer.') + '</p>' +
      '<div class="sp-msg" id="mt-msg" role="alert" hidden></div>' +
      '<div class="md-actions"><button type="button" class="btn btn-primary" id="mt-save">' + I('save') + (ty ? 'Simpan' : 'Tambah tipe') + '</button><button type="button" class="btn" id="mt-cancel">Batal</button></div>' +
      (ty ? (inUse ? '<p class="hint md-nodel">Tipe ini dipakai modul lain, jadi tidak bisa dihapus.</p>' : '<div class="sp-more md-more"><button type="button" class="link-btn" id="mt-del">' + I('trash') + 'Hapus tipe</button></div>') : '');
    function q(x){ return body.querySelector(x); }
    function err(t){ var e = q('#err-mt-name'); e.hidden = !t; e.textContent = t; q('#fw-mt-name').classList.toggle('has-err', !!t); }
    q('#mt-name').addEventListener('input', function(e){ d.name = e.target.value; d.dirty = true; err(''); });
    q('#mt-desc').addEventListener('input', function(e){ d.desc = e.target.value; d.dirty = true; });
    body.querySelectorAll('.md-ic').forEach(function(b){ b.addEventListener('click', function(){ d.icon = b.dataset.ic; d.dirty = true;
      body.querySelectorAll('.md-ic').forEach(function(o){ o.setAttribute('aria-checked', String(o === b)); }); }); });
    q('#mt-cancel').addEventListener('click', function(){ UI.closePanel(); });
    q('#mt-save').addEventListener('click', function(){
      var name = d.name.trim();
      if (!name){ err('Isi nama tipe.'); q('#mt-name').focus(); return; }
      if (db.types.some(function(t){ return t !== ty && t.name.trim().toLowerCase() === name.toLowerCase(); })){ err('"' + name + '" sudah ada. Pakai nama lain.'); q('#mt-name').focus(); return; }
      var before = ty ? {name:ty.name, desc:ty.desc, icon:ty.icon} : null, rec = ty;
      if (!ty){ var k = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'tipe'; while (type(k)) k += '_2';
        rec = {key:k, name:name, desc:d.desc.trim(), icon:d.icon, used:[], custom:true, values:[]}; db.types.push(rec); }
      else { ty.name = name; ty.desc = d.desc.trim(); ty.icon = d.icon; }
      if (!save()){ if (!ty) db.types.pop(); else { ty.name = before.name; ty.desc = before.desc; ty.icon = before.icon; } var m = q('#mt-msg'); m.className = 'sp-msg err'; m.hidden = false; m.textContent = 'Belum tersimpan. Coba lagi.'; return; }
      if (window.PECI_LOG) PECI_LOG.add({action:ty ? 'Mengubah' : 'Menambah', module:MOD, target:'Tipe: ' + name, changes:ty ? [['Nama', before.name, name]].filter(function(z){ return z[1] !== z[2]; }) : [], result:'Berhasil'});
      d.dirty = false; cur = rec.key; UI.closePanel(); history.replaceState(null, '', '#/master-data/' + rec.key); draw(); A.toast(ty ? name + ' disimpan.' : 'Tipe ' + name + ' ditambahkan. Lanjut tambah nilainya.');
    });
    var del = q('#mt-del'); if (del) del.addEventListener('click', function(){
      UI.modal({title:'Hapus tipe \u201c' + esc(ty.name) + '\u201d?', body:'<p>' + (ty.values.length ? ty.values.length + ' nilai di dalamnya ikut dihapus. ' : '') + 'Tipe ini belum dipakai modul mana pun. Tidak bisa dipulihkan.</p>',
        actions:[{label:'Batal'}, {label:'Hapus \u201c' + ty.name + '\u201d', kind:'danger', onClick:function(){ var i = db.types.indexOf(ty); db.types.splice(i, 1); if (!save()){ db.types.splice(i, 0, ty); return; }
          if (window.PECI_LOG) PECI_LOG.add({action:'Menghapus', module:MOD, target:'Tipe: ' + ty.name, changes:[], result:'Berhasil'});
          d.dirty = false; cur = db.types[0].key; UI.closePanel(); history.replaceState(null, '', '#/master-data'); draw(); A.toast('Tipe ' + ty.name + ' dihapus.'); }}]});
    });
    q('#mt-name').focus();
  }

  return {render:render, guard:{dirty:function(){ return !!(draft && draft.dirty); }, allows:function(){ return false; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pada nilai ini belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ draft = null; var p = document.getElementById('ui-panel'); if (p){ p._force = true; UI.closePanel(); } proceed(); }}]}); }}};
})();
