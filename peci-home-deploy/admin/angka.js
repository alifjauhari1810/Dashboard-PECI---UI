/* Angka Kunci (brief 3.7, layout K1): one table grouped per topic + side panel to edit.
   DRD DS-KEY-001 (manual, fixed indicator list, fixed unit, "no duplicated values", BR-10) covering DS-WLD-001, DS-HAB-002,
   DS-COM-001, DS-LIV-001; DS-KEY-002 agroforestry target/realisation; GIS area (DS-GIS-008) is read-only here.
   Decisions 23 Des 2026: manual only (no CSV), live after a confirm modal that names the pages, editing needs Publish level
   on "angka-kunci", stale when the period ended more than 12 months ago, warn when the value differs from the same year
   in a CSV trend (DQ-011). Values below come from the current website and are marked as Contoh (unverified). */
window.PECI_ANGKA = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-angka-v1', FEAT = 'angka-kunci';
  var A, db, F = {q:'', page:'', att:''}, state = 'normal', demoFail = false, demoLater = false, openKey = null, draft = null;

  var TI = {
    wildlife:'<span class="ic ic-mask" style="--m:url(../assets/ic-elephant-wwf.svg)" aria-hidden="true"></span>',
    habitat:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l6 9h-3l4 6H5l4-6H6zM12 18v3"/></svg>',
    community:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .8 3 3 3 6"/></svg>',
    livelihood:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20v-8M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/></svg>',
    gis:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/></svg>'
  };
  function topicIcon(k){ return '<span class="ak-ti">' + (TI[k] || '') + '</span>'; }
  var TOPICS = [['wildlife', 'Wildlife'], ['habitat', 'Habitat'], ['community', 'Community'], ['livelihood', 'Livelihood & agroforestri'], ['gis', 'Dari peta (GIS)']];
  var PAGES = ['Home', 'About', 'Wildlife', 'Habitat', 'Community', 'Livelihood'];
  var SRC = 'Tim PECI, WWF-Indonesia';
  /* CSV trend values currently on the website (Dataset Statistik, CSV-001). Used only for the DQ-011 check. */
  var TRENDREF = {ind:['pop', 'individual_count'], grp:['pop', 'group_count']};
  function trendOf(k){ var r = TRENDREF[k]; return r && window.PECI_DATASET ? PECI_DATASET.trend(r[0], r[1]) : null; }

  function seed(){
    var t = Date.now() - 18 * 864e5;
    function k(o){ o.sample = true; o.updatedAt = t; o.updatedBy = PECI_UI.editor(o.key); o.history = []; o.notes = o.notes || ''; return o; }
    return {items:[
      k({key:'ind', topic:'wildlife', kpi:'KPI-WLD-001', name:'Individu gajah di lanskap', unit:'individu', kind:'int', value:38, period:'2025', source:SRC, used:['Wildlife'], hint:'Angka resmi survei, bukan jumlah individu di Katalog Gajah (BR-01).'}),
      k({key:'grp', topic:'wildlife', kpi:'KPI-WLD-002', name:'Kelompok gajah', unit:'kelompok', kind:'int', value:6, period:'2025', source:SRC, used:['Wildlife']}),
      k({key:'cov', topic:'habitat', kpi:'KPI-HAB-001', name:'Kawasan habitat gajah', unit:'%', kind:'pct', value:85, period:'2025', source:SRC, used:['Habitat'], hint:'Persentase resmi 0 sampai 100, bukan hasil hitung dari luas area pengelolaan.'}),
      k({key:'area', topic:'habitat', kpi:'KPI-HAB-002', name:'Area pengelolaan habitat', unit:'ha', kind:'dec', value:6000, period:'2025', source:SRC, used:['Habitat']}),
      k({key:'com', topic:'community', kpi:'KPI-COM-001', name:'Kelompok warga didampingi', unit:'kelompok', kind:'parts', period:'2025', source:SRC, used:['Community'], overlap:false, official:null,
        parts:[{key:'farm', name:'Tani dan wanita tani', value:20}, {key:'conf', name:'Mitigasi konflik', value:12}, {key:'biz', name:'Usaha', value:10}, {key:'lphd', name:'Hutan desa (LPHD)', value:6}],
        hint:'Bila satu kelompok masuk lebih dari satu kategori, isi total resmi; jumlah kategori tidak dipakai (DD-013).'}),
      k({key:'farmer', topic:'livelihood', kpi:'KPI-LIV-001', name:'Kelompok tani', unit:'kelompok', kind:'int', value:35, period:'2026', source:SRC, used:['Livelihood'], hint:'Tidak otomatis sama dengan kategori "Tani dan wanita tani" di Community (DD-016).'}),
      k({key:'agt', topic:'livelihood', kpi:'KPI-AGR-001', name:'Target agroforestri', unit:'ha', kind:'dec', range:true, value:6000, start:'2026', end:'2026', source:SRC, used:['About', 'Livelihood'], hint:'Hanya target. Tidak dijumlahkan dengan realisasi.'}),
      k({key:'agr', topic:'livelihood', kpi:'KPI-AGR-002', name:'Realisasi agroforestri', unit:'ha', kind:'dec', range:true, value:400, start:'2026', end:'2026', source:SRC, used:['About', 'Livelihood'], hint:'Angka realisasi terbaru. Jangan menjumlahkan nilai kumulatif antartahun.'}),
      k({key:'aoi', topic:'gis', kpi:'KPI-ABT-001', name:'Luas lanskap Peusangan', unit:'ha', kind:'gis', value:57172, period:'2026', source:'GIS: Batas lanskap Peusangan', used:['Home', 'About', 'Habitat'], layer:'Batas lanskap'}),
      k({key:'desa', topic:'gis', kpi:'KPI-ABT-002', name:'Desa dampingan', unit:'desa', kind:'gis', value:null, period:'', source:'GIS: Desa dampingan', used:['About'], layer:'Desa dampingan', pending:'Menunggu kunci desa resmi (DD-014).'}),
      k({key:'forest', topic:'gis', kpi:'KPI-ABT-003', name:'Luas tutupan hutan', unit:'ha', kind:'gis', value:null, period:'', source:'GIS: Tutupan hutan', used:['About'], layer:'Tutupan hutan', pending:'Menunggu metode luas resmi (DD-021).'})
    ]};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.items){ db = seed(); persist(); } }
  function persist(){ try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ return false; } }
  function find(k){ return db.items.filter(function(x){ return x.key === k; })[0]; }
  function canEdit(){ return typeof A === 'undefined' || !A || !A.level || A.level(FEAT) === 'publish'; }

  /* ---------- numbers ---------- */
  function fmt(v, kind){ if (v == null || v === '') return ''; var n = Number(v); return n.toLocaleString('id-ID', {maximumFractionDigits:kind === 'dec' ? 2 : kind === 'pct' ? 1 : 0}); }
  function total(it){ if (it.kind !== 'parts') return it.value; if (it.overlap) return it.official; return it.parts.reduce(function(s, p){ return s + (Number(p.value) || 0); }, 0); }
  function periodText(it){ return it.range ? (it.start === it.end ? it.start : it.start + ' sampai ' + it.end) : it.period; }
  function periodEnd(it){
    var p = it.range ? it.end : it.period; if (!p) return null; var m;
    if ((m = /^(\d{4})-Q([1-4])$/.exec(p))) return new Date(+m[1], +m[2] * 3, 0);
    if ((m = /^(\d{4})-(\d{2})$/.exec(p))) return new Date(+m[1], +m[2], 0);
    if (/^\d{4}$/.test(p)) return new Date(+p, 11, 31); return null;
  }
  function now(){ var d = new Date(); if (demoLater) d.setFullYear(d.getFullYear() + 1); return d; }
  function stale(it){ var e = periodEnd(it); return !!e && (now() - e) > 365 * 864e5; }
  function trendGap(it, v, period){
    var tr = trendOf(it.key); if (!tr) return null; var y = String(period || it.period || '').slice(0, 4), tv = tr.points[y];
    v = v == null ? total(it) : v; if (tv == null || v == null || Number(v) === tv) return null; return {name:tr.name, year:y, value:tv};
  }
  function flags(it){
    var f = [];
    if (it.kind === 'gis' && it.value == null) f.push(['wait', it.pending || 'Menunggu data dari Layer Peta']);
    else if (total(it) == null) f.push(['empty', 'Belum diisi']);
    if (stale(it)) f.push(['stale', 'Kedaluwarsa: periode ' + periodText(it) + ' sudah lewat lebih dari 12 bulan']);
    var g = trendGap(it); if (g) f.push(['gap', 'Beda dengan ' + g.name + ' tahun ' + g.year + ' (' + fmt(g.value) + ')']);
    if (it.sample) f.push(['sample', 'Contoh, belum terverifikasi']);
    return f;
  }
  function attention(it){ return flags(it).some(function(f){ return f[0] !== 'sample' && f[0] !== 'wait'; }); }

  /* ---------- page ---------- */
  function render(sub, helpers){
    A = helpers; load(); openKey = null;
    var deep = sub && find(sub) ? sub : null; if (deep) sub = '';
    if (sub){ A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Halaman tidak ditemukan</h1><a class="btn" href="#/angka-kunci">Kembali ke Angka Kunci</a></section></div>'; return; }
    A.setCrumbs(['Data & peta', 'Angka Kunci']); document.title = 'Angka Kunci \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true" aria-label="Memuat Angka Kunci"><div class="skel" style="width:200px;height:32px"></div><div class="skel" style="height:380px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()){ draw(); if (deep){ history.replaceState(null, '', '#/angka-kunci'); if (A.syncHash) A.syncHash(); openPanel(deep); } } }, 350);
  }
  function filtered(){
    var q = F.q.trim().toLowerCase();
    return db.items.filter(function(it){
      return (!F.page || it.used.indexOf(F.page) > -1) && (!F.att || (F.att === 'att' ? attention(it) : F.att === 'sample' ? it.sample : true)) &&
        (!q || [it.name, it.unit, it.source, it.notes, it.kpi].join(' ').toLowerCase().indexOf(q) > -1);
    });
  }
  function chip(id, label, val, opts){
    return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '"><option value="">' + label + '</option>' +
      opts.map(function(o){ return '<option value="' + esc(o[0]) + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') + '</select>' + I('chev', 'ic chip-chev') +
      (val ? '<button type="button" class="chip-x" data-clear="' + id + '" aria-label="Hapus filter ' + label + '">' + I('x') + '</button>' : '') + '</span>';
  }
  function ini(n){ n = String(n || '?').replace(/^Contoh\s+/i, ''); var w = n.split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  function flagHtml(f){
    var ic = {stale:'clock', gap:'compare', empty:'edit', wait:'lock', sample:'doc'}[f[0]];
    return '<span class="ak-flag ak-' + f[0] + '">' + I(ic, 'ic') + esc(f[1]) + '</span>';
  }
  function draw(focusSel){
    const landscape=db.items.find(i=>i.key==='aoi');
    if(landscape)landscape.value=PeciStats.landscape();
    var head = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Angka Kunci</h1>' +
      '<p class="page-desc">Satu sumber untuk setiap angka di website. Ubah sekali di sini, semua halaman yang memakainya ikut berubah.</p></div></div>';
    if (state === 'gagal'){
      A.main.innerHTML = head + '<section class="empty" role="alert"><h2>Angka Kunci belum bisa dimuat</h2><p>Koneksi ke server terputus. Angka di website tetap seperti terakhir disimpan. Coba muat ulang.</p><button type="button" class="btn" id="ak-retry">Muat ulang</button></section>' + demoBar() + '</div>';
      return bind();
    }
    var list = filtered(), any = F.q || F.page || F.att, nAtt = db.items.filter(attention).length;
    var h = head + (canEdit() ? '' : '<p class="nopub ak-ro">' + I('lock', 'ic') + 'Anda bisa melihat angka, tetapi mengubahnya perlu izin Publish untuk Angka Kunci.</p>') +
      '<section class="lp" aria-label="Daftar angka kunci"><div class="lp-bar"><div class="filters"><label class="sr-only" for="ak-q">Cari angka</label><span class="search">' + I('search') +
      '<input id="ak-q" class="input input-search" type="search" placeholder="Cari nama, sumber, catatan" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      chip('ak-page', 'Halaman', F.page, PAGES.map(function(p){ return [p, p]; })) +
      chip('ak-att', 'Tampilkan', F.att, [['att', 'Perlu perhatian (' + nAtt + ')'], ['sample', 'Contoh, belum terverifikasi']]) +
      (any ? '<button type="button" class="link-btn" id="ak-reset">Reset</button>' : '') + '</div><p class="lg-count">' + list.length + ' angka</p></div>';
    if (!list.length){
      h += '<div class="lp-empty"><h2>Tidak ada angka yang cocok</h2><p>Coba kata kunci lain atau hapus filter.</p><button type="button" class="btn btn-sm" id="ak-reset2">Reset filter</button></div></section>';
    } else {
      if (db.items.some(function(x){ return x.sample; })) h += '<p class="ak-note">' + db.items.filter(function(x){ return x.sample; }).length + ' angka di prototype ini disalin dari website saat ini (Contoh). Di sistem nyata, tim mengisi nilai dan sumber resmi lewat panel edit.</p>';
      h += '<table class="table ak-table"><caption class="sr-only">Angka kunci per topik</caption><thead><tr><th scope="col" class="ak-no">No</th><th scope="col">Angka</th><th scope="col" class="ak-v">Nilai</th><th scope="col">Periode</th><th scope="col">Diubah</th></tr></thead><tbody>';
      var no = 0;
      TOPICS.forEach(function(t){
        var rows = list.filter(function(it){ return it.topic === t[0]; }); if (!rows.length) return;
        h += '<tr class="lg-day ak-g-' + t[0] + '"><th colspan="5" scope="rowgroup">' + topicIcon(t[0]) + t[1] + (t[0] === 'gis' ? '<span class="ak-grpn">dihitung dari Layer Peta, hanya dilihat</span>' : '') + '</th></tr>';
        rows.forEach(function(it){
          var v = total(it), fl = flags(it).filter(function(f){ return f[0] !== 'sample'; });
          h += '<tr class="ak-row' + (it.kind === 'gis' ? ' is-gis' : '') + '" data-key="' + it.key + '" tabindex="0" aria-label="' + esc(it.name) + ', buka detail">' +
            '<td class="ak-no">' + (++no) + '</td><td><span class="ak-name">' + esc(it.name) + '</span>' + (function(){ var ex = it.used.filter(function(u){ return !/^(wildlife|habitat|community|livelihood)$/i.test(u); }); return ex.length ? '<span class="ak-also">Juga di ' + esc(ex.join(', ')) + '</span>' : ''; })() + (fl.length ? '<span class="ak-flags">' + fl.map(flagHtml).join('') + '</span>' : '') + '</td>' +
            '<td class="ak-v">' + (v == null ? '<span class="nil">\u2014</span>' : '<strong>' + fmt(v, it.kind) + '</strong> <span class="ak-u">' + esc(it.unit) + '</span>') + '</td>' +
            '<td>' + (periodText(it) ? esc(periodText(it)) : '<span class="nil">\u2014</span>') + '</td>' +
                        '<td class="col-when ak-when"><span class="who" data-tt="' + esc(it.updatedBy) + '"><span class="av" aria-hidden="true">' + esc(ini(it.updatedBy)) + '</span><span class="sr-only">' + esc(it.updatedBy) + ', </span><span class="ak-wt">' + UI.when(it.updatedAt) + '</span></span></td></tr>';
        });
      });
      h += '</tbody></table></section>';
    }
    A.main.innerHTML = h + demoBar() + '</div>';
    bind();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el){ el.focus(); if (el.setSelectionRange && el.type === 'search') el.setSelectionRange(el.value.length, el.value.length); } }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="ak-state"><span class="tag-demo">Demo</span> State</label><select id="ak-state">' +
      [['normal','Normal'], ['gagal','Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === state ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="ak-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><label><input type="checkbox" id="ak-later"' + (demoLater ? ' checked' : '') + '> Lihat setahun lagi (cek kedaluwarsa)</label>' +
      '<button type="button" class="link-btn" id="ak-seed">Kembalikan data contoh</button></div>';
  }
  function bind(){
    var m = A.main; function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#ak-retry', 'click', function(){ state = 'normal'; render('', A); });
    on('#ak-state', 'change', function(e){ state = e.target.value; draw('#ak-state'); });
    on('#ak-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#ak-later', 'change', function(e){ demoLater = e.target.checked; draw('#ak-later'); });
    on('#ak-seed', 'click', function(){ UI.modal({title:'Kembalikan data contoh?', body:'<p>Semua angka di demo diganti dengan angka contoh dari website.</p>',
      actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ db = seed(); persist(); draw(); A.toast('Data contoh dikembalikan.'); }}]}); });
    if (state === 'gagal') return;
    on('#ak-q', 'input', function(e){ F.q = e.target.value; draw('#ak-q'); });
    on('#ak-page', 'change', function(e){ F.page = e.target.value; draw('#ak-page'); });
    on('#ak-att', 'change', function(e){ F.att = e.target.value; draw('#ak-att'); });
    m.querySelectorAll('[data-clear]').forEach(function(x){ x.addEventListener('click', function(){ F[x.dataset.clear.slice(3)] = ''; draw('#ak-q'); }); });
    function reset(){ F = {q:'', page:'', att:''}; draw('#ak-q'); }
    on('#ak-reset', 'click', reset); on('#ak-reset2', 'click', reset);
    m.querySelectorAll('.ak-row').forEach(function(tr){
      tr.addEventListener('click', function(){ openPanel(tr.dataset.key); });
      tr.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openPanel(tr.dataset.key); } });
    });
  }

  /* ---------- side panel ---------- */
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function openPanel(k){
    var it = find(k); if (!it) return; openKey = k; draft = clone(it);
    var body = UI.sidePanel(it.name, '', function(){ openKey = null; draft = null; if (location.hash === '#/angka-kunci') draw('.ak-row[data-key="' + k + '"]'); });
    document.getElementById('ui-panel')._beforeClose = function(){
      if (!isDirty()) return true;
      UI.modal({title:'Tutup tanpa menyimpan?', body:'<p>Perubahan pada "' + esc(it.name) + '" belum disimpan dan akan hilang.</p>',
        actions:[{label:'Tetap edit'}, {label:'Buang perubahan', kind:'danger', onClick:function(){ var p = document.getElementById('ui-panel'); p._force = true; UI.closePanel(); }}]});
      return false;
    };
    drawPanel(body);
  }
  function isDirty(){ var it = openKey && find(openKey); if (!it || !draft) return false; return JSON.stringify(pick(it)) !== JSON.stringify(pick(draft)); }
  function pick(x){ return {v:x.value, p:x.period, s:x.start, e:x.end, src:x.source, n:x.notes, parts:x.parts && x.parts.map(function(p){ return p.value; }), o:x.overlap, off:x.official}; }
  function errs(d){
    var e = {};
    function num(v, key, label){
      if (v === '' || v == null || isNaN(Number(v))){ e[key] = label + ' wajib berupa angka.'; return; }
      var n = Number(v); if (n < 0) e[key] = label + ' tidak boleh negatif.';
      else if (d.kind === 'pct' && n > 100) e[key] = 'Persentase harus 0 sampai 100.';
      else if ((d.kind === 'int' || d.kind === 'parts') && n % 1) e[key] = label + ' harus bilangan bulat.';
    }
    if (d.kind === 'parts'){ d.parts.forEach(function(p){ num(p.value, 'part-' + p.key, p.name); }); if (d.overlap) num(d.official, 'official', 'Total resmi'); }
    else num(d.value, 'value', 'Nilai');
    if (d.range){
      if (!/^\d{4}$/.test(d.start)) e.start = 'Tahun mulai 4 digit, misal 2026.';
      if (!/^\d{4}$/.test(d.end)) e.end = 'Tahun selesai 4 digit, misal 2030.';
      else if (!e.start && +d.end < +d.start) e.end = 'Tahun selesai tidak boleh sebelum tahun mulai.';
    } else if (!/^\d{4}(-Q[1-4]|-(0[1-9]|1[0-2]))?$/.test(d.period || '')) e.period = 'Format periode: 2025, 2025-Q2, atau 2025-06.';
    if (!String(d.source || '').trim()) e.source = 'Sumber wajib diisi, misal nama survei atau laporan dan lembaganya.';
    return e;
  }
  function field(id, label, input, err, hint){
    return '<div class="field"><label for="' + id + '">' + label + '</label>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + input + '<p class="field-err" id="' + id + '-err"' + (err ? '' : ' hidden') + '>' + esc(err || '') + '</p></div>';
  }
  function inp(id, val, extra){ return '<input id="' + id + '" class="input" value="' + esc(val == null ? '' : val) + '"' + (extra || '') + '>'; }
  function prow(icon, label, id, val, err, extra, tip){
    return '<div class="pr ak-pr' + (err ? ' has-err' : '') + '"><label class="pr-k" for="' + id + '"' + (tip ? ' data-tt="' + esc(tip) + '"' : '') + '>' + I(icon) + label + '</label><div class="pr-v">' +
      '<input id="' + id + '" class="pr-in" value="' + esc(val == null ? '' : val) + '"' + (err ? ' aria-invalid="true" aria-describedby="' + id + '-err"' : '') + (extra || '') + '></div>' +
      (err ? '<p class="field-err ak-err" id="' + id + '-err">' + esc(err) + '</p>' : '') + '</div>';
  }
  function drawPanel(body, focusSel){
    body = body || document.querySelector('#ui-panel .sp-body'); if (!body) return;
    var it = find(openKey), d = draft, e = errs(d), ro = !canEdit() || it.kind === 'gis', h = '', dirty = isDirty();
    var fl = flags(it).filter(function(f){ return f[0] !== 'wait' && f[0] !== 'sample'; });
    var pages = '<span class="ak-pages">' + I('eye', 'ic') + it.used.map(function(p){ return '<span>' + esc(p) + '</span>'; }).join('') + '</span>';
    /* hero: the number itself is the input */
    h += '<div class="ak-hero">';
    if (ro || d.kind === 'parts'){
      var tv = total(ro ? it : d);
      h += '<p class="ak-big">' + (tv == null || tv === '' ? '<span class="nil">\u2014</span>' : fmt(tv, d.kind)) + ' <span>' + esc(d.unit) + '</span></p>';
    } else {
      h += '<div class="ak-bigin' + (e.value ? ' is-err' : '') + '"><label class="sr-only" for="ak-value">Nilai dalam ' + esc(d.unit) + '</label><input id="ak-value" value="' + esc(d.value == null ? '' : d.value) + '" inputmode="decimal" autocomplete="off"' + (e.value ? ' aria-invalid="true" aria-describedby="ak-value-err"' : '') + ' style="width:calc(' + Math.max(2, String(d.value == null ? '' : d.value).length) + 'ch + 24px)"><span>' + esc(d.unit) + '</span></div>' +
        (e.value ? '<p class="field-err" id="ak-value-err">' + esc(e.value) + '</p>' : '');
    }
    h += pages + '' + '</div>';
    if (fl.length) h += '<div class="ak-flags ak-sp-flags">' + fl.map(flagHtml).join('') + '</div>';
    if (it.kind === 'gis'){
      h += '<div class="ak-gis"><p>' + I('lock', 'ic') + '<span>Dihitung dari layer <strong>' + esc(it.layer) + '</strong>. Ubah lewat Layer Peta.</span></p>' +
        (it.pending ? '<p class="hint">' + esc(it.pending) + '</p>' : '') + '<a class="btn btn-sm" href="#/layer-peta">' + I('external') + 'Buka Layer Peta</a></div>';
    } else if (ro){
      h += '<div class="sp-props">' + prop('Periode', periodText(it)) + prop('Sumber', it.source) + prop('Catatan', it.notes || '\u2014') + '</div>';
    } else {
      if (d.kind === 'parts'){
        h += '<div class="ak-sec"><p class="ak-sech">Rincian</p>' + d.parts.map(function(p){
          return prow('tag', esc(p.name), 'ak-p-' + p.key, p.value, e['part-' + p.key], ' inputmode="numeric" data-part="' + p.key + '"'); }).join('') +
          '<div class="pr ak-sumrow"><span class="pr-k">Jumlah</span><span class="pr-v">' + fmt(d.parts.reduce(function(s2, p){ return s2 + (Number(p.value) || 0); }, 0)) + '</span></div>' +
          '<label class="ak-chk"><input type="checkbox" id="ak-overlap"' + (d.overlap ? ' checked' : '') + '> Kategori tumpang tindih, pakai total resmi</label>' +
          (d.overlap ? prow('check', 'Total resmi', 'ak-official', d.official, e.official, ' inputmode="numeric"', 'Website menampilkan total ini, bukan jumlah kategori') : '') + '</div>';
      }
      h += '<div class="ak-sec">' + (d.range ? prow('cal', 'Tahun mulai', 'ak-start', d.start, e.start, ' inputmode="numeric" maxlength="4" placeholder="2026"') + prow('cal', 'Tahun selesai', 'ak-end', d.end, e.end, ' inputmode="numeric" maxlength="4" placeholder="2030"')
          : prow('cal', 'Periode', 'ak-period', d.period, e.period, ' maxlength="7" placeholder="2025"', 'Tahun data berlaku: 2025, 2025-Q2, atau 2025-06')) +
        prow('doc', 'Sumber', 'ak-source', d.source, e.source, ' maxlength="160" placeholder="Nama survei atau laporan"', 'Tampil di website sebagai keterangan sumber') +
        prow('para', 'Catatan', 'ak-notes', d.notes, null, ' maxlength="300" placeholder="Opsional"', 'Metode atau batasan data') + '</div>';
      var g = trendGap(it, total(d), d.period);
      if (g) h += '<p class="ak-warn" role="status">' + I('compare', 'ic') + '<span>' + esc(g.name) + ' mencatat <strong>' + fmt(g.value) + '</strong> untuk ' + g.year + '. Website akan menampilkan dua angka berbeda.</span></p>';
    }
    var hist = [{value:total(it), period:periodText(it), source:it.source, by:it.updatedBy, t:it.updatedAt, now:true}].concat(it.history);
    if (total(it) != null || it.history.length) h += '<div class="ak-sec"><p class="ak-sech">Riwayat</p><ol class="ak-hist">' + hist.map(function(x){
      return '<li><span class="ak-hv">' + (x.value == null ? '\u2014' : fmt(x.value, it.kind)) + '</span><span class="ak-hp">' + esc(x.period || '\u2014') + '</span><span class="ak-hm">' + esc(x.by) + ' \u00b7 ' + UI.when(x.t) + '</span>' + (x.now ? '<span class="ak-now">aktif</span>' : '') + '</li>'; }).join('') + '</ol></div>';
    h += '<p class="row-meta ak-kpi">' + esc(it.kpi) + (it.hint ? ' \u00b7 ' + esc(it.hint) : '') + '</p>';
    if (!ro) h += '<div class="ak-foot"><span class="ak-st">' + (dirty ? 'Belum disimpan' : 'Tidak ada perubahan') + '</span><button type="button" class="btn btn-ghost" id="ak-undo"' + (dirty ? '' : ' disabled') + '>Batal</button>' +
      '<button type="button" class="btn btn-primary" id="ak-save"' + (dirty ? '' : ' disabled') + ' data-tt="Ctrl/Cmd+S">' + I('send') + 'Simpan dan tayangkan</button></div>';
    body.innerHTML = h; bindPanel(body);
    if (focusSel){ var el = body.querySelector(focusSel); if (el){ el.focus(); if (el.setSelectionRange && el.type !== 'checkbox') try { el.setSelectionRange(el.value.length, el.value.length); } catch (x){} } }
  }
  function prop(k, v){ return '<div class="pr"><span class="pr-k">' + esc(k) + '</span><span class="pr-v">' + esc(v || '\u2014') + '</span></div>'; }
  function bindPanel(body){
    function on(s, ev, fn){ var el = body.querySelector(s); if (el) el.addEventListener(ev, fn); }
    function txt(id, key){ on('#' + id, 'input', function(e){ draft[key] = e.target.value.trim() === '' ? '' : e.target.value.replace(',', '.'); drawPanel(null, '#' + id); }); }
    txt('ak-value', 'value'); txt('ak-official', 'official'); txt('ak-period', 'period'); txt('ak-start', 'start'); txt('ak-end', 'end');
    on('#ak-source', 'input', function(e){ draft.source = e.target.value; drawPanel(null, '#ak-source'); });
    on('#ak-notes', 'input', function(e){ draft.notes = e.target.value; drawPanel(null, '#ak-notes'); });
    body.querySelectorAll('[data-part]').forEach(function(i){ i.addEventListener('input', function(){ var p = draft.parts.filter(function(x){ return x.key === i.dataset.part; })[0]; p.value = i.value.trim() === '' ? '' : i.value.replace(',', '.'); drawPanel(null, '#' + i.id); }); });
    on('#ak-overlap', 'change', function(e){ draft.overlap = e.target.checked; if (!draft.overlap) draft.official = null; drawPanel(null, draft.overlap ? '#ak-official' : '#ak-overlap'); });
    on('#ak-undo', 'click', function(){ draft = clone(find(openKey)); drawPanel(null, '.icon-close'); });
    on('#ak-save', 'click', save);
    body.addEventListener('keydown', function(e){ if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's'){ e.preventDefault(); if (isDirty()) save(); } });
  }
  function save(){
    var it = find(openKey), d = draft, e = errs(d), keys = Object.keys(e);
    if (keys.length){
      var first = {value:'#ak-value', official:'#ak-official', period:'#ak-period', start:'#ak-start', end:'#ak-end', source:'#ak-source'}[keys[0]] || '#ak-p-' + keys[0].slice(5);
      drawPanel(null, first); A.toast('Periksa ' + keys.length + ' isian yang belum benar.'); return;
    }
    var ch = [];
    if (String(total(it)) !== String(total(d))) ch.push(['Nilai', fmt(total(it), it.kind) + ' ' + it.unit, fmt(total(d), d.kind) + ' ' + d.unit]);
    if (d.kind === 'parts') d.parts.forEach(function(p, i){ if (String(p.value) !== String(it.parts[i].value)) ch.push([p.name, String(it.parts[i].value), String(p.value)]); });
    if (periodText(it) !== periodText(d)) ch.push(['Periode', periodText(it), periodText(d)]);
    if (it.source !== d.source) ch.push(['Sumber', it.source, d.source]);
    if ((it.notes || '') !== (d.notes || '')) ch.push(['Catatan', it.notes || '', d.notes || '']);
    var g = trendGap(it, total(d), d.period);
    UI.modal({title:'Perbarui "' + it.name + '"?', body:
      '<table class="lg-chg nv-diff"><thead><tr><th scope="col">Field</th><th scope="col">Sebelum</th><th scope="col">Sesudah</th></tr></thead><tbody>' +
      ch.map(function(c){ return '<tr><th scope="row">' + esc(c[0]) + '</th><td>' + (c[1] ? '<del>' + esc(c[1]) + '</del>' : '<span class="nil">kosong</span>') + '</td><td>' + (c[2] ? esc(c[2]) : '<span class="nil">kosong</span>') + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p>Langsung tampil di <strong>' + esc(it.used.join(', ')) + '</strong>. Nilai lama tetap tersimpan di riwayat.</p>' +
      (g ? '<p class="ak-warn">' + I('compare', 'ic') + '<span>Masih beda dengan ' + esc(g.name) + ' ' + g.year + ' (' + fmt(g.value) + ').</span></p>' : ''),
      actions:[{label:'Batal'}, {label:'Perbarui di ' + it.used.length + ' halaman', kind:'primary', onClick:function(){
        if (demoFail){ A.toast('Angka belum tersimpan. Koneksi terputus; angka di website tetap yang lama. Coba lagi.'); return; }
        it.history.unshift({value:total(it), period:periodText(it), source:it.source, by:it.updatedBy, t:it.updatedAt});
        ['value', 'period', 'start', 'end', 'source', 'notes', 'parts', 'overlap', 'official'].forEach(function(f){ if (f in d) it[f] = d[f]; });
        if (it.kind === 'int' || it.kind === 'dec' || it.kind === 'pct') it.value = Number(it.value);
        it.sample = false; it.updatedAt = Date.now(); it.updatedBy = 'Superadmin';
        if (!persist()){ A.toast('Angka belum tersimpan. Penyimpanan browser penuh.'); return; }
        if (window.PECI_LOG) PECI_LOG.add({action:'update', module:'Angka Kunci', target:it.name, changes:ch});
        draft = clone(it); drawPanel(null, '.icon-close'); A.toast('Angka "' + it.name + '" diperbarui di ' + it.used.join(', ') + '.');
      }}]});
  }

  function staleItems(){ load(); return db.items.filter(stale).map(function(it){ return {key:it.key, name:it.name, periodText:periodText(it), updatedAt:it.updatedAt}; }); }
  return {render:render, staleItems:staleItems, topicIcon:topicIcon, guard:{dirty:function(){ return isDirty(); }, allows:function(t){ return t.indexOf('#/angka-kunci') === 0; },
    ask:function(go){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan angka belum disimpan dan akan hilang.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'danger', onClick:function(){ draft = null; openKey = null; var p = document.getElementById('ui-panel'); if (p){ p._force = true; UI.closePanel(); } go(); }}]}); }}};
})();
