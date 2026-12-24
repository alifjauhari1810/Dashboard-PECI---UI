/* Pengguna (brief 3.8, layout U1): one list with tabs Admin / Donor / Perlu ditinjau; add and detail in a side panel.
   DRD PECI-DRD-001: admin DS-OPS-001 (name, wwf_email, Microsoft identity, role, Active/Disabled);
   donor DS-OPS-002 (name, unique username, organization optional, Pending Activation/Active/Disabled; no email, no end date).
   DG-028: disabling ends running sessions. DG-035: active accounts reviewed quarterly (review date: perlu konfirmasi, not in DRD).
   Decisions 23 Des 2026: admin email @wwf.id only, one role per person, activation code sample 30 minutes, delete exists (after disable).
   PROTOTYPE: localStorage. Sample accounts are labelled "Contoh" and use no real names. "Superadmin" is the signed-in Super Admin. */
window.PECI_PENGGUNA = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-users-v1', CODE_MIN = 30, REVIEW_DAYS = 90, DAY = 86400000, HOUR = 3600000;
  var ROLES = [['super', 'Super Admin'], ['konten', 'Admin Konten'], ['data', 'Admin Data']];
  var ROLE_SEES = {super:'Semua menu, termasuk Akses & Sistem.', konten:'Halaman website dan Publikasi.', data:'Data & Peta.', donor:'Konten Donor-only di website. Tidak bisa masuk ke Admin.'};
  var ROLE_ICON = {super:'shield', konten:'edit', data:'db'};
  var STATUS = {active:'Aktif', pending:'Menunggu aktivasi', disabled:'Dinonaktifkan'};
  var A;
  function roleName(r){ if (r === 'donor') return 'Donor'; for (var i = 0; i < ROLES.length; i++) if (ROLES[i][0] === r) return ROLES[i][1]; return r; }

  /* ---------- seed ---------- */
  var uid = 0; function nid(){ return 'u' + Date.now().toString(36) + (uid++); }
  function seed(){
    var now = Date.now();
    function u(o){ return Object.assign({id:nid(), sample:true, history:[]}, o); }
    return {users:[
      u({kind:'admin', me:true, sample:false, name:'Superadmin', email:'superadmin@wwf.id', role:'super', status:'active', lastLogin:now - 0.2 * HOUR, reviewedAt:now - 20 * DAY, updatedAt:now - 40 * DAY}),
      u({kind:'admin', name:'Superadmin 2', email:'superadmin2@wwf.id', role:'super', status:'active', lastLogin:now - 30 * HOUR, reviewedAt:now - 25 * DAY, updatedAt:now - 60 * DAY}),
      u({kind:'admin', name:'Admin 1', email:'admin1@wwf.id', role:'konten', status:'active', lastLogin:now - 3 * HOUR, reviewedAt:now - 40 * DAY, updatedAt:now - 70 * DAY}),
      u({kind:'admin', name:'Admin 2', email:'admin2@wwf.id', role:'data', status:'active', lastLogin:now - 140 * HOUR, reviewedAt:now - 120 * DAY, updatedAt:now - 130 * DAY}),
      u({kind:'admin', name:'Admin 4', email:'admin4@wwf.id', role:'konten', status:'disabled', lastLogin:now - 200 * DAY, reviewedAt:now - 30 * DAY, updatedAt:now - 30 * DAY}),
      u({kind:'donor', name:'Donor 1', username:'donor1', org:'Organisasi contoh A', role:'donor', status:'active', lastLogin:now - 50 * HOUR, reviewedAt:now - 10 * DAY, updatedAt:now - 45 * DAY}),
      u({kind:'donor', name:'Donor 2', username:'donor2', org:'', role:'donor', status:'active', lastLogin:now - 70 * DAY, reviewedAt:now - 150 * DAY, updatedAt:now - 150 * DAY}),
      u({kind:'donor', name:'Donor 3', username:'donor3', org:'Organisasi contoh C', role:'donor', status:'pending', lastLogin:null, reviewedAt:now - 1 * DAY, updatedAt:now - 1 * DAY, codeUntil:now - 0.5 * HOUR})
    ]};
  }
  var db;
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.users){ db = seed(); save(); } }
  function save(){ localStorage.setItem(KEY, JSON.stringify(db)); }
  function find(id){ for (var i = 0; i < db.users.length; i++) if (db.users[i].id === id) return db.users[i]; return null; }
  function needsReview(u){ return u.status === 'active' && Date.now() - (u.reviewedAt || 0) > REVIEW_DAYS * DAY; }
  function supers(){ return db.users.filter(function(u){ return u.kind === 'admin' && u.role === 'super' && u.status === 'active'; }); }
  function login(ts){ return ts ? UI.when(ts) : '<span class="nil">Belum pernah</span>'; }
  function clock(ts){ var d = new Date(ts); return ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2); }
  function log(u, text){ u.history = u.history || []; u.history.unshift({t:Date.now(), text:text}); u.updatedAt = Date.now(); u.sample = false;
    if (!window.PECI_LOG) return;
    var act = /^Role diubah/.test(text) ? 'role' : /^Dinonaktifkan/.test(text) ? 'disable' : /^Diaktifkan/.test(text) ? 'enable' : /^(Ditambahkan|Akun dibuat)/.test(text) ? 'create' : 'update';
    var m = text.match(/^Role diubah: (.+) \u2192 (.+)$/);
    PECI_LOG.add({action:act, module:'Pengguna', target:u.name, changes:m ? [['Role', m[1], m[2]]] : act === 'disable' ? [['Status', 'Aktif', 'Dinonaktifkan']] : [], note:act === 'update' ? text : ''}); }

  /* ---------- LIST ---------- */
  var F = {tab:'admin', q:'', role:'', status:''}, listState = 'normal', demoFail = false;
  function list(){
    A.setCrumbs(['Akses & sistem', 'Pengguna']); document.title = 'Pengguna \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:200px;height:32px"></div><div class="skel" style="height:320px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) renderList(); }, 350);
  }
  function chip(id, label, val, opts){
    return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '">' +
      '<option value="">' + label + '</option>' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') +
      '</select>' + I('chev', 'ic chip-chev') + (val ? '<button type="button" class="chip-x" data-clear="' + id + '" aria-label="Hapus filter ' + label + '">' + I('x') + '</button>' : '') + '</span>';
  }
  function statusDot(s){ return '<span class="us-st us-' + s + '"><i aria-hidden="true"></i>' + STATUS[s] + '</span>'; }
  function renderList(focusSel){
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Pengguna</h1>' +
      '<p class="page-desc">Siapa yang boleh masuk ke Admin PECI dan ke konten Donor-only di website.</p></div>' +
      '<button type="button" class="btn btn-primary" id="us-new" data-tt="Tambah pengguna (N)">' + I('plus') + 'Tambah pengguna</button></div>';
    if (listState === 'gagal'){
      A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Daftar pengguna belum bisa dimuat</h2><p>Koneksi ke server terputus. Akses pengguna tidak berubah. Coba muat ulang.</p><button type="button" class="btn" id="us-retry">Muat ulang</button></section>' + demoBar() + '</div>';
      return bindList();
    }
    var all = listState === 'kosong' ? db.users.filter(function(u){ return u.kind === 'admin'; }) : db.users;
    var c = {admin:0, donor:0, review:0}; all.forEach(function(u){ c[u.kind]++; if (needsReview(u)) c.review++; });
    var q = F.q.trim().toLowerCase();
    var rows = all.filter(function(u){
      var inTab = F.tab === 'review' ? needsReview(u) : u.kind === F.tab;
      return inTab && (!F.role || u.role === F.role) && (!F.status || u.status === F.status) &&
        (!q || [u.name, u.email, u.username, u.org].join(' ').toLowerCase().indexOf(q) > -1);
    }).sort(function(a, b){ return (b.me ? 1 : 0) - (a.me ? 1 : 0) || (a.status === 'disabled') - (b.status === 'disabled') || a.name.localeCompare(b.name); });
    h += '<section class="lp" aria-label="Daftar pengguna"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Jenis akun">' +
      [['admin', 'Admin'], ['donor', 'Donor'], ['review', 'Perlu ditinjau']].map(function(t){
        return '<button type="button" class="tab" data-tab="' + t[0] + '" aria-pressed="' + (F.tab === t[0]) + '">' + t[1] + ' <span class="tab-n' + (t[0] === 'review' && c.review ? ' us-warn-n' : '') + '">' + c[t[0]] + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters"><label class="sr-only" for="us-q">Cari pengguna</label><span class="search">' + I('search') +
      '<input id="us-q" class="input input-search" type="search" placeholder="Cari nama, email, username" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      (F.tab === 'admin' ? chip('us-role', 'Role', F.role, ROLES) : '') +
      chip('us-status', 'Status', F.status, F.tab === 'admin' ? [['active', 'Aktif'], ['disabled', 'Dinonaktifkan']] : [['active', 'Aktif'], ['pending', 'Menunggu aktivasi'], ['disabled', 'Dinonaktifkan']]) +
      (F.q || F.role || F.status ? '<button type="button" class="link-btn" id="us-reset">Reset</button>' : '') + '</div></div>';
    if (F.tab === 'review') h += '<p class="el-order-hint">Akun aktif ditinjau tiap triwulan (DRD DG-035). Akun di sini belum ditinjau lebih dari 3 bulan: pastikan orangnya masih perlu akses dan rolenya masih tepat.</p>';
    if (!rows.length){
      var emptyDonor = F.tab === 'donor' && !c.donor;
      h += '<div class="lp-empty">' + (emptyDonor ? '<h2>Belum ada akun donor</h2><p>Akun donor membuka konten Donor-only di website. Buat akun, lalu berikan kode aktivasi ke donor.</p><button type="button" class="btn btn-primary btn-sm" id="us-new2">Tambah donor</button>' :
        F.tab === 'review' && !F.q && !F.status ? '<h2>Semua akun sudah ditinjau</h2><p>Tidak ada akun aktif yang lebih dari 3 bulan belum ditinjau.</p>' :
        '<h2>Tidak ada pengguna yang cocok</h2><p>Coba kata kunci lain atau longgarkan filter.</p><button type="button" class="btn btn-sm" id="us-reset2">Reset filter</button>') + '</div></section>';
    } else {
      var donor = F.tab === 'donor';
      h += '<table class="table us-table"><caption class="sr-only">Daftar pengguna</caption><thead><tr><th scope="col">Nama</th>' +
        (F.tab === 'review' ? '<th scope="col" class="c-cat">Jenis</th>' : '') + '<th scope="col" class="c-role">Role</th><th scope="col" class="c-ust">Status</th><th scope="col" class="c-login">Login terakhir</th><th scope="col" class="c-when">Ditinjau</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(u){
        var sub = u.kind === 'admin' ? u.email : u.username + (u.org ? ' \u00b7 ' + u.org : '');
        h += '<tr data-id="' + u.id + '"' + (u.status === 'disabled' ? ' class="us-off"' : '') + '><td class="col-title"><span class="who"><span class="av" aria-hidden="true">' + esc(initials(u.name)) + '</span><span class="us-name">' +
          '<button type="button" class="row-link el-open" data-open="' + u.id + '">' + esc(u.name) + (u.me ? ' <span class="us-me">Anda</span>' : '') + '</button><span class="row-meta">' + esc(sub) + '</span></span></span></td>' +
          (F.tab === 'review' ? '<td>' + (u.kind === 'admin' ? 'Admin' : 'Donor') + '</td>' : '') +
          '<td>' + roleName(u.role) + '</td><td>' + statusDot(u.status) + (u.status === 'pending' && u.codeUntil && u.codeUntil < Date.now() ? '<span class="row-meta">Kode kedaluwarsa</span>' : '') + '</td>' +
          '<td>' + login(u.lastLogin) + '</td><td>' + (needsReview(u) ? '<span class="tx-warn">' + UI.when(u.reviewedAt) + '</span>' : UI.when(u.reviewedAt)) + '</td>' +
          '<td class="col-menu"><div class="row-actions"><button type="button" class="icon-btn row-quick" data-open="' + u.id + '" data-tt="Lihat detail" aria-label="Lihat detail ' + esc(u.name) + '">' + I('edit') + '</button>' +
          '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(u.name) + '">' + I('more', 'ic') + '</button></div></td></tr>';
      });
      h += '</tbody></table></section>';
      if (db.users.some(function(u){ return u.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Akun contoh, bukan orang sungguhan. "Superadmin" adalah akun Anda di prototipe ini.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>';
    bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function initials(n){ return (n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function(w){ return w[0].toUpperCase(); }).join(''); }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="us-state"><span class="tag-demo">Demo</span> State</label><select id="us-state">' +
      [['normal','Normal'], ['kosong','Belum ada donor'], ['gagal','Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="us-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="us-seed">Kembalikan data contoh</button></div>';
  }
  function bindList(){
    var m = A.main;
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#us-new', 'click', function(){ openAdd(F.tab === 'donor' ? 'donor' : 'admin'); });
    on('#us-new2', 'click', function(){ openAdd('donor'); });
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.tab = b.dataset.tab; F.role = ''; F.status = ''; renderList('.tab[data-tab="' + F.tab + '"]'); }); });
    on('#us-q', 'input', function(e){ F.q = e.target.value; renderList('#us-q'); var n = m.querySelector('#us-q'); n.setSelectionRange(n.value.length, n.value.length); });
    on('#us-role', 'change', function(e){ F.role = e.target.value; renderList('#us-role'); });
    on('#us-status', 'change', function(e){ F.status = e.target.value; renderList('#us-status'); });
    m.querySelectorAll('[data-clear]').forEach(function(x){ x.addEventListener('click', function(){ if (x.dataset.clear === 'us-role') F.role = ''; else F.status = ''; renderList('#us-q'); }); });
    function reset(){ F.q = ''; F.role = ''; F.status = ''; renderList('#us-q'); }
    on('#us-reset', 'click', reset); on('#us-reset2', 'click', reset);
    on('#us-retry', 'click', function(){ listState = 'normal'; list(); });
    on('#us-state', 'change', function(e){ listState = e.target.value; if (listState === 'kosong') F.tab = 'donor'; renderList('#us-state'); });
    on('#us-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#us-seed', 'click', function(){
      UI.modal({title:'Kembalikan data contoh?', body:'<p>Semua perubahan di demo Pengguna diganti dengan akun contoh.</p>',
        actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ db = seed(); save(); listState = 'normal'; reset(); A.toast('Data contoh dikembalikan.'); }}]});
    });
    m.querySelectorAll('[data-open]').forEach(function(b){ b.addEventListener('click', function(){ openDetail(b.dataset.open); }); });
    m.querySelectorAll('tbody tr').forEach(function(tr){ tr.addEventListener('click', function(e){ if (!e.target.closest('button, a')) openDetail(tr.dataset.id); }); });
    m.querySelectorAll('.row-more').forEach(function(btn){
      btn.addEventListener('click', function(e){
        e.stopPropagation(); var u = find(btn.closest('tr').dataset.id), it = [{label:'Lihat detail', icon:'edit', onClick:function(){ openDetail(u.id); }}];
        if (u.status === 'active') it.push({label:'Tandai sudah ditinjau', icon:'check', onClick:function(){ review(u); }});
        if (u.kind === 'donor' && u.status !== 'disabled') it.push({label:u.status === 'pending' ? 'Buat kode aktivasi baru' : 'Reset password', icon:'restore', onClick:function(){ resetCode(u); }});
        it.push({sep:true});
        if (u.status === 'disabled'){ it.push({label:'Aktifkan lagi', icon:'restore', onClick:function(){ enable(u); }}); it.push({label:'Hapus', icon:'trash', onClick:function(){ remove(u); }}); }
        else it.push({label:'Nonaktifkan', icon:'archive', onClick:function(){ disable(u); }});
        UI.rowMenu(btn, it);
      });
    });
  }

  /* ---------- actions ---------- */
  function failed(){ if (!demoFail) return false; A.toast('Belum tersimpan karena koneksi terputus. Akses pengguna tidak berubah. Coba lagi.'); return true; }
  function refresh(u){ save(); if (document.getElementById('ui-panel') && u && find(u.id)) drawDetail(u); renderList(); }
  function review(u){ if (failed()) return; u.reviewedAt = Date.now(); log(u, 'Ditandai sudah ditinjau'); refresh(u); A.toast(u.name + ' ditandai sudah ditinjau.'); }
  function blocker(u){
    if (u.me) return 'Anda tidak bisa menonaktifkan akun Anda sendiri. Minta Super Admin lain melakukannya.';
    if (u.kind === 'admin' && u.role === 'super' && supers().length === 1) return 'Ini Super Admin aktif terakhir. Jadikan orang lain Super Admin dulu, supaya Akses & Sistem tetap bisa dikelola.';
    return '';
  }
  function disable(u){
    var b = blocker(u);
    if (b){ UI.modal({title:'Tidak bisa menonaktifkan ' + esc(u.name), body:'<p>' + b + '</p>', actions:[{label:'Mengerti', kind:'primary'}]}); return; }
    UI.modal({title:'Nonaktifkan ' + esc(u.name) + '?', body:'<p>' + esc(u.name) + ' langsung keluar dari semua sesi dan tidak bisa masuk lagi' + (u.kind === 'admin' ? ' ke Admin PECI' : ' untuk melihat konten Donor-only') + '.</p>' +
      '<p>Konten yang pernah ia buat atau ubah tetap ada. Akun bisa diaktifkan lagi kapan saja.</p>',
      actions:[{label:'Batal'}, {label:'Nonaktifkan ' + esc(u.name), kind:'danger', onClick:function(){ if (failed()) return; u.status = 'disabled'; delete u.code; delete u.secret; delete u.pw; log(u, 'Dinonaktifkan, sesi diputus'); refresh(u); A.toast(u.name + ' dinonaktifkan.'); }}]});
  }
  function enable(u){
    if (failed()) return;
    if (u.kind === 'donor' && !u.lastLogin){ u.status = 'pending'; log(u, 'Diaktifkan lagi, menunggu aktivasi'); issue(u); refresh(u); A.toast(u.name + ' diaktifkan lagi. Berikan kode aktivasi baru.'); return; }
    u.status = 'active'; u.reviewedAt = Date.now(); log(u, 'Diaktifkan lagi'); refresh(u); A.toast(u.name + ' diaktifkan lagi.');
  }
  function remove(u){
    UI.modal({title:'Hapus akun ' + esc(u.name) + '?', body:'<p>Hapus permanen tidak bisa dibatalkan. Akun ' + esc(u.kind === 'admin' ? u.email : u.username) + ' hilang dari daftar.' + (u.kind === 'donor' ? ' Username ini bisa dipakai lagi untuk akun baru.' : '') + '</p>' +
      '<p>Catatan di Activity Log tetap ada, dengan nama ini sebagai pelaku.</p>',
      actions:[{label:'Batal'}, {label:'Hapus ' + esc(u.name), kind:'danger', onClick:function(){ if (failed()) return; db.users = db.users.filter(function(x){ return x !== u; }); save(); if (window.PECI_LOG) PECI_LOG.add({action:'delete', module:'Pengguna', target:u.name}); var p = document.getElementById('ui-panel'); if (p){ p._force = true; UI.closePanel(); } renderList(); A.toast('Akun ' + u.name + ' dihapus.'); }}]});
  }
  function genCode(){ var s = ''; for (var i = 0; i < 8; i++) s += 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]; return s.slice(0, 4) + '-' + s.slice(4); }
  function issue(u){ u.code = u.secret = genCode(); u.codeUntil = Date.now() + CODE_MIN * 60000; }   /* code: shown once in the panel; secret: what the website checks (production: a hash on the server) */
  function resetCode(u){
    var pend = u.status === 'pending';
    UI.modal({title:(pend ? 'Buat kode aktivasi baru untuk ' : 'Reset password ') + esc(u.name) + '?', body:pend ? '<p>Kode lama tidak berlaku lagi.</p>' :
      '<p>Password ' + esc(u.name) + ' tidak berlaku lagi dan sesinya diputus. Ia masuk lagi dengan kode aktivasi baru, lalu membuat password sendiri. Anda tidak pernah melihat password-nya.</p>',
      actions:[{label:'Batal'}, {label:pend ? 'Buat kode baru' : 'Reset password', kind:'primary', onClick:function(){
        if (failed()) return; u.status = 'pending'; delete u.pw; issue(u); log(u, pend ? 'Kode aktivasi baru dibuat' : 'Password direset, kode aktivasi baru dibuat'); save(); renderList(); if (document.getElementById('ui-panel') && body && body.isConnected){ draft = null; drawDetail(u); } else openDetail(u.id); A.toast('Kode aktivasi baru dibuat. Berikan ke donor.'); var cv = document.getElementById('us-code'); if (cv) cv.closest('.us-code').scrollIntoView({block:'nearest'});
      }}]});
  }

  /* ---------- side panels ---------- */
  var body = null, draft = null;
  function guard(){ var p = document.getElementById('ui-panel'); p._beforeClose = function(){
    if (!draft || !draft.dirty) return true;
    UI.modal({title:'Tutup tanpa menyimpan?', body:'<p>Perubahan belum disimpan dan akan hilang.</p>', actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tutup', onClick:function(){ draft = null; p._force = true; UI.closePanel(); }}]});
    return false; }; }
  function codeBox(u){
    if (u.status !== 'pending') return '';
    var live = u.code && u.codeUntil > Date.now();
    return '<div class="us-code' + (live ? '' : ' is-off') + '">' + (live ?
      '<p class="us-code-k">Kode aktivasi</p><p class="us-code-v" id="us-code">' + esc(u.code) + '</p><p class="us-code-m">Berlaku sampai pukul ' + clock(u.codeUntil) + ' (' + CODE_MIN + ' menit). Berikan ke donor bersama username <strong>' + esc(u.username) + '</strong>. Kode hanya tampil di sini; setelah panel ditutup, buat kode baru bila perlu.</p>' +
      '<button type="button" class="btn btn-sm" id="us-copy">' + I('copy') + 'Salin kode dan username</button>' :
      (u.codeUntil > Date.now() ? '<p class="us-code-k">Kode aktivasi masih berlaku sampai pukul ' + clock(u.codeUntil) + '</p><p class="us-code-m">Kode tidak ditampilkan lagi setelah panel ditutup. Bila donor belum menerimanya atau kehilangan kode, buat kode baru. Kode lama otomatis tidak berlaku.</p><button type="button" class="btn btn-sm" id="us-recode">' + I('restore') + 'Buat kode baru</button>' :
      '<p class="us-code-k">Kode aktivasi kedaluwarsa</p><p class="us-code-m">Donor belum mengaktifkan akun dalam ' + CODE_MIN + ' menit. Buat kode baru lalu berikan lagi.</p><button type="button" class="btn btn-sm" id="us-recode">' + I('restore') + 'Buat kode baru</button>')) + '</div>';
  }
  function openDetail(id){
    var u = find(id); if (!u) return;
    draft = {id:id, role:u.role, name:u.name, org:u.org || '', dirty:false};
    body = UI.sidePanel(u.kind === 'admin' ? 'Akun admin' : 'Akun donor', '', function(){ draft = null; var u2 = find(id); if (u2 && u2.code && u2.status === 'pending'){ delete u2.code; save(); } if (location.hash === '#/pengguna') renderList(); });
    guard(); drawDetail(u);
  }
  function drawDetail(u){
    if (!draft || draft.id !== u.id) draft = {id:u.id, role:u.role, name:u.name, org:u.org || '', dirty:false};
    function prop(ic, k, v, forId){ return '<div class="pr"><' + (forId ? 'label for="' + forId + '"' : 'span') + ' class="pr-k">' + I(ic) + k + '</' + (forId ? 'label' : 'span') + '><div class="pr-v">' + v + '</div></div>'; }
    var off = u.status === 'disabled', b = blocker(u);
    var h = '<div class="us-head"><span class="av av-lg" aria-hidden="true">' + esc(initials(u.name)) + '</span><div><h3>' + esc(u.name) + (u.me ? ' <span class="us-me">Anda</span>' : '') + '</h3><p>' + statusDot(u.status) +
      (needsReview(u) ? ' \u00b7 <span class="tx-warn">Perlu ditinjau</span>' : '') + '</p></div></div>' + codeBox(u) +
      '<div class="sp-msg" id="us-msg" role="alert" hidden></div><fieldset class="sp-props us-props"' + (off ? ' disabled' : '') + '><legend class="sr-only">Data akun</legend>' +
      (u.kind === 'admin' ? prop('globe', 'Email Microsoft', '<span class="pr-txt">' + esc(u.email) + '</span>') :
        prop('edit', 'Nama', '<input id="ud-name" class="pr-in" value="' + esc(draft.name) + '" maxlength="80">', 'ud-name') +
        prop('users', 'Username', '<span class="pr-txt">' + esc(u.username) + '</span>') +
        prop('folder', 'Organisasi', '<input id="ud-org" class="pr-in" value="' + esc(draft.org) + '" maxlength="100" placeholder="Opsional">', 'ud-org')) +
      prop('shield', 'Role', u.kind === 'admin' ? '<select id="ud-role" class="pr-in"' + (u.me ? ' disabled' : '') + '>' + ROLES.map(function(r){ return '<option value="' + r[0] + '"' + (draft.role === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select>' : '<span class="pr-txt">Donor</span>', u.kind === 'admin' ? 'ud-role' : '') +
      '</fieldset><p class="hint us-sees" id="ud-sees">' + (u.me ? 'Anda tidak bisa mengubah role Anda sendiri. ' : '') + 'Melihat: ' + ROLE_SEES[draft.role] + '</p>' +
      '<div class="sp-props us-props">' + prop('clock', 'Login terakhir', '<span class="pr-txt">' + login(u.lastLogin) + '</span>') +
        prop('check', 'Ditinjau', '<span class="pr-txt">' + UI.when(u.reviewedAt) + '</span>') + prop('cal', 'Diubah', '<span class="pr-txt">' + UI.when(u.updatedAt) + '</span>') + '</div>' +
      '<div class="sp-actions us-acts">' + (off ? '' : '<button type="button" class="btn btn-primary" id="ud-save"' + (draft.dirty ? '' : ' disabled') + '>' + I('save') + 'Simpan perubahan</button>') +
        (u.status === 'active' ? '<button type="button" class="btn" id="ud-review">' + I('check') + 'Tandai sudah ditinjau</button>' : '') +
        (u.kind === 'donor' && u.status === 'active' ? '<button type="button" class="btn" id="ud-reset">' + I('restore') + 'Reset password</button>' : '') + '</div>' +
      '<div class="sp-more">' + (off ? '<button type="button" class="link-btn" id="ud-enable">' + I('restore') + 'Aktifkan lagi</button><button type="button" class="link-btn" id="ud-delete">' + I('trash') + 'Hapus akun</button>' :
        '<button type="button" class="link-btn" id="ud-disable"' + (b ? ' aria-describedby="ud-block"' : '') + '>' + I('archive') + 'Nonaktifkan</button>') + '</div>' +
      (b && !off ? '<p class="hint" id="ud-block">' + b + '</p>' : '') +
      (u.history && u.history.length ? '<section class="us-hist"><h4>Riwayat</h4><ul>' + u.history.slice(0, 5).map(function(x){ return '<li><span>' + esc(x.text) + '</span><span class="row-meta">' + UI.when(x.t) + '</span></li>'; }).join('') + '</ul></section>' : '');
    body.innerHTML = h;
    function $(s){ return body.querySelector(s); }
    function on(s, fn){ var el = $(s); if (el) el.addEventListener('click', fn); }
    function mark(){ draft.dirty = draft.role !== u.role || draft.name.trim() !== u.name || draft.org.trim() !== (u.org || ''); var s = $('#ud-save'); if (s) s.disabled = !draft.dirty; }
    var r = $('#ud-role'); if (r) r.addEventListener('change', function(){ draft.role = r.value; $('#ud-sees').textContent = 'Melihat: ' + ROLE_SEES[draft.role]; mark(); });
    var n = $('#ud-name'); if (n) n.addEventListener('input', function(){ draft.name = n.value; mark(); });
    var o = $('#ud-org'); if (o) o.addEventListener('input', function(){ draft.org = o.value; mark(); });
    on('#ud-save', function(){
      var msg = $('#us-msg');
      if (!draft.name.trim()){ msg.className = 'sp-msg err'; msg.hidden = false; msg.textContent = 'Nama tidak boleh kosong.'; return; }
      if (u.role === 'super' && draft.role !== 'super' && supers().length === 1){ msg.className = 'sp-msg err'; msg.hidden = false; msg.textContent = 'Ini Super Admin aktif terakhir. Jadikan orang lain Super Admin dulu.'; return; }
      function apply(){ if (failed()) return; var from = u.role; u.role = draft.role; u.name = draft.name.trim(); u.org = draft.org.trim();
        log(u, from !== u.role ? 'Role diubah: ' + roleName(from) + ' \u2192 ' + roleName(u.role) : 'Data akun diubah'); draft.dirty = false; refresh(u); A.toast('Perubahan akun disimpan.'); }
      if (draft.role !== u.role) UI.modal({title:'Ubah role ' + esc(u.name) + '?', body:'<p>Dari <strong>' + roleName(u.role) + '</strong> menjadi <strong>' + roleName(draft.role) + '</strong>. ' + ROLE_SEES[draft.role] + '</p><p>Berlaku saat ' + esc(u.name) + ' membuka halaman berikutnya. Menu yang tidak diizinkan langsung hilang.</p>',
        actions:[{label:'Batal'}, {label:'Ubah role', kind:'primary', onClick:apply}]});
      else apply();
    });
    on('#ud-review', function(){ review(u); });
    on('#ud-reset', function(){ resetCode(u); });
    on('#ud-disable', function(){ disable(u); });
    on('#ud-enable', function(){ enable(u); });
    on('#ud-delete', function(){ remove(u); });
    on('#us-recode', function(){ resetCode(u); });
    on('#us-copy', function(){ var t = 'Username: ' + u.username + '\nKode aktivasi: ' + u.code; if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function(){}); A.toast('Kode dan username disalin.'); });
  }
  function openAdd(kind){
    draft = {add:true, kind:kind, dirty:false};
    body = UI.sidePanel('Tambah pengguna', '', function(){ draft = null; if (location.hash === '#/pengguna') renderList(); });
    guard(); drawAdd();
  }
  function drawAdd(focusSel){
    var k = draft.kind;
    var h = '<div class="pv-seg us-kind" role="group" aria-label="Jenis akun">' + [['admin', 'Admin (tim PECI)'], ['donor', 'Donor']].map(function(o){ return '<button type="button" data-kind="' + o[0] + '" aria-pressed="' + (k === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      (k === 'admin' ? '<p class="sp-intro">Admin masuk dengan akun Microsoft WWF (SSO). Tidak ada password di PECI.</p>' +
        '<div class="field"><label class="sub-label" for="ua-name">Nama</label><input id="ua-name" class="input" maxlength="80"></div>' +
        '<div class="field"><label class="sub-label" for="ua-email">Email Microsoft WWF</label><input id="ua-email" class="input" type="email" spellcheck="false" placeholder="nama@wwf.id"><p class="field-err" id="ua-email-err" hidden></p></div>' +
        '<fieldset class="field us-roles"><legend class="sub-label">Role</legend>' + ROLES.map(function(r, i){ return '<label class="us-ropt"><input type="radio" name="ua-role" value="' + r[0] + '"' + (r[0] === 'konten' ? ' checked' : '') + '>' + I(ROLE_ICON[r[0]] || 'users', 'ic us-ric') + '<span><strong>' + r[1] + '</strong><span>' + ROLE_SEES[r[0]] + '</span></span></label>'; }).join('') + '</fieldset>'
      : '<p class="sp-intro">Setelah dibuat, Anda mendapat kode aktivasi (berlaku ' + CODE_MIN + ' menit). Berikan ke donor bersama username. Donor membuat password sendiri dan memasang Microsoft Authenticator.</p>' +
        '<div class="field"><label class="sub-label" for="ua-name">Nama</label><input id="ua-name" class="input" maxlength="80"></div>' +
        '<div class="field"><label class="sub-label" for="ua-user">Username</label><input id="ua-user" class="input" spellcheck="false" autocapitalize="off" maxlength="40" placeholder="huruf kecil, angka, garis bawah"><p class="field-err" id="ua-user-err" hidden></p></div>' +
        '<div class="field"><label class="sub-label" for="ua-org">Organisasi <span class="opt">opsional</span></label><input id="ua-org" class="input" maxlength="100"></div>') +
      '<div class="sp-msg" id="ua-msg" role="alert" hidden></div><div class="tx-edit-act"><button type="button" class="btn btn-primary" id="ua-save">' + I('plus') + (k === 'admin' ? 'Tambah admin' : 'Buat akun donor') + '</button><button type="button" class="btn" id="ua-cancel">Batal</button></div>';
    body.innerHTML = h;
    function $(s){ return body.querySelector(s); }
    body.querySelectorAll('[data-kind]').forEach(function(b){ b.addEventListener('click', function(){ draft.kind = b.dataset.kind; draft.dirty = false; drawAdd('[data-kind="' + draft.kind + '"]'); }); });
    body.querySelectorAll('input').forEach(function(i){ i.addEventListener('input', function(){ draft.dirty = true; i.removeAttribute('aria-invalid'); var e = $('#' + i.id + '-err'); if (e) e.hidden = true; }); });
    $('#ua-cancel').addEventListener('click', function(){ UI.closePanel(); });
    $('#ua-save').addEventListener('click', function(){
      function bad(id, m){ var e = $('#' + id + '-err'), i = $('#' + id); if (e){ e.textContent = m; e.hidden = false; } else { var g = $('#ua-msg'); g.className = 'sp-msg err'; g.hidden = false; g.textContent = m; } i.setAttribute('aria-invalid', 'true'); i.focus(); }
      var name = $('#ua-name').value.trim();
      if (!name) return bad('ua-name', 'Isi nama.');
      if (draft.kind === 'admin'){
        var em = $('#ua-email').value.trim().toLowerCase();
        if (!/^[^\s@]+@wwf\.id$/.test(em)) return bad('ua-email', em ? 'Hanya email @wwf.id yang bisa masuk lewat SSO Microsoft WWF.' : 'Isi email Microsoft WWF.');
        if (db.users.some(function(u){ return u.email === em; })) return bad('ua-email', 'Email ini sudah terdaftar.');
        if (failed()) return;
        var role = body.querySelector('input[name="ua-role"]:checked').value;
        var u = {id:nid(), kind:'admin', name:name, email:em, role:role, status:'active', lastLogin:null, reviewedAt:Date.now(), updatedAt:Date.now(), history:[]};
        log(u, 'Ditambahkan sebagai ' + roleName(role)); db.users.push(u); save(); draft = null; F.tab = 'admin';
        var p = document.getElementById('ui-panel'); p._force = true; UI.closePanel(); renderList(); A.toast(name + ' ditambahkan sebagai ' + roleName(role) + '. Ia bisa masuk dengan akun Microsoft-nya.');
      } else {
        var un = $('#ua-user').value.trim();
        if (!/^[a-z0-9_]{4,40}$/.test(un)) return bad('ua-user', un ? 'Pakai 4 sampai 40 karakter: huruf kecil, angka, atau garis bawah.' : 'Isi username.');
        if (db.users.some(function(u){ return u.username === un; })) return bad('ua-user', 'Username ini sudah dipakai. Pilih yang lain.');
        if (failed()) return;
        var d = {id:nid(), kind:'donor', name:name, username:un, org:$('#ua-org').value.trim(), role:'donor', status:'pending', lastLogin:null, reviewedAt:Date.now(), updatedAt:Date.now(), history:[]};
        issue(d); log(d, 'Akun dibuat, menunggu aktivasi'); db.users.push(d); save(); F.tab = 'donor'; draft = null;
        var p2 = document.getElementById('ui-panel'); p2._force = true; UI.closePanel(); renderList(); openDetail(d.id); A.toast('Akun donor dibuat. Berikan kode aktivasi ke ' + name + '.');
      }
    });
    if (focusSel){ var f = $(focusSel); if (f) f.focus(); } else $('#ua-name').focus();
  }

  function syncRoles(){ if (!window.PECI_ROLE) return; var l = PECI_ROLE.list().filter(function(r){ return r.locked !== 'donor'; }); ROLES.length = 0; l.forEach(function(r){ ROLES.push([r.id, r.name]); if (!ROLE_SEES[r.id] || r.desc) ROLE_SEES[r.id] = r.desc || 'Sesuai izin di Role & Permission.'; }); }
  function render(sub, helpers){ A = helpers; load(); syncRoles(); if (sub){ A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Halaman tidak ditemukan</h1><a class="btn" href="#/pengguna">Kembali ke Pengguna</a></section></div>'; return; } list(); }
  document.addEventListener('keydown', function(e){
    if (location.hash !== '#/pengguna' || document.getElementById('ui-modal') || document.getElementById('ui-panel')) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/' && document.getElementById('us-q')){ e.preventDefault(); document.getElementById('us-q').focus(); }
    else if (e.key === 'n' || e.key === 'N'){ e.preventDefault(); openAdd(F.tab === 'donor' ? 'donor' : 'admin'); }
  });
  return {render:render, ensure:function(){ load(); }, guard:{dirty:function(){ return false; }, allows:function(){ return true; }, ask:function(p){ p(); }}};
})();
