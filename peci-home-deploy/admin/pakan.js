/* Katalog Pakan (layout P1): ordered table + side panel. DRD DS-HAB-004 (CRUD/publish, Public):
   local_name (required), scientific_name (binomial if filled), image (JPG/PNG/WebP if filled), description_id/en.
   Display order = card order on Habitat (not in DRD: perlu konfirmasi). Photo required before Publish (proposal).
   Seed copied from the current website (9 plants) and marked Contoh. */
window.PECI_PAKAN = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-pakan-v1', FEAT = 'katalog-pakan';
  var A, db, F = {tab:'all', q:''}, listState = 'normal', demoFail = false, draft = null, body = null;

  function seed(){
    var P = '../assets/pakan/', t = new Date('2026-12-05T09:00:00').getTime();
    var L = [['rumput-gajah.jpg', 'Rumput gajah', 'Pennisetum purpureum', 'Daun dan batang muda.', 'Young leaves and stems.'],
      ['pisang-hutan.jpg', 'Pisang hutan', 'Musa acuminata', 'Batang semu, daun, dan buah.', 'Pseudostem, leaves, and fruit.'],
      ['bambu.jpg', 'Bambu', 'Bambusa sp.', 'Rebung dan daun muda.', 'Shoots and young leaves.'],
      ['rotan.jpg', 'Rotan', 'Calamus sp.', 'Pucuk dan batang muda.', 'Young shoots and stems.'],
      ['aren.jpg', 'Aren', 'Arenga pinnata', 'Umbut dan pelepah muda.', 'Palm heart and young fronds.'],
      ['simpur.jpg', 'Simpur', 'Dillenia indica', 'Buah yang jatuh ke tanah.', 'Fallen fruit.'],
      ['beringin.jpg', 'Beringin', 'Ficus sp.', 'Daun, ranting, dan buah.', 'Leaves, twigs, and fruit.'],
      ['kelapa-sawit.jpg', 'Kelapa sawit', 'Elaeis guineensis', 'Pucuk muda. Sering jadi sumber konflik saat gajah masuk kebun.', 'Young shoots. Often a source of conflict when elephants enter plantations.'],
      ['tepus.jpg', 'Tepus', 'Amomum sp.', 'Batang dan daun.', 'Stems and leaves.']];
    var items = L.map(function(r, i){ return {id:'p' + (i + 1), name:r[1], latin:r[2], photo:P + r[0], desc:{id:r[3], en:r[4]}, status:'published', sample:true, by:PECI_UI.editor('p' + (i + 1)), at:t - i * 36e5}; });
    items.push({id:'p10', name:'Rotan manau', latin:'Calamus manan', photo:'', desc:{id:'', en:''}, status:'draft', sample:true, by:'Admin 1', at:t - 20 * 36e5});
    return {items:items};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.items){ db = seed(); try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (x){} } }
  function save(){ if (demoFail){ A.toast('Belum tersimpan karena koneksi terputus. Katalog di website tidak berubah; coba lagi.'); return false; } try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ A.toast('Belum tersimpan. Foto mungkin terlalu besar.'); return false; } }
  function find(id){ return db.items.filter(function(e){ return e.id === id; })[0]; }
  function canEdit(){ var l = A.level ? A.level(FEAT) : 'publish'; return l === 'publish' || l === 'edit'; }
  function canPublish(){ return !A.level || A.level(FEAT) === 'publish'; }
  function ini(n){ n = String(n || '?').replace(/^Contoh\s+/i, ''); var w = n.split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  function log(action, e, ch){ if (window.PECI_LOG) PECI_LOG.add({action:action, module:'Katalog Pakan', target:e.name, changes:ch || [], result:'Berhasil'}); }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function pubPos(e){ var p = db.items.filter(function(x){ return x.status === 'published'; }); return p.indexOf(e) + 1; }
  function enMiss(e){ return !!(e.desc.id.trim() && !e.desc.en.trim()); }
  var LATIN = /^[A-Z][a-z]+( (sp\.|spp\.|[a-z-]+))( (var\.|subsp\.) [a-z-]+)?$/;

  /* ---------- list ---------- */
  function render(sub, helpers){
    A = helpers; load(); A.setCrumbs(['Data & peta', 'Katalog Pakan']); document.title = 'Katalog Pakan \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true" aria-label="Memuat"><div class="skel" style="width:220px;height:32px"></div><div class="skel" style="height:360px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) drawList(); }, 300);
  }
  function drawList(focusSel){
    var ed = canEdit();
    var h = '<div class="page page-wide kg-page"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Katalog Pakan</h1>' +
      '<p class="page-desc">Tumbuhan pakan gajah yang tampil sebagai kartu di halaman Habitat, sesuai urutan di tabel ini.</p></div>' +
      (ed ? '<button type="button" class="btn btn-primary" id="pk-new" data-tt="Tambah tumbuhan (N)">' + I('plus') + 'Tambah tumbuhan</button>' : '') + '</div>';
    if (listState === 'gagal'){ A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Katalog pakan belum bisa dimuat</h2><p>Koneksi ke server terputus. Kartu di halaman Habitat tetap tampil seperti terakhir. Coba muat ulang.</p><button type="button" class="btn" id="pk-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bindList(); }
    var all = listState === 'kosong' ? [] : db.items;
    if (!all.length){ A.main.innerHTML = h + '<section class="empty"><h2>Belum ada tumbuhan pakan</h2><p>Bagian "Katalog pakan" di halaman Habitat disembunyikan sampai ada tumbuhan yang tayang.</p>' + (ed ? '<button type="button" class="btn btn-primary" id="pk-new2">' + I('plus') + 'Tambah tumbuhan</button>' : '') + '</section>' + demoBar() + '</div>'; return bindList(); }
    var c = {published:0, draft:0, archived:0}; all.forEach(function(e){ c[e.status]++; });
    var q = F.q.trim().toLowerCase(), canDrag = ed && !q && F.tab === 'all';
    var rows = all.filter(function(e){ return (F.tab === 'all' ? e.status !== 'archived' : e.status === F.tab) && (!q || (e.name + ' ' + e.latin).toLowerCase().indexOf(q) > -1); });
    h += '<section class="lp" aria-label="Daftar tumbuhan pakan"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Status">' +
      [['all', 'Aktif', c.published + c.draft], ['published', 'Published', c.published], ['draft', 'Draft', c.draft], ['archived', 'Archived', c.archived]].map(function(t){
        return '<button type="button" class="tab" data-tab="' + t[0] + '" aria-pressed="' + (F.tab === t[0]) + '">' + t[1] + ' <span class="tab-n">' + t[2] + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters"><label class="sr-only" for="pk-q">Cari tumbuhan</label><span class="search">' + I('search') + '<input id="pk-q" class="input input-search" type="search" placeholder="Cari nama" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      (F.q ? '<button type="button" class="link-btn" id="pk-reset">Reset</button>' : '') + '</div></div>';
    if (ed && F.tab === 'all' && rows.length > 1) h += '<p class="pk-order">' + (canDrag ? I('grip', 'ic') + 'Seret baris atau tekan Alt + \u2191\u2193 pada pegangan untuk mengubah urutan kartu di Habitat. Draft tidak ikut tampil.' : 'Kosongkan pencarian untuk mengubah urutan.') + '</p>';
    if (!rows.length){
      h += '<div class="lp-empty">' + (F.q ? '<h2>Tidak ada tumbuhan yang cocok</h2><p>Coba nama lain, misalnya nama lokal atau nama ilmiah.</p><button type="button" class="btn btn-sm" id="pk-reset2">Reset pencarian</button>' :
        F.tab === 'archived' ? '<h2>Tidak ada tumbuhan di arsip</h2><p>Tumbuhan yang diarsipkan tidak tampil di website dan bisa dipulihkan dari sini.</p>' : '<h2>Belum ada tumbuhan ' + (F.tab === 'draft' ? 'draft' : 'tayang') + '</h2><p>Buka tab Aktif untuk melihat semua tumbuhan.</p>') + '</div></section>';
    } else {
      h += '<table class="table kg-table pk-table"><caption class="sr-only">Daftar tumbuhan pakan</caption><thead><tr>' + (canDrag ? '<th scope="col" class="pk-c-grip"><span class="sr-only">Urutan</span></th>' : '') +
        '<th scope="col" class="pk-c-no">Urutan</th><th scope="col" class="col-thumb"><span class="sr-only">Foto</span></th><th scope="col">Nama</th><th scope="col" class="pk-c-desc">Deskripsi</th><th scope="col" class="kg-c-st">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(e){
        var pos = e.status === 'published' ? pubPos(e) : 0;
        h += '<tr data-id="' + e.id + '"' + (canDrag ? ' draggable="true"' : '') + '>' + (canDrag ? '<td class="pk-c-grip"><span class="kg-grip" tabindex="0" role="button" aria-label="Urutkan ' + esc(e.name) + '. Alt + panah atas atau bawah untuk memindahkan">' + I('grip') + '</span></td>' : '') +
          '<td class="pk-c-no">' + (pos ? pos : '<span class="nil">\u2014</span>') + '</td>' +
          '<td class="col-thumb">' + (e.photo ? '<img class="thumb" src="' + esc(e.photo) + '" alt="">' : '<span class="thumb kg-nophoto" title="Belum ada foto">' + I('image') + '</span>') + '</td>' +
          '<td class="col-title"><button type="button" class="row-link el-open" data-open="' + e.id + '">' + esc(e.name) + '</button><span class="row-meta pk-latin">' + (e.latin ? esc(e.latin) : 'Nama ilmiah belum diisi') + '</span></td>' +
          '<td class="pk-c-desc"><span class="pk-desc">' + (e.desc.id ? esc(e.desc.id) : '<span class="nil">Belum ada</span>') + '</span>' + (enMiss(e) ? '<span class="row-meta tx-warn">English kosong</span>' : '') + '</td>' +
          '<td>' + UI.statusBadge(e.status) + '</td>' +
          '<td><span class="ak-when" title="' + esc(e.by) + '"><span class="av av-sm" aria-hidden="true">' + ini(e.by) + '</span>' + UI.when(e.at) + '</span></td>' +
          '<td class="col-menu"><div class="row-actions"><button type="button" class="icon-btn row-quick" data-open="' + e.id + '" data-tt="Edit" aria-label="Edit ' + esc(e.name) + '">' + I('edit') + '</button>' +
          (ed ? '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(e.name) + '">' + I('more', 'ic') + '</button>' : '') + '</div></td></tr>';
      });
      h += '</tbody></table></section>';
      if (all.some(function(e){ return e.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Tumbuhan dan foto disalin dari halaman Habitat saat ini.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>'; bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el){ el.focus(); if (el.type === 'search') el.setSelectionRange(el.value.length, el.value.length); } }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="pk-state"><span class="tag-demo">Demo</span> State</label><select id="pk-state">' +
      [['normal', 'Normal'], ['kosong', 'Katalog kosong'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="pk-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="pk-seed">Kembalikan data contoh</button></div>';
  }
  function move(from, to){ var vis = db.items.filter(function(e){ return e.status !== 'archived'; }), a = vis[from], b = vis[to]; if (!a || !b) return false;
    var old = db.items.slice(); db.items.splice(db.items.indexOf(a), 1); db.items.splice(db.items.indexOf(b) + (to > from ? 1 : 0), 0, a);
    if (!save()){ db.items = old; return false; } log('Mengubah urutan', a, [['Urutan', from + 1, to + 1]]); return true; }
  function bindList(){
    var m = A.main;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#pk-new', 'click', function(){ openPanel(null); }); on('#pk-new2', 'click', function(){ openPanel(null); });
    on('#pk-retry', 'click', function(){ listState = 'normal'; render(null, A); });
    on('#pk-state', 'change', function(e){ listState = e.target.value; drawList('#pk-state'); });
    on('#pk-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#pk-seed', 'click', function(){ db = seed(); localStorage.setItem(KEY, JSON.stringify(db)); drawList(); A.toast('Data contoh dikembalikan.'); });
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.tab = b.dataset.tab; drawList('.tab[data-tab="' + F.tab + '"]'); }); });
    on('#pk-q', 'input', function(e){ F.q = e.target.value; drawList('#pk-q'); });
    function reset(){ F.q = ''; drawList('#pk-q'); } on('#pk-reset', 'click', reset); on('#pk-reset2', 'click', reset);
    m.querySelectorAll('[data-open]').forEach(function(b){ b.addEventListener('click', function(ev){ ev.stopPropagation(); openPanel(b.dataset.open); }); });
    var trs = Array.prototype.slice.call(m.querySelectorAll('.pk-table tbody tr')), from = null;
    trs.forEach(function(tr, i){
      tr.addEventListener('click', function(ev){ if (ev.target.closest('button,a,.kg-grip')) return; openPanel(tr.dataset.id); });
      tr.addEventListener('dragstart', function(){ from = i; tr.classList.add('is-drag'); });
      tr.addEventListener('dragend', function(){ tr.classList.remove('is-drag'); });
      tr.addEventListener('dragover', function(ev){ if (from != null) ev.preventDefault(); });
      tr.addEventListener('drop', function(ev){ ev.preventDefault(); if (from == null || from === i) return; var e = find(trs[from].dataset.id); if (move(from, i)){ drawList(); A.toast(e.name + ' dipindah ke urutan ' + (i + 1) + '.'); } from = null; });
      var g = tr.querySelector('.kg-grip'); if (g) g.addEventListener('keydown', function(ev){
        if (!ev.altKey || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return; ev.preventDefault();
        var j = i + (ev.key === 'ArrowUp' ? -1 : 1); if (j < 0 || j >= trs.length) return; var e = find(tr.dataset.id);
        if (move(i, j)){ drawList('tr[data-id="' + e.id + '"] .kg-grip'); A.toast(e.name + ' dipindah ke urutan ' + (j + 1) + '.'); }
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
    UI.modal({title:'Arsipkan \u201c' + esc(e.name) + '\u201d?', body:'<p>Kartu ' + esc(e.name) + ' tidak tampil lagi di halaman Habitat. Tersisa ' + n + ' tumbuhan tayang.</p>' + (n === 0 ? '<p class="hint">Bagian "Katalog pakan" di Habitat akan disembunyikan.</p>' : '') + '<p class="hint">Bisa dipulihkan dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan \u201c' + e.name + '\u201d', kind:'primary', onClick:function(){ if (setStatus(e, 'archived', 'Mengarsipkan')) after(e, e.name + ' diarsipkan.'); }}]}); }
  function unpublish(e){ UI.modal({title:'Jadikan \u201c' + esc(e.name) + '\u201d draft?', body:'<p>Kartu tidak tampil di halaman Habitat sampai dipublikasikan lagi.</p>',
      actions:[{label:'Batal'}, {label:'Jadikan draft', kind:'primary', onClick:function(){ if (setStatus(e, 'draft', 'Menjadikan draft')) after(e, e.name + ' dijadikan draft.'); }}]}); }
  function restore(e){ if (setStatus(e, 'draft', 'Memulihkan')) after(e, e.name + ' dipulihkan sebagai draft.'); }
  function remove(e){ UI.modal({title:'Hapus \u201c' + esc(e.name) + '\u201d permanen?', body:'<p>Data dan foto ' + esc(e.name) + ' dihapus dan tidak bisa dipulihkan.</p>',
      actions:[{label:'Batal'}, {label:'Hapus \u201c' + e.name + '\u201d', kind:'danger', onClick:function(){ var i = db.items.indexOf(e); db.items.splice(i, 1); if (!save()){ db.items.splice(i, 0, e); return; } log('Menghapus', e); after(e, e.name + ' dihapus.'); }}]}); }

  /* ---------- side panel ---------- */
  function openPanel(id){
    var e = id ? find(id) : {id:null, name:'', latin:'', photo:'', desc:{id:'', en:''}, status:'draft'}; if (!e) return;
    draft = null;
    body = UI.sidePanel(id ? 'Tumbuhan pakan' : 'Tambah tumbuhan', '', function(){ draft = null; });
    var p = document.getElementById('ui-panel'); p.querySelector('.side-panel').classList.add('kg-panel');
    p._beforeClose = function(){ if (!draft || !draft.dirty) return true;
      UI.modal({title:'Tutup tanpa menyimpan?', body:'<p>Perubahan pada ' + esc(draft.e.name || 'tumbuhan baru') + ' belum disimpan dan akan hilang.</p>', actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tutup', onClick:function(){ draft = null; p._force = true; UI.closePanel(); }}]}); return false; };
    drawPanel(e);
  }
  function drawPanel(orig, focusSel){
    if (!draft) draft = {e:clone(orig), lang:'id', dirty:false, err:{}};
    var e = draft.e, ed = canEdit(), isNew = !orig.id, ro = ed ? '' : ' disabled', st = e.status, miss = enMiss(e);
    function prop(ic, k, v, forId, err){ return '<div class="pr ak-pr' + (err ? ' has-err' : '') + '"><' + (forId ? 'label for="' + forId + '"' : 'span') + ' class="pr-k">' + I(ic) + k + '</' + (forId ? 'label' : 'span') + '><div class="pr-v">' + v + (err ? '<span class="pr-err" role="alert">' + err + '</span>' : '') + '</div></div>'; }
    var pos = st === 'published' && !isNew ? pubPos(orig) : 0;
    var h = (ed ? '' : '<p class="nopub">' + I('lock', 'ic') + 'Anda hanya bisa melihat. Mengubah katalog perlu izin Edit.</p>') +
      '<div class="kg-photo pk-photo">' + (e.photo ? '<img src="' + esc(e.photo) + '" alt="Foto ' + esc(e.name) + '">' : '<div class="kg-photo-empty' + (draft.err.photo ? ' is-err' : '') + '">' + I('image') + '<span>Foto wajib sebelum tayang</span></div>') +
      (ed ? '<label class="btn btn-sm kg-photo-btn">' + I('upload') + (e.photo ? 'Ganti foto' : 'Pilih foto') + '<input type="file" id="pp-photo" accept="image/jpeg,image/png,image/webp,image/avif" class="sr-only"></label>' : '') + '</div>' +
      '<p class="hint kg-photo-hint">JPEG, PNG, WebP atau AVIF, maks 15 MB. Dipotong persegi di kartu Habitat.</p>' +
      '<div class="kg-status"><div>' + UI.statusBadge(st) + '<p class="kg-impact">' + (st === 'published' ? 'Tayang di halaman Habitat, kartu ke-' + pos + '.' : st === 'archived' ? 'Diarsipkan. Tidak tampil di website.' : 'Belum tampil di website.') + '</p></div>' +
      (ed && st !== 'archived' ? '<div class="kg-btns">' + (canPublish() ? '<button type="button" class="btn btn-primary" id="pp-pub"' + (st === 'published' && !draft.dirty ? ' disabled' : '') + '>' + I('send') + (st === 'published' ? 'Simpan dan tayangkan' : 'Publish') + '</button>' : '') +
        (st !== 'published' ? '<button type="button" class="btn btn-ghost" id="pp-draft">' + I('save') + 'Simpan draft</button>' : '') + '</div>' : '') +
      (miss && st !== 'archived' ? '<p class="kg-warn" role="status">' + I('globe', 'ic') + 'Deskripsi English kosong. Lengkapi sebelum Publish.</p>' : '') +
      (!canPublish() && ed ? '<p class="hint">Anda bisa menyimpan draft. Publish perlu izin Publish.</p>' : '') + '</div>' +
      '<div class="sp-msg" id="pp-msg" role="alert" hidden></div>' +
      '<fieldset class="sp-props kg-props"' + ro + '><legend class="sr-only">Data tumbuhan</legend>' +
      prop('edit', 'Nama lokal', '<input id="pp-name" class="pr-in" maxlength="60" value="' + esc(e.name) + '" placeholder="Misal: Rotan manau">', 'pp-name', draft.err.name) +
      prop('tag', 'Nama ilmiah', '<input id="pp-latin" class="pr-in pk-it" maxlength="80" value="' + esc(e.latin) + '" placeholder="Opsional, misal: Calamus manan">', 'pp-latin', draft.err.latin) +
      '</fieldset><p class="hint kg-agecalc">Nama ilmiah ditulis miring otomatis di website. Pakai "sp." bila spesies belum diketahui, misal Bambusa sp.</p>' +
      '<section class="kg-sec"><div class="kg-sec-h"><h3>Deskripsi</h3><span class="row-meta">Bagian yang dimakan, 1 kalimat</span></div><div class="pv-seg kg-lang" role="group" aria-label="Bahasa">' +
      [['id', 'Indonesia'], ['en', 'English']].map(function(l){ return '<button type="button" data-lang="' + l[0] + '" aria-pressed="' + (draft.lang === l[0]) + '">' + l[1] + (l[0] === 'en' && miss ? ' <span class="kg-miss">kosong</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<label class="sr-only" for="pp-desc">Deskripsi ' + (draft.lang === 'id' ? 'Indonesia' : 'English') + '</label><textarea id="pp-desc" class="input kg-desc" rows="3" maxlength="200"' + ro + ' placeholder="' + (draft.lang === 'id' ? 'Misal: Pucuk dan batang muda.' : 'English version') + '">' + esc(e.desc[draft.lang]) + '</textarea>' +
      '<p class="hint pk-count"><span id="pp-n">' + e.desc[draft.lang].length + '</span>/200' + (draft.lang === 'en' && e.desc.id.trim() ? ' \u00b7 ID: ' + esc(e.desc.id) : '') + '</p></section>' +
      (isNew ? '' : '<div class="sp-props kg-meta">' + prop('users', 'Diubah', '<span class="pr-txt">' + esc(orig.by) + ' \u00b7 ' + UI.when(orig.at) + '</span>') + '</div>') +
      (ed && !isNew ? '<div class="sp-more">' + (st === 'archived' ? '<button type="button" class="link-btn" id="pp-restore">' + I('restore') + 'Pulihkan ke draft</button><button type="button" class="link-btn" id="pp-del">' + I('trash') + 'Hapus permanen</button>' :
        (st === 'published' && canPublish() ? '<button type="button" class="link-btn" id="pp-unpub">' + I('undo') + 'Jadikan draft</button>' : '') + '<button type="button" class="link-btn" id="pp-arch">' + I('archive') + 'Arsipkan</button>') + '</div>' : '');
    body.innerHTML = h; bindPanel(orig);
    if (focusSel){ var el = body.querySelector(focusSel); if (el) el.focus(); }
  }
  function bindPanel(orig){
    var e = draft.e, base = JSON.stringify({name:orig.name, latin:orig.latin, photo:orig.photo, desc:orig.desc});
    function $(s){ return body.querySelector(s); }
    function on(s, ev, fn){ var el = $(s); if (el) el.addEventListener(ev, fn); }
    function dirty(){ draft.dirty = JSON.stringify({name:e.name, latin:e.latin, photo:e.photo, desc:e.desc}) !== base; var p = $('#pp-pub'); if (p && e.status === 'published') p.disabled = !draft.dirty; }
    function redraw(sel){ drawPanel(orig, sel); }
    on('#pp-name', 'input', function(ev){ e.name = ev.target.value; delete draft.err.name; dirty(); });
    on('#pp-latin', 'input', function(ev){ e.latin = ev.target.value; delete draft.err.latin; dirty(); });
    on('#pp-desc', 'input', function(ev){ e.desc[draft.lang] = ev.target.value; $('#pp-n').textContent = ev.target.value.length; dirty(); });
    on('#pp-desc', 'change', function(){ redraw(); });
    body.querySelectorAll('[data-lang]').forEach(function(b){ b.addEventListener('click', function(){ draft.lang = b.dataset.lang; redraw('[data-lang="' + draft.lang + '"]'); }); });
    function msg(t){ var m = $('#pp-msg'); m.className = 'sp-msg err'; m.hidden = false; m.textContent = t; }
    on('#pp-photo', 'change', function(ev){ var f = ev.target.files[0]; if (!f) return;
      if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) return msg('"' + f.name + '" bukan JPEG, PNG, WebP atau AVIF.');
      if (f.size > 15 * 1048576) return msg('"' + f.name + '" lebih dari 15 MB.');
      var r = new FileReader(); r.onload = function(){ e.photo = r.result; delete draft.err.photo; dirty(); redraw('.kg-photo-btn'); }; r.readAsDataURL(f); });
    function commit(status, verb){
      var er = {}; e.name = e.name.trim(); e.latin = e.latin.trim().replace(/\s+/g, ' ');
      if (!e.name) er.name = 'Nama lokal wajib diisi';
      else if (db.items.some(function(x){ return x.id !== orig.id && x.name.toLowerCase() === e.name.toLowerCase(); })) er.name = 'Nama sudah ada di katalog';
      if (e.latin && !LATIN.test(e.latin)) er.latin = 'Tulis Genus spesies, misal Calamus manan atau Bambusa sp.';
      if (status === 'published' && !e.photo) er.photo = 1;
      var en = status === 'published' && enMiss(e);
      draft.err = er;
      if (Object.keys(er).length || en){ var need = []; if (er.name) need.push('nama lokal'); if (er.latin) need.push('nama ilmiah'); if (er.photo) need.push('foto'); if (en) need.push('deskripsi English');
        redraw(er.name ? '#pp-name' : er.latin ? '#pp-latin' : en ? '[data-lang="en"]' : '.kg-photo-btn'); msg('Lengkapi ' + need.join(', ') + (status === 'published' ? ' sebelum Publish.' : ' sebelum menyimpan.')); return; }
      var isNew = !orig.id, was = orig.status, before = isNew ? null : clone(orig);
      function apply(){
        var rec = isNew ? {id:'p' + Date.now().toString(36)} : orig;
        Object.assign(rec, {name:e.name, latin:e.latin, photo:e.photo, desc:clone(e.desc), status:status, by:'Superadmin', at:Date.now(), sample:false});
        if (isNew) db.items.push(rec);
        if (!save()){ if (isNew) db.items.pop(); else Object.assign(orig, before); return; }
        var ch = [['Status', was || '\u2014', status]]; if (before){ if (before.name !== rec.name) ch.push(['Nama lokal', before.name, rec.name]); if (before.latin !== rec.latin) ch.push(['Nama ilmiah', before.latin || '\u2014', rec.latin || '\u2014']); if (before.photo !== rec.photo) ch.push(['Foto', 'lama', 'baru']); }
        log(isNew ? 'Menambah' : verb, rec, ch); draft = null; drawPanel(rec); drawList();
        A.toast(rec.name + (status === 'published' ? ' ditayangkan di halaman Habitat.' : ' disimpan sebagai draft.'));
      }
      if (status === 'published' && was !== 'published'){
        var n = db.items.filter(function(x){ return x.status === 'published'; }).length, posNew = isNew ? n + 1 : db.items.filter(function(x){ return x.status === 'published' || x === orig; }).indexOf(orig) + 1;
        UI.modal({title:'Publish \u201c' + esc(e.name) + '\u201d?', body:'<p>Kartu tampil di halaman Habitat sebagai kartu ke-' + posNew + ' dari ' + (n + 1) + '. Urutan bisa diubah dari tabel.</p>',
          actions:[{label:'Batal'}, {label:'Publish \u201c' + e.name + '\u201d', kind:'primary', onClick:apply}]});
      } else apply();
    }
    on('#pp-pub', 'click', function(){ commit('published', orig.status === 'published' ? 'Mengubah' : 'Mempublikasikan'); });
    on('#pp-draft', 'click', function(){ commit('draft', 'Menyimpan draft'); });
    on('#pp-arch', 'click', function(){ archive(orig); });
    on('#pp-unpub', 'click', function(){ unpublish(orig); });
    on('#pp-restore', 'click', function(){ restore(orig); });
    on('#pp-del', 'click', function(){ remove(orig); });
  }

  return {render:render, guard:{dirty:function(){ return !!(draft && draft.dirty); }, allows:function(){ return false; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pada tumbuhan belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ draft = null; var p = document.getElementById('ui-panel'); if (p){ p._force = true; UI.closePanel(); } proceed(); }}]}); }}};
})();
