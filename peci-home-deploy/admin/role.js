/* Role & Permission (brief 3.9, layout R1): role list left, permissions of the selected role right.
   DRD DS-OPS-003: role_name unique, description optional, feature_permissions. DG-035: no silent privilege escalation.
   Decisions 23 Des 2026: 3 levels per feature (Tidak ada, Edit draft, Edit + Publish); Super Admin locked (all);
   one fixed Donor role; Akses & Sistem only for Super Admin (not in the matrix); deleting a role in use moves its users first.
   PROTOTYPE: localStorage. Sidebar still follows the demo role switcher; wiring nav to these permissions is the next step. */
window.PECI_ROLE = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-roles-v1', UKEY = 'peci-admin-users-v1';
  var GROUPS = [
    {name:'Halaman website', items:[['home','Home'], ['about','About'], ['topik','Topik (4 halaman)'], ['faq','FAQ']]},
    {name:'Publikasi', items:[['berita','Berita & Artikel'], ['gallery','Gallery'], ['knowledge','Knowledge'], ['e-learning','E-Learning']]},
    {name:'Data & peta', items:[['angka-kunci','Angka Kunci'], ['dataset','Dataset Statistik'], ['data-petani','Data Petani'], ['katalog-gajah','Katalog Gajah'], ['katalog-pakan','Katalog Pakan'], ['teknologi','Teknologi Konservasi'], ['layer-peta','Layer Peta'], ['master-data','Master Data']]},
    {name:'Analytics', items:[['analytics','Analytics']], view:true}
  ];
  var LV = [['none','Tidak ada'], ['edit','Edit draft'], ['publish','Edit + Publish']];
  var LV_VIEW = [['none','Tidak ada'], ['publish','Lihat']];
  var RANK = {none:0, edit:1, publish:2};
  var A, db, sel = null, draft = null, demoFail = false;

  function allFeat(){ var a = []; GROUPS.forEach(function(g){ g.items.forEach(function(i){ a.push(i[0]); }); }); return a; }
  function featName(id){ for (var g = 0; g < GROUPS.length; g++) for (var i = 0; i < GROUPS[g].items.length; i++) if (GROUPS[g].items[i][0] === id) return GROUPS[g].items[i][1]; return id; }
  function lvName(id, f){ if (f === 'analytics') return id === 'none' ? 'Tidak ada' : 'Lihat'; for (var i = 0; i < LV.length; i++) if (LV[i][0] === id) return LV[i][1]; return id; }
  function perms(pick){ var p = {}; allFeat().forEach(function(f){ p[f] = pick(f); }); return p; }
  function seed(){
    var web = ['home','about','topik','faq','berita','gallery','knowledge','e-learning'];
    return {roles:[
      {id:'super', name:'Super Admin', desc:'Semua menu, termasuk Akses & Sistem.', locked:'super', perms:perms(function(){ return 'publish'; }), updatedAt:Date.now() - 90 * 864e5},
      {id:'konten', name:'Admin Konten', desc:'Halaman website dan Publikasi.', perms:perms(function(f){ return web.indexOf(f) > -1 ? 'publish' : f === 'analytics' ? 'publish' : 'none'; }), updatedAt:Date.now() - 60 * 864e5},
      {id:'data', name:'Admin Data', desc:'Data & Peta.', perms:perms(function(f){ return web.indexOf(f) > -1 ? 'none' : 'publish'; }), updatedAt:Date.now() - 60 * 864e5},
      {id:'donor', name:'Donor', desc:'Konten Donor-only di website. Tidak bisa masuk ke Admin.', locked:'donor', perms:perms(function(){ return 'none'; }), updatedAt:Date.now() - 90 * 864e5}
    ]};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.roles){ db = seed(); save(); } }
  function save(){ localStorage.setItem(KEY, JSON.stringify(db)); }
  function find(id){ for (var i = 0; i < db.roles.length; i++) if (db.roles[i].id === id) return db.roles[i]; return null; }
  function users(){ if (!localStorage.getItem(UKEY) && window.PECI_PENGGUNA && PECI_PENGGUNA.ensure) PECI_PENGGUNA.ensure(); try { return (JSON.parse(localStorage.getItem(UKEY)) || {}).users || []; } catch (e){ return []; } }
  function usersOf(id){ return users().filter(function(u){ return u.role === id && u.status !== 'disabled'; }); }
  function summary(r){
    if (r.locked === 'super') return 'Semua fitur';
    if (r.locked === 'donor') return 'Hanya website';
    var n = allFeat().filter(function(f){ return r.perms[f] !== 'none'; }).length; return n + ' fitur';
  }

  /* ---------- page ---------- */
  function render(sub, helpers){
    A = helpers; load();
    if (sub){ A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Halaman tidak ditemukan</h1><a class="btn" href="#/role">Kembali ke Role & Permission</a></section></div>'; return; }
    A.setCrumbs(['Akses & sistem', 'Role & Permission']); document.title = 'Role & Permission \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:260px;height:32px"></div><div class="skel" style="height:420px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()){ if (!sel || !find(sel)) sel = 'konten'; startDraft(); draw(); } }, 350);
  }
  function startDraft(){ var r = find(sel); draft = {id:r.id, name:r.name, desc:r.desc || '', perms:Object.assign({}, r.perms), isNew:false}; }
  function changes(){
    var r = find(draft.id); if (!r) return [];
    return allFeat().filter(function(f){ return draft.perms[f] !== r.perms[f]; }).map(function(f){ return {f:f, from:r.perms[f], to:draft.perms[f], up:RANK[draft.perms[f]] > RANK[r.perms[f]]}; });
  }
  function dirty(){ var r = find(draft.id); return !!r && (draft.isNew || changes().length > 0 || draft.name.trim() !== r.name || draft.desc.trim() !== (r.desc || '')); }

  function draw(focusSel){
    var r = find(draft.id), lock = r.locked, ch = changes(), aff = usersOf(r.id);
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Role & Permission</h1>' +
      '<p class="page-desc">Fitur apa saja yang boleh dibuka setiap role. Menu yang tidak diizinkan tidak muncul di sidebar.</p></div>' +
      '<button type="button" class="btn btn-primary" id="rl-new">' + I('plus') + 'Tambah role</button></div>' +
      '<section class="rl"><nav class="rl-list" aria-label="Daftar role"><ul>' + db.roles.map(function(x){
        return '<li><button type="button" class="rl-item' + (x.id === draft.id ? ' is-on' : '') + '" data-rid="' + x.id + '"' + (x.id === draft.id ? ' aria-current="true"' : '') + '>' +
          '<span class="rl-n">' + esc(x.name) + (x.locked ? I('lock', 'ic rl-lock') : '') + '</span><span class="row-meta">' + summary(x) + ' \u00b7 ' + usersOf(x.id).length + ' pengguna</span></button></li>'; }).join('') + '</ul></nav>' +
      '<div class="rl-main">';
    if (lock){
      h += '<div class="rl-head"><div><h2>' + esc(r.name) + '</h2><p class="rl-desc">' + esc(r.desc) + '</p></div><span class="rl-used">' + aff.length + ' pengguna</span></div>' +
        '<div class="rl-locked">' + I('lock') + '<p>' + (lock === 'super' ? 'Super Admin selalu punya semua izin, termasuk Akses & Sistem (Pengguna, Role & Permission, Navigasi, Activity Log). Role ini tidak bisa diubah atau dihapus, supaya selalu ada orang yang bisa mengelola akses.' :
          'Role Donor hanya membuka konten Donor-only di website dan tidak bisa masuk ke Admin. Konten mana yang Donor-only diatur di tiap konten (kolom Akses), bukan di sini.') + '</p></div>';
    } else {
      h += '<div class="rl-head"><div class="rl-meta"><label class="sr-only" for="rl-name">Nama role</label><input id="rl-name" class="rl-name-in" maxlength="40" value="' + esc(draft.name) + '" placeholder="Nama role">' +
        '<label class="sr-only" for="rl-desc">Deskripsi</label><input id="rl-desc" class="rl-desc-in" maxlength="120" value="' + esc(draft.desc) + '" placeholder="Deskripsi singkat (opsional)"><p class="field-err" id="rl-name-err" hidden></p></div>' +
        '<span class="rl-used">' + aff.length + ' pengguna</span>' + (draft.isNew ? '' : '<button type="button" class="icon-btn" id="rl-more" data-tt="Aksi lain" aria-haspopup="menu" aria-label="Aksi lain untuk role ' + esc(r.name) + '">' + I('more', 'ic') + '</button>') + '</div>' +
        '<p class="rl-legend"><strong>Edit draft</strong>: membuat dan mengubah, tapi tidak bisa menayangkan. <strong>Edit + Publish</strong>: juga menayangkan, mengarsipkan, dan mengganti data aktif.</p>';
      GROUPS.forEach(function(g, gi){
        var opts = g.view ? LV_VIEW : LV;
        h += '<section class="rl-grp" aria-labelledby="rg' + gi + '"><div class="rl-grp-h"><h3 id="rg' + gi + '">' + g.name + '</h3>' +
          (g.items.length > 1 ? '<label class="rl-all"><span class="sr-only">Atur semua di ' + g.name + '</span><select data-all="' + gi + '"><option value="">Atur semua\u2026</option>' + opts.map(function(o){ return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>' + I('chev', 'ic chip-chev') + '</label>' : '') + '</div>';
        g.items.forEach(function(it){
          var v = draft.perms[it[0]], was = r.perms[it[0]];
          h += '<div class="rl-row' + (v !== was ? ' is-ch' : '') + '"><span class="rl-f" id="rf-' + it[0] + '">' + it[1] + (v !== was ? '<span class="rl-was">sebelumnya ' + lvName(was, it[0]) + '</span>' : '') + '</span>' +
            '<div class="rl-seg" role="radiogroup" aria-labelledby="rf-' + it[0] + '">' + opts.map(function(o){
              return '<label class="' + (v === o[0] ? 'on lv-' + o[0] : '') + '"><input type="radio" name="p-' + it[0] + '" value="' + o[0] + '"' + (v === o[0] ? ' checked' : '') + '>' + o[1] + '</label>'; }).join('') + '</div></div>';
        });
        h += '</section>';
      });
      h += '<p class="rl-note">' + I('lock', 'ic') + 'Akses & Sistem (Pengguna, Role & Permission, Navigasi, Activity Log) hanya untuk Super Admin.</p>';
      var d = dirty(), up = ch.filter(function(c){ return c.up; }).length;
      h += '<div class="rl-bar' + (d ? ' is-dirty' : '') + '" role="status"><p>' + (draft.isNew ? 'Role baru belum disimpan.' : !d ? 'Tidak ada perubahan.' :
          (ch.length ? '<strong>' + ch.length + ' izin berubah</strong>' + (up ? ' (' + up + ' naik)' : '') : '<strong>Nama atau deskripsi berubah</strong>') + ' \u00b7 berlaku untuk ' + aff.length + ' pengguna') + '</p>' +
        '<button type="button" class="btn btn-sm rl-cancel" id="rl-cancel"' + (d ? '' : ' disabled') + '>Batal</button><button type="button" class="btn btn-primary btn-sm" id="rl-save"' + (d ? '' : ' disabled') + '>' + I('save') + (draft.isNew ? 'Simpan role' : 'Simpan perubahan') + '</button></div>';
    }
    h += '</div></section>' + '<div class="rk-demo demo-wide"><span class="tag-demo">Demo</span><label><input type="checkbox" id="rl-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="rl-seed">Kembalikan data contoh</button></div></div>';
    A.main.innerHTML = h; bind();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }

  function leave(go){
    if (!dirty()) return go();
    UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan izin ' + esc(draft.name || 'role baru') + ' belum disimpan dan akan hilang.</p>',
      actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tinggalkan', onClick:function(){ if (draft.isNew) db.roles = db.roles.filter(function(x){ return x.id !== draft.id; }); draft.isNew = false; startDraftKeep(); go(); }}]});
  }
  function startDraftKeep(){ var r = find(draft.id); if (r) draft = {id:r.id, name:r.name, desc:r.desc || '', perms:Object.assign({}, r.perms), isNew:false}; }

  function bind(){
    var m = A.main; function $(s){ return m.querySelector(s); }
    m.querySelectorAll('[data-rid]').forEach(function(b){ b.addEventListener('click', function(){ var id = b.dataset.rid; if (id === draft.id) return; leave(function(){ sel = id; startDraft(); draw('[data-rid="' + id + '"]'); }); }); });
    $('#rl-new').addEventListener('click', function(){ leave(function(){
      var r = {id:'r' + Date.now().toString(36), name:'', desc:'', perms:perms(function(){ return 'none'; }), updatedAt:Date.now()};
      db.roles.splice(db.roles.length - 1, 0, r); sel = r.id; draft = {id:r.id, name:'', desc:'', perms:Object.assign({}, r.perms), isNew:true}; draw('#rl-name');
    }); });
    var n = $('#rl-name'); if (n) n.addEventListener('input', function(){ draft.name = n.value; $('#rl-name-err').hidden = true; refreshBar(); });
    var d = $('#rl-desc'); if (d) d.addEventListener('input', function(){ draft.desc = d.value; refreshBar(); });
    m.querySelectorAll('.rl-seg input').forEach(function(i){ i.addEventListener('change', function(){ draft.perms[i.name.slice(2)] = i.value; draw('input[name="' + i.name + '"]:checked'); }); });
    m.querySelectorAll('[data-all]').forEach(function(s){ s.addEventListener('change', function(){ if (!s.value) return; GROUPS[+s.dataset.all].items.forEach(function(it){ draft.perms[it[0]] = s.value; }); draw('[data-all="' + s.dataset.all + '"]'); }); });
    var c = $('#rl-cancel'); if (c) c.addEventListener('click', function(){ if (draft.isNew){ db.roles = db.roles.filter(function(x){ return x.id !== draft.id; }); sel = 'konten'; startDraft(); } else startDraftKeep(); draw(); });
    var sv = $('#rl-save'); if (sv) sv.addEventListener('click', saveRole);
    var mo = $('#rl-more'); if (mo) mo.addEventListener('click', function(e){ e.stopPropagation(); UI.rowMenu(mo, [
      {label:'Duplikat role', icon:'copy', onClick:duplicate}, {sep:true}, {label:'Hapus role', icon:'trash', onClick:removeRole}]); });
    $('#rl-fail').addEventListener('change', function(e){ demoFail = e.target.checked; });
    $('#rl-seed').addEventListener('click', function(){ UI.modal({title:'Kembalikan data contoh?', body:'<p>Semua role dan izin di demo diganti dengan data contoh.</p>',
      actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ db = seed(); save(); sel = 'konten'; startDraft(); draw(); A.toast('Data contoh dikembalikan.'); }}]}); });
  }
  function refreshBar(){ /* keep focus in text inputs: update bar only */
    var bar = A.main.querySelector('.rl-bar'); if (!bar) return; var d = dirty(), aff = usersOf(draft.id).length, ch = changes();
    bar.classList.toggle('is-dirty', d); bar.querySelector('p').innerHTML = draft.isNew ? 'Role baru belum disimpan.' : !d ? 'Tidak ada perubahan.' : (ch.length ? '<strong>' + ch.length + ' izin berubah</strong>' : '<strong>Nama atau deskripsi berubah</strong>') + ' \u00b7 berlaku untuk ' + aff + ' pengguna';
    A.main.querySelector('#rl-save').disabled = !d; A.main.querySelector('#rl-cancel').disabled = !d;
  }
  function saveRole(){
    var name = draft.name.trim(), err = A.main.querySelector('#rl-name-err');
    function bad(msg){ err.textContent = msg; err.hidden = false; A.main.querySelector('#rl-name').focus(); }
    if (!name) return bad('Isi nama role.');
    if (db.roles.some(function(x){ return x.id !== draft.id && x.name.toLowerCase() === name.toLowerCase(); })) return bad('Nama role ini sudah ada.');
    if (draft.isNew && !allFeat().some(function(f){ return draft.perms[f] !== 'none'; })) return bad('Beri setidaknya satu izin, supaya role ini bisa membuka sesuatu.');
    var ch = changes(), aff = usersOf(draft.id), r = find(draft.id);
    function apply(){
      if (demoFail){ A.toast('Belum tersimpan karena koneksi terputus. Izin lama tetap berlaku. Coba lagi.'); return; }
      var isNew = draft.isNew; if (window.PECI_LOG) PECI_LOG.add({action:isNew ? 'create' : 'update', module:'Role & Permission', target:name, changes:isNew ? [] : ch.map(function(c){ return [featName(c.f), lvName(c.from, c.f), lvName(c.to, c.f)]; }).concat(r.name !== name ? [['Nama', r.name, name]] : [])}); r.name = name; r.desc = draft.desc.trim(); r.perms = Object.assign({}, draft.perms); r.updatedAt = Date.now(); save();
      startDraftKeep(); draw(); A.toast(isNew ? 'Role ' + name + ' disimpan. Pilih role ini di Pengguna.' : 'Izin ' + name + ' disimpan.');
    }
    if (!ch.length || draft.isNew || !aff.length) return apply();
    UI.modal({title:'Simpan izin ' + esc(name) + '?', body:'<ul class="rl-chg">' + ch.map(function(c){ return '<li><span>' + featName(c.f) + '</span><span>' + lvName(c.from, c.f) + ' \u2192 <strong>' + lvName(c.to, c.f) + '</strong></span></li>'; }).join('') + '</ul>' +
      '<p>Berlaku untuk <strong>' + aff.length + ' pengguna</strong>: ' + aff.slice(0, 5).map(function(u){ return esc(u.name); }).join(', ') + (aff.length > 5 ? ', dan ' + (aff.length - 5) + ' lainnya' : '') + '. Menu mereka berubah saat membuka halaman berikutnya.</p>',
      actions:[{label:'Batal'}, {label:'Simpan izin', kind:'primary', onClick:apply}]});
  }
  function duplicate(){
    var r = find(draft.id), base = r.name + ' (salinan)', nm = base, k = 2;
    while (db.roles.some(function(x){ return x.name === nm; })) nm = base.replace(')', ' ' + (k++) + ')');
    var c = {id:'r' + Date.now().toString(36), name:nm, desc:r.desc, perms:Object.assign({}, r.perms), updatedAt:Date.now()};
    db.roles.splice(db.roles.length - 1, 0, c); save(); sel = c.id; startDraft(); draw('#rl-name'); A.toast('Role diduplikat. Ubah nama dan izinnya.');
  }
  function removeRole(){
    var r = find(draft.id), aff = usersOf(r.id), others = db.roles.filter(function(x){ return x.id !== r.id && x.locked !== 'donor'; });
    function del(target){
      if (demoFail){ A.toast('Belum terhapus karena koneksi terputus. Coba lagi.'); return; }
      if (target){ var all = JSON.parse(localStorage.getItem(UKEY)); all.users.forEach(function(u){ if (u.role === r.id){ u.role = target; u.updatedAt = Date.now(); (u.history = u.history || []).unshift({t:Date.now(), text:'Role dipindah ke ' + find(target).name + ' (role ' + r.name + ' dihapus)'}); } }); localStorage.setItem(UKEY, JSON.stringify(all)); }
      db.roles = db.roles.filter(function(x){ return x !== r; }); save(); if (window.PECI_LOG) PECI_LOG.add({action:'delete', module:'Role & Permission', target:r.name, note:target ? aff.length + ' pengguna dipindah ke ' + find(target).name : ''}); sel = target || 'konten'; startDraft(); draw();
      A.toast('Role ' + r.name + ' dihapus.' + (target ? ' ' + aff.length + ' pengguna dipindah ke ' + find(target).name + '.' : ''));
    }
    var disabled = users().filter(function(u){ return u.role === r.id && u.status === 'disabled'; }).length;
    if (!aff.length && !disabled){ UI.modal({title:'Hapus role ' + esc(r.name) + '?', body:'<p>Role ini tidak dipakai siapa pun. Hapus permanen tidak bisa dibatalkan.</p>', actions:[{label:'Batal'}, {label:'Hapus ' + esc(r.name), kind:'danger', onClick:function(){ del(null); }}]}); return; }
    UI.modal({title:'Hapus role ' + esc(r.name) + '?', body:'<p>' + esc(r.name) + ' dipakai <strong>' + (aff.length + disabled) + ' pengguna</strong>' + (aff.length ? ': ' + aff.slice(0, 5).map(function(u){ return esc(u.name); }).join(', ') : '') + (disabled ? (aff.length ? ', ' : ' (') + disabled + ' nonaktif' + (aff.length ? '' : ')') : '') + '. Pindahkan mereka dulu supaya tetap bisa masuk.</p>' +
      '<div class="field"><label class="sub-label" for="rl-move">Pindahkan ke</label><select id="rl-move" class="input"><option value="">Pilih role</option>' + others.map(function(x){ return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join('') + '</select><p class="field-err" id="rl-move-err" hidden>Pilih role tujuan.</p></div>',
      actions:[{label:'Batal'}, {label:'Pindahkan dan hapus ' + esc(r.name), kind:'danger', onClick:function(){ var v = document.getElementById('rl-move').value; if (!v){ document.getElementById('rl-move-err').hidden = false; return true; } del(v); }}]});
  }

  load();
  return {render:render, list:function(){ load(); return db.roles.map(function(r){ return {id:r.id, name:r.name, desc:r.desc, locked:r.locked, perms:Object.assign({}, r.perms)}; }); },
    guard:{dirty:function(){ return !!draft && !!find(draft.id) && dirty(); }, allows:function(t){ return t.indexOf('#/role') === 0; }, ask:function(proceed){ leave(proceed); }}};
})();
