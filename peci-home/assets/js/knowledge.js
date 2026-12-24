/* Knowledge & Download Center.
   Public: sees non-sensitive documents, can open the full preview, cannot download; the preview offers a request form.
   Donor:  also sees sensitive documents (labelled SENSITIF), can preview and download everything.
   Role comes from PECI.role (role.js). Data from docs-data.js. */
(function(){
  var DOCS = window.DOCS || [], TYPES = window.DOC_TYPES || [];
  var TOPICS = [{id:'wildlife', name:'Wildlife'}, {id:'habitat', name:'Habitat'}, {id:'community', name:'Community'}, {id:'livelihood', name:'Livelihood'}];
  var TOPIC_NAME = {}, TYPE_NAME = {};
  TOPICS.forEach(function(t){ TOPIC_NAME[t.id] = t.name; });
  TYPES.forEach(function(t){ TYPE_NAME[t.id] = t.name; });
  var MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  var state = {topic:'', type:'', q:'', sort:'new', page:1};
  var PER_PAGE = 10;
  var $ = function(id){ return document.getElementById(id); };

  function donor(){ return !!(window.PECI && PECI.role && PECI.role.isDonor()); }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function date(iso){ var p = iso.split('-'); return ('0' + +p[2]).slice(-2) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
  function size(b){
    if (b >= 1e6) return (b / 1e6).toLocaleString((window.PECI_LANG === 'en' ? 'en-US' : 'id-ID'), {maximumFractionDigits:1}) + ' MB';
    return Math.round(b / 1e3).toLocaleString((window.PECI_LANG === 'en' ? 'en-US' : 'id-ID')) + ' KB';
  }
  /* the public never receives sensitive rows */
  function visible(){ var d = donor(); return DOCS.filter(function(x){ return d || !x.sensitive; }); }
  function match(x, skip){
    var q = state.q;
    return (skip === 'topic' || !state.topic || x.topic === state.topic) &&
           (skip === 'type' || !state.type || x.type === state.type) &&
           (!q || (x.title + ' ' + x.author).toLowerCase().indexOf(q) > -1);
  }

  var ICON = {
    eye:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.5 10S4.5 4 10 4s8.5 6 8.5 6-3 6-8.5 6S1.5 10 1.5 10z"/><circle cx="10" cy="10" r="2.6"/></svg>',
    down:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v10M5.5 9 10 13.5 14.5 9M4 17h12"/></svg>',
    lock:'<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 0a3.5 3.5 0 0 0-3.5 3.5V6H1.5A1.5 1.5 0 0 0 0 7.5v5A1.5 1.5 0 0 0 1.5 14h9a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 10.5 6H9.5V3.5A3.5 3.5 0 0 0 6 0zm-2 3.5a2 2 0 1 1 4 0V6H4z"/></svg>'
  };
  var SENS = '<span class="kc-sens">' + ICON.lock + 'Sensitif</span>';

  /* ---------- filters ---------- */
  function chips(box, list, key, all){
    var base = visible();
    var n = function(id){ return base.filter(function(x){ return match(x, key) && (!id || x[key] === id); }).length; };
    box.innerHTML = [{id:'', name:all}].concat(list).map(function(t){
      var c = n(t.id), on = state[key] === t.id;
      return '<button type="button" class="chip' + (key === 'topic' && t.id ? ' t-' + t.id : '') + '" data-id="' + t.id + '" aria-pressed="' + on + '"' +
        (!c && !on ? ' disabled' : '') + '>' + (key === 'topic' && t.id ? '<span class="rule"></span>' : '') + esc(t.name) + '<span class="n">' + c + '</span></button>';
    }).join('');
  }
  function bindChips(box, key){
    box.addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      state[key] = b.dataset.id; state.page = 1; render();
    });
  }

  /* ---------- table ---------- */
  function render(){
    chips($('kc-topics'), TOPICS, 'topic', 'Semua topik');
    chips($('kc-types'), TYPES, 'type', 'Semua jenis');
    /* jenis pills pick up the chosen topic's color, like the labels on Berita & Artikel */
    $('kc-types-row').className = 'n-bar-row n-labels' + (state.topic ? ' t-' + state.topic : '');
    var rows = visible().filter(function(x){ return match(x); });
    rows.sort(state.sort === 'az' ? function(a, b){ return a.title.localeCompare(b.title, 'id'); } : function(a, b){ return a.date < b.date ? 1 : -1; });
    var d = donor(), pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    var from = (state.page - 1) * PER_PAGE, shown = rows.slice(from, from + PER_PAGE);
    $('kc-rows').innerHTML = shown.map(function(x){
      return '<tr class="t-' + x.topic + '">' +
        '<td><div class="kc-doc"><span class="kc-fmt f-' + x.format + '">' + x.format.toUpperCase() + '</span><div>' +
          (x.sensitive ? SENS : '') +
          '<button type="button" class="kc-title" data-open="' + x.id + '">' + esc(x.title) + '</button>' +
          '<p class="kc-author">' + esc(x.author) + '</p></div></div></td>' +
        '<td><span class="kc-topic"><span class="rule"></span>' + TOPIC_NAME[x.topic] + '</span></td>' +
        '<td>' + TYPE_NAME[x.type] + '</td>' +
        '<td class="kc-num">' + size(x.size) + '</td>' +
        '<td class="kc-num"><time datetime="' + x.date + '">' + date(x.date) + '</time></td>' +
        '<td class="kc-act"><button type="button" class="kc-ibtn" data-open="' + x.id + '" aria-label="Lihat ' + esc(x.title) + '">' + ICON.eye + '</button>' +
          (d ? '<button type="button" class="kc-ibtn" data-dl="' + x.id + '" aria-label="Unduh ' + esc(x.title) + '">' + ICON.down + '</button>' : '') + '</td></tr>';
    }).join('');
    $('kc-empty').hidden = rows.length > 0;
    document.querySelector('.kc-table').hidden = !rows.length;
    var total = visible().length;
    $('kc-count').textContent = rows.length === total ? total + ' dokumen' : rows.length + ' dari ' + total + ' dokumen';
    $('kc-reset').hidden = !(state.topic || state.type || state.q);
    $('kc-role').textContent = d ? 'Mode donatur: dokumen sensitif ikut tampil dan semua bisa diunduh' : '';
    pager(rows.length, pages, from, shown.length);
  }

  /* ---------- pagination: 10 rows a page ---------- */
  var ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>';
  function pager(n, pages, from, count){
    var nav = $('kc-pager');
    nav.hidden = pages < 2;
    if (pages < 2){ nav.innerHTML = ''; return; }
    var p = state.page, btns = '';
    for (var i = 1; i <= pages; i++){
      btns += '<button type="button" class="kc-pg" data-page="' + i + '"' + (i === p ? ' aria-current="page"' : '') + ' aria-label="Halaman ' + i + '">' + i + '</button>';
    }
    nav.innerHTML = '<p class="kc-pg-info">Menampilkan ' + (from + 1) + '–' + (from + count) + ' dari ' + n + '</p><div class="kc-pg-btns">' +
      '<button type="button" class="kc-pg kc-pg-arrow" data-page="' + (p - 1) + '"' + (p === 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya">' + ARROW + '</button>' + btns +
      '<button type="button" class="kc-pg kc-pg-arrow kc-pg-next" data-page="' + (p + 1) + '"' + (p === pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya">' + ARROW + '</button></div>';
  }
  $('kc-pager').addEventListener('click', function(e){
    var b = e.target.closest('[data-page]'); if (!b || b.disabled) return;
    state.page = +b.dataset.page; render();
    /* back to the top of the list, under the sticky filter bar */
    var bar = document.querySelector('.kc-bar');
    window.scrollTo({top: document.querySelector('.kc-meta-row').getBoundingClientRect().top + window.scrollY - bar.offsetHeight - parseInt(getComputedStyle(bar).top), behavior:'smooth'});
    var cur = this.querySelector('[aria-current]'); if (cur) cur.focus({preventScroll:true});
  });

  /* ---------- download: a small sample file stands in for the real one ---------- */
  function download(x){
    var blob = new Blob(['Dokumen contoh PECI\n\n' + x.title + '\n' + x.author + ', ' + date(x.date) +
      '\n\nFile asli akan disediakan lewat CMS. Ini hanya file pengganti untuk prototipe.\n'], {type:'text/plain'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = x.id + '-contoh.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
  }

  /* ---------- preview: sample pages built from the row ---------- */
  var TEXT = [
    'Kegiatan dalam dokumen ini dijalankan bersama warga desa, pemerintah setempat, dan mitra program di lanskap Peusangan. Data dikumpulkan dari lapangan dan diperiksa ulang oleh tim sebelum dirangkum.',
    'Bagian ini menjelaskan cara kerja tim, alat yang dipakai, dan batasan data. Angka yang ditampilkan bersifat sementara dan dapat berubah setelah pemeriksaan lanjutan.',
    'Temuan utama disusun per wilayah dan per tahun, sehingga perubahan dapat dibandingkan dari waktu ke waktu. Setiap temuan disertai catatan sumber.',
    'Rekomendasi diarahkan untuk desa dampingan, pemerintah daerah, dan mitra. Rekomendasi disusun bersama peserta diskusi kelompok terarah.'
  ];
  var HEADS = ['Ringkasan', 'Metode', 'Temuan utama', 'Rekomendasi', 'Lampiran'];
  function pages(x){
    var n = x.pages || 1, out = [];
    out.push('<section class="kc-page kc-cover t-' + x.topic + '" aria-label="Halaman 1">' +
      '<p class="kc-cover-org">PECI · WWF-Indonesia</p>' +
      '<p class="kc-cover-kind">' + TYPE_NAME[x.type] + ' · ' + TOPIC_NAME[x.topic] + '</p>' +
      '<h3>' + esc(x.title) + '</h3>' +
      '<p class="kc-cover-by">' + esc(x.author) + '<br>' + date(x.date) + '</p>' +
      '<p class="kc-sample-tag">Dokumen contoh</p></section>');
    for (var i = 2; i <= n; i++){
      var h = HEADS[(i - 2) % HEADS.length], body = '';
      if (i === 2) body = '<p class="kc-p-lead">' + esc(x.summary) + '</p><p>' + TEXT[0] + '</p><p>' + TEXT[1] + '</p><p>' + TEXT[2] + '</p><p>' + TEXT[3] + '</p>';
      else if (i % 3 === 0) body = '<p>' + TEXT[2] + '</p><p>' + TEXT[0] + '</p><div class="kc-p-chart" aria-hidden="true"><span style="height:40%"></span><span style="height:62%"></span><span style="height:55%"></span><span style="height:80%"></span><span style="height:92%"></span></div><p class="kc-p-cap">Gambar ' + (i - 1) + '. Grafik contoh.</p><p>' + TEXT[3] + '</p><p>' + TEXT[1] + '</p>';
      else if (i % 3 === 1) body = '<p>' + TEXT[3] + '</p><table class="kc-p-table"><tr><th>Wilayah</th><th>2024</th><th>2025</th></tr><tr><td>Hulu</td><td>12</td><td>15</td></tr><tr><td>Tengah</td><td>8</td><td>11</td></tr><tr><td>Hilir</td><td>5</td><td>6</td></tr></table><p>' + TEXT[2] + '</p><p>' + TEXT[0] + '</p><p>' + TEXT[1] + '</p>';
      else body = '<p>' + TEXT[1] + '</p><p>' + TEXT[2] + '</p><p>' + TEXT[0] + '</p><p>' + TEXT[3] + '</p><p>' + TEXT[2] + '</p><p>' + TEXT[1] + '</p>';
      out.push('<section class="kc-page" aria-label="Halaman ' + i + '"><h4>' + (i - 1) + '. ' + h + '</h4>' + body +
        '<p class="kc-page-no">' + i + ' / ' + n + '</p></section>');
    }
    return out.join('');
  }
  function zipList(x){
    return '<div class="kc-zip"><p class="kc-zip-head">Isi arsip · ' + x.files.length + ' file</p><ul>' + x.files.map(function(f){
      return '<li><span class="kc-fmt f-' + f[0].split('.').pop() + '">' + f[0].split('.').pop().toUpperCase() + '</span><span class="kc-zip-name">' + esc(f[0]) + '</span><span class="kc-num">' + size(f[1]) + '</span></li>';
    }).join('') + '</ul><p class="kc-zip-note">Arsip ZIP tidak bisa ditampilkan sebagai halaman. Unduh untuk membuka isinya.</p></div>';
  }

  var pv = $('kc-preview'), rq = $('kc-request'), current = null, opener = null;
  function side(){
    var x = current, d = donor();
    $('pv-meta').innerHTML = [
      ['Topik', '<span class="kc-topic t-' + x.topic + '"><span class="rule"></span>' + TOPIC_NAME[x.topic] + '</span>'],
      ['Jenis', TYPE_NAME[x.type]], ['Penyusun', esc(x.author)], ['Tanggal', date(x.date)],
      ['Format', x.format.toUpperCase() + ' · ' + size(x.size) + (x.pages ? ' · ' + x.pages + ' halaman' : '')]
    ].map(function(r){ return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    $('pv-action').innerHTML = d
      ? '<button type="button" class="btn btn-primary kc-wide" data-dl="' + x.id + '">' + ICON.down + 'UNDUH ' + x.format.toUpperCase() + ' (' + size(x.size) + ')</button>' +
        (x.sensitive ? '<p class="kc-note">Dokumen sensitif. Mohon tidak disebarkan tanpa izin tim PECI.</p>' : '')
      : '<p class="kc-ask-title">Butuh dokumen ini?</p><p class="kc-note">File belum bisa diunduh langsung. Ajukan permintaan, tim PECI akan menghubungi Anda.</p>' +
        '<button type="button" class="btn btn-primary kc-wide" id="pv-request">AJUKAN PERMINTAAN</button>';
  }
  function openPreview(id, from){
    current = DOCS.filter(function(x){ return x.id === id; })[0];
    if (!current || (current.sensitive && !donor())) return;
    opener = from || null;
    $('pv-kind').innerHTML = (current.sensitive ? SENS : '') + TYPE_NAME[current.type] + ' · ' + current.format.toUpperCase();
    $('pv-title').textContent = current.title;
    $('pv-pages').className = 'kc-pages t-' + current.topic;  /* sample charts use the topic color */
    $('pv-pages').innerHTML = current.format === 'zip' ? zipList(current) : pages(current);
    side();
    pv.showModal();
    $('pv-pages').scrollTop = 0;  /* after showModal: a closed dialog keeps the old scroll */
  }

  /* ---------- request form ---------- */
  var form = $('rq-form');
  var CHECK = {
    'rq-name': function(v){ return v ? '' : 'Isi nama lengkap Anda.'; },
    'rq-email': function(v){ return !v ? 'Isi alamat email Anda.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Format email belum benar, contoh: nama@lembaga.org'; },
    'rq-org': function(v){ return v ? '' : 'Isi nama instansi atau lembaga.'; },
    'rq-purpose': function(v){ return v ? '' : 'Pilih keperluan Anda.'; }
  };
  function check(id){
    var el = $(id), msg = CHECK[id](el.value.trim());
    $(id + '-err').textContent = msg;
    el.setAttribute('aria-invalid', String(!!msg));
    if (msg) el.setAttribute('aria-describedby', id + '-err'); else el.removeAttribute('aria-describedby');
    return !msg;
  }
  function openRequest(){
    form.reset(); form.hidden = false; $('rq-done').hidden = true;
    Object.keys(CHECK).forEach(function(id){ $(id + '-err').textContent = ''; $(id).removeAttribute('aria-invalid'); });
    $('rq-doc').textContent = current.title;
    rq.showModal();
    $('rq-name').focus();
  }
  Object.keys(CHECK).forEach(function(id){
    $(id).addEventListener('blur', function(){ if ($(id).value || $(id).getAttribute('aria-invalid')) check(id); });
  });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var bad = Object.keys(CHECK).filter(function(id){ return !check(id); });
    if (bad.length){ $(bad[0]).focus(); return; }
    form.hidden = true;
    $('rq-done-text').textContent = 'Terima kasih, ' + $('rq-name').value.trim() + '. Permintaan untuk "' + current.title + '" sudah kami catat. Tim PECI akan menghubungi Anda di ' + $('rq-email').value.trim() + '.';
    $('rq-done').hidden = false;
    $('rq-done').focus();
  });

  /* ---------- events ---------- */
  bindChips($('kc-topics'), 'topic');
  bindChips($('kc-types'), 'type');
  $('kc-q').addEventListener('input', function(e){ state.q = e.target.value.trim().toLowerCase(); state.page = 1; render(); });
  $('kc-sort').addEventListener('change', function(e){ state.sort = e.target.value; state.page = 1; render(); });
  function clearAll(){ state.topic = ''; state.type = ''; state.q = ''; state.page = 1; $('kc-q').value = ''; render(); }
  $('kc-clear').addEventListener('click', clearAll);
  $('kc-reset').addEventListener('click', clearAll);
  document.addEventListener('click', function(e){
    var o = e.target.closest('[data-open]'); if (o){ openPreview(o.dataset.open, o); return; }
    var dl = e.target.closest('[data-dl]');
    if (dl && donor()){ download(DOCS.filter(function(x){ return x.id === dl.dataset.dl; })[0]); return; }
    if (e.target.closest('#pv-request')){ openRequest(); return; }
    var c = e.target.closest('[data-close]'); if (c){ c.closest('dialog').close(); }
  });
  [pv, rq].forEach(function(dlg){
    /* click on the dark backdrop closes */
    dlg.addEventListener('click', function(e){ if (e.target === dlg) dlg.close(); });
  });
  pv.addEventListener('close', function(){ if (opener && document.contains(opener)) opener.focus(); });

  /* role switch: sensitive rows appear or vanish; an open sensitive preview closes for the public */
  document.addEventListener('peci:role', function(){
    if (!donor() && state.topic && !visible().some(function(x){ return x.topic === state.topic; })) state.topic = '';
    render();
    if (pv.open && current){
      if (current.sensitive && !donor()){ if (rq.open) rq.close(); pv.close(); }
      else side();
    }
  });

  render();
})();
