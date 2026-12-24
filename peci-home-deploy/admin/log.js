/* Activity Log (brief 3.11, layout L1): read-only table grouped per day, row expands to old -> new values, CSV download.
   DRD DS-OPS-005: actor, action, target, timestamp, result; system generated, append/read only, no secrets (DG-036).
   Decisions 23 Des 2026: show old -> new detail (needs DRD field `changes`), CSV export (logged as Export), failed logins shown,
   also log Archive, Restore, role change, disable account, import.
   Other modules write with PECI_LOG.add({action, module, target, changes:[[field, from, to]], result}).
   PROTOTYPE: localStorage. Entries marked sample:true are examples with "Contoh" names, not real activity. */
window.PECI_LOG = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-log-v1', DAY = 864e5, PAGE = 40;
  var VERB = {create:'menambahkan', update:'mengubah', delete:'menghapus', publish:'menayangkan', archive:'mengarsipkan', restore:'memulihkan',
    login:'masuk ke Admin', login_fail:'gagal masuk', export:'mengunduh', import:'mengimpor', role:'mengubah role', disable:'menonaktifkan', enable:'mengaktifkan lagi'};
  var ACTIONS = [['create','Tambah'], ['update','Ubah'], ['publish','Publish'], ['archive','Arsipkan'], ['restore','Pulihkan'], ['delete','Hapus'], ['import','Impor'], ['export','Ekspor'], ['role','Ganti role'], ['disable','Nonaktifkan'], ['enable','Aktifkan'], ['login','Login'], ['login_fail','Login gagal']];
  var A, db, F = {q:'', actor:'', action:'', module:'', period:'30'}, open = {}, shown = PAGE, state = 'normal';

  function seed(){
    var n = Date.now(), H = 36e5;
    function e(o){ return Object.assign({id:'s' + Math.random().toString(36).slice(2, 8), sample:true, result:'ok', changes:[]}, o); }
    return {entries:[
      e({t:n - 0.6 * H, actor:'Admin 1', action:'publish', module:'Berita & Artikel', target:'Contoh berita', changes:[['Status', 'Draft', 'Published']]}),
      e({t:n - 1.5 * H, actor:'Admin 1', action:'update', module:'Berita & Artikel', target:'Contoh berita', changes:[['Judul (EN)', '', 'Example news title'], ['Kategori', 'Wildlife', 'Community']]}),
      e({t:n - 3 * H, actor:'contoh.tamu@gmail.com', action:'login_fail', module:'Login', target:'', result:'fail', note:'Akun tidak terdaftar'}),
      e({t:n - 4 * H, actor:'Admin 1', action:'login', module:'Login', target:''}),
      e({t:n - 27 * H, actor:'Admin 2', action:'import', module:'Dataset Statistik', target:'Contoh dataset CSV', changes:[['Baris aktif', '412', '410']]}),
      e({t:n - 28 * H, actor:'Admin 2', action:'import', module:'Dataset Statistik', target:'Contoh dataset CSV', result:'fail', note:'12 baris tidak valid. Data lama tetap tayang.'}),
      e({t:n - 30 * H, actor:'Superadmin 2', action:'role', module:'Pengguna', target:'Admin 2', changes:[['Role', 'Admin Konten', 'Admin Data']]}),
      e({t:n - 3 * DAY, actor:'Admin 1', action:'archive', module:'Gallery', target:'Contoh album', changes:[['Status', 'Published', 'Archived']]}),
      e({t:n - 5 * DAY, actor:'Superadmin 2', action:'disable', module:'Pengguna', target:'Admin 4', changes:[['Status', 'Aktif', 'Dinonaktifkan']]}),
      e({t:n - 9 * DAY, actor:'Superadmin 2', action:'export', module:'Activity Log', target:'CSV 120 baris'}),
      e({t:n - 40 * DAY, actor:'Superadmin 2', action:'update', module:'Role & Permission', target:'Admin Konten', changes:[['Knowledge', 'Edit draft', 'Edit + Publish']]})
    ]};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.entries){ db = seed(); save(); } }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e){} }
  function add(o){
    load();
    db.entries.unshift({id:'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t:Date.now(), actor:o.actor || 'Superadmin', action:o.action, module:o.module, target:o.target || '',
      changes:(o.changes || []).filter(function(c){ return String(c[1]) !== String(c[2]); }), result:o.result || 'ok', note:o.note || ''});
    save();
  }
  function ini(n){ /* initials; skip the "Contoh" sample prefix; emails use the local part */
    n = String(n || '?').split('@')[0].replace(/^Contoh\s+/i, ''); var w = n.split(/[\s._-]+/).filter(Boolean);
    return ((w[0] || '?')[0] + (w[1] ? w[1][0] : (w[0] || '')[1] || '')).toUpperCase(); }
  function sentence(e){
    var tgt = e.target ? ' <span class="lg-tgt">' + esc(e.target) + '</span>' : '';
    if (e.action === 'login' || e.action === 'login_fail') return '<strong>' + esc(e.actor) + '</strong> ' + VERB[e.action];
    var n = moduleNoun(e); return '<strong>' + esc(e.actor) + '</strong> ' + (VERB[e.action] || e.action) + (n ? ' ' + esc(n) : '') + tgt;
  }
  function moduleNoun(e){ var m = {'Berita & Artikel':'berita', 'Gallery':'album', 'Knowledge':'dokumen', 'E-Learning':'kartu', 'Pengguna':'akun', 'Role & Permission':'role', 'Navigasi':'', 'Dataset Statistik':'dataset', 'Activity Log':'log'}; return m[e.module] != null ? m[e.module] : e.module; }
  function dayLabel(t){
    var d = new Date(t), today = new Date(); today.setHours(0, 0, 0, 0);
    var diff = Math.round((today - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / DAY);
    var full = d.toLocaleDateString('id-ID', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
    return diff === 0 ? 'Hari ini \u00b7 ' + full : diff === 1 ? 'Kemarin \u00b7 ' + full : full;
  }
  function clock(t){ var d = new Date(t); return ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2); }
  function filtered(){
    var q = F.q.trim().toLowerCase(), since = F.period === 'all' ? 0 : Date.now() - (+F.period) * DAY;
    return db.entries.filter(function(e){
      return e.t >= since && (!F.actor || e.actor === F.actor) && (!F.action || e.action === F.action) && (!F.module || e.module === F.module) &&
        (!q || [e.actor, e.target, e.module, e.note].concat(e.changes.map(function(c){ return c.join(' '); })).join(' ').toLowerCase().indexOf(q) > -1);
    }).sort(function(a, b){ return b.t - a.t; });
  }
  function uniq(key){ var s = {}; db.entries.forEach(function(e){ s[e[key]] = 1; }); return Object.keys(s).sort(); }
  function chip(id, label, val, opts){
    return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '"><option value="">' + label + '</option>' +
      opts.map(function(o){ return '<option value="' + esc(o[0]) + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') + '</select>' + I('chev', 'ic chip-chev') +
      (val && id !== 'lg-period' ? '<button type="button" class="chip-x" data-clear="' + id + '" aria-label="Hapus filter ' + label + '">' + I('x') + '</button>' : '') + '</span>';
  }

  function render(sub, helpers){
    A = helpers; load(); shown = PAGE;
    if (sub){ A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Halaman tidak ditemukan</h1><a class="btn" href="#/activity-log">Kembali ke Activity Log</a></section></div>'; return; }
    A.setCrumbs(['Akses & sistem', 'Activity Log']); document.title = 'Activity Log \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:200px;height:32px"></div><div class="skel" style="height:360px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) draw(); }, 350);
  }
  function draw(focusSel){
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Activity Log</h1>' +
      '<p class="page-desc">Catatan otomatis siapa mengubah apa, dan kapan. Hanya bisa dibaca, tidak bisa diubah atau dihapus.</p></div>' +
      (state === 'normal' ? '<button type="button" class="btn" id="lg-csv">' + I('download') + 'Unduh CSV</button>' : '') + '</div>';
    if (state === 'gagal'){
      A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Activity Log belum bisa dimuat</h2><p>Koneksi ke server terputus. Pencatatan tetap berjalan; coba muat ulang.</p><button type="button" class="btn" id="lg-retry">Muat ulang</button></section>' + demoBar() + '</div>';
      return bind();
    }
    var list = state === 'kosong' ? [] : filtered(), any = F.q || F.actor || F.action || F.module || F.period !== '30';
    h += '<section class="lp" aria-label="Activity Log"><div class="lp-bar"><div class="filters"><label class="sr-only" for="lg-q">Cari log</label><span class="search">' + I('search') +
      '<input id="lg-q" class="input input-search" type="search" placeholder="Cari nama, objek, nilai" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      chip('lg-actor', 'Pengguna', F.actor, uniq('actor').map(function(x){ return [x, x]; })) +
      chip('lg-action', 'Aksi', F.action, ACTIONS) +
      chip('lg-module', 'Modul', F.module, uniq('module').map(function(x){ return [x, x]; })) +
      chip('lg-period', 'Periode', F.period, [['1', 'Hari ini'], ['7', '7 hari'], ['30', '30 hari'], ['365', '1 tahun'], ['all', 'Semua']]) +
      (any ? '<button type="button" class="link-btn" id="lg-reset">Reset</button>' : '') + '</div>' +
      '<p class="lg-count">' + list.length + ' aktivitas</p></div>';
    if (!list.length){
      h += '<div class="lp-empty">' + (state === 'kosong' ? '<h2>Belum ada aktivitas</h2><p>Setiap login, perubahan, publish, dan impor akan tercatat di sini secara otomatis.</p>' :
        '<h2>Tidak ada aktivitas yang cocok</h2><p>Coba kata kunci lain, longgarkan filter, atau perpanjang periode.</p><button type="button" class="btn btn-sm" id="lg-reset2">Reset filter</button>') + '</div></section>';
    } else {
      h += '<table class="table lg-table"><caption class="sr-only">Aktivitas, terbaru di atas</caption><thead><tr><th scope="col" class="c-time">Waktu</th><th scope="col">Aktivitas</th><th scope="col" class="c-mod">Modul</th><th scope="col" class="c-res">Hasil</th><th scope="col" class="col-menu"><span class="sr-only">Detail</span></th></tr></thead><tbody>';
      var last = '';
      list.slice(0, shown).forEach(function(e){
        var day = dayLabel(e.t).split(' \u00b7 ')[0] === 'Hari ini' || dayLabel(e.t).indexOf('Kemarin') === 0 ? dayLabel(e.t) : dayLabel(e.t);
        if (day !== last){ h += '<tr class="lg-day"><th colspan="5" scope="rowgroup">' + day + '</th></tr>'; last = day; }
        var has = e.changes.length || e.note, isOpen = !!open[e.id];
        h += '<tr class="lg-row' + (e.result === 'fail' ? ' is-fail' : '') + (has ? ' has-d' : '') + '" data-id="' + e.id + '"><td class="lg-time">' + clock(e.t) + '</td>' +
          '<td><span class="who lg-who"><span class="av" aria-hidden="true">' + esc(ini(e.actor)) + '</span><span><span class="lg-s">' + sentence(e) + '</span>' + (e.changes.length && !isOpen ? '<span class="row-meta">' + e.changes.length + ' perubahan' + '</span>' : '') + '</span></span></td>' +
          '<td class="col-label">' + esc(e.module) + '</td><td>' + (e.result === 'fail' ? '<span class="lg-res fail"><i></i>Gagal</span>' : '<span class="lg-res ok"><i></i>Berhasil</span>') + '</td>' +
          '<td class="col-menu">' + (has ? '<button type="button" class="icon-btn lg-tog" aria-expanded="' + isOpen + '" aria-controls="d-' + e.id + '" data-tt="' + (isOpen ? 'Tutup detail' : 'Lihat detail') + '" aria-label="Detail aktivitas">' + I(isOpen ? 'chevu' : 'chev') + '</button>' : '') + '</td></tr>';
        if (has && isOpen){
          h += '<tr class="lg-detail" id="d-' + e.id + '"><td></td><td colspan="4" class="lg-dcell">' + (e.note ? '<p class="lg-note">' + esc(e.note) + '</p>' : '') +
            (e.changes.length ? '<table class="lg-chg"><thead><tr><th scope="col">Field</th><th scope="col">Sebelum</th><th scope="col">Sesudah</th></tr></thead><tbody>' +
              e.changes.map(function(c){ return '<tr><th scope="row">' + esc(c[0]) + '</th><td>' + (c[1] === '' || c[1] == null ? '<span class="nil">kosong</span>' : '<del>' + esc(c[1]) + '</del>') + '</td><td>' + (c[2] === '' || c[2] == null ? '<span class="nil">kosong</span>' : esc(c[2])) + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
            '<p class="row-meta">' + new Date(e.t).toLocaleString('id-ID', {dateStyle:'long', timeStyle:'medium'}) + '</p></td></tr>';
        }
      });
      h += '</tbody></table>' + (list.length > shown ? '<div class="lg-more"><button type="button" class="btn btn-sm" id="lg-more">Tampilkan ' + Math.min(PAGE, list.length - shown) + ' lagi</button><span class="row-meta">' + shown + ' dari ' + list.length + '</span></div>' : '') + '</section>';
      if (db.entries.some(function(e){ return e.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Baris dari Admin 1 sampai Admin 4 dan Superadmin 2 adalah contoh, bukan aktivitas sungguhan. Aksi Anda di prototipe ini tercatat sebagai "Superadmin".</p>';
    }
    h += '<p class="lg-ret">' + I('lock', 'ic') + 'Log disimpan 1 sampai 2 tahun (usulan, perlu konfirmasi WWF/ICT). Password dan isi pesan tidak pernah dicatat.</p>';
    A.main.innerHTML = h + demoBar() + '</div>';
    bind();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="lg-state"><span class="tag-demo">Demo</span> State</label><select id="lg-state">' +
      [['normal','Normal'], ['kosong','Belum ada aktivitas'], ['gagal','Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === state ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }
  function bind(){
    var m = A.main; function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#lg-q', 'input', function(e){ F.q = e.target.value; shown = PAGE; draw('#lg-q'); var n = m.querySelector('#lg-q'); n.setSelectionRange(n.value.length, n.value.length); });
    [['#lg-actor','actor'], ['#lg-action','action'], ['#lg-module','module'], ['#lg-period','period']].forEach(function(p){ on(p[0], 'change', function(e){ F[p[1]] = e.target.value || (p[1] === 'period' ? '30' : ''); shown = PAGE; draw(p[0]); }); });
    m.querySelectorAll('[data-clear]').forEach(function(x){ x.addEventListener('click', function(){ F[x.dataset.clear.slice(3)] = ''; draw('#lg-q'); }); });
    function reset(){ F = {q:'', actor:'', action:'', module:'', period:'30'}; shown = PAGE; draw('#lg-q'); }
    on('#lg-reset', 'click', reset); on('#lg-reset2', 'click', reset);
    on('#lg-more', 'click', function(){ shown += PAGE; draw('#lg-more'); });
    on('#lg-retry', 'click', function(){ state = 'normal'; render('', A); });
    on('#lg-state', 'change', function(e){ state = e.target.value; draw('#lg-state'); });
    on('#lg-csv', 'click', csv);
    m.querySelectorAll('.lg-row.has-d').forEach(function(tr){
      function tog(){ var id = tr.dataset.id; open[id] = !open[id]; draw('.lg-row[data-id="' + id + '"] .lg-tog'); }
      tr.querySelector('.lg-tog').addEventListener('click', function(e){ e.stopPropagation(); tog(); });
      tr.addEventListener('click', function(e){ if (!e.target.closest('button, a')) tog(); });
    });
  }
  function csv(){
    var list = filtered();
    if (!list.length){ A.toast('Tidak ada aktivitas untuk diunduh. Longgarkan filter dulu.'); return; }
    function q(v){ v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var rows = [['waktu_utc', 'pengguna', 'aksi', 'modul', 'objek', 'hasil', 'catatan', 'perubahan']].concat(list.map(function(e){
      return [new Date(e.t).toISOString(), e.actor, e.action, e.module, e.target, e.result === 'fail' ? 'gagal' : 'berhasil', e.note, e.changes.map(function(c){ return c[0] + ': ' + c[1] + ' -> ' + c[2]; }).join(' | ')];
    }));
    var blob = new Blob(['\ufeff' + rows.map(function(r){ return r.map(q).join(','); }).join('\n')], {type:'text/csv;charset=utf-8'});
    var a = document.createElement('a'), d = new Date();
    a.href = URL.createObjectURL(blob); a.download = 'peci-activity-log-' + d.toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    add({action:'export', module:'Activity Log', target:'CSV ' + list.length + ' baris'});
    draw(); A.toast('CSV ' + list.length + ' aktivitas diunduh. Unduhan ini ikut tercatat.');
  }

  return {render:render, add:add, guard:{dirty:function(){ return false; }, allows:function(){ return true; }, ask:function(p){ p(); }}};
})();
