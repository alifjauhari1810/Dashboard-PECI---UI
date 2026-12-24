/* Dataset Statistik (brief 3.x, layout D1): table of CSV datasets + one page per dataset with the active data and a 4-step import.
   DRD 05 CSV Spec: CSV-001..006 (CSV-007 DS-AGR-001 belongs to Data Petani). Global rules: UTF-8, comma, dot decimal, English
   snake_case headers, full replacement, all-or-nothing (CS-019), required data_source + reporting_period at import level
   (CS-013/014), preview with previous/new count and a warning when history shrinks (CS-018). Active rows below are copied
   from the current website charts and marked as Contoh. */
window.PECI_DATASET = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-dataset-v1', FEAT = 'dataset';
  var A, db, state = 'normal', demoFail = false, demoLater = false, cur = null, imp = null;
  var TOPICS = [['wildlife', 'Wildlife'], ['habitat', 'Habitat'], ['community', 'Community'], ['livelihood', 'Livelihood & agroforestri']];
  var COLOR = {wildlife:'#9A681C', habitat:'#007932', community:'#00728F', livelihood:'#812990'};
  var SPECS = {
    pop:{csv:'CSV-001', ds:'DS-WLD-004', name:'Tren populasi gajah', topic:'wildlife', page:'Wildlife', viz:'Grafik garis, 2 panel', kind:'trend',
      cols:[{k:'year', t:'year'}, {k:'individual_count', t:'int', label:'Individu', unit:'individu'}, {k:'group_count', t:'int', label:'Kelompok', unit:'kelompok'}]},
    conflict:{csv:'CSV-002', ds:'DS-WLD-005', name:'Tren konflik manusia dan gajah', topic:'wildlife', page:'Wildlife', viz:'Grafik garis', kind:'trend',
      hint:'Jumlah kejadian konflik resmi, bukan jumlah korban atau lokasi.',
      cols:[{k:'year', t:'year'}, {k:'incident_count', t:'int', label:'Kejadian', unit:'kejadian'}]},
    forest:{csv:'CSV-003', ds:'DS-HAB-001', name:'Tren tutupan hutan', topic:'habitat', page:'Habitat', viz:'Grafik garis', kind:'trend',
      hint:'Satuan belum dikonfirmasi (DD-001). Jangan isi tahun yang tidak ada datanya.',
      cols:[{k:'year', t:'year'}, {k:'forest_cover_value', t:'dec', label:'Tutupan hutan', unit:''}]},
    gender:{csv:'CSV-004', ds:'DS-COM-002', name:'Penerima manfaat menurut jenis kelamin', topic:'community', page:'Community', viz:'Batang komposisi', kind:'snap',
      cols:[{k:'sex', t:'cat', cats:{female:'Perempuan', male:'Laki-laki'}}, {k:'beneficiary_count', t:'int', label:'Penerima', unit:'orang'}]},
    village:{csv:'CSV-005', ds:'DS-COM-003', name:'Progres desa ramah gajah', topic:'community', page:'Community', viz:'Grafik donat', kind:'snap',
      hint:'Setiap desa hanya punya satu status.',
      cols:[{k:'status', t:'cat', cats:{planned:'Direncanakan', prepared:'Dipersiapkan', running:'Berjalan'}}, {k:'village_count', t:'int', label:'Desa', unit:'desa'}]},
    commodity:{csv:'CSV-006', ds:'DS-LIV-002', name:'Luas per komoditas', topic:'livelihood', page:'Livelihood', viz:'Grafik donat', kind:'snap',
      hint:'Luas antar komoditas bisa tumpang tindih, jadi jumlahnya bukan total lahan.',
      cols:[{k:'commodity_name', t:'text'}, {k:'area_ha', t:'dec', label:'Luas', unit:'ha'}]}
  };
  /* DRD Data Dictionary DS-AGR-001: 10 planted_* columns (KPI-AGR-012/014, VIS-AGR-010), provisional (DD-007), optional in the file. */
  var PLANTED = [['planted_robusta_coffee', 'Kopi Robusta'], ['planted_arabica_coffee', 'Kopi Arabica'], ['planted_cocoa', 'Kakao'], ['planted_durian', 'Durian'], ['planted_avocado', 'Alpokat'],
    ['planted_candlenut', 'Kemiri'], ['planted_jeruk_sayur', 'Jeruk Sayur'], ['planted_jeruk_nipis', 'Jeruk Nipis'], ['planted_petai_papan', 'Petai Papan'], ['planted_lamtaro', 'Lamtaro']];
  /* CSV-007 DS-AGR-001 (Data Petani): provisional schema per DRD; no names, IDs or coordinates (NF-13). Not in ORDER: own menu. */
  SPECS.farmer = {csv:'CSV-007', ds:'DS-AGR-001', name:'Data Petani', topic:'livelihood', page:'Livelihood', viz:'Ringkasan angka dan grafik jenis bibit', kind:'snap', pii:true,
    cols:[{k:'record_number', t:'int'}, {k:'land_area_ha', t:'dec', label:'Luas', unit:'ha'}, {k:'planting_zone', t:'text', label:'Zona tanam'}, {k:'land_base', t:'text', label:'Dasar lahan'},
      {k:'land_condition', t:'text', label:'Kondisi lahan'}, {k:'land_inventory', t:'text', label:'Inventaris lahan'}, {k:'land_ownership', t:'text', label:'Kepemilikan'},
      {k:'available_seedling_type', t:'text', label:'Jenis bibit tersedia', req:false}, {k:'available_seedling_count', t:'int', label:'Bibit tersedia', unit:'bibit', req:false},
      {k:'village_name', t:'text', label:'Desa', opt:true}].concat(PLANTED.map(function(p){ return {k:p[0], t:'int', label:p[1], unit:'bibit', opt:true, planted:true}; }))
      .concat([{k:'reported_planted_total', t:'int', label:'Total tertanam (laporan)', opt:true}])};
  [3, 4, 5, 6].forEach(function(i){ SPECS.farmer.cols[i].req = false; });
  SPECS.farmer.key = 'farmer';
  var PII = /(^|_)(nama|name|nik|ktp|kk|phone|hp|telp|telepon|wa|email|alamat|address|lat|lng|lon|long|latitude|longitude|koordinat|coord|x|y)($|_)/;
  var ORDER = ['pop', 'conflict', 'forest', 'gender', 'village', 'commodity'];
  ORDER.forEach(function(k){ SPECS[k].key = k; });

  function now(){ return Date.now(); }
  function seed(){
    var t = new Date('2026-12-05T09:00:00').getTime(), by = 'Admin 2', src = 'Tim PECI, WWF-Indonesia';
    function v(rows, period){ return {rows:rows, source:src, period:period, notes:'', by:by, at:t}; }
    return {items:{
      pop:{sample:true, active:v([[2020,28,4],[2021,30,4],[2022,31,5],[2023,33,5],[2024,35,6],[2025,38,6]], '2020\u20132025'), history:[]},
      conflict:{sample:true, active:v([[2022,100],[2023,85],[2024,72],[2025,60]], '2022\u20132025'), history:[]},
      forest:{sample:true, active:v([[2020,100],[2021,97],[2022,95],[2023,94],[2024,92],[2025,91]], '2020\u20132025'), history:[]},
      gender:{sample:true, active:v([['female',540],['male',620]], '2025'), history:[]},
      village:{sample:true, active:v([['planned',8],['prepared',2],['running',0]], '2025'), history:[]},
      commodity:{sample:true, active:v([['Kopi',320],['Kakao',240],['Durian',150],['Kemiri',110],['Pinang',80]], '2026'), history:[]}
    }, farmer:seedFarmer()};
  }
  function seedFarmer(){
    var R = [[1,2.5,'Zona A','Kategori A','Baik','Kategori A','Milik sendiri','Kopi',120],[2,1.2,'Zona B','Kategori B','Baik','Kategori B','Sewa','Kakao',80],
      [3,0.8,'Zona A','Kategori A','Sedang','Kategori A','Milik sendiri','Durian',40],[4,1.5,'Zona B','Kategori A','Baik','Kategori B','Milik sendiri','Kopi',90],
      [5,2,'Zona A','Kategori B','Sedang','Kategori A','Sewa','Kemiri',60],[6,1,'Zona B','Kategori A','Baik','Kategori A','Milik sendiri','Kakao',50]];
    var TOT = [9800, 7600, 6200, 5100, 4300, 4000, 3500, 3150, 2600, 2000], SH = [.25, .2, .15, .15, .15, .1], VIL = ['Contoh Desa A', 'Contoh Desa A', 'Contoh Desa B', 'Contoh Desa B', 'Contoh Desa C', 'Contoh Desa C'];
    R = R.map(function(r, i){ var pl = TOT.map(function(t){ var v = 0; if (i < 5) v = Math.round(t * SH[i]); else { v = t; for (var j = 0; j < 5; j++) v -= Math.round(t * SH[j]); } return v; });
      return r.concat([VIL[i]]).concat(pl).concat([pl.reduce(function(a, b){ return a + b; }, 0)]); });
    return {sample:true, active:{rows:R, source:'Tim PECI, WWF-Indonesia, data baseline agroforestri', period:'2026', notes:'', by:'Admin 2', at:new Date('2026-12-05T09:00:00').getTime()}, history:[]};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.items || !db.items.pop){ db = seed(); persist(); } if (!db.items.farmer || db.items.farmer.active.rows[0].length !== SPECS.farmer.cols.length){ db.items.farmer = seedFarmer(); persist(); } }
  function persist(){ try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ return false; } }
  function feat(){ return cur === 'farmer' ? 'data-petani' : FEAT; }
  function modName(){ return cur === 'farmer' ? 'Data Petani' : 'Dataset Statistik'; }
  function canImport(){ return !A || !A.level || A.level(feat()) === 'publish'; }
  function fmt(n){ if (n === '' || n == null || isNaN(Number(n))) return esc(String(n == null ? '' : n)); return Number(n).toLocaleString('id-ID', {maximumFractionDigits:2}); }
  function ini(n){ n = String(n || '?').replace(/^Contoh\s+/i, ''); var w = n.split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  function label(sp, k){ var c = sp.cols[0]; return c.cats ? (c.cats[k] || k) : String(k); }
  function count(sp, rows){ return rows.length + (sp.key === 'farmer' ? ' unit lahan' : sp.kind === 'trend' ? ' tahun' : sp.cols[0].k === 'commodity_name' ? ' komoditas' : sp.cols[0].k === 'status' ? ' status' : ' kategori'); }
  function periodEnd(p){ var m = String(p || '').match(/(\d{4})(?!.*\d{4})/); return m ? Number(m[1]) : null; }
  function stale(it){ var y = periodEnd(it.active.period); if (!y) return false; var end = new Date(y, 11, 31).getTime(), t = now() + (demoLater ? 365 * 864e5 : 0); return t - end > 365 * 864e5; }
  function topicIcon(k){ return PECI_ANGKA && PECI_ANGKA.topicIcon ? PECI_ANGKA.topicIcon(k) : ''; }

  /* ---------- chart (SVG, same look as the website: one topic color, numbers on hover via title) ---------- */
  /* Charts are drawn by the website's own renderer (assets/js/facts.js + topic.css) inside an iframe, so the admin
     sees exactly what visitors see. FACT maps each dataset to the same card config the topic pages use. */
  var V = '20261223zzq';
  var FACT = {
    pop:function(r, src, yr){ return [
      {type:'trend', size:6, label:'Jumlah gajah', context:'Di populasi sekecil ini, setiap individu baru berarti besar bagi masa depan kawanan.', source:src, year:yr,
       data:{unit:'gajah', points:r.map(function(x){ return [x[0], x[1]]; })}},
      {type:'trend', size:6, label:'Jumlah kelompok', context:'Gajah hidup berkelompok, biasanya dipimpin betina tertua yang hafal jalur jelajah.', source:src, year:yr,
       data:{unit:'kelompok', points:r.map(function(x){ return [x[0], x[2]]; })}}]; },
    conflict:function(r, src, yr){ return [{type:'trend', size:12, label:'Konflik manusia dan gajah', context:'Lebih sedikit konflik berarti kebun warga lebih aman dan gajah tidak terluka.', source:src, year:yr,
       data:{unit:'kejadian', points:r.map(function(x){ return [x[0], x[1]]; })}}]; },
    forest:function(r, src, yr){ return [{type:'trend', size:12, label:'Tutupan hutan', context:'Saat hutan menyusut, gajah kehilangan pakan dan jalur jelajah, lalu lebih sering masuk ke kebun warga.', source:src, year:yr,
       data:{unit:'', points:r.map(function(x){ return [x[0], x[1]]; })}}]; },
    gender:function(r, src, yr){ var m = {}; r.forEach(function(x){ m[x[0]] = x[1]; }); var it = [];
      if (m.male != null) it.push({label:'Laki-laki', value:m.male, tone:'male'}); if (m.female != null) it.push({label:'Perempuan', value:m.female, tone:'female'});
      return [{type:'composition', size:12, label:'Penerima manfaat', source:src, year:yr, data:{unit:'orang', wholeWord:'penerima manfaat', focus:'Perempuan', showTotal:true, items:it}}]; },
    village:function(r, src, yr){ var m = {}; r.forEach(function(x){ m[x[0]] = x[1]; });
      return [{type:'donut', size:12, label:'Progres desa ramah gajah', source:src, year:yr, data:{unit:'desa', goal:true, share:true,
        items:[['planned', 'Direncanakan'], ['prepared', 'Dipersiapkan'], ['running', 'Berjalan']].filter(function(c){ return m[c[0]] != null; }).map(function(c){ return {label:c[1], value:m[c[0]]}; })}}]; },
    farmer:function(r, src, yr){
      var cols = SPECS.farmer.cols, ha = 0, av = 0, pt = {}, has = false;
      r.forEach(function(x){ ha += Number(x[1]) || 0; av += Number(x[8]) || 0;
        cols.forEach(function(c, ci){ if (c.planted && x[ci] !== '' && x[ci] != null){ has = true; pt[c.label] = (pt[c.label] || 0) + Number(x[ci]); } }); });
      var tot = Object.keys(pt).reduce(function(a, k){ return a + pt[k]; }, 0);
      return [{type:'statrow', size:12, headline:false, source:src + ' (tanpa nama)', year:yr, data:{items:[
          {label:'Unit lahan tercatat', value:r.length, unit:'lahan'}, {label:'Total luas lahan', value:Math.round(ha * 10) / 10, unit:'ha'},
          has ? {label:'Bibit tertanam', value:tot, unit:'bibit'} : {label:'Bibit tersedia', value:av, unit:'bibit'}]}},
        {type:'columns', size:12, label:'Jenis bibit', source:src, year:yr, data:{unit:'bibit', items:Object.keys(pt).sort(function(a, b){ return pt[b] - pt[a]; }).map(function(k){ return {label:k, value:pt[k]}; })}}]; },
    commodity:function(r, src, yr){ return [{type:'donut', size:12, label:'Luas per komoditas', context:'Kopi dan kakao memberi hasil, sementara pohon seperti durian dan kemiri menjaga tutupan lahan.', source:src, year:yr,
       data:{unit:'ha', wholeWord:'lahan', share:true, countLabel:'komoditas', items:r.map(function(x){ return {label:String(x[0]), value:x[1], icon:String(x[0]).trim().toLowerCase()}; })}}]; }
  };
  function chart(sp, rows, opt){
    opt = opt || {};
    if (!rows.length) return '<p class="ds-nochart">Data belum tersedia</p>';
    var meta = opt.meta || {}, yr = String(meta.period || '').replace('\u2013', ' sampai '), facts = FACT[sp.key](rows.slice().sort(function(a, b){ return sp.kind === 'trend' ? a[0] - b[0] : 0; }), meta.source || '', yr);
    var root = new URL('../', location.href).href;
    var doc = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><base href="' + root + '">' +
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap">' +
      '<link rel="stylesheet" href="assets/css/base.css?v=' + V + '"><link rel="stylesheet" href="assets/css/topic.css?v=' + V + '">' +
      '<style>html,body{margin:0;background:transparent}body{padding:2px}.fact-grid{gap:16px}a{pointer-events:none}.f-context{display:none}*,*::after{transition:none!important;animation:none!important}</style></head>' +
      '<body class="topic-page t-' + sp.topic + '"><div class="fact-grid" id="g"></div>' +
      (sp.key === 'commodity' ? '<script src="assets/js/commodity-icons.js?v=' + V + '"><\/script>' : '') +
      '<script>window.IntersectionObserver=function(cb){var o=this;o.observe=function(el){setTimeout(function(){cb([{isIntersecting:true,intersectionRatio:1,target:el}],o)},0)};o.disconnect=o.unobserve=function(){}};<\/script><script src="assets/js/facts.js?v=' + V + '"><\/script><script>(function(){var c=getComputedStyle(document.body);' +
      'PECI.facts.render(document.getElementById("g"),' + JSON.stringify(facts).replace(/</g, '\\u003c') + ',{color:c.getPropertyValue("--topic").trim(),tones:{female:c.getPropertyValue("--female").trim(),male:c.getPropertyValue("--male").trim(),muted:"#A8A397"}});' +
      'function fit(){parent.postMessage({dsFit:1,h:Math.ceil(document.getElementById("g").getBoundingClientRect().height)+4,id:' + JSON.stringify(opt.id || 'a') + '},"*")}fit();setTimeout(fit,400);setTimeout(fit,1200);new ResizeObserver(fit).observe(document.body);})();<\/script></body></html>';
    return '<div class="ds-fw" data-fw="' + esc(opt.id || 'a') + '"><iframe class="ds-frame" data-fid="' + esc(opt.id || 'a') + '" title="Pratinjau grafik ' + esc(sp.name) + ' seperti di website" srcdoc="' + esc(doc) + '" style="width:' + (opt.vw || 1200) + 'px;height:' + (opt.h || 320) + 'px"></iframe></div>';
  }
  window.addEventListener('message', function(e){
    var d = e.data; if (!d || !d.dsFit || !A || !A.main) return;
    var f = A.main.querySelector('.ds-frame[data-fid="' + d.id + '"]'); if (!f) return; var w = f.parentNode, k = Math.min(1, w.clientWidth / f.offsetWidth);
    f.style.height = Math.ceil(d.h) + 'px'; f.style.transform = 'scale(' + k + ')'; w.style.height = Math.ceil(d.h * k) + 'px';
  });
  function table(sp, rows, errs){
    var bad = {}; (errs || []).forEach(function(e){ bad[e.line] = 1; });
    return '<div class="ds-scroll"><table class="table ds-tbl' + (sp.cols.length > 4 ? ' is-wide' : '') + '"><thead><tr>' + (errs ? '<th scope="col" class="ds-ln">Baris</th>' : '') + sp.cols.map(function(c, i){ return '<th scope="col"' + (i ? ' class="num"' : '') + '>' + esc(c.k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function(r, ri){ var ln = r._line || ri + 2; return '<tr' + (bad[ln] ? ' class="is-bad"' : '') + '>' + (errs ? '<td class="ds-ln">' + ln + '</td>' : '') + sp.cols.map(function(c, i){ var v = r[i]; return '<td' + (i ? ' class="num"' : '') + '>' + (v === '' || v == null ? '<span class="nil">kosong</span>' : esc(i ? (isNaN(Number(v)) ? v : fmt(v)) : String(v))) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }

  /* ---------- CSV parsing + validation (CV-001..012) ---------- */
  function splitLine(l){ var out = [], cell = '', q = false; for (var i = 0; i < l.length; i++){ var ch = l[i]; if (q){ if (ch === '"' && l[i + 1] === '"'){ cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; } else if (ch === '"') q = true; else if (ch === ','){ out.push(cell); cell = ''; } else cell += ch; } out.push(cell); return out.map(function(s){ return s.trim(); }); }
  function validate(sp, text, active){
    var res = {file:[], rows:[], errs:[], warn:[]};
    text = String(text || '').replace(/^\uFEFF/, '');
    var lines = text.split(/\r?\n/).filter(function(l){ return l.trim() !== ''; });
    if (!lines.length){ res.file.push('File kosong. Isi minimal satu baris data di bawah header.'); return res; }
    if (lines[0].indexOf(';') > -1 && lines[0].indexOf(',') === -1){ res.file.push('File memakai titik koma (;) sebagai pemisah. Simpan ulang sebagai "CSV UTF-8 (Comma delimited)" di Excel.'); return res; }
    var head = splitLine(lines[0]).map(function(h){ return h.toLowerCase(); }), need = sp.cols.map(function(c){ return c.k; });
    var dup = head.filter(function(h, i){ return head.indexOf(h) !== i; });
    if (dup.length) res.file.push('Header ganda: ' + dup.join(', ') + '.');
    var miss = need.filter(function(k, i){ return head.indexOf(k) === -1 && !sp.cols[i].opt; }), extra = head.filter(function(h){ return need.indexOf(h) === -1; });
    if (miss.length) res.file.push('Kolom wajib tidak ada: ' + miss.join(', ') + '. Pakai template agar nama kolom tepat.');
    var pii = sp.pii ? extra.filter(function(h){ return PII.test(h); }) : [];
    if (pii.length){ res.file.push('File berisi kolom data pribadi: ' + pii.join(', ') + '. Hapus kolom ini sebelum mengunggah. Data Petani tidak boleh memuat nama, nomor identitas, kontak, alamat, atau koordinat.'); extra = extra.filter(function(h){ return pii.indexOf(h) === -1; }); }
    if (extra.length) res.file.push('Kolom tidak dikenal: ' + extra.join(', ') + '. Hapus kolom ini; hanya kolom template yang diterima.');
    if (res.file.length) return res;
    var idx = need.map(function(k){ return head.indexOf(k); }), seen = {};
    for (var li = 1; li < lines.length; li++){
      var cells = splitLine(lines[li]), row = idx.map(function(i){ return cells[i] == null ? '' : cells[i]; }), ln = li + 1;
      row._line = ln;
      sp.cols.forEach(function(c, ci){
        var v = row[ci];
        function err(m){ res.errs.push({line:ln, col:c.k, msg:m}); }
        if (v === ''){ if (c.opt || c.req === false) return; err('Wajib diisi'); return; }
        if (c.t === 'year'){ if (!/^\d{4}$/.test(v)) return err('Tahun harus 4 angka, misal 2025'); row[ci] = Number(v); }
        else if (c.t === 'int'){ if (!/^\d+$/.test(v)) return err(/[.,]\d{3}/.test(v) ? 'Tanpa pemisah ribuan, tulis ' + v.replace(/[.,]/g, '') : /^-/.test(v) ? 'Tidak boleh negatif' : 'Harus bilangan bulat'); row[ci] = Number(v); }
        else if (c.t === 'dec'){ if (/,/.test(v)) return err('Pakai titik untuk desimal, misal ' + v.replace(',', '.')); if (!/^\d+(\.\d+)?$/.test(v)) return err(/^-/.test(v) ? 'Tidak boleh negatif' : 'Harus angka'); row[ci] = Number(v); }
        else if (c.t === 'cat'){ var k = v.toLowerCase(); if (!c.cats[k]) return err('Nilai "' + v + '" tidak dikenal. Pilihan: ' + Object.keys(c.cats).join(', ')); row[ci] = k; }
      });
      var key = String(row[0]).trim().toLowerCase();
      if (row[0] !== '' && seen[key]) res.errs.push({line:ln, col:sp.cols[0].k, msg:'Duplikat dengan baris ' + seen[key] + '. Setiap ' + sp.cols[0].k + ' hanya boleh satu kali'});
      else if (row[0] !== '') seen[key] = ln;
      res.rows.push(row);
    }
    if (sp.key === 'farmer' && !res.errs.length){
      var ti = need.indexOf('reported_planted_total'), bad = [];
      res.rows.forEach(function(r){ if (r[ti] === '') return; var sum = 0, any = false; sp.cols.forEach(function(c, ci){ if (c.planted && r[ci] !== ''){ any = true; sum += Number(r[ci]); } }); if (any && sum !== Number(r[ti])) bad.push('baris ' + r._line + ' (' + fmt(sum) + ' vs ' + fmt(r[ti]) + ')'); });
      if (bad.length) res.warn.push('Jumlah kolom planted_* tidak sama dengan reported_planted_total di ' + bad.join(', ') + '. Website memakai jumlah per jenis; total laporan tidak ditambahkan lagi.');
    }
    if (!res.rows.length) res.file.push('File hanya berisi header. Isi minimal satu baris data.');
    if (sp.kind === 'trend' && active && !res.errs.length){
      var oldY = active.rows.map(function(r){ return r[0]; }), newY = res.rows.map(function(r){ return r[0]; });
      var gone = oldY.filter(function(y){ return newY.indexOf(y) === -1; });
      if (gone.length) res.warn.push('Tahun ' + gone.join(', ') + ' ada di data aktif tetapi tidak ada di file ini, jadi akan hilang dari grafik. Penggantian menghapus seluruh data lama; unggah histori lengkap bila tahun itu masih berlaku.');
    }
    return res;
  }
  function short(r){ var v = r.slice(1).filter(function(x){ return x !== '' && x != null; }); return v.slice(0, 3).map(fmt).join(' \u00b7 ') + (v.length > 3 ? ' <span class="row-meta">+' + (v.length - 3) + ' kolom</span>' : ''); }
  function diffHtml(sp, oldR, newR){
    var o = {}, n = {}, rows = [];
    function key(r){ return String(r[0]).trim().toLowerCase(); }
    oldR.forEach(function(r){ o[key(r)] = r; }); newR.forEach(function(r){ n[key(r)] = r; });
    Object.keys(n).forEach(function(k){ if (!o[k]){ rows.push([label(sp, n[k][0]), sp.cols.length > 2 ? 'Semua kolom' : sp.cols[1].label, '\u2014', short(n[k]), 'baru']); return; } sp.cols.slice(1).forEach(function(c, ci){
      var nv = n[k][ci + 1], ov = o[k] ? o[k][ci + 1] : null;
      if (ov == null) rows.push([label(sp, n[k][0]), c.label, '\u2014', fmt(nv), 'baru']);
      else if (String(ov) !== String(nv) && Number(ov) !== Number(nv)) rows.push([label(sp, n[k][0]), c.label, fmt(ov), fmt(nv), isNaN(Number(nv)) ? 'diubah' : Number(nv) > Number(ov) ? 'naik' : 'turun']);
    }); });
    Object.keys(o).forEach(function(k){ if (!n[k]) rows.push([label(sp, o[k][0]), sp.cols.length > 2 ? 'Semua kolom' : '', short(o[k]), '\u2014', 'hilang']); });
    if (!rows.length) return '';
    return '<div class="ds-diff"><p class="ds-cl">' + rows.length + ' perubahan dari data aktif</p><table class="table ds-tbl"><thead><tr><th scope="col">' + esc(sp.cols[0].k === 'year' ? 'Tahun' : sp.cols[0].k === 'record_number' ? 'Nomor record' : 'Kategori') + '</th>' + (sp.cols.length > 2 ? '<th scope="col">Kolom</th>' : '') + '<th scope="col" class="num">Sekarang</th><th scope="col" class="num">Baru</th><th scope="col"></th></tr></thead><tbody>' +
      rows.map(function(r){ return '<tr><td>' + esc(r[0]) + '</td>' + (sp.cols.length > 2 ? '<td>' + esc(r[1]) + '</td>' : '') + '<td class="num">' + r[2] + '</td><td class="num"><strong>' + r[3] + '</strong></td><td class="ds-chg is-' + r[4] + '">' + r[4] + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function periodOf(sp, rows){ if (sp.kind !== 'trend' || !rows.length) return ''; var ys = rows.map(function(r){ return r[0]; }); return Math.min.apply(0, ys) + '\u2013' + Math.max.apply(0, ys); }
  function toCsv(sp, rows){ return sp.cols.map(function(c){ return c.k; }).join(',') + '\n' + rows.map(function(r){ return r.map(function(v){ return /[,"]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n') + '\n'; }

  /* ---------- list page ---------- */
  function render(sub, helpers){
    A = helpers; load(); imp = null; cur = sub === 'farmer' ? 'farmer' : sub && SPECS[sub] && sub !== 'farmer' ? sub : null;
    if (sub && !cur){ A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Dataset tidak ditemukan</h1><a class="btn" href="#/dataset">Kembali ke Dataset Statistik</a></section></div>'; return; }
    A.setCrumbs(cur === 'farmer' ? ['Data & peta', 'Data Petani'] : cur ? ['Data & peta', 'Dataset Statistik', SPECS[cur].name] : ['Data & peta', 'Dataset Statistik']);
    document.title = (cur ? SPECS[cur].name : 'Dataset Statistik') + ' \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true" aria-label="Memuat"><div class="skel" style="width:240px;height:32px"></div><div class="skel" style="height:360px;margin-top:36px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) (cur ? drawDetail() : drawList()); }, 300);
  }
  var DQ = '';
  function drawList(focus){
    var head = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Dataset Statistik</h1>' +
      '<p class="page-desc">Data CSV di balik grafik tren dan komposisi di website. Setiap impor mengganti seluruh data dataset itu.</p></div></div>';
    if (state === 'gagal'){ A.main.innerHTML = head + '<section class="empty" role="alert"><h2>Daftar dataset belum bisa dimuat</h2><p>Koneksi ke server terputus. Grafik di website tetap memakai data terakhir. Coba muat ulang.</p><button type="button" class="btn" id="ds-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bindList(); }
    var nShow = ORDER.filter(function(k){ var q = DQ.trim().toLowerCase(), sp = SPECS[k]; return !q || (sp.name + ' ' + sp.csv + ' ' + sp.viz + ' ' + ((TOPICS.filter(function(t){ return t[0] === sp.topic; })[0] || [])[1] || '')).toLowerCase().indexOf(q) > -1; }).length;
    var nS = ORDER.filter(function(k){ return db.items[k].sample; }).length;
    var h = head + '<section class="lp" aria-label="Daftar dataset">' +
      '<div class="lp-bar"><div class="filters"><label class="sr-only" for="ds-q">Cari dataset</label><span class="search">' + I('search') + '<input id="ds-q" class="input input-search" type="search" placeholder="Cari dataset, kode CSV, atau grafik" value="' + esc(DQ) + '"><kbd aria-hidden="true">/</kbd></span>' +
      (DQ ? '<button type="button" class="link-btn" id="ds-reset">Reset</button>' : '') + '</div><p class="lg-count">' + nShow + ' dataset</p></div>' +
      (nS ? '<p class="ak-note ds-note">' + nS + ' dataset di prototype ini disalin dari grafik website saat ini (Contoh). Di sistem nyata, data berasal dari impor CSV tim.</p>' : '') +

      '<table class="table ak-table ds-list"><caption class="sr-only">Dataset per topik</caption><thead><tr><th scope="col" class="ak-no">No</th><th scope="col">Dataset</th><th scope="col">Data aktif</th><th scope="col">Periode</th><th scope="col">Diperbarui</th></tr></thead><tbody>';
    var shown = 0, no = 0;
    TOPICS.forEach(function(t){
      var q = DQ.trim().toLowerCase(), keys = ORDER.filter(function(k){ return SPECS[k].topic === t[0] && (!q || (SPECS[k].name + ' ' + SPECS[k].csv + ' ' + SPECS[k].viz + ' ' + t[1]).toLowerCase().indexOf(q) > -1); }); if (!keys.length) return; shown++;
      h += '<tr class="lg-day ak-g-' + t[0] + '"><th colspan="5" scope="rowgroup">' + topicIcon(t[0]) + t[1] + '</th></tr>';
      keys.forEach(function(k){
        var sp = SPECS[k], it = db.items[k], a = it.active;
        h += '<tr class="ak-row" data-key="' + k + '" tabindex="0" aria-label="' + esc(sp.name) + ', buka dataset">' +
          '<td class="ak-no">' + (++no) + '</td><td><span class="ak-name">' + esc(sp.name) + '</span><span class="ak-also">' + sp.csv + ' \u00b7 ' + esc(sp.viz) + '</span>' +
          (stale(it) ? '<span class="ak-flags"><span class="ak-flag ak-stale">' + I('clock', 'ic') + 'Kedaluwarsa: periode berakhir lebih dari 12 bulan lalu</span></span>' : '') + '</td>' +
          '<td>' + count(sp, a.rows) + '</td><td>' + esc(a.period || '\u2014') + '</td>' +
          '<td class="col-when ak-when"><span class="who" data-tt="' + esc(a.by) + '"><span class="av" aria-hidden="true">' + esc(ini(a.by)) + '</span><span class="sr-only">' + esc(a.by) + ', </span><span class="ak-wt">' + UI.when(a.at) + '</span></span></td></tr>';
      });
    });
    if (!shown) h += '<tr><td colspan="5"><div class="lp-empty"><h2>Tidak ada dataset yang cocok</h2><p>Coba kata kunci lain.</p><button type="button" class="btn btn-sm" id="ds-reset2">Reset pencarian</button></div></td></tr>';
    h += '</tbody></table></section><p class="row-meta ds-foot">Data Petani (CSV-007) dikelola di menu Data Petani karena aksesnya internal.</p>';
    A.main.innerHTML = h + demoBar() + '</div>'; bindList();
    if (focus){ var el = A.main.querySelector('#ds-q'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="ds-state"><span class="tag-demo">Demo</span> State</label><select id="ds-state">' +
      [['normal', 'Normal'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === state ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<label><input type="checkbox" id="ds-fail"' + (demoFail ? ' checked' : '') + '> Gagal ganti data</label><label><input type="checkbox" id="ds-later"' + (demoLater ? ' checked' : '') + '> Lihat setahun lagi</label>' +
      '<button type="button" class="link-btn" id="ds-seed">Kembalikan data contoh</button></div>';
  }
  function bindDemo(redraw){
    var m = A.main; function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#ds-retry', 'click', function(){ state = 'normal'; render(cur || '', A); });
    on('#ds-state', 'change', function(e){ state = e.target.value; redraw(); });
    on('#ds-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#ds-later', 'change', function(e){ demoLater = e.target.checked; redraw(); });
    on('#ds-seed', 'click', function(){ UI.modal({title:'Kembalikan data contoh?', body:'<p>Semua dataset di demo diganti dengan data contoh dari website.</p>',
      actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ db = seed(); persist(); imp = null; redraw(); A.toast('Data contoh dikembalikan.'); }}]}); });
  }
  function bindList(){
    bindDemo(drawList);
    var q = A.main.querySelector('#ds-q'); if (q) q.addEventListener('input', function(){ DQ = q.value; drawList(true); });
    ['#ds-reset', '#ds-reset2'].forEach(function(s){ var b = A.main.querySelector(s); if (b) b.addEventListener('click', function(){ DQ = ''; drawList(true); }); });
    A.main.querySelectorAll('.ak-row').forEach(function(r){
      function go(){ location.hash = '#/dataset/' + r.dataset.key; }
      r.addEventListener('click', go); r.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); go(); } });
    });
  }

  /* ---------- dataset page ---------- */
  function drawDetail(focusSel){
    var sp = SPECS[cur], it = db.items[cur], a = it.active, ok = canImport();
    var F = cur === 'farmer';
    var h = '<div class="page page-wide ds-page">' + (F ? '' : '<a class="back" href="#/dataset">' + I('back') + 'Dataset Statistik</a>') +
      '<div class="page-head"><div><h1 class="page-title" tabindex="-1">' + esc(sp.name) + '</h1><p class="page-desc ds-meta"><span class="ds-topic" style="color:' + COLOR[sp.topic] + '">' + topicIcon(sp.topic) + sp.page + '</span>' +
      '<span>' + sp.csv + ' \u00b7 ' + sp.ds + '</span><span>' + esc(sp.viz) + ' di halaman ' + sp.page + '</span></p>' +
      (F ? '<p class="page-desc">Data lahan petani penerima manfaat dari satu file CSV. File asli hanya dilihat tim; website hanya menampilkan ringkasannya.</p>' : '') + '</div></div>';
    if (state === 'gagal'){ A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Dataset belum bisa dimuat</h2><p>Grafik di website tetap memakai data terakhir. Coba muat ulang.</p><button type="button" class="btn" id="ds-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bindDemo(drawDetail); }
    /* active data */
    h += '<section class="ds-panel" aria-labelledby="ds-act-h"><div class="ds-ph"><h2 id="ds-act-h">Data aktif</h2><span class="ds-live">' + I('eye', 'ic') + 'Tayang di website</span>' +
      (it.sample ? '<span class="tag-demo">Contoh</span>' : '') + (stale(it) ? '<span class="ak-flag ak-stale">' + I('clock', 'ic') + 'Kedaluwarsa</span>' : '') + '</div>' +
      '<div class="ds-act"><div class="ds-chart">' + chart(sp, a.rows, {id:'act', meta:a}) + '</div><div class="ds-side">' +
      '<div class="pr"><span class="pr-k">' + I('db') + 'Isi</span><span class="pr-v">' + count(sp, a.rows) + '</span></div>' +
      '<div class="pr"><span class="pr-k">' + I('clock') + 'Periode</span><span class="pr-v">' + esc(a.period || '\u2014') + '</span></div>' +
      '<div class="pr"><span class="pr-k">' + I('doc') + 'Sumber</span><span class="pr-v">' + esc(a.source) + '</span></div>' +
      (F ? '<div class="pr"><span class="pr-k">' + I('lock') + 'Akses</span><span class="pr-v"><span class="ds-acc"><i style="background:#7A1F1F"></i>File: Internal</span><span class="ds-acc"><i style="background:#8A8A8A"></i>Ringkasan: Public</span></div>' : '') +
      '<div class="pr"><span class="pr-k">' + I('users') + 'Diperbarui</span><span class="pr-v">' + esc(a.by) + ' \u00b7 ' + UI.when(a.at) + '</span></div>' +
      '<details class="ds-raw"><summary>' + (F ? 'Lihat isi file (Internal)' : 'Lihat tabel data') + '</summary>' + table(sp, a.rows) + '</details></div></div></section>';
    /* import */
    if (!ok){
      h += '<p class="nopub ak-ro">' + I('lock', 'ic') + 'Mengganti data perlu izin Publish untuk ' + modName() + '. Anda tetap bisa mengunduh template.</p>' +
        '<p><button type="button" class="btn btn-sm" id="ds-tpl">' + I('download') + 'Unduh template CSV</button></p>';
    } else h += importHtml(sp, it);
    /* history */
    h += '<section class="ds-panel" aria-labelledby="ds-his-h"><div class="ds-ph"><h2 id="ds-his-h">Riwayat versi</h2></div>' +
      '<ol class="ds-his">' + [it.active].concat(it.history).map(function(v, j){
        var n = it.history.length + 1 - j, isA = j === 0, i = j - 1;
        return '<li' + (isA ? ' class="is-active"' : '') + '><span class="ds-vn">v' + n + '</span><span class="ds-hm"><strong>' + count(sp, v.rows) + ' \u00b7 ' + esc(v.period || '\u2014') + (v.file ? ' <span class="row-meta">' + esc(v.file) + '</span>' : '') + '</strong><span class="row-meta">' + esc(v.by) + ' \u00b7 ' + UI.when(v.at) + ' \u00b7 ' + esc(v.source) + '</span></span>' +
          (isA ? '<span class="ds-now">' + I('check', 'ic') + 'Sedang tayang</span>' : ok ? '<button type="button" class="btn btn-sm btn-ghost" data-restore="' + i + '">' + I('restore') + 'Pulihkan</button>' : '') + '</li>'; }).join('') + '</ol>' +
      (it.history.length ? '' : '<p class="ds-empty">Setiap kali data diganti, versi lama disimpan di sini dan bisa dipulihkan.</p>') + '</section>';
    A.main.innerHTML = h + demoBar() + '</div>'; bindDetail();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function step(n, title, body, st){ return '<li class="ds-step is-' + st + '"><span class="ds-sn" aria-hidden="true">' + (st === 'done' ? I('check') : n) + '</span><div class="ds-sb"><h3>' + title + '</h3>' + body + '</div></li>'; }
  function importHtml(sp, it){
    var a = it.active, i = imp, v = i && i.res, hasFile = !!(i && i.name), valid = v && !v.file.length && !v.errs.length;
    var meta = i ? i.meta : {source:a.source, period:sp.kind === 'snap' ? a.period : '', notes:''};
    var h = '<section class="ds-panel ds-imp" aria-labelledby="ds-imp-h"><div class="ds-ph"><h2 id="ds-imp-h">Perbarui data</h2><span class="ds-safe">' + I('shield', 'ic') + 'Data lama tetap tayang sampai proses selesai.</span></div><ol class="ds-steps">';
    h += step(1, 'Siapkan file dari template', '<p class="ds-p">Kolom: ' + sp.cols.map(function(c){ return '<code>' + c.k + '</code>'; }).join(' ') + '. Simpan sebagai CSV UTF-8 dengan pemisah koma, desimal pakai titik.' + (sp.hint ? ' ' + esc(sp.hint) : '') + '</p>' +
      '<div class="ds-row"><button type="button" class="btn btn-sm" id="ds-tpl">' + I('download') + 'Unduh template berisi data aktif</button><span class="row-meta">File baru mengganti seluruh data, jadi sertakan semua ' + (sp.kind === 'trend' ? 'tahun' : 'kategori') + ' yang masih berlaku.</span></div>', hasFile ? 'done' : 'now');
    h += step(2, 'Unggah file dan isi keterangan', '<div class="ds-drop' + (hasFile ? ' has' : '') + '"><input type="file" id="ds-file" accept=".csv,text/csv" class="sr-only"><label for="ds-file" class="btn btn-sm">' + I('plus') + (hasFile ? 'Ganti file' : 'Pilih file CSV') + '</label>' +
      (hasFile ? '<span class="ds-fn">' + I('doc', 'ic') + esc(i.name) + '</span>' : '<span class="row-meta">Maksimal 10 MB</span>') +
      '<span class="ds-try">Coba: <button type="button" class="link-btn" data-demo="ok">file valid</button> \u00b7 <button type="button" class="link-btn" data-demo="err">file dengan error</button> \u00b7 <button type="button" class="link-btn" data-demo="semi">titik koma</button>' + (cur === 'farmer' ? ' \u00b7 <button type="button" class="link-btn" data-demo="pii">ada nama dan koordinat</button>' : '') + '</span></div>' +
      '<div class="ds-meta-f">' +
      '<div class="pr ak-pr' + (i && i.tried && !meta.source.trim() ? ' has-err' : '') + '"><label class="pr-k" for="ds-src">' + I('doc') + 'Sumber</label><div class="pr-v"><input id="ds-src" class="pr-in" value="' + esc(meta.source) + '" maxlength="160" placeholder="Nama survei atau laporan dan lembaganya"></div>' +
        (i && i.tried && !meta.source.trim() ? '<p class="field-err ak-err">Sumber wajib diisi</p>' : '') + '</div>' +
      (sp.kind === 'snap' ? '<div class="pr ak-pr' + (i && i.tried && !/^\d{4}(-(Q[1-4]|S[12]|\d{2}))?$/.test(meta.period) ? ' has-err' : '') + '"><label class="pr-k" for="ds-per">' + I('clock') + 'Periode laporan</label><div class="pr-v"><input id="ds-per" class="pr-in" value="' + esc(meta.period) + '" maxlength="7" placeholder="2026, 2026-S1, atau 2026-06"></div>' +
        (i && i.tried && !/^\d{4}(-(Q[1-4]|S[12]|\d{2}))?$/.test(meta.period) ? '<p class="field-err ak-err">Isi periode, misal 2026 atau 2026-S1</p>' : '') + '</div>'
        : '<div class="pr ak-pr"><span class="pr-k">' + I('clock') + 'Periode</span><span class="pr-v ds-auto">' + (valid ? esc(periodOf(sp, v.rows)) + ' <span class="row-meta">dari kolom year</span>' : '<span class="row-meta">Otomatis dari kolom year</span>') + '</span></div>') +
      '<div class="pr ak-pr"><label class="pr-k" for="ds-notes">' + I('para') + 'Catatan</label><div class="pr-v"><input id="ds-notes" class="pr-in" value="' + esc(meta.notes) + '" maxlength="300" placeholder="Opsional: metode atau batasan data"></div></div></div>', !hasFile ? 'todo' : 'done');
    var b3 = '';
    if (v){
      if (v.file.length) b3 = '<div class="ds-res is-bad" role="alert">' + I('x', 'ic') + '<div><strong>File ditolak.</strong><ul>' + v.file.map(function(m){ return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div></div>';
      else {
        var badLines = {}; v.errs.forEach(function(e){ badLines[e.line] = 1; }); var nb = Object.keys(badLines).length;
        b3 = '<div class="ds-sum"><span class="ds-ok">' + I('check', 'ic') + (v.rows.length - nb) + ' baris valid</span>' + (nb ? '<span class="ds-bad">' + I('x', 'ic') + nb + ' baris error</span>' : '') +
          '<span class="row-meta">Data aktif ' + a.rows.length + ' baris \u2192 file ' + v.rows.length + ' baris</span></div>';
        if (v.errs.length) b3 += '<p class="ds-p">Satu baris error membuat seluruh file ditolak. Perbaiki di file lalu unggah ulang.</p><table class="table ds-errs"><thead><tr><th scope="col">Baris</th><th scope="col">Kolom</th><th scope="col">Masalah</th></tr></thead><tbody>' +
          v.errs.map(function(e){ return '<tr><td class="num">' + e.line + '</td><td><code>' + esc(e.col) + '</code></td><td>' + esc(e.msg) + '</td></tr>'; }).join('') + '</tbody></table>';
        b3 += v.warn.map(function(w){ return '<p class="ak-warn" role="status">' + I('compare', 'ic') + '<span>' + esc(w) + '</span></p>'; }).join('');
        if (!v.errs.length) b3 += diffHtml(sp, a.rows, v.rows) + '<div class="ds-cmp"><p class="ds-cl">Tampilan setelah diganti</p>' + chart(sp, v.rows, {id:'cmp-b', meta:{source:(i.meta && i.meta.source) || a.source, period:sp.kind === 'trend' ? periodOf(sp, v.rows) : (i.meta && i.meta.period) || a.period}}) + '</div>' +
          '<details class="ds-raw"><summary>Lihat isi file</summary>' + table(sp, v.rows) + '</details>';
        else b3 += '<details class="ds-raw" open><summary>Lihat isi file</summary>' + table(sp, v.rows, v.errs) + '</details>';
      }
    } else b3 = '<p class="row-meta">Hasil pemeriksaan muncul setelah file diunggah.</p>';
    h += step(3, 'Periksa hasil validasi', b3, !v ? 'todo' : valid ? 'done' : 'now');
    var same = valid && JSON.stringify(v.rows.map(function(r){ return r.slice(); }).sort()) === JSON.stringify(a.rows.map(function(r){ return r.slice(); }).sort());
    if (same) h = h.replace('<div class="ds-cmp">', '<p class="ak-warn ds-same" role="status">' + I('compare', 'ic') + '<span>Isi file sama persis dengan data aktif, jadi grafik tidak akan berubah. Periksa apakah file yang diunggah sudah versi terbaru.</span></p><div class="ds-cmp">');
    var b4 = same ? '<p class="row-meta">Tidak ada perubahan untuk diganti.</p><button type="button" class="link-btn" id="ds-cancel">Batalkan impor</button>' : valid ? '<p class="ds-p">Grafik di halaman ' + sp.page + ' langsung memakai data baru. Versi sekarang disimpan di Riwayat versi.</p>' +
      '<div class="ds-row"><button type="button" class="btn btn-primary" id="ds-go">' + I('send') + 'Ganti ' + a.rows.length + ' baris dengan ' + v.rows.length + ' baris baru</button><button type="button" class="btn btn-ghost" id="ds-cancel">Batalkan impor</button></div>'
      : '<p class="row-meta">Tersedia setelah file lolos validasi.</p>' + (hasFile ? '<button type="button" class="link-btn" id="ds-cancel">Batalkan impor</button>' : '');
    h += step(4, 'Ganti data aktif', b4, valid && !same ? 'now' : 'todo');
    return h + '</ol></section>';
  }
  function demoFile(sp, kind){
    var a = db.items[cur].active, rows = a.rows.map(function(r){ return r.slice(); });
    if (kind === 'semi') return sp.cols.map(function(c){ return c.k; }).join(';') + '\n' + rows.map(function(r){ return r.join(';'); }).join('\n');
    if (cur === 'farmer'){
      if (kind === 'pii') return 'record_number,nama_petani,land_area_ha,planting_zone,land_base,land_condition,land_inventory,land_ownership,available_seedling_type,available_seedling_count,latitude\n1,Contoh Nama,2.5,Zona A,Kategori A,Baik,Kategori A,Milik sendiri,Kopi,120,4.91\n';
      var mx = Math.max.apply(0, rows.map(function(r){ return r[0]; }));
      rows.push([mx + 1, 1.8, 'Zona A', 'Kategori A', 'Baik', 'Kategori A', 'Milik sendiri', 'Alpokat', 70, 'Contoh Desa C', 100, 80, 60, 40, 70, 30, 20, 20, 10, 10, 440]);
      if (kind === 'err'){ rows[1][1] = ''; rows[2][8] = '1.250'; rows.push(rows[0].slice()); }
      return toCsv(sp, rows);
    }
    if (sp.kind === 'trend'){
      var last = rows[rows.length - 1], nr = last.slice(); nr[0] = last[0] + 1; for (var j = 1; j < nr.length; j++) nr[j] = Math.max(0, Math.round(last[j] * (sp.cols[j].t === 'dec' ? 0.99 : 1.05)) || last[j]);
      rows.push(nr);
    } else rows = rows.map(function(r){ var x = r.slice(); x[1] = Math.round(Number(x[1]) * 1.1); return x; });
    var txt = toCsv(sp, rows);
    if (kind === 'err'){ var L = txt.trim().split('\n'); var c1 = L[2].split(','); c1[1] = sp.cols[1].t === 'dec' ? c1[1] + ',5' : '1.250'; L[2] = c1.join(','); L.push(L[1]); txt = L.join('\n') + '\n'; }
    return txt;
  }
  function bindDetail(){
    var m = A.main, sp = SPECS[cur], it = db.items[cur];
    function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    bindDemo(drawDetail);
    on('#ds-tpl', 'click', function(){
      var blob = new Blob(['\uFEFF' + toCsv(sp, it.active.rows)], {type:'text/csv;charset=utf-8'}), url = URL.createObjectURL(blob), el = document.createElement('a');
      el.href = url; el.download = sp.csv.toLowerCase() + '-' + cur + '.csv'; document.body.appendChild(el); el.click(); el.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
      A.toast('Template ' + sp.csv + ' diunduh.');
    });
    function meta(){ return {source:(m.querySelector('#ds-src') || {}).value || '', period:(m.querySelector('#ds-per') || {}).value || '', notes:(m.querySelector('#ds-notes') || {}).value || ''}; }
    function take(name, text){ imp = {name:name, text:text, meta:imp ? imp.meta : meta(), res:validate(sp, text, it.active)}; imp.meta = meta(); drawDetail('#ds-imp-h'); var s = m.querySelector('.ds-step.is-now') || m.querySelector('#ds-imp-h'); if (s && s.scrollIntoView) s.scrollIntoView({block:'start', behavior:'smooth'}); }
    on('#ds-file', 'change', function(e){
      var f = e.target.files && e.target.files[0]; if (!f) return;
      if (!/\.csv$/i.test(f.name)){ imp = {name:f.name, meta:meta(), res:{file:['Format file harus .csv. Di Excel pilih Simpan sebagai \u2192 CSV UTF-8.'], rows:[], errs:[], warn:[]}}; return drawDetail('#ds-imp-h'); }
      if (f.size > 10 * 1048576){ imp = {name:f.name, meta:meta(), res:{file:['Ukuran file lebih dari 10 MB.'], rows:[], errs:[], warn:[]}}; return drawDetail('#ds-imp-h'); }
      var r = new FileReader(); r.onload = function(){ take(f.name, r.result); }; r.readAsText(f, 'utf-8');
    });
    m.querySelectorAll('[data-demo]').forEach(function(b){ b.addEventListener('click', function(){ var k = b.dataset.demo; take({ok:'contoh-valid.csv', err:'contoh-error.csv', semi:'contoh-titik-koma.csv', pii:'contoh-ada-nama.csv'}[k], demoFile(sp, k)); }); });
    ['#ds-src', '#ds-per', '#ds-notes'].forEach(function(s){ on(s, 'input', function(){ if (imp) imp.meta = meta(); }); });
    on('#ds-cancel', 'click', function(){ imp = null; drawDetail('#ds-imp-h'); A.toast('Impor dibatalkan. Data aktif tidak berubah.'); });
    on('#ds-go', 'click', function(){
      imp.meta = meta(); var md = imp.meta, perOk = sp.kind === 'trend' || /^\d{4}(-(Q[1-4]|S[12]|\d{2}))?$/.test(md.period);
      if (!md.source.trim() || !perOk){ imp.tried = true; drawDetail(!md.source.trim() ? '#ds-src' : '#ds-per'); A.toast('Lengkapi keterangan di langkah 2.'); return; }
      var a = it.active, nv = imp.res.rows.map(function(r){ return r.slice(); }), per = sp.kind === 'trend' ? periodOf(sp, nv) : md.period;
      UI.modal({title:'Ganti data ' + sp.name + '?', body:'<p>Grafik di halaman <strong>' + sp.page + '</strong> langsung berubah.</p><table class="lg-chg"><thead><tr><th scope="col"></th><th scope="col">Sekarang</th><th scope="col">Baru</th></tr></thead><tbody>' +
        '<tr><th scope="row">Isi</th><td>' + count(sp, a.rows) + '</td><td>' + count(sp, nv) + '</td></tr><tr><th scope="row">Periode</th><td>' + esc(a.period) + '</td><td>' + esc(per) + '</td></tr><tr><th scope="row">Sumber</th><td>' + esc(a.source) + '</td><td>' + esc(md.source) + '</td></tr></tbody></table>' +
        '<p class="hint">Versi sekarang disimpan di Riwayat versi dan bisa dipulihkan.</p>',
        actions:[{label:'Batal'}, {label:'Ganti ' + a.rows.length + ' baris dengan ' + nv.length + ' baris baru', kind:'primary', onClick:function(){
          if (demoFail){ A.toast('Data belum bisa diganti karena koneksi terputus. Data lama tetap tayang; coba lagi.'); return; }
          it.history.unshift(a); it.active = {rows:nv, source:md.source.trim(), period:per, notes:md.notes.trim(), by:'Superadmin', at:now(), file:imp.name}; it.sample = false;
          if (!persist()){ A.toast('Data belum tersimpan. Data lama tetap tayang.'); return; }
          if (window.PECI_LOG) PECI_LOG.add({action:'Mengganti data', module:modName(), target:sp.name, changes:[['Isi', count(sp, a.rows), count(sp, nv)], ['Periode', a.period, per], ['Sumber', a.source, md.source.trim()]], result:'Berhasil', note:imp.name});
          imp = null; drawDetail('#ds-act-h'); A.toast((cur === 'farmer' ? 'Data Petani diganti. Ringkasan' : 'Data ' + sp.name + ' diganti. Grafik') + ' di ' + sp.page + ' sudah memakai data baru.');
        }}]});
    });
    m.querySelectorAll('[data-restore]').forEach(function(b){ b.addEventListener('click', function(){
      var i = Number(b.dataset.restore), v = it.history[i];
      UI.modal({title:'Pulihkan versi ' + v.period + '?', body:'<p>Data aktif (' + count(sp, it.active.rows) + ', ' + esc(it.active.period) + ') diganti dengan versi dari ' + UI.when(v.at) + ' (' + count(sp, v.rows) + ', ' + esc(v.period) + '). Grafik di halaman ' + sp.page + ' langsung berubah.</p><p class="hint">Data aktif sekarang tetap disimpan di Riwayat versi.</p>',
        actions:[{label:'Batal'}, {label:'Pulihkan versi ' + v.period, kind:'primary', onClick:function(){
          var old = it.active; it.history.splice(i, 1); it.history.unshift(old); it.active = Object.assign({}, v, {by:'Superadmin', at:now()}); persist();
          if (window.PECI_LOG) PECI_LOG.add({action:'Memulihkan versi', module:modName(), target:sp.name, changes:[['Periode', old.period, v.period]], result:'Berhasil'});
          drawDetail('#ds-act-h'); A.toast('Versi ' + v.period + ' dipulihkan.');
        }}]});
    }); });
  }

  /* ---------- for Angka Kunci (DQ-011): yearly value of a trend column ---------- */
  function trend(dsKey, col){
    if (!db) load(); var sp = SPECS[dsKey], it = db && db.items[dsKey]; if (!sp || !it) return null;
    var ci = sp.cols.map(function(c){ return c.k; }).indexOf(col); if (ci < 1) return null;
    var pts = {}; it.active.rows.forEach(function(r){ pts[r[0]] = Number(r[ci]); });
    return {name:sp.name + ' (' + sp.csv + ')', points:pts};
  }
  function staleItems(){ if (!db) load(); return ORDER.filter(function(k){ return stale(db.items[k]); }).map(function(k){ return {key:k, name:SPECS[k].name, periodText:db.items[k].active.period, updatedAt:db.items[k].active.at}; }); }

  var api = {render:render, trend:trend, staleItems:staleItems, guard:{dirty:function(){ return !!(imp && imp.name); }, allows:function(t){ return cur && t.indexOf(cur === 'farmer' ? '#/data-petani' : '#/dataset/' + cur) === 0; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan impor?', body:'<p>File yang sudah diunggah belum dipakai. Data aktif tidak berubah.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ imp = null; proceed(); }}]}); }}};
  api.petani = {render:function(sub, h){ render('farmer', h); }, guard:api.guard};
  return api;
})();
