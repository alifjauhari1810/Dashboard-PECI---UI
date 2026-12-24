/* Katalog Gajah (layout G1): table of individuals + side panel edit.
   DRD DS-WLD-002 (elephant_code, name, sex female/male/unknown, estimated_age_years + age_reference_date, profile_image,
   description_id/en, publication_status) and DS-WLD-003 detail photos (Donor-only: image, body_part, caption_id/en, sort_order).
   KPI-WLD-003/004: gender and age structure counted from Published records; age = initial age + years since reference date.
   BR-01: official population is NOT the catalog count (Angka Kunci). Age bands editable (DD-002), body parts sample list (DD-012).
   Seed copied from the current website (names, ages, photos) and marked Contoh. */
window.PECI_KATALOG = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-katalog-v1', FEAT = 'katalog-gajah', YEAR = 365.25 * 864e5;
  var SEX = {female:'Betina', male:'Jantan', unknown:'Belum diketahui'};
  var BANDS0 = [['calf', 'Anak', 0], ['juvenile', 'Remaja', 3], ['subadult', 'Pradewasa', 8], ['adult', 'Dewasa', 16]];
  var PARTS = [['telinga_kiri', 'Telinga kiri'], ['telinga_kanan', 'Telinga kanan'], ['belalai', 'Belalai'], ['gading', 'Gading'], ['kaki', 'Kaki'],
    ['ekor', 'Ekor'], ['kepala', 'Kepala atau dahi'], ['tubuh', 'Tubuh atau bekas luka'], ['lainnya', 'Lainnya']];
  var PH = '../assets/gajah/', BODY = '../assets/body/';
  var A, db, F = {tab:'all', q:'', sex:'', band:''}, listState = 'normal', demoFail = false, draft = null, body = null;

  /* ---------- data ---------- */
  function seed(){
    var NAMES = {F:['Dara','Melati','Intan','Sari','Wulan','Kemala','Putri','Ratna','Ayu','Laila','Rinai','Seruni','Tiara','Cahaya','Kirana','Mawar','Nirmala','Puspa','Sekar','Lestari'],
      M:['Bima','Guntur','Tegar','Bintang','Rimba','Bayu','Sakti','Arjuna','Raja','Halilintar','Gagah','Samudra','Damar','Perkasa'], U:['Embun','Senja','Awan','Rintik']};
    var groups = [].concat(rep('adult', 18), rep('subadult', 9), rep('juvenile', 7), rep('calf', 4));
    var ages = {adult:[38,31,27,45,22,19,34,29,41,24,17,36,21,30,26,18,33,20], subadult:[12,9,14,10,8,13,11,9,15], juvenile:[5,3,6,4,7,4,5], calf:[1,2,1,2]};
    var used = {adult:0, subadult:0, juvenile:0, calf:0}, named = {F:0, M:0, U:0}, sx = '';
    for (var i = 0; i < 34; i++) sx += (i % 5 === 1 || i % 5 === 3 || i % 7 === 6) ? 'M' : 'F';
    var a = sx.split(''), have = a.filter(function(c){ return c === 'M'; }).length, j = a.length - 1;
    while (have > 14 && j >= 0){ if (a[j] === 'M'){ a[j] = 'F'; have--; } j--; } sx = a.join('') + 'UUUU';
    var t = new Date('2026-12-05T09:00:00').getTime(), ref = '2026-01-01';
    var list = groups.map(function(g, i){
      var s = sx[i], name = NAMES[s][named[s]++];
      var photo = g === 'calf' || g === 'juvenile' ? 'anak.webp' : s === 'M' && i % 2 === 0 ? 'sungai.webp' : ['lumpur.webp', 'hutan.webp', 'bukit.webp'][i % 3];
      return {name:name, sex:s === 'F' ? 'female' : s === 'M' ? 'male' : 'unknown', age:ages[g][used[g]++], ref:ref, photo:PH + photo, desc:{id:'', en:''}, status:'published',
        details:[['telinga.webp', 'telinga_kanan', 'Telinga', 'Ear'], ['ekor.webp', 'ekor', 'Ekor', 'Tail'], ['kaki.webp', 'kaki', 'Kaki', 'Leg'], ['belalai.webp', 'belalai', 'Belalai', 'Trunk']].map(function(d){ return {src:BODY + d[0], part:d[1], cap:{id:d[2], en:d[3]}}; })};
    }).sort(function(x, y){ return x.name.localeCompare(y.name, 'id'); });
    list.push({name:'Rintis', sex:'female', age:null, ref:'', photo:'', desc:{id:'', en:''}, status:'draft', details:[]});
    list.push({name:'Lembayung', sex:'male', age:40, ref:'2023-06-01', photo:PH + 'hutan.webp', desc:{id:'Tidak terpantau lagi sejak 2024.', en:'Not observed since 2024.'}, status:'archived', details:[]});
    list.forEach(function(e, k){ e.id = 'e' + (k + 1); e.code = 'PECI-ELP-' + String(k + 1).padStart(3, '0'); e.sample = true; e.by = PECI_UI.editor(e.id); e.at = t - k * 36e5; });
    return {items:list, bands:BANDS0.map(function(b){ return b.slice(); }), bandsBy:null, next:list.length + 1};
  }
  function rep(v, n){ var r = []; while (n--) r.push(v); return r; }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.items) { db = seed(); localStorage.setItem(KEY, JSON.stringify(db)); } }
  function save(){ if (demoFail){ A.toast('Belum tersimpan karena koneksi terputus. Data lama tetap tayang; coba lagi.'); return false; } try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ A.toast('Belum tersimpan. Foto mungkin terlalu besar.'); return false; } }
  function find(id){ return db.items.filter(function(e){ return e.id === id; })[0]; }
  function canEdit(){ var l = A.level ? A.level(FEAT) : 'publish'; return l === 'publish' || l === 'edit'; }
  function canPublish(){ return !A.level || A.level(FEAT) === 'publish'; }
  function ageNow(e){ if (e.age == null || e.age === '' || !e.ref) return null; return Number(e.age) + Math.max(0, (Date.now() - new Date(e.ref).getTime()) / YEAR); }
  function band(e, bands){ var a = ageNow(e); if (a == null) return null; bands = bands || db.bands; var r = bands[0]; bands.forEach(function(b){ if (a >= b[2]) r = b; }); return r[0]; }
  function bandName(k){ var b = db.bands.filter(function(x){ return x[0] === k; })[0]; return b ? b[1] : 'Usia belum diketahui'; }
  function bandRange(i, bands){ bands = bands || db.bands; var b = bands[i], n = bands[i + 1]; return n ? b[2] + '\u2013' + (n[2] - 1) + ' tahun' : b[2] + ' tahun ke atas'; }
  function ageText(e){ var a = ageNow(e); return a == null ? '<span class="nil">Belum diketahui</span>' : '\u00b1' + Math.floor(a) + ' tahun'; }
  function ini(n){ n = String(n || '?').replace(/^Contoh\s+/i, ''); var w = n.split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  function log(action, e, changes){ if (window.PECI_LOG) PECI_LOG.add({action:action, module:'Katalog Gajah', target:e ? e.name + ' (' + e.code + ')' : 'Kelompok usia', changes:changes || [], result:'Berhasil'}); }
  function pub(){ return db.items.filter(function(e){ return e.status === 'published'; }); }

  /* ---------- list ---------- */
  function chip(id, label, val, opts){
    return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '"><option value="">' + label + '</option>' +
      opts.map(function(o){ return '<option value="' + o[0] + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') + '</select>' + I('chev', 'ic chip-chev') +
      (val ? '<button type="button" class="chip-x" data-clear="' + id + '" aria-label="Hapus filter ' + label + '">' + I('x') + '</button>' : '') + '</span>';
  }
  function render(sub, helpers){
    A = helpers; load(); A.setCrumbs(['Data & peta', 'Katalog Gajah']); document.title = 'Katalog Gajah \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true" aria-label="Memuat"><div class="skel" style="width:220px;height:32px"></div><div class="skel" style="height:20px;width:420px;margin-top:16px"></div><div class="skel" style="height:420px;margin-top:28px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) drawList(); }, 300);
  }
  function drawList(focusSel){
    var ed = canEdit();
    var h = '<div class="page page-wide kg-page"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Katalog Gajah</h1>' +
      '<p class="page-desc">Profil individu gajah yang tampil di halaman Wildlife. Komposisi jenis kelamin dan usia di website dihitung dari individu yang tayang.</p></div>' +
      '<div class="kg-acts">' + (ed ? '<button type="button" class="btn" id="kg-bands">' + I('settings') + 'Atur kelompok usia</button><button type="button" class="btn btn-primary" id="kg-new" data-tt="Tambah individu (N)">' + I('plus') + 'Tambah individu</button>' : '') + '</div></div>';
    if (listState === 'gagal'){ A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Katalog belum bisa dimuat</h2><p>Koneksi ke server terputus. Katalog di website tetap tampil seperti terakhir. Coba muat ulang.</p><button type="button" class="btn" id="kg-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bindList(); }
    var all = listState === 'kosong' ? [] : db.items;
    if (!all.length){
      A.main.innerHTML = h + '<section class="empty"><h2>Belum ada individu di katalog</h2><p>Tambahkan individu pertama. Komposisi jenis kelamin dan usia di halaman Wildlife muncul setelah ada individu yang tayang.</p>' + (ed ? '<button type="button" class="btn btn-primary" id="kg-new2">' + I('plus') + 'Tambah individu</button>' : '') + '</section>' + demoBar() + '</div>';
      return bindList();
    }
    var P = all.filter(function(e){ return e.status === 'published'; }), cs = {female:0, male:0, unknown:0}; P.forEach(function(e){ cs[e.sex]++; });
    var SIC = {'kg-st-all':'<span class="ic ic-mask kg-sic" style="--m:url(../assets/ic-elephant-wwf.svg)" aria-hidden="true"></span>',
      'kg-st-f':'<svg class="ic kg-sic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/></svg>',
      'kg-st-m':'<svg class="ic kg-sic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="14" r="5"/><path d="M13.5 10.5L19 5M14.5 5H19v4.5"/></svg>',
      'kg-st-u':'<svg class="ic kg-sic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6M12 17h.01"/></svg>'};
    function stat(cls, label, n){ return '<div class="kg-stat ' + cls + '"><span class="kg-stat-k">' + SIC[cls] + label + '</span><span class="kg-stat-v">' + n + '</span></div>'; }
    h += '<div class="kg-stats" role="group" aria-label="Komposisi individu tayang">' + stat('kg-st-all', 'Individu tayang', P.length) + stat('kg-st-f', 'Betina', cs.female) +
      stat('kg-st-m', 'Jantan', cs.male) + stat('kg-st-u', 'Belum diketahui', cs.unknown) + '</div>' +
      '<p class="kg-sum-note">Dihitung dari katalog. Bukan populasi resmi; jumlah resmi diisi di <a href="#/angka-kunci">Angka Kunci</a>.</p>';
    var c = {all:all.length, published:0, draft:0, archived:0}; all.forEach(function(e){ c[e.status]++; });
    var q = F.q.trim().toLowerCase();
    var rows = all.filter(function(e){ return (F.tab === 'all' ? e.status !== 'archived' : e.status === F.tab) && (!F.sex || e.sex === F.sex) && (!F.band || (band(e) || 'unknown') === F.band) && (!q || (e.name + ' ' + e.code).toLowerCase().indexOf(q) > -1); });
    h += '<section class="lp" aria-label="Daftar individu"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Status">' +
      [['all', 'Aktif', c.published + c.draft], ['published', 'Published', c.published], ['draft', 'Draft', c.draft], ['archived', 'Archived', c.archived]].map(function(t){
        return '<button type="button" class="tab" data-tab="' + t[0] + '" aria-pressed="' + (F.tab === t[0]) + '">' + t[1] + ' <span class="tab-n">' + t[2] + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters"><label class="sr-only" for="kg-q">Cari individu</label><span class="search">' + I('search') + '<input id="kg-q" class="input input-search" type="search" placeholder="Cari nama atau kode" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      chip('kg-sex', 'Jenis kelamin', F.sex, [['female', 'Betina'], ['male', 'Jantan'], ['unknown', 'Belum diketahui']]) +
      chip('kg-band', 'Usia', F.band, db.bands.map(function(b){ return [b[0], b[1]]; }).concat([['unknown', 'Belum diketahui']])) +
      (F.q || F.sex || F.band ? '<button type="button" class="link-btn" id="kg-reset">Reset</button>' : '') + '</div></div>';
    if (!rows.length){
      h += '<div class="lp-empty">' + (F.q || F.sex || F.band ? '<h2>Tidak ada individu yang cocok</h2><p>Coba kata kunci lain atau longgarkan filter.</p><button type="button" class="btn btn-sm" id="kg-reset2">Reset filter</button>' :
        F.tab === 'archived' ? '<h2>Tidak ada individu di arsip</h2><p>Individu yang diarsipkan tidak tampil di website dan bisa dipulihkan dari sini.</p>' : '<h2>Belum ada individu ' + (F.tab === 'draft' ? 'draft' : 'tayang') + '</h2><p>Buka tab Aktif untuk melihat semua individu.</p>') + '</div></section>';
    } else {
      h += '<table class="table kg-table"><caption class="sr-only">Daftar individu gajah</caption><thead><tr><th scope="col" class="col-thumb"><span class="sr-only">Foto</span></th><th scope="col">Nama</th><th scope="col" class="kg-c-sex">Jenis kelamin</th><th scope="col" class="kg-c-age">Usia</th><th scope="col" class="kg-c-det">Foto detail</th><th scope="col" class="kg-c-st">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(e){
        var b = band(e);
        h += '<tr data-id="' + e.id + '"><td class="col-thumb">' + (e.photo ? '<img class="thumb" src="' + esc(e.photo) + '" alt="">' : '<span class="thumb kg-nophoto" title="Belum ada foto">' + I('image') + '</span>') + '</td>' +
          '<td class="col-title"><button type="button" class="row-link el-open" data-open="' + e.id + '">' + esc(e.name) + '</button><span class="row-meta">' + esc(e.code) + '</span></td>' +
          '<td><span class="kg-sex kg-' + e.sex + '"><i aria-hidden="true"></i>' + SEX[e.sex] + '</span></td>' +
          '<td class="kg-age">' + ageText(e) + (b ? '<span class="row-meta">' + bandName(b) + '</span>' : '') + '</td>' +
          '<td>' + (e.details.length ? e.details.length + ' foto <span class="row-meta">Donor-only</span>' : '<span class="nil">Belum ada</span>') + '</td>' +
          '<td>' + UI.statusBadge(e.status) + '</td>' +
          '<td><span class="ak-when" title="' + esc(e.by) + '"><span class="av av-sm" aria-hidden="true">' + ini(e.by) + '</span>' + UI.when(e.at) + '</span></td>' +
          '<td class="col-menu"><div class="row-actions"><button type="button" class="icon-btn row-quick" data-open="' + e.id + '" data-tt="Edit" aria-label="Edit ' + esc(e.name) + '">' + I('edit') + '</button>' +
          (ed ? '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(e.name) + '">' + I('more', 'ic') + '</button>' : '') + '</div></td></tr>';
      });
      h += '</tbody></table></section>';
      if (all.some(function(e){ return e.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Nama, usia, dan foto disalin dari website saat ini, bukan data lapangan.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>'; bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el){ el.focus(); if (el.setSelectionRange && el.type === 'search') el.setSelectionRange(el.value.length, el.value.length); } }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="kg-state"><span class="tag-demo">Demo</span> State</label><select id="kg-state">' +
      [['normal', 'Normal'], ['kosong', 'Katalog kosong'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="kg-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="kg-seed">Kembalikan data contoh</button></div>';
  }
  function bindList(){
    var m = A.main;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#kg-new', 'click', function(){ openPanel(null); }); on('#kg-new2', 'click', function(){ openPanel(null); });
    on('#kg-bands', 'click', openBands);
    on('#kg-retry', 'click', function(){ listState = 'normal'; render(null, A); });
    on('#kg-state', 'change', function(e){ listState = e.target.value; drawList('#kg-state'); });
    on('#kg-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#kg-seed', 'click', function(){ db = seed(); var f = demoFail; demoFail = false; save(); demoFail = f; drawList(); A.toast('Data contoh dikembalikan.'); });
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.tab = b.dataset.tab; drawList('.tab[data-tab="' + F.tab + '"]'); }); });
    on('#kg-q', 'input', function(e){ F.q = e.target.value; drawList('#kg-q'); });
    on('#kg-sex', 'change', function(e){ F.sex = e.target.value; drawList('#kg-sex'); });
    on('#kg-band', 'change', function(e){ F.band = e.target.value; drawList('#kg-band'); });
    m.querySelectorAll('[data-clear]').forEach(function(x){ x.addEventListener('click', function(){ if (x.dataset.clear === 'kg-sex') F.sex = ''; else F.band = ''; drawList('#kg-q'); }); });
    function reset(){ F.q = ''; F.sex = ''; F.band = ''; drawList('#kg-q'); }
    on('#kg-reset', 'click', reset); on('#kg-reset2', 'click', reset);
    m.querySelectorAll('[data-open]').forEach(function(b){ b.addEventListener('click', function(ev){ ev.stopPropagation(); openPanel(b.dataset.open); }); });
    m.querySelectorAll('.kg-table tbody tr').forEach(function(tr){ tr.addEventListener('click', function(ev){ if (ev.target.closest('button,a')) return; openPanel(tr.dataset.id); }); });
    m.querySelectorAll('.row-more').forEach(function(btn){ btn.addEventListener('click', function(ev){
      ev.stopPropagation(); var e = find(btn.closest('tr').dataset.id), it = [{label:'Edit', icon:'edit', onClick:function(){ openPanel(e.id); }}];
      if (e.status === 'archived'){ it.push({label:'Pulihkan ke draft', icon:'restore', onClick:function(){ restore(e); }}); it.push({sep:true}); it.push({label:'Hapus', icon:'trash', onClick:function(){ remove(e); }}); }
      else { if (e.status === 'published' && canPublish()) it.push({label:'Jadikan draft', icon:'undo', onClick:function(){ unpublish(e); }}); it.push({sep:true}); it.push({label:'Arsipkan', icon:'archive', onClick:function(){ archive(e); }}); }
      UI.rowMenu(btn, it);
    }); });
  }

  /* ---------- risky actions ---------- */
  function impactText(e, from, to){
    var b = band(e); var gone = from === 'published' && to !== 'published', add = to === 'published' && from !== 'published';
    if (!gone && !add) return '';
    return '<p>Komposisi di halaman Wildlife berubah: ' + SEX[e.sex].toLowerCase() + ' ' + (gone ? '\u22121' : '+1') + (b ? ', ' + bandName(b).toLowerCase() + ' ' + (gone ? '\u22121' : '+1') : '') + '.</p>';
  }
  function setStatus(e, to, verb){ var from = e.status; e.status = to; e.at = Date.now(); e.by = 'Superadmin'; if (!save()){ e.status = from; return false; } log(verb, e, [['Status', from, to]]); return true; }
  function archive(e){
    UI.modal({title:'Arsipkan \u201c' + esc(e.name) + '\u201d?', body:'<p>Profil ' + esc(e.name) + ' dan ' + e.details.length + ' foto detail tidak tampil lagi di website.</p>' + impactText(e, e.status, 'archived') + '<p class="hint">Bisa dipulihkan dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan \u201c' + e.name + '\u201d', kind:'primary', onClick:function(){ if (setStatus(e, 'archived', 'Mengarsipkan')){ UI.closePanel(); drawList(); A.toast(e.name + ' diarsipkan.'); } }}]});
  }
  function unpublish(e){
    UI.modal({title:'Jadikan \u201c' + esc(e.name) + '\u201d draft?', body:'<p>Profil tidak tampil di website sampai dipublikasikan lagi.</p>' + impactText(e, 'published', 'draft'),
      actions:[{label:'Batal'}, {label:'Jadikan draft', kind:'primary', onClick:function(){ if (setStatus(e, 'draft', 'Menjadikan draft')){ refresh(e); A.toast(e.name + ' dijadikan draft.'); } }}]});
  }
  function restore(e){ if (setStatus(e, 'draft', 'Memulihkan')){ refresh(e); A.toast(e.name + ' dipulihkan sebagai draft.'); } }
  function remove(e){
    UI.modal({title:'Hapus \u201c' + esc(e.name) + '\u201d permanen?', body:'<p>Profil ' + esc(e.name) + ' (' + esc(e.code) + '), foto profil, dan ' + e.details.length + ' foto detail dihapus dan tidak bisa dipulihkan. Kode ' + esc(e.code) + ' tidak dipakai ulang.</p>',
      actions:[{label:'Batal'}, {label:'Hapus \u201c' + e.name + '\u201d', kind:'danger', onClick:function(){ var i = db.items.indexOf(e); db.items.splice(i, 1); if (!save()){ db.items.splice(i, 0, e); return; } log('Menghapus', e); UI.closePanel(); drawList(); A.toast(e.name + ' dihapus.'); }}]});
  }
  function refresh(e){ if (document.getElementById('ui-panel') && draft && draft.id === e.id){ draft = null; drawPanel(e); } if (location.hash.indexOf('#/katalog-gajah') === 0) drawList(); }

  /* ---------- side panel ---------- */
  function newItem(){ return {id:null, code:'PECI-ELP-' + String(db.next).padStart(3, '0'), name:'', sex:'unknown', age:'', ref:'', photo:'', desc:{id:'', en:''}, status:'draft', details:[]}; }
  function clone(e){ return JSON.parse(JSON.stringify(e)); }
  function openPanel(id){
    var e = id ? find(id) : newItem(); if (!e) return;
    draft = null;
    body = UI.sidePanel(id ? 'Individu gajah' : 'Tambah individu', '', function(){ draft = null; });
    var p = document.getElementById('ui-panel'); p.querySelector('.side-panel').classList.add('kg-panel');
    p._beforeClose = function(){
      if (!draft || !draft.dirty) return true;
      UI.modal({title:'Tutup tanpa menyimpan?', body:'<p>Perubahan pada ' + esc(draft.e.name || 'individu baru') + ' belum disimpan dan akan hilang.</p>', actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tutup', onClick:function(){ draft = null; p._force = true; UI.closePanel(); }}]});
      return false;
    };
    drawPanel(e);
  }
  function drawPanel(orig, focusSel){
    if (!draft) draft = {id:orig.id, e:clone(orig), lang:'id', dirty:false, err:{}};
    var e = draft.e, ed = canEdit(), isNew = !orig.id, ro = !ed ? ' disabled' : '';
    var en = !!(e.desc.id.trim() && !e.desc.en.trim()) || e.details.some(function(d){ return d.cap.id.trim() && !d.cap.en.trim(); });
    var nEmpty = (e.desc.id.trim() && !e.desc.en.trim() ? 1 : 0) + e.details.filter(function(d){ return d.cap.id.trim() && !d.cap.en.trim(); }).length;
    var a = ageNow(e), b = band(e);
    function prop(ic, k, v, forId, err){ return '<div class="pr ak-pr' + (err ? ' has-err' : '') + '"><' + (forId ? 'label for="' + forId + '"' : 'span') + ' class="pr-k">' + I(ic) + k + '</' + (forId ? 'label' : 'span') + '><div class="pr-v">' + v + (err ? '<span class="pr-err" role="alert">' + err + '</span>' : '') + '</div></div>'; }
    var h = '<div class="kg-photo">' + (e.photo ? '<img src="' + esc(e.photo) + '" alt="Foto profil ' + esc(e.name) + '">' : '<div class="kg-photo-empty' + (draft.err.photo ? ' is-err' : '') + '">' + I('image') + '<span>Foto profil wajib sebelum tayang</span></div>') +
      (ed ? '<label class="btn btn-sm kg-photo-btn">' + I('upload') + (e.photo ? 'Ganti foto' : 'Pilih foto') + '<input type="file" id="kp-photo" accept="image/jpeg,image/png,image/webp" class="sr-only"></label>' : '') + '</div>' +
      '<p class="hint kg-photo-hint">JPG, PNG, atau WebP, maks 5 MB. Tampil di kartu katalog (Public).</p>';
    /* status block */
    var st = e.status, impact = st === 'published' ? 'Tayang di halaman Wildlife untuk semua pengunjung.' : st === 'archived' ? 'Diarsipkan. Tidak tampil di website.' : 'Belum tampil di website.';
    h += '<div class="kg-status"><div>' + UI.statusBadge(st) + '<p class="kg-impact">' + impact + '</p></div>' +
      (ed && st !== 'archived' ? '<div class="kg-btns">' + (canPublish() ? '<button type="button" class="btn btn-primary" id="kp-pub"' + (st === 'published' && !draft.dirty ? ' disabled' : '') + '>' + I('send') + (st === 'published' ? 'Simpan dan tayangkan' : 'Publish') + '</button>' : '') +
        (st !== 'published' ? '<button type="button" class="btn btn-ghost" id="kp-draft">' + I('save') + 'Simpan draft</button>' : '') + '</div>' : '') +
      (en && st !== 'archived' ? '<p class="kg-warn" role="status">' + I('globe', 'ic') + nEmpty + ' teks English kosong. Lengkapi sebelum Publish.</p>' : '') +
      (!canPublish() && ed ? '<p class="hint">Anda bisa menyimpan draft. Publish perlu izin Publish.</p>' : '') + '</div>';
    h += '<div class="sp-msg" id="kp-msg" role="alert" hidden></div>';
    h += '<fieldset class="sp-props kg-props"' + ro + '><legend class="sr-only">Data individu</legend>' +
      prop('tag', 'Kode', '<span class="pr-txt">' + esc(e.code) + '</span>') +
      prop('edit', 'Nama', '<input id="kp-name" class="pr-in" maxlength="60" value="' + esc(e.name) + '" placeholder="Nama individu">', 'kp-name', draft.err.name) +
      prop('users', 'Jenis kelamin', '<select id="kp-sex" class="pr-in">' + Object.keys(SEX).map(function(k){ return '<option value="' + k + '"' + (e.sex === k ? ' selected' : '') + '>' + SEX[k] + '</option>'; }).join('') + '</select>', 'kp-sex') +
      prop('clock', 'Estimasi usia', '<span class="kg-ageinp"><input id="kp-age" class="pr-in" inputmode="decimal" value="' + esc(e.age == null ? '' : e.age) + '" placeholder="Kosongkan bila belum diketahui"><span class="kg-unit">tahun</span></span>', 'kp-age', draft.err.age) +
      prop('cal', 'Per tanggal', '<input id="kp-ref" class="pr-in" type="date" max="' + new Date().toISOString().slice(0, 10) + '" value="' + esc(e.ref || '') + '">', 'kp-ref', draft.err.ref) +
      '</fieldset><p class="hint kg-agecalc">' + (a == null ? 'Usia belum diketahui: individu ini dihitung terpisah di grafik usia.' : 'Usia sekarang \u00b1' + Math.floor(a) + ' tahun, kelompok <strong>' + bandName(b) + '</strong>. Bertambah otomatis tiap tahun.') + '</p>';
    /* description bilingual */
    h += '<section class="kg-sec"><div class="kg-sec-h"><h3>Deskripsi</h3><span class="row-meta">Opsional</span></div><div class="pv-seg kg-lang" role="group" aria-label="Bahasa">' +
      [['id', 'Indonesia'], ['en', 'English']].map(function(l){ var miss = l[0] === 'en' && nEmpty; return '<button type="button" data-lang="' + l[0] + '" aria-pressed="' + (draft.lang === l[0]) + '">' + l[1] + (miss ? ' <span class="kg-miss">' + nEmpty + ' kosong</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<label class="sr-only" for="kp-desc">Deskripsi ' + (draft.lang === 'id' ? 'Indonesia' : 'English') + '</label><textarea id="kp-desc" class="input kg-desc" rows="3" maxlength="400"' + ro + ' placeholder="' + (draft.lang === 'id' ? 'Misal: betina dewasa yang sering terpantau di koridor tengah.' : 'English version of the description') + '">' + esc(e.desc[draft.lang]) + '</textarea>' +
      (draft.lang === 'en' && e.desc.id.trim() ? '<p class="hint kg-ref">ID: ' + esc(e.desc.id) + '</p>' : '') + '</section>';
    /* detail photos */
    h += '<section class="kg-sec"><div class="kg-sec-h"><h3>Foto detail</h3><span class="kg-donor"><i aria-hidden="true"></i>Donor-only</span></div>' +
      '<p class="hint">Ciri pengenal seperti takik telinga atau gading. Hanya tampil untuk donor yang masuk.</p>';
    if (!e.details.length) h += '<p class="kg-det-empty">Belum ada foto detail.</p>';
    else h += '<ol class="kg-dets">' + e.details.map(function(d, i){
      return '<li class="kg-det" data-i="' + i + '"' + (ed ? ' draggable="true"' : '') + '>' + (ed ? '<span class="kg-grip" tabindex="0" role="button" aria-label="Urutkan foto ' + (i + 1) + '. Alt + panah atas atau bawah untuk memindahkan" data-tt="Seret untuk mengurutkan">' + I('grip') + '</span>' : '') +
        '<img src="' + esc(d.src) + '" alt=""><div class="kg-det-f"><label class="sr-only" for="kd-part-' + i + '">Bagian tubuh foto ' + (i + 1) + '</label><select id="kd-part-' + i + '" class="input input-sm" data-part="' + i + '"' + ro + '><option value="">Bagian tubuh (opsional)</option>' +
        PARTS.map(function(p){ return '<option value="' + p[0] + '"' + (d.part === p[0] ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select>' +
        '<label class="sr-only" for="kd-cap-' + i + '">Keterangan ' + (draft.lang === 'id' ? 'Indonesia' : 'English') + ' foto ' + (i + 1) + '</label><input id="kd-cap-' + i + '" class="input input-sm' + (draft.lang === 'en' && d.cap.id.trim() && !d.cap.en.trim() ? ' kg-empty-en' : '') + '" data-cap="' + i + '" maxlength="120"' + ro + ' value="' + esc(d.cap[draft.lang]) + '" placeholder="' + (draft.lang === 'id' ? 'Keterangan' : 'Caption (English)') + (draft.lang === 'en' && d.cap.id ? ': ' + esc(d.cap.id) : '') + '"></div>' +
        (ed ? '<button type="button" class="icon-btn" data-del="' + i + '" data-tt="Hapus foto" aria-label="Hapus foto detail ' + (i + 1) + '">' + I('trash') + '</button>' : '') + '</li>'; }).join('') + '</ol>';
    if (ed) h += '<label class="btn btn-sm kg-add-det">' + I('plus') + 'Tambah foto detail<input type="file" id="kp-det" accept="image/jpeg,image/png,image/webp" multiple class="sr-only"></label>';
    h += '</section>';
    if (!isNew) h += '<div class="sp-props kg-meta">' + prop('users', 'Diubah', '<span class="pr-txt">' + esc(orig.by) + ' \u00b7 ' + UI.when(orig.at) + '</span>') + '</div>';
    if (ed && !isNew) h += '<div class="sp-more">' + (st === 'archived' ? '<button type="button" class="link-btn" id="kp-restore">' + I('restore') + 'Pulihkan ke draft</button><button type="button" class="link-btn" id="kp-del">' + I('trash') + 'Hapus permanen</button>' :
      (st === 'published' && canPublish() ? '<button type="button" class="link-btn" id="kp-unpub">' + I('undo') + 'Jadikan draft</button>' : '') + '<button type="button" class="link-btn" id="kp-arch">' + I('archive') + 'Arsipkan</button>') + '</div>';
    if (!ed) h = '<p class="nopub">' + I('lock', 'ic') + 'Anda hanya bisa melihat. Mengubah katalog perlu izin Edit.</p>' + h;
    body.innerHTML = h; bindPanel(orig);
    if (focusSel){ var el = body.querySelector(focusSel); if (el){ el.focus(); if (el.setSelectionRange && el.value != null && el.type !== 'date' && el.tagName !== 'SELECT') try { el.setSelectionRange(el.value.length, el.value.length); } catch (x){} } }
  }
  function bindPanel(orig){
    var e = draft.e;
    function $(s){ return body.querySelector(s); }
    function on(s, ev, fn){ var el = $(s); if (el) el.addEventListener(ev, fn); }
    function dirty(){ draft.dirty = JSON.stringify(e) !== JSON.stringify(orig.id ? stripRef(orig) : stripRef(newItemFor(e))); var p = $('#kp-pub'); if (p && e.status === 'published') p.disabled = !draft.dirty; }
    function redraw(sel){ drawPanel(orig, sel); }
    on('#kp-name', 'input', function(ev){ e.name = ev.target.value; delete draft.err.name; dirty(); });
    on('#kp-sex', 'change', function(ev){ e.sex = ev.target.value; dirty(); });
    on('#kp-age', 'change', function(ev){ var v = ev.target.value.trim().replace(',', '.'); e.age = v === '' ? '' : v; delete draft.err.age; if (v !== '' && !e.ref) e.ref = new Date().toISOString().slice(0, 10); dirty(); redraw('#kp-ref'); });
    on('#kp-ref', 'change', function(ev){ e.ref = ev.target.value; delete draft.err.ref; dirty(); redraw('#kp-ref'); });
    on('#kp-desc', 'input', function(ev){ e.desc[draft.lang] = ev.target.value; dirty(); });
    on('#kp-desc', 'change', function(){ redraw(); });
    body.querySelectorAll('[data-lang]').forEach(function(b){ b.addEventListener('click', function(){ draft.lang = b.dataset.lang; redraw('[data-lang="' + draft.lang + '"]'); }); });
    body.querySelectorAll('[data-part]').forEach(function(s){ s.addEventListener('change', function(){ e.details[s.dataset.part].part = s.value; dirty(); }); });
    body.querySelectorAll('[data-cap]').forEach(function(s){ s.addEventListener('input', function(){ e.details[s.dataset.cap].cap[draft.lang] = s.value; dirty(); }); s.addEventListener('change', function(){ redraw(); }); });
    body.querySelectorAll('[data-del]').forEach(function(b){ b.addEventListener('click', function(){ e.details.splice(Number(b.dataset.del), 1); dirty(); redraw('.kg-add-det'); }); });
    function readImgs(files, cb){ var out = [], n = files.length; if (!n) return; Array.prototype.forEach.call(files, function(f, k){
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)){ msg('err', '"' + f.name + '" bukan JPG, PNG, atau WebP.'); n--; return; }
      if (f.size > 5 * 1048576){ msg('err', '"' + f.name + '" lebih dari 5 MB.'); n--; return; }
      var r = new FileReader(); r.onload = function(){ out[k] = r.result; if (out.filter(Boolean).length === n) cb(out.filter(Boolean)); }; r.readAsDataURL(f); }); }
    on('#kp-photo', 'change', function(ev){ readImgs(ev.target.files, function(r){ e.photo = r[0]; delete draft.err.photo; dirty(); redraw('.kg-photo-btn'); }); });
    on('#kp-det', 'change', function(ev){ readImgs(ev.target.files, function(r){ r.forEach(function(s){ e.details.push({src:s, part:'', cap:{id:'', en:''}}); }); dirty(); redraw('.kg-add-det'); }); });
    /* reorder: drag + Alt+Arrow on grip */
    var from = null;
    body.querySelectorAll('.kg-det').forEach(function(li){
      li.addEventListener('dragstart', function(){ from = Number(li.dataset.i); li.classList.add('is-drag'); });
      li.addEventListener('dragend', function(){ li.classList.remove('is-drag'); });
      li.addEventListener('dragover', function(ev){ ev.preventDefault(); });
      li.addEventListener('drop', function(ev){ ev.preventDefault(); var to = Number(li.dataset.i); if (from == null || from === to) return; var x = e.details.splice(from, 1)[0]; e.details.splice(to, 0, x); from = null; dirty(); redraw(); });
    });
    body.querySelectorAll('.kg-grip').forEach(function(g){ g.addEventListener('keydown', function(ev){
      if (!ev.altKey || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return; ev.preventDefault();
      var i = Number(g.parentNode.dataset.i), j = i + (ev.key === 'ArrowUp' ? -1 : 1); if (j < 0 || j >= e.details.length) return;
      var x = e.details.splice(i, 1)[0]; e.details.splice(j, 0, x); dirty(); redraw('.kg-det[data-i="' + j + '"] .kg-grip'); A.toast('Foto dipindah ke urutan ' + (j + 1) + '.');
    }); });
    function msg(kind, t){ var m = $('#kp-msg'); m.className = 'sp-msg ' + kind; m.hidden = false; m.textContent = t; }
    function check(publish){
      var er = {};
      if (!e.name.trim()) er.name = 'Nama wajib diisi';
      else if (db.items.some(function(x){ return x.id !== orig.id && x.name.trim().toLowerCase() === e.name.trim().toLowerCase(); })) er.name = 'Nama sudah dipakai individu lain';
      if (e.age !== '' && e.age != null && !/^\d+(\.\d+)?$/.test(String(e.age))) er.age = 'Isi angka, misal 12 atau 12.5';
      else if (e.age !== '' && e.age != null && Number(e.age) > 80) er.age = 'Usia lebih dari 80 tahun, periksa lagi';
      if (e.age !== '' && e.age != null && !e.ref) er.ref = 'Tanggal wajib bila usia diisi';
      if (e.ref && e.ref > new Date().toISOString().slice(0, 10)) er.ref = 'Tidak boleh tanggal mendatang';
      if (publish && !e.photo) er.photo = 1;
      draft.err = er; return er;
    }
    function commit(status, verb){
      var er = check(status === 'published');
      var enMiss = status === 'published' && ((e.desc.id.trim() && !e.desc.en.trim()) || e.details.some(function(d){ return d.cap.id.trim() && !d.cap.en.trim(); }));
      if (Object.keys(er).length || enMiss){
        redraw(er.name ? '#kp-name' : er.age ? '#kp-age' : er.ref ? '#kp-ref' : enMiss ? '[data-lang="en"]' : '.kg-photo-btn');
        var need = []; if (er.name) need.push('nama'); if (er.age || er.ref) need.push('usia'); if (er.photo) need.push('foto profil'); if (enMiss) need.push('teks English'); msg('err', 'Lengkapi ' + need.join(', ') + (status === 'published' ? ' sebelum Publish.' : ' sebelum menyimpan.'));
        return;
      }
      var isNew = !orig.id, before = isNew ? null : clone(orig), was = orig.status;
      e.name = e.name.trim(); e.age = e.age === '' || e.age == null ? null : Number(e.age); if (e.age == null) e.ref = e.ref || '';
      var target = isNew ? null : orig;
      function apply(){
        var rec = Object.assign(target || {}, clone(e), {status:status, by:'Superadmin', at:Date.now(), sample:false});
        if (isNew){ rec.id = 'e' + Date.now().toString(36); db.items.unshift(rec); db.next++; }
        if (!save()){ if (isNew){ db.items.shift(); db.next--; } else Object.assign(orig, before); return; }
        var ch = [['Status', was || '\u2014', status]]; if (before){ if (before.name !== rec.name) ch.push(['Nama', before.name, rec.name]); if (before.sex !== rec.sex) ch.push(['Jenis kelamin', SEX[before.sex], SEX[rec.sex]]); if (String(before.age) !== String(rec.age)) ch.push(['Usia', before.age == null ? '\u2014' : before.age, rec.age == null ? '\u2014' : rec.age]); if (before.details.length !== rec.details.length) ch.push(['Foto detail', before.details.length, rec.details.length]); }
        log(isNew ? 'Menambah' : verb, rec, ch);
        draft = null; drawPanel(rec); drawList(); A.toast(rec.name + (status === 'published' ? ' ditayangkan di halaman Wildlife.' : ' disimpan sebagai draft.'));
      }
      if (status === 'published' && was !== 'published'){
        UI.modal({title:'Publish \u201c' + esc(e.name) + '\u201d?', body:'<p>Profil tampil di katalog halaman Wildlife untuk semua pengunjung' + (e.details.length ? '; ' + e.details.length + ' foto detail hanya untuk donor' : '') + '.</p>' + impactText(Object.assign({}, e), was || 'draft', 'published'),
          actions:[{label:'Batal'}, {label:'Publish \u201c' + e.name + '\u201d', kind:'primary', onClick:apply}]});
      } else apply();
    }
    on('#kp-pub', 'click', function(){ commit('published', orig.status === 'published' ? 'Mengubah' : 'Mempublikasikan'); });
    on('#kp-draft', 'click', function(){ commit('draft', 'Menyimpan draft'); });
    on('#kp-arch', 'click', function(){ archive(orig); });
    on('#kp-unpub', 'click', function(){ unpublish(orig); });
    on('#kp-restore', 'click', function(){ restore(orig); });
    on('#kp-del', 'click', function(){ remove(orig); });
  }
  function stripRef(o){ var c = clone(o); delete c.by; delete c.at; delete c.sample; return c; }
  function newItemFor(e){ var n = newItem(); n.code = e.code; return n; }

  /* ---------- age bands ---------- */
  function openBands(){
    var nb = db.bands.map(function(b){ return b.slice(); });
    function counts(bands){ var c = {}; bands.forEach(function(b){ c[b[0]] = 0; }); var u = 0; pub().forEach(function(e){ var k = band(e, bands); if (k) c[k]++; else u++; }); c.unknown = u; return c; }
    function body(){
      var err = '', ok = true;
      for (var i = 1; i < nb.length; i++){ if (!(nb[i][2] > nb[i - 1][2])){ ok = false; err = 'Usia awal ' + nb[i][1] + ' harus lebih besar dari ' + nb[i - 1][1] + '.'; break; } }
      var c0 = counts(db.bands), c1 = ok ? counts(nb) : c0;
      return '<p>Dipakai untuk grafik struktur usia di halaman Wildlife dan filter Usia di sini. Setiap kelompok berlanjut sampai usia awal kelompok berikutnya, jadi tidak ada celah atau tumpang tindih.</p>' +
        '<table class="table kg-bands"><thead><tr><th scope="col">Kelompok</th><th scope="col">Mulai usia (tahun)</th><th scope="col">Rentang</th><th scope="col" class="num">Individu tayang</th></tr></thead><tbody>' +
        nb.map(function(b, i){ var d = c1[b[0]] - c0[b[0]];
          return '<tr><td>' + esc(b[1]) + '</td><td>' + (i === 0 ? '<span class="pr-txt">0</span>' : '<label class="sr-only" for="kb-' + i + '">Usia awal ' + esc(b[1]) + '</label><input id="kb-' + i + '" class="input input-sm kg-bin" type="number" min="1" max="79" value="' + b[2] + '" data-b="' + i + '">') + '</td>' +
            '<td>' + (ok ? bandRange(i, nb) : '\u2014') + '</td><td class="num">' + c1[b[0]] + (d ? ' <span class="kg-d ' + (d > 0 ? 'is-up' : 'is-down') + '">' + (d > 0 ? '+' : '\u2212') + Math.abs(d) + '</span>' : '') + '</td></tr>'; }).join('') +
        '<tr class="kg-unk"><td>Belum diketahui</td><td colspan="2" class="row-meta">Tanpa estimasi usia</td><td class="num">' + c1.unknown + '</td></tr></tbody></table>' +
        (err ? '<p class="pr-err" role="alert">' + err + '</p>' : '') + '<p class="hint">Nilai awal mengikuti website saat ini (Contoh). Batas resmi menunggu konfirmasi tim Wildlife (DD-002).</p>';
    }
    function draw(focusId){
      var m = document.querySelector('#ui-modal .modal-body') || document.querySelector('#ui-modal .modal > div:nth-child(2)');
      var host = document.getElementById('kg-bands-body'); if (!host) return; host.innerHTML = body(); bind(); if (focusId){ var f = document.getElementById(focusId); if (f) f.focus(); }
    }
    function bind(){ document.querySelectorAll('.kg-bin').forEach(function(inp){ inp.addEventListener('change', function(){ nb[inp.dataset.b][2] = Math.max(1, Math.min(79, parseInt(inp.value, 10) || 0)); draw(inp.id); }); }); }
    UI.modal({title:'Atur kelompok usia', body:'<div id="kg-bands-body">' + body() + '</div>', actions:[{label:'Batal'}, {label:'Simpan kelompok usia', kind:'primary', onClick:function(){
      for (var i = 1; i < nb.length; i++) if (!(nb[i][2] > nb[i - 1][2])){ A.toast('Urutan usia awal belum benar. Kelompok usia tidak disimpan.'); return; }
      var old = db.bands; if (JSON.stringify(old) === JSON.stringify(nb)){ A.toast('Tidak ada perubahan.'); return; }
      db.bands = nb; db.bandsBy = {by:'Superadmin', at:Date.now()}; if (!save()){ db.bands = old; return; }
      log('Mengubah kelompok usia', null, nb.map(function(b, i){ return [b[1], bandRange(i, old), bandRange(i, nb)]; }).filter(function(r){ return r[1] !== r[2]; }));
      drawList(); A.toast('Kelompok usia disimpan. Grafik usia di Wildlife sudah memakai batas baru.');
    }}]});
    var mo = document.querySelector('#ui-modal .modal'); if (mo) mo.classList.add('kg-bands-modal');
    bind();
  }

  return {render:render, guard:{dirty:function(){ return !!(draft && draft.dirty); }, allows:function(){ return false; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pada individu belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ draft = null; var p = document.getElementById('ui-panel'); if (p){ p._force = true; UI.closePanel(); } proceed(); }}]}); }}};
})();
