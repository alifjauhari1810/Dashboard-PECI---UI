/* Teknologi Konservasi (layout T1): ordered table + side panel. DRD DS-WLD-006 (CRUD/publish, Public, F-ADM-13, VIS-WLD-010):
   name_id/name_en (required), description_id/description_en (required), image (DRD: optional; required before Publish per user decision, JPG/PNG/WebP).
   Display order follows the current Wildlife page (not in DRD: perlu konfirmasi). The website shows the photo only;
   without a photo the card shows "Foto belum tersedia". Seed = 5 website cards, marked Contoh. */
window.PECI_TEKNO = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-tekno-v1', FEAT = 'teknologi', MOD = 'Teknologi Konservasi';
  var A, db, F = {tab:'all', q:''}, listState = 'normal', demoFail = false, draft = null, body = null;
  function seed(){
    var P = '../assets/tech/', t = new Date('2026-12-04T10:00:00').getTime();
    var L = [['sound', 'bioakustik.webp', 'Bioakustik', 'Bioacoustics', 'Merekam suara frekuensi rendah gajah, lalu mengirim peringatan dini ke petugas dan warga.', 'Records low-frequency elephant calls and sends early warnings to rangers and residents.'],
      ['gps', 'kalung-gps.webp', 'Kalung GPS', 'GPS collar', 'Melacak pergerakan gajah secara langsung, jadi area rawan konflik diketahui lebih awal.', 'Tracks elephant movement live, so conflict-prone areas are known earlier.'],
      ['drone', 'drone-termal.webp', 'Drone termal', 'Thermal drone', 'Melihat gajah di malam hari atau cuaca buruk dan membantu memperkirakan jumlah populasi.', 'Spots elephants at night or in bad weather and helps estimate population size.'],
      ['thermal', 'kamera-termal.webp', 'Kamera termal genggam', 'Handheld thermal camera', 'Membantu tim patroli melihat gajah dalam gelap dan bergerak lebih cepat.', 'Helps patrol teams see elephants in the dark and move faster.'],
      ['efence', 'pagar-listrik.webp', 'Pagar listrik komunal', 'Community electric fence', 'Dikelola bersama warga untuk menahan gajah masuk kebun tanpa melukainya.', 'Managed with residents to keep elephants out of farms without harming them.']];
    var items = L.map(function(r, i){ return {id:'t' + (i + 1), icon:r[0], photo:P + r[1], name:{id:r[2], en:r[3]}, desc:{id:r[4], en:r[5]}, status:'published', sample:true, by:PECI_UI.editor('t' + (i + 1)), at:t - i * 5e6}; });
    items.push({id:'t6', icon:'tower', photo:'', name:{id:'Menara pantau', en:''}, desc:{id:'', en:''}, status:'draft', sample:true, by:'Admin 1', at:t - 30 * 36e5});
    return {items:items};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.items){ db = seed(); try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (x){} } }
  function save(){ if (demoFail){ A.toast('Belum tersimpan karena koneksi terputus. Kartu di website tidak berubah; coba lagi.'); return false; } try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ A.toast('Belum tersimpan. Foto mungkin terlalu besar.'); return false; } }
  function find(id){ return db.items.filter(function(e){ return e.id === id; })[0]; }
  function canEdit(){ var l = A.level ? A.level(FEAT) : 'publish'; return l === 'publish' || l === 'edit'; }
  function canPublish(){ return !A.level || A.level(FEAT) === 'publish'; }
  function ini(n){ n = String(n || '?').replace(/^Contoh\s+/i, ''); var w = n.split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  function nm(e){ return e.name.id || e.name.en || 'Teknologi baru'; }
  function log(action, e, ch){ if (window.PECI_LOG) PECI_LOG.add({action:action, module:MOD, target:nm(e), changes:ch || [], result:'Berhasil'}); }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function pubPos(e){ return db.items.filter(function(x){ return x.status === 'published'; }).indexOf(e) + 1; }
  function missing(e, l){ var m = []; if (!e.name[l].trim()) m.push('nama'); if (!e.desc[l].trim()) m.push('deskripsi'); return m; }

  /* ---------- list ---------- */
  function render(sub, helpers){
    A = helpers; load(); A.setCrumbs(['Data & peta', MOD]); document.title = MOD + ' \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true" aria-label="Memuat"><div class="skel" style="width:280px;height:32px"></div><div class="skel" style="height:360px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) drawList(); }, 300);
  }
  function drawList(focusSel){
    var ed = canEdit();
    var h = '<div class="page page-wide kg-page"><div class="page-head"><div><h1 class="page-title" tabindex="-1">' + MOD + '</h1>' +
      '<p class="page-desc">Alat yang dipakai di lapangan, tampil sebagai kartu di halaman Wildlife sesuai urutan di tabel ini.</p></div>' +
      (ed ? '<button type="button" class="btn btn-primary" id="tk-new" data-tt="Tambah teknologi (N)">' + I('plus') + 'Tambah teknologi</button>' : '') + '</div>';
    if (listState === 'gagal'){ A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Daftar teknologi belum bisa dimuat</h2><p>Koneksi ke server terputus. Kartu di halaman Wildlife tetap tampil seperti terakhir. Coba muat ulang.</p><button type="button" class="btn" id="tk-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bindList(); }
    var all = listState === 'kosong' ? [] : db.items;
    if (!all.length){ A.main.innerHTML = h + '<section class="empty"><h2>Belum ada teknologi konservasi</h2><p>Halaman Wildlife menampilkan "Konten teknologi konservasi belum tersedia" sampai ada teknologi yang tayang.</p>' + (ed ? '<button type="button" class="btn btn-primary" id="tk-new2">' + I('plus') + 'Tambah teknologi</button>' : '') + '</section>' + demoBar() + '</div>'; return bindList(); }
    var c = {published:0, draft:0, archived:0}; all.forEach(function(e){ c[e.status]++; });
    var q = F.q.trim().toLowerCase(), canDrag = ed && !q && F.tab === 'all';
    var rows = all.filter(function(e){ return (F.tab === 'all' ? e.status !== 'archived' : e.status === F.tab) && (!q || (e.name.id + ' ' + e.name.en).toLowerCase().indexOf(q) > -1); });
    h += '<section class="lp" aria-label="Daftar teknologi"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Status">' +
      [['all', 'Aktif', c.published + c.draft], ['published', 'Published', c.published], ['draft', 'Draft', c.draft], ['archived', 'Archived', c.archived]].map(function(t){
        return '<button type="button" class="tab" data-tab="' + t[0] + '" aria-pressed="' + (F.tab === t[0]) + '">' + t[1] + ' <span class="tab-n">' + t[2] + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters"><label class="sr-only" for="tk-q">Cari teknologi</label><span class="search">' + I('search') + '<input id="tk-q" class="input input-search" type="search" placeholder="Cari nama" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      (F.q ? '<button type="button" class="link-btn" id="tk-reset">Reset</button>' : '') + '</div></div>';
    if (ed && F.tab === 'all' && rows.length > 1) h += '<p class="pk-order">' + (canDrag ? I('grip', 'ic') + 'Seret baris atau tekan Alt + \u2191\u2193 pada pegangan untuk mengubah urutan kartu di Wildlife. Draft tidak ikut tampil.' : 'Kosongkan pencarian untuk mengubah urutan.') + '</p>';
    if (!rows.length){
      h += '<div class="lp-empty">' + (F.q ? '<h2>Tidak ada teknologi yang cocok</h2><p>Coba nama lain, dalam bahasa Indonesia atau English.</p><button type="button" class="btn btn-sm" id="tk-reset2">Reset pencarian</button>' :
        F.tab === 'archived' ? '<h2>Tidak ada teknologi di arsip</h2><p>Teknologi yang diarsipkan tidak tampil di website dan bisa dipulihkan dari sini.</p>' : '<h2>Belum ada teknologi ' + (F.tab === 'draft' ? 'draft' : 'tayang') + '</h2><p>Buka tab Aktif untuk melihat semua teknologi.</p>') + '</div></section>';
    } else {
      h += '<table class="table kg-table pk-table tk-table"><caption class="sr-only">Daftar teknologi konservasi</caption><thead><tr>' + (canDrag ? '<th scope="col" class="pk-c-grip"><span class="sr-only">Urutan</span></th>' : '') +
        '<th scope="col" class="pk-c-no">Urutan</th><th scope="col" class="col-thumb"><span class="sr-only">Foto</span></th><th scope="col">Nama</th><th scope="col" class="pk-c-desc">Deskripsi</th><th scope="col" class="kg-c-st">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(e){
        var pos = e.status === 'published' ? pubPos(e) : 0, en = missing(e, 'en');
        h += '<tr data-id="' + e.id + '"' + (canDrag ? ' draggable="true"' : '') + '>' + (canDrag ? '<td class="pk-c-grip"><span class="kg-grip" tabindex="0" role="button" aria-label="Urutkan ' + esc(nm(e)) + '. Alt + panah atas atau bawah untuk memindahkan">' + I('grip') + '</span></td>' : '') +
          '<td class="pk-c-no">' + (pos ? pos : '<span class="nil">\u2014</span>') + '</td>' +
          '<td class="col-thumb">' + (e.photo ? '<img class="thumb" src="' + esc(e.photo) + '" alt="">' : '<span class="thumb kg-nophoto" title="Belum ada foto, wajib sebelum tayang">' + I('image') + '</span>') + '</td>' +
          '<td class="col-title"><button type="button" class="row-link el-open" data-open="' + e.id + '">' + esc(nm(e)) + '</button><span class="row-meta tk-meta">' + (e.name.en ? esc(e.name.en) : '<span class="tx-warn">Nama English kosong</span>') + '</span></td>' +
          '<td class="pk-c-desc"><span class="pk-desc">' + (e.desc.id ? esc(e.desc.id) : '<span class="nil">Belum ada</span>') + '</span>' + (e.desc.id && !e.desc.en.trim() ? '<span class="row-meta tx-warn">English kosong</span>' : '') + '</td>' +
          '<td>' + UI.statusBadge(e.status) + '</td>' +
          '<td><span class="ak-when" title="' + esc(e.by) + '"><span class="av av-sm" aria-hidden="true">' + ini(e.by) + '</span>' + UI.when(e.at) + '</span></td>' +
          '<td class="col-menu"><div class="row-actions"><button type="button" class="icon-btn row-quick" data-open="' + e.id + '" data-tt="Edit" aria-label="Edit ' + esc(nm(e)) + '">' + I('edit') + '</button>' +
          (ed ? '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(nm(e)) + '">' + I('more', 'ic') + '</button>' : '') + '</div></td></tr>';
      });
      h += '</tbody></table></section>';
      if (all.some(function(e){ return e.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Teknologi dan foto disalin dari halaman Wildlife saat ini. Teks English diterjemahkan dari teks Indonesia.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>'; bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el){ el.focus(); if (el.type === 'search') el.setSelectionRange(el.value.length, el.value.length); } }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="tk-state"><span class="tag-demo">Demo</span> State</label><select id="tk-state">' +
      [['normal', 'Normal'], ['kosong', 'Belum ada teknologi'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="tk-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="tk-seed">Kembalikan data contoh</button></div>';
  }
  function move(from, to){ var vis = db.items.filter(function(e){ return e.status !== 'archived'; }), a = vis[from], b = vis[to]; if (!a || !b) return false;
    var old = db.items.slice(); db.items.splice(db.items.indexOf(a), 1); db.items.splice(db.items.indexOf(b) + (to > from ? 1 : 0), 0, a);
    if (!save()){ db.items = old; return false; } log('Mengubah urutan', a, [['Urutan', from + 1, to + 1]]); return true; }
  function bindList(){
    var m = A.main;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#tk-new', 'click', function(){ openPanel(null); }); on('#tk-new2', 'click', function(){ openPanel(null); });
    on('#tk-retry', 'click', function(){ listState = 'normal'; render(null, A); });
    on('#tk-state', 'change', function(e){ listState = e.target.value; drawList('#tk-state'); });
    on('#tk-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#tk-seed', 'click', function(){ db = seed(); localStorage.setItem(KEY, JSON.stringify(db)); drawList(); A.toast('Data contoh dikembalikan.'); });
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.tab = b.dataset.tab; drawList('.tab[data-tab="' + F.tab + '"]'); }); });
    on('#tk-q', 'input', function(e){ F.q = e.target.value; drawList('#tk-q'); });
    function reset(){ F.q = ''; drawList('#tk-q'); } on('#tk-reset', 'click', reset); on('#tk-reset2', 'click', reset);
    m.querySelectorAll('[data-open]').forEach(function(b){ b.addEventListener('click', function(ev){ ev.stopPropagation(); openPanel(b.dataset.open); }); });
    var trs = Array.prototype.slice.call(m.querySelectorAll('.tk-table tbody tr')), from = null;
    trs.forEach(function(tr, i){
      tr.addEventListener('click', function(ev){ if (ev.target.closest('button,a,.kg-grip')) return; openPanel(tr.dataset.id); });
      tr.addEventListener('dragstart', function(){ from = i; tr.classList.add('is-drag'); });
      tr.addEventListener('dragend', function(){ tr.classList.remove('is-drag'); });
      tr.addEventListener('dragover', function(ev){ if (from != null) ev.preventDefault(); });
      tr.addEventListener('drop', function(ev){ ev.preventDefault(); if (from == null || from === i) return; var e = find(trs[from].dataset.id); if (move(from, i)){ drawList(); A.toast(nm(e) + ' dipindah ke urutan ' + (i + 1) + '.'); } from = null; });
      var g = tr.querySelector('.kg-grip'); if (g) g.addEventListener('keydown', function(ev){
        if (!ev.altKey || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return; ev.preventDefault();
        var j = i + (ev.key === 'ArrowUp' ? -1 : 1); if (j < 0 || j >= trs.length) return; var e = find(tr.dataset.id);
        if (move(i, j)){ drawList('tr[data-id="' + e.id + '"] .kg-grip'); A.toast(nm(e) + ' dipindah ke urutan ' + (j + 1) + '.'); }
      });
    });
    m.querySelectorAll('.row-more').forEach(function(btn){ btn.addEventListener('click', function(ev){
      ev.stopPropagation(); var e = find(btn.closest('tr').dataset.id), it = [{label:'Edit', icon:'edit', onClick:function(){ openPanel(e.id); }}];
      if (e.status === 'archived'){ it.push({label:'Pulihkan ke draft', icon:'restore', onClick:function(){ restore(e); }}); it.push({sep:true}); it.push({label:'Hapus', icon:'trash', onClick:function(){ remove(e); }}); }
      else { if (e.status === 'published' && canPublish()) it.push({label:'Jadikan draft', icon:'undo', onClick:function(){ unpublish(e); }}); it.push({sep:true}); it.push({label:'Arsipkan', icon:'archive', onClick:function(){ archive(e); }}); }
      UI.rowMenu(btn, it);
    }); });
  }

  /* ---------- risky actions ---------- */
  function setStatus(e, to, verb){ var from = e.status; e.status = to; e.at = Date.now(); e.by = 'Superadmin'; if (!save()){ e.status = from; return false; } log(verb, e, [['Status', from, to]]); return true; }
  function after(e, t){ if (document.getElementById('ui-panel')){ draft = null; if (find(e.id)) drawPanel(e); else UI.closePanel(); } drawList(); A.toast(t); }
  function archive(e){ var n = db.items.filter(function(x){ return x.status === 'published'; }).length - (e.status === 'published' ? 1 : 0);
    UI.modal({title:'Arsipkan \u201c' + esc(nm(e)) + '\u201d?', body:'<p>Kartu ' + esc(nm(e)) + ' tidak tampil lagi di halaman Wildlife. Tersisa ' + n + ' teknologi tayang.</p>' + (n === 0 ? '<p class="hint">Halaman Wildlife akan menampilkan "Konten teknologi konservasi belum tersedia".</p>' : '') + '<p class="hint">Bisa dipulihkan dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan \u201c' + nm(e) + '\u201d', kind:'primary', onClick:function(){ if (setStatus(e, 'archived', 'Mengarsipkan')) after(e, nm(e) + ' diarsipkan.'); }}]}); }
  function unpublish(e){ UI.modal({title:'Jadikan \u201c' + esc(nm(e)) + '\u201d draft?', body:'<p>Kartu tidak tampil di halaman Wildlife sampai dipublikasikan lagi.</p>',
      actions:[{label:'Batal'}, {label:'Jadikan draft', kind:'primary', onClick:function(){ if (setStatus(e, 'draft', 'Menjadikan draft')) after(e, nm(e) + ' dijadikan draft.'); }}]}); }
  function restore(e){ if (setStatus(e, 'draft', 'Memulihkan')) after(e, nm(e) + ' dipulihkan sebagai draft.'); }
  function remove(e){ UI.modal({title:'Hapus \u201c' + esc(nm(e)) + '\u201d permanen?', body:'<p>Data dan foto ' + esc(nm(e)) + ' dihapus dan tidak bisa dipulihkan.</p>',
      actions:[{label:'Batal'}, {label:'Hapus \u201c' + nm(e) + '\u201d', kind:'danger', onClick:function(){ var i = db.items.indexOf(e); db.items.splice(i, 1); if (!save()){ db.items.splice(i, 0, e); return; } log('Menghapus', e); after(e, nm(e) + ' dihapus.'); }}]}); }

  /* ---------- side panel ---------- */
  function openPanel(id){
    var e = id ? find(id) : {id:null, icon:'', photo:'', name:{id:'', en:''}, desc:{id:'', en:''}, status:'draft'}; if (!e) return;
    draft = null;
    body = UI.sidePanel(id ? 'Teknologi konservasi' : 'Tambah teknologi', '', function(){ draft = null; });
    var p = document.getElementById('ui-panel'); p.querySelector('.side-panel').classList.add('kg-panel');
    p._beforeClose = function(){ if (!draft || !draft.dirty) return true;
      UI.modal({title:'Tutup tanpa menyimpan?', body:'<p>Perubahan pada ' + esc(nm(draft.e)) + ' belum disimpan dan akan hilang.</p>', actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tutup', onClick:function(){ draft = null; p._force = true; UI.closePanel(); }}]}); return false; };
    drawPanel(e);
  }
  function drawPanel(orig, focusSel){
    if (!draft) draft = {e:clone(orig), lang:'id', dirty:false, err:{}};
    var e = draft.e, ed = canEdit(), isNew = !orig.id, ro = ed ? '' : ' disabled', st = e.status, L = draft.lang, enM = missing(e, 'en'), idM = missing(e, 'id');
    function prop(ic, k, v, forId, err){ return '<div class="pr ak-pr' + (err ? ' has-err' : '') + '"><' + (forId ? 'label for="' + forId + '"' : 'span') + ' class="pr-k">' + I(ic) + k + '</' + (forId ? 'label' : 'span') + '><div class="pr-v">' + v + (err ? '<span class="pr-err" role="alert">' + err + '</span>' : '') + '</div></div>'; }
    var pos = st === 'published' && !isNew ? pubPos(orig) : 0;
    var h = (ed ? '' : '<p class="nopub">' + I('lock', 'ic') + 'Anda hanya bisa melihat. Mengubah teknologi perlu izin Edit.</p>') +
      '<div class="kg-photo tk-photo">' + (e.photo ? '<img src="' + esc(e.photo) + '" alt="Foto ' + esc(nm(e)) + '">' : '<div class="kg-photo-empty' + (draft.err.photo ? ' is-err' : '') + '">' + I('image') + '<span>Foto wajib sebelum tayang</span></div>') +
      (ed ? '<div class="tk-photo-btns"><label class="btn btn-sm kg-photo-btn">' + I('upload') + (e.photo ? 'Ganti foto' : 'Pilih foto') + '<input type="file" id="tp-photo" accept="image/jpeg,image/png,image/webp,image/avif" class="sr-only"></label>' +
        (e.photo ? '<button type="button" class="btn btn-sm" id="tp-nophoto">' + I('x') + 'Hapus foto</button>' : '') + '</div>' : '') + '</div>' +
      '<p class="hint kg-photo-hint">JPEG, PNG, WebP atau AVIF, maks 15 MB. Dipotong 4:3 di kartu Wildlife.</p>' +
      '<div class="kg-status"><div>' + UI.statusBadge(st) + '<p class="kg-impact">' + (st === 'published' ? 'Tayang di halaman Wildlife, kartu ke-' + pos + '.' : st === 'archived' ? 'Diarsipkan. Tidak tampil di website.' : 'Belum tampil di website.') + '</p></div>' +
      (ed && st !== 'archived' ? '<div class="kg-btns">' + (canPublish() ? '<button type="button" class="btn btn-primary" id="tp-pub"' + (st === 'published' && !draft.dirty ? ' disabled' : '') + '>' + I('send') + (st === 'published' ? 'Simpan dan tayangkan' : 'Publish') + '</button>' : '') +
        (st !== 'published' ? '<button type="button" class="btn btn-ghost" id="tp-draft">' + I('save') + 'Simpan draft</button>' : '') + '</div>' : '') +
      (enM.length && !idM.length && st !== 'archived' ? '<p class="kg-warn" role="status">' + I('globe', 'ic') + 'English belum lengkap (' + enM.join(', ') + '). Lengkapi sebelum Publish.</p>' : '') +
      (!canPublish() && ed ? '<p class="hint">Anda bisa menyimpan draft. Publish perlu izin Publish.</p>' : '') + '</div>' +
      '<div class="sp-msg" id="tp-msg" role="alert" hidden></div>' +
      
      '<section class="kg-sec"><div class="kg-sec-h"><h3>Isi kartu</h3></div><div class="pv-seg kg-lang" role="group" aria-label="Bahasa">' +
      [['id', 'Indonesia', idM], ['en', 'English', enM]].map(function(l){ return '<button type="button" data-lang="' + l[0] + '" aria-pressed="' + (L === l[0]) + '">' + l[1] + (l[2].length && (l[0] === 'id' || !idM.length) ? ' <span class="kg-miss">' + l[2].length + ' kosong</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="tk-field' + (draft.err.name ? ' has-err' : '') + '"><label for="tp-name">Nama</label><input id="tp-name" class="input" maxlength="60"' + ro + ' value="' + esc(e.name[L]) + '" placeholder="' + (L === 'id' ? 'Misal: Kalung GPS' : 'GPS collar') + '">' +
        (draft.err.name ? '<span class="pr-err" role="alert">' + draft.err.name + '</span>' : '') + (L === 'en' && e.name.id ? '<span class="hint">ID: ' + esc(e.name.id) + '</span>' : '') + '</div>' +
      '<div class="tk-field"><label for="tp-desc">Deskripsi</label><textarea id="tp-desc" class="input kg-desc" rows="3" maxlength="160"' + ro + ' placeholder="' + (L === 'id' ? 'Apa yang dilakukan alat ini, 1 kalimat.' : 'What this tool does, one sentence.') + '">' + esc(e.desc[L]) + '</textarea>' +
      '<p class="hint pk-count"><span id="tp-n">' + e.desc[L].length + '</span>/160' + (L === 'en' && e.desc.id.trim() ? ' \u00b7 ID: ' + esc(e.desc.id) : '') + '</p></div></section>' +
      (isNew ? '' : '<div class="sp-props kg-meta">' + prop('users', 'Diubah', '<span class="pr-txt">' + esc(orig.by) + ' \u00b7 ' + UI.when(orig.at) + '</span>') + '</div>') +
      (ed && !isNew ? '<div class="sp-more">' + (st === 'archived' ? '<button type="button" class="link-btn" id="tp-restore">' + I('restore') + 'Pulihkan ke draft</button><button type="button" class="link-btn" id="tp-del">' + I('trash') + 'Hapus permanen</button>' :
        (st === 'published' && canPublish() ? '<button type="button" class="link-btn" id="tp-unpub">' + I('undo') + 'Jadikan draft</button>' : '') + '<button type="button" class="link-btn" id="tp-arch">' + I('archive') + 'Arsipkan</button>') + '</div>' : '');
    body.innerHTML = h; bindPanel(orig);
    if (focusSel){ var el = body.querySelector(focusSel); if (el) el.focus(); }
  }
  function bindPanel(orig){
    var e = draft.e, base = JSON.stringify({icon:orig.icon, photo:orig.photo, name:orig.name, desc:orig.desc});
    function $(s){ return body.querySelector(s); }
    function on(s, ev, fn){ var el = $(s); if (el) el.addEventListener(ev, fn); }
    function dirty(){ draft.dirty = JSON.stringify({icon:e.icon, photo:e.photo, name:e.name, desc:e.desc}) !== base; var p = $('#tp-pub'); if (p && e.status === 'published') p.disabled = !draft.dirty; }
    function redraw(sel){ drawPanel(orig, sel); }
    on('#tp-name', 'input', function(ev){ e.name[draft.lang] = ev.target.value; delete draft.err.name; dirty(); });
    on('#tp-name', 'change', function(){ redraw(); });
    on('#tp-desc', 'input', function(ev){ e.desc[draft.lang] = ev.target.value; $('#tp-n').textContent = ev.target.value.length; dirty(); });
    on('#tp-desc', 'change', function(){ redraw(); });
    body.querySelectorAll('[data-lang]').forEach(function(b){ b.addEventListener('click', function(){ draft.lang = b.dataset.lang; redraw('[data-lang="' + draft.lang + '"]'); }); });
    function msg(t){ var m = $('#tp-msg'); m.className = 'sp-msg err'; m.hidden = false; m.textContent = t; }
    on('#tp-nophoto', 'click', function(){ if (orig.status === 'published'){ msg('Kartu yang tayang wajib punya foto. Ganti foto, atau jadikan draft dulu.'); return; } e.photo = ''; dirty(); redraw('.kg-photo-btn'); });
    on('#tp-photo', 'change', function(ev){ var f = ev.target.files[0]; if (!f) return;
      if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) return msg('"' + f.name + '" bukan JPEG, PNG, WebP atau AVIF.');
      if (f.size > 15 * 1048576) return msg('"' + f.name + '" lebih dari 15 MB.');
      var r = new FileReader(); r.onload = function(){ e.photo = r.result; delete draft.err.photo; dirty(); redraw('.kg-photo-btn'); }; r.readAsDataURL(f); });
    function commit(status, verb){
      ['id', 'en'].forEach(function(l){ e.name[l] = e.name[l].trim(); e.desc[l] = e.desc[l].trim(); });
      var er = {}, need = [], pub = status === 'published';
      if (!e.name.id) er.name = 'Nama Indonesia wajib diisi';
      else if (db.items.some(function(x){ return x.id !== orig.id && x.name.id.toLowerCase() === e.name.id.toLowerCase(); })) er.name = 'Nama sudah ada di daftar';
      if (pub && !e.photo) er.photo = 1;
      var idM = pub ? missing(e, 'id') : [], enM = pub ? missing(e, 'en') : [];
      if (er.name) need.push(er.name === 'Nama sudah ada di daftar' ? 'nama lain' : 'nama Indonesia');
      idM.forEach(function(x){ if (x !== 'nama' || !er.name) need.push(x + ' Indonesia'); });
      enM.forEach(function(x){ need.push(x + ' English'); });
      if (er.photo) need.push('foto');
      draft.err = er;
      if (need.length){ if (er.name) draft.lang = 'id'; else if (idM.length) draft.lang = 'id'; else if (enM.length) draft.lang = 'en';
        redraw(er.name ? '#tp-name' : idM.length || enM.length ? '[data-lang="' + draft.lang + '"]' : '.kg-photo-btn');
        if (er.name === 'Nama sudah ada di daftar' && need.length === 1) msg('"' + e.name.id + '" sudah ada di daftar. Pakai nama lain.'); else msg('Lengkapi ' + need.join(', ') + (pub ? ' sebelum Publish.' : ' sebelum menyimpan.')); return; }
      var isNew = !orig.id, was = orig.status, before = isNew ? null : clone(orig);
      function apply(){
        var rec = isNew ? {id:'t' + Date.now().toString(36)} : orig;
        Object.assign(rec, {icon:e.icon, photo:e.photo, name:clone(e.name), desc:clone(e.desc), status:status, by:'Superadmin', at:Date.now(), sample:false});
        if (isNew) db.items.push(rec);
        if (!save()){ if (isNew) db.items.pop(); else Object.assign(orig, before); return; }
        var ch = [['Status', was || '\u2014', status]]; if (before){ if (before.name.id !== rec.name.id) ch.push(['Nama', before.name.id, rec.name.id]); if (before.photo !== rec.photo) ch.push(['Foto', before.photo ? 'lama' : '\u2014', rec.photo ? 'baru' : '\u2014']); }
        log(isNew ? 'Menambah' : verb, rec, ch); draft = null; drawPanel(rec); drawList();
        A.toast(nm(rec) + (status === 'published' ? ' ditayangkan di halaman Wildlife.' : ' disimpan sebagai draft.'));
      }
      if (pub && was !== 'published'){
        var n = db.items.filter(function(x){ return x.status === 'published'; }).length, posNew = isNew ? n + 1 : db.items.filter(function(x){ return x.status === 'published' || x === orig; }).indexOf(orig) + 1;
        UI.modal({title:'Publish \u201c' + esc(nm(e)) + '\u201d?', body:'<p>Kartu tampil di halaman Wildlife sebagai kartu ke-' + posNew + ' dari ' + (n + 1) + '. Urutan bisa diubah dari tabel.</p>',
          actions:[{label:'Batal'}, {label:'Publish \u201c' + nm(e) + '\u201d', kind:'primary', onClick:apply}]});
      } else apply();
    }
    on('#tp-pub', 'click', function(){ commit('published', orig.status === 'published' ? 'Mengubah' : 'Mempublikasikan'); });
    on('#tp-draft', 'click', function(){ commit('draft', 'Menyimpan draft'); });
    on('#tp-arch', 'click', function(){ archive(orig); });
    on('#tp-unpub', 'click', function(){ unpublish(orig); });
    on('#tp-restore', 'click', function(){ restore(orig); });
    on('#tp-del', 'click', function(){ remove(orig); });
  }

  return {render:render, guard:{dirty:function(){ return !!(draft && draft.dirty); }, allows:function(){ return false; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pada teknologi belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ draft = null; var p = document.getElementById('ui-panel'); if (p){ p._force = true; UI.closePanel(); } proceed(); }}]}); }}};
})();
