/* Berita & Artikel (brief 3.3): List (L2: status tabs + inline filters) -> Form (F1: bilingual content left,
   metadata + status panel right) -> Preview -> Publish. Plus Kategori & label (side panel).
   PROTOTYPE: data lives in localStorage. Sample rows = 8 stories already on the public site (news-data.js),
   labelled "Contoh". English text for the published samples is a translation of the existing Indonesian text.
   Decisions 23 Des 2026: access always Public, categories editable (default 4 topics), no scheduled publishing. */
window.PECI_BERITA = (function(){
  'use strict';
  /* brief 3.9: 'Edit draft' role cannot publish, archive, or delete live items */
  function canPub(){ return typeof A === 'undefined' || !A || !A.level || A.level('berita') === 'publish'; }
  var UI = PECI_UI, esc = UI.esc;
  var KEY = 'peci-admin-berita-v1', HKEY = 'peci-admin-berita-hero-v1', heroLang = 'id';
  var HCFG = {page:'News & Article', edit:'#/berita/hero', sub:true, button:null};
  /* hero of the public News & Article page; seed = the website's own text and photos (Contoh) */
  function heroSeed(){ return {sample:true, by:'Admin 1', updatedAt:new Date('2026-12-10T09:00:00').getTime(),
    title:{id:'Berita & Artikel', en:'News & Articles'}, sub:{id:'Kabar dari Lanskap Peusangan', en:'Stories from the Peusangan Landscape'},
    intro:{id:'Cerita lapangan, kegiatan bersama warga, dan pengetahuan tentang gajah dan habitatnya.', en:'Field stories, activities with local communities, and knowledge about elephants and their habitat.'},
    slides:[{img:'../assets/habitat/efg.webp', pos:'50% 45%', alt:{id:'Tim PECI dan warga menanam bibit di kebun ramah gajah', en:'The PECI team and villagers planting seedlings in an elephant-friendly garden'}},
      {img:'../assets/habitat/koridor.webp', pos:'50% 60%', alt:{id:'Tiga gajah berjalan di jalur hutan koridor', en:'Three elephants walking along a forest corridor'}},
      {img:'../assets/habitat/menara.webp', pos:'50% 40%', alt:{id:'Dua petugas mengamati hutan dari menara pantau kayu', en:'Two rangers watching the forest from a wooden watchtower'}}]}; }
  function hero(){ var h; try { h = JSON.parse(localStorage.getItem(HKEY)); } catch (e){ h = null; } return h && h.title ? h : heroSeed(); }
  var A; /* admin helpers, set in init */

  /* ---------- seed ---------- */
  var EN = {
    'kebun-ramah-gajah': {title:'Villagers and the PECI team plant an elephant-friendly garden on the edge of the corridor',
      excerpt:'Forage seedlings and hardwood trees were planted on open land bordering the forest, so elephants have food without entering villagers\u2019 farms.',
      alt:'The PECI team and villagers planting seedlings in the elephant-friendly garden',
      body:'<p>That morning, villagers and the PECI field team carried seedlings in polybags to a plot on the edge of the Peusangan Corridor. The land was once cleared for farming and then abandoned. It is now an Elephant Friendly Garden.</p><h2>A garden for elephants, not for harvest</h2><p>The garden is planted with species elephants like, such as forage grass, wild banana, and bamboo, along the path the herd usually takes.</p>'},
    'patroli-gabungan-koridor': {title:'Joint patrol follows the herd\u2019s range in the upper Peusangan',
      excerpt:'Patrol teams and villagers trace the herd\u2019s tracks along the river to map hotspots before the harvest season.',
      alt:'A herd of Sumatran elephants crossing a river', body:'<p>Patrol teams and villagers trace the herd\u2019s tracks along the river to map hotspots before the harvest season.</p>'},
    'ronda-gajah': {title:'Villagers take turns guarding the village as the herd approaches',
      excerpt:'Villagers share night-watch shifts and keep each other informed by radio, so farms can be protected without harming elephants.',
      alt:'Two guards on a watchtower', body:'<p>Villagers share night-watch shifts and keep each other informed by radio, so farms can be protected without harming elephants.</p>'},
    'gotong-royong-biochar': {title:'Working together to make biochar for village land',
      excerpt:'Leftover branches from villagers\u2019 farms are turned into biochar together, then used to enrich land being restored.',
      alt:'Villagers making biochar together', body:'<p>Leftover branches from villagers\u2019 farms are turned into biochar together, then used to enrich land being restored.</p>'},
    'pelatihan-mitigasi-desa': {title:'Village mitigation group learns to drive elephants away without harm',
      excerpt:'A two-day training covered reading signs of approaching elephants, sharing night-watch shifts, and coordinating by radio.',
      alt:'Village mitigation group during training', body:'<p>A two-day training covered reading signs of approaching elephants, sharing night-watch shifts, and coordinating by radio.</p>'},
    'fpic-desa-koridor': {title:'Corridor villagers deliberate before activities begin', excerpt:'', alt:'', body:''}
  };
  var KEBUN_BODY = '<p>Pagi itu, warga desa bersama tim lapangan PECI membawa bibit dalam polibag ke lahan di tepi Koridor Peusangan. Lahan ini dulu dibuka untuk kebun, lalu ditinggalkan. Sekarang lahan tersebut menjadi Elephant Friendly Garden, atau kebun ramah gajah.</p>' +
    '<h2>Kebun untuk gajah, bukan untuk dipanen warga</h2><p>Kebun ramah gajah ditanami jenis yang disukai gajah, seperti rumput pakan, pisang hutan, dan bambu. Letaknya di jalur yang biasa dilalui kawanan. Gajah yang menemukan pakan di jalurnya tidak perlu berbelok ke kebun warga.</p>' +
    '<figure><img src="assets/habitat/biochar.webp" alt="Tim menaburkan arang hayati di sekitar bibit pohon"><figcaption>Arang hayati (biochar) dicampur ke tanah di sekitar bibit supaya tanah bekas kebun kembali subur. <span>\u00a9 Tim PECI / WWF-Indonesia</span></figcaption></figure>' +
    '<h2>Tanah bekas kebun perlu dipulihkan dulu</h2><p>Tanah yang lama dibiarkan terbuka biasanya miskin unsur hara. Sebelum menanam, tim membuat arang hayati dari sisa ranting dan dahan.</p>' +
    '<blockquote><p>Kalau gajah sudah dapat makan di sini, kami bisa lebih tenang menjaga kebun di bawah.</p></blockquote>';
  var SAMPLE = {
    'kebun-ramah-gajah':'published', 'patroli-gabungan-koridor':'published', 'fpic-desa-koridor':'draft', 'ronda-gajah':'published',
    'musrenbang-ramah-gajah':'archived', 'gotong-royong-biochar':'published', 'pelatihan-mitigasi-desa':'published', 'kopi-gayo-ramah-gajah':'draft'
  };

  function seed(){
    var cats = (window.NEWS_TOPICS || []).map(function(t){
      return {id:t.id, base:true, name:{id:t.name, en:t.name},
        labels:((window.NEWS_LABELS || {})[t.id] || []).map(function(l){ return {id:l.id, name:{id:l.name, en:''}}; })};
    });
    var items = (window.NEWS || []).filter(function(n){ return SAMPLE[n.slug]; }).map(function(n){
      var en = EN[n.slug] || {title:'', excerpt:'', alt:'', body:''};
      return {id:n.slug, slug:n.slug, kind:n.kind, cat:n.topic, label:n.label || '', date:n.date,
        cover:{src:n.img, credit:'Tim PECI / WWF-Indonesia'},
        title:{id:n.title, en:en.title}, excerpt:{id:n.excerpt, en:en.excerpt}, alt:{id:n.alt, en:en.alt},
        body:{id:n.slug === 'kebun-ramah-gajah' ? KEBUN_BODY : '<p>' + esc(n.excerpt) + '</p>', en:en.body},
        status:SAMPLE[n.slug], access:'public', pending:false, updatedAt:null, sample:true};
    });
    if (window.PECI_EXTRA) items = items.concat(PECI_EXTRA.berita());   /* samples-more.js */
    return {cats:cats, items:items};
  }
  var db;
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.items) { db = seed(); save(); } fillSampleTimes(); }
  /* contoh: waktu ubah relatif terhadap sekarang (jam lalu), supaya kolom Diubah terbaca realistis */
  var SAMPLE_AGO = {'fpic-desa-koridor':2, 'kopi-gayo-ramah-gajah':5, 'kebun-ramah-gajah':27, 'patroli-gabungan-koridor':50,
    'pelatihan-mitigasi-desa':150, 'ronda-gajah':360, 'musrenbang-ramah-gajah':620, 'gotong-royong-biochar':1150};
  function fillSampleTimes(){
    var ch = false;
    db.items.forEach(function(it){ if (it.sample && !it.updatedAt && SAMPLE_AGO[it.id]){ it.updatedAt = Date.now() - SAMPLE_AGO[it.id] * 3600000; ch = true; } });
    if (ch) save();
  }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e){} }
  function find(id){ for (var i = 0; i < db.items.length; i++) if (db.items[i].id === id) return db.items[i]; return null; }
  var TAX = PECI_TAX;
  function cat(id){ return TAX.cat(id); }
  function catName(id){ var c = cat(id); return c ? c.name.id : 'Tanpa kategori'; }
  function labelName(cid, lid){ var c = cat(cid); if (!c) return ''; for (var i = 0; i < c.labels.length; i++) if (c.labels[i].id === lid) return c.labels[i].name.id; return ''; }
  function noun(it){ return it.kind === 'artikel' ? 'Artikel' : 'Berita'; }
  function titleOf(it){ return (it.title.id || '').trim() || '(Tanpa judul)'; }
  function named(it, n){ var t = (it.title.id || '').trim(); return t ? '\u201c' + short(t, n || 60) + '\u201d' : (it.status === 'draft' ? 'draft tanpa judul' : noun(it).toLowerCase() + ' tanpa judul'); }
  function short(s, n){ s = String(s); return s.length > (n || 40) ? s.slice(0, (n || 40) - 1) + '\u2026' : s; }
  function src(p){ return /^(blob:|data:|https?:|\.\.\/)/.test(p) ? p : '../' + p; }
  function fixBody(html){ return String(html || '').replace(/src="assets\//g, 'src="../assets/'); }
  function plain(html){ var t = document.createElement('template'); t.innerHTML = html || ''; return (t.content.textContent || '').trim() || (t.content.querySelector('img') ? 'img' : ''); } /* template: images are not fetched */
  function fmtDate(d){ if (!d) return 'Tanpa tanggal'; var x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'}); }
  function slugify(s){ return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80); }

  /* bilingual completeness */
  var LANG_FIELDS = [['title','Judul'], ['excerpt','Ringkasan'], ['alt','Teks alt foto sampul'], ['body','Isi']];
  function missing(it, lang){
    return LANG_FIELDS.filter(function(f){ var v = it[f[0]][lang]; return f[0] === 'body' ? !plain(v) : !String(v || '').trim(); });
  }

  /* ---------- LIST ---------- */
  var F = {status:'all', q:'', kind:'', cat:''}, listState = 'normal', PG = {page:1, size:10, key:''};
  function list(){
    A.setCrumbs(['Publikasi', 'Berita & Artikel']);
    document.title = 'Berita & Artikel \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = listSkeleton();
    setTimeout(function(){ if (tok === A.current()) renderList(); }, 350);
  }
  function listSkeleton(){
    var r = ''; for (var i = 0; i < 6; i++) r += '<div class="skel" style="height:56px;margin-top:1px;border-radius:0"></div>';
    return '<div class="page" aria-busy="true" aria-label="Memuat daftar berita"><div class="skel" style="width:280px;height:32px"></div>' +
      '<div class="skel" style="width:460px;height:14px;margin-top:14px"></div><div class="skel" style="width:420px;height:32px;margin-top:32px"></div><div style="margin-top:16px">' + r + '</div></div>';
  }
  function renderList(focusSel){
    var items = listState === 'kosong' ? [] : db.items;
    if (listState === 'banyak'){ var many = []; for (var r = 0; r < 155; r++) db.items.forEach(function(it){ many.push(it); }); items = many; }
    var counts = {all:items.length, draft:0, published:0, archived:0};
    items.forEach(function(it){ counts[it.status]++; });
    var q = F.q.trim().toLowerCase();
    var rows = items.filter(function(it){
      return (F.status === 'all' || it.status === F.status) && (!F.kind || it.kind === F.kind) && (!F.cat || it.cat === F.cat) &&
        (!q || (it.title.id + ' ' + it.title.en).toLowerCase().indexOf(q) > -1);
    });
    if (F.cat && !cat(F.cat)) F.cat = '';
    var filtered = F.q || F.kind || F.cat || F.status !== 'all';
    var key = [F.status, F.q, F.kind, F.cat, listState].join('|');
    if (key !== PG.key){ PG.page = 1; PG.key = key; }
    var pages = Math.max(1, Math.ceil(rows.length / PG.size));
    if (PG.page > pages) PG.page = pages;
    var total = rows.length, from = (PG.page - 1) * PG.size;
    rows = rows.slice(from, from + PG.size);

    var h = '<div class="page page-wide">' +
      '<div class="page-head"><div><h1 class="page-title" tabindex="-1">Berita & Artikel</h1>' +
      '<p class="page-desc">Berita dan artikel bilingual untuk halaman News & Article. Semua tayang untuk publik.</p></div>' +
      '<a class="btn btn-primary" href="#/berita/baru" data-tt="Tulis berita (N)">' + UI.icon('plus') + 'Tulis berita</a></div>';

    h += PECI_HERO.card(hero(), HCFG, heroLang, canPub());

    if (listState === 'gagal'){
      h += '<section class="empty" role="alert"><h2>Daftar berita belum bisa dimuat</h2><p>Koneksi ke server terputus. Berita di website publik tetap tayang seperti biasa. Coba muat ulang.</p>' +
        '<button type="button" class="btn" id="bl-retry">Muat ulang</button></section>' + demoBar();
      A.main.innerHTML = h + '</div>'; bindList(); return;
    }
    if (!items.length){
      h += '<section class="empty"><h2>Belum ada berita</h2><p>Berita dan artikel yang Anda tulis akan muncul di sini, lalu tayang di halaman News & Article setelah dipublikasi.</p>' +
        '<a class="btn btn-primary" href="#/berita/baru">Tulis berita</a></section>' + demoBar();
      A.main.innerHTML = h + '</div>'; bindList(); return;
    }

    h += '<section class="lp lp-cattag" aria-label="Daftar berita"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Saring status">' +
      [['all','Semua'], ['draft','Draft'], ['published','Published'], ['archived','Archived']].map(function(t){
        return '<button type="button" class="tab" data-st="' + t[0] + '" aria-pressed="' + (F.status === t[0]) + '">' + t[1] + ' <span class="tab-n">' + counts[t[0]] + '</span></button>';
      }).join('') + '</div>';
    function chip(id, label, val, opts){
      return '<span class="chip' + (val ? ' on' : '') + '"><label class="sr-only" for="' + id + '">' + label + '</label><select id="' + id + '">' +
        '<option value="">' + label + '</option>' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (val === o[0] ? ' selected' : '') + '>' + label + ': ' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
        UI.icon('chev', 'ic chip-chev') + (val ? '<button type="button" class="chip-x" data-clear="' + id + '" aria-label="Hapus filter ' + label + '">' + UI.icon('x') + '</button>' : '') + '</span>';
    }

    h += '<div class="filters"><label class="sr-only" for="bl-q">Cari judul</label>' +
      '<span class="search">' + UI.icon('search') + '<input id="bl-q" class="input input-search" type="search" placeholder="Cari judul" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      chip('bl-kind', 'Jenis', F.kind, [['berita','Berita'], ['artikel','Artikel']]) +
      chip('bl-cat', 'Kategori', F.cat, TAX.cats().map(function(c){ return [c.id, c.name.id]; })) +
      (filtered && (F.q || F.kind || F.cat) ? '<button type="button" class="link-btn" id="bl-reset">Reset</button>' : '') +
      '<button type="button" class="icon-btn icon-btn-line" id="bl-cats" data-tt="Kelola kategori & label" aria-label="Kelola kategori & label">' + UI.icon('tag') + '</button></div></div>';

    if (!rows.length){
      h += '<div class="lp-empty"><h2>Tidak ada berita yang cocok</h2><p>Coba kata kunci lain atau longgarkan filter.</p>' +
        '<button type="button" class="btn btn-sm" id="bl-reset2">Reset filter</button></div></section>';
    } else {
      h += '<div class="lp-scroll" tabindex="0" aria-label="Tabel berita, bisa digulir"><table class="table"><caption class="sr-only">Daftar berita dan artikel</caption><thead><tr>' +
        '<th scope="col" class="col-thumb"><span class="sr-only">Foto</span></th><th scope="col">Judul</th><th scope="col" class="c-cat">Kategori</th><th scope="col" class="c-label">Label</th>' +
        '<th scope="col" class="c-status">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(it){
        var notes = [];
        if (missing(it, 'en').length) notes.push('English belum lengkap');
        if (it.pending) notes.push('Perubahan belum tayang');
        h += '<tr data-id="' + esc(it.id) + '">' +
          '<td class="col-thumb">' + (it.cover.src ? '<img class="thumb" src="' + esc(src(it.cover.src)) + '" alt="" onerror="this.outerHTML=\'<span class=&quot;thumb thumb-empty&quot; title=&quot;Foto tidak tersedia, unggah ulang&quot;></span>\'">' : '<span class="thumb thumb-empty"></span>') + '</td>' +
          '<td class="col-title"><a class="row-link" href="#/berita/' + encodeURIComponent(it.id) + '" title="' + esc(titleOf(it)) + '">' + esc(titleOf(it)) + '</a>' +
          '<span class="row-meta">' + noun(it) + ' \u00b7 ' + fmtDate(it.date) + (notes.length ? ' \u00b7 ' + notes.join(' \u00b7 ') : '') + '</span></td>' +
          '<td>' + UI.catTag(it.cat, catName(it.cat)) + '</td><td class="col-label">' + (it.label ? esc(labelName(it.cat, it.label)) : '<span class="nil">\u2013</span>') + '</td>' +
          '<td>' + UI.statusBadge(it.status) + '</td>' +
          '<td class="col-when"><span class="who"><span class="av" aria-hidden="true">SA</span><span>' + esc(UI.byOf(it)) + '<span class="row-meta">' + UI.when(it.updatedAt) + '</span></span></span></td>' +
          '<td class="col-menu"><div class="row-actions">' +
          '<a class="icon-btn row-quick" href="#/berita/' + encodeURIComponent(it.id) + '" data-tt="Sunting" aria-label="Sunting ' + esc(titleOf(it)) + '">' + UI.icon('edit') + '</a>' +
          '<a class="icon-btn row-quick" href="#/berita/' + encodeURIComponent(it.id) + '/preview" data-tt="Preview" aria-label="Preview ' + esc(titleOf(it)) + '">' + UI.icon('eye') + '</a>' +
          '<button type="button" class="icon-btn row-more" data-tt="Aksi lain" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi lain untuk ' + esc(titleOf(it)) + '">' + UI.icon('more', 'ic') + '</button></div></td></tr>';
      });
      h += '</tbody></table></div>' + pager(total, from, rows.length, pages) + '</section>';
      if (listState === 'banyak') h += '<p class="table-note"><span class="tag-demo">Contoh</span> Berita contoh diulang menjadi ' + fmtN(total) + ' baris untuk menguji navigasi halaman.</p>';
      else if (db.items.some(function(i){ return i.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> Berita contoh: judul, ringkasan, dan foto bukan liputan sungguhan. Isi lengkap belum ditulis.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>';
    bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function fmtN(n){ return n.toLocaleString('id-ID'); }
  function pager(total, from, shown, pages){
    var cur = PG.page, nums = [];
    [1, cur - 1, cur, cur + 1, pages].forEach(function(n){ if (n >= 1 && n <= pages && nums.indexOf(n) < 0) nums.push(n); });
    nums.sort(function(a, b){ return a - b; });
    var btns = '', prev = 0;
    nums.forEach(function(n){
      if (n - prev > 1) btns += '<span class="pg-gap" aria-hidden="true">\u2026</span>';
      btns += '<button type="button" class="pg-n" data-pg="' + n + '"' + (n === cur ? ' aria-current="page"' : '') + ' aria-label="Halaman ' + n + '">' + n + '</button>';
      prev = n;
    });
    return '<nav class="pager" aria-label="Navigasi halaman">' +
      '<span class="pg-info">Menampilkan <b>' + fmtN(from + 1) + '\u2013' + fmtN(from + shown) + '</b> dari <b>' + fmtN(total) + '</b></span>' +
      (total > 10 ? '<label class="pg-size">Baris per halaman <select id="bl-size">' + [10, 25, 50, 100].map(function(n){
        return '<option value="' + n + '"' + (n === PG.size ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' : '') +
      (pages > 1 ? '<div class="pg-btns"><button type="button" class="pg-step" data-pg="' + (cur - 1) + '"' + (cur === 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya">' + UI.icon('chev', 'ic pg-prev') + '</button>' +
        btns + '<button type="button" class="pg-step" data-pg="' + (cur + 1) + '"' + (cur === pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya">' + UI.icon('chev', 'ic pg-next') + '</button></div>' : '') +
      '</nav>';
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="bl-state"><span class="tag-demo">Demo</span> State daftar</label>' +
      '<select id="bl-state">' + [['normal','Normal'], ['banyak','Banyak berita'], ['kosong','Belum ada berita'], ['gagal','Gagal dimuat']].map(function(o){
        return '<option value="' + o[0] + '"' + (o[0] === listState ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="link-btn" id="bl-seed">Kembalikan data contoh</button></div>';
  }
  function bindList(){
    var m = A.main;
    m.querySelectorAll('[data-hl]').forEach(function(b){ b.addEventListener('click', function(){ heroLang = b.dataset.hl; renderList('[data-hl="' + heroLang + '"]'); }); });
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ F.status = b.dataset.st; renderList('.tab[data-st="' + F.status + '"]'); }); });
    var q = m.querySelector('#bl-q');
    if (q) q.addEventListener('input', function(){ F.q = q.value; renderList('#bl-q'); var n = m.querySelector('#bl-q'); if (n){ n.setSelectionRange(n.value.length, n.value.length); } });
    on('#bl-kind', 'change', function(e){ F.kind = e.target.value; renderList('#bl-kind'); });
    on('#bl-cat', 'change', function(e){ F.cat = e.target.value; renderList('#bl-cat'); });
    function reset(){ F = {status:'all', q:'', kind:'', cat:''}; renderList('#bl-q'); }
    on('#bl-reset', 'click', reset); on('#bl-reset2', 'click', reset);
    on('#bl-cats', 'click', openCats);
    m.querySelectorAll('[data-pg]').forEach(function(b){ b.addEventListener('click', function(){ PG.page = +b.dataset.pg; renderList('.pg-n[aria-current]'); var sc = m.querySelector('.lp-scroll'); if (sc) sc.scrollTop = 0; }); });
    on('#bl-size', 'change', function(e){ PG.size = +e.target.value; PG.page = 1; renderList('#bl-size'); });
    m.querySelectorAll('[data-clear]').forEach(function(x){ x.addEventListener('click', function(){ if (x.dataset.clear === 'bl-kind') F.kind = ''; else F.cat = ''; renderList('#bl-q'); }); });
    on('#bl-retry', 'click', function(){ listState = 'normal'; list(); });
    on('#bl-state', 'change', function(e){ listState = e.target.value; renderList('#bl-state'); });
    on('#bl-seed', 'click', function(){
      UI.modal({title:'Kembalikan data contoh?', body:'<p>Semua perubahan berita di demo ini diganti dengan berita contoh bawaan. Kategori dan label bersama (juga dipakai Gallery) dikembalikan ke bawaan.</p>',
        actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ db = seed(); fillSampleTimes(); save(); TAX.reset(); listState = 'normal'; F = {status:'all', q:'', kind:'', cat:''}; renderList(); A.toast('Data contoh dikembalikan.'); }}]});
    });
    m.querySelectorAll('tbody tr').forEach(function(tr){
      tr.addEventListener('click', function(e){
        if (e.target.closest('a, button')) return;
        location.hash = '#/berita/' + encodeURIComponent(tr.dataset.id);
      });
    });
    m.querySelectorAll('.row-more').forEach(function(b){
      b.addEventListener('click', function(e){ e.stopPropagation(); rowActions(b, find(b.closest('tr').dataset.id)); });
    });
    function on(sel, ev, fn){ var el = m.querySelector(sel); if (el) el.addEventListener(ev, fn); }
  }
  function rowActions(btn, it){
    var items = [{label:'Sunting', icon:'edit', onClick:function(){ location.hash = '#/berita/' + encodeURIComponent(it.id); }},
      {label:'Preview', icon:'eye', onClick:function(){ location.hash = '#/berita/' + encodeURIComponent(it.id) + '/preview'; }},
      {label:'Duplikat', icon:'copy', onClick:function(){ duplicate(it); }}, {sep:true}];
    if (it.status === 'archived') items.push({label:'Pulihkan ke Draft', icon:'restore', onClick:function(){ restore(it, renderList); }});
    else if (canPub()) items.push({label:'Arsipkan', icon:'archive', onClick:function(){ archive(it, renderList); }});
    if (canPub() || it.status !== 'published') items.push({label:'Hapus', icon:'trash', onClick:function(){ remove(it, renderList); }});
    UI.rowMenu(btn, items);
  }

  /* ---------- shared actions (modals name the object, its impact, and offer Archive before Delete) ---------- */
  function touch(it){ it.updatedAt = Date.now(); it.sample = false; }
  function duplicate(it){
    var c = JSON.parse(JSON.stringify(it));
    c.id = 'b' + Date.now(); c.slug = it.slug + '-salinan'; c.status = 'draft'; c.pending = false;
    c.title.id = 'Salinan: ' + it.title.id; if (c.title.en) c.title.en = 'Copy: ' + it.title.en;
    touch(c); db.items.unshift(c); save();
    A.toast(noun(it) + ' diduplikat sebagai Draft.');
    renderList();
  }
  function archive(it, after){
    var live = it.status === 'published';
    UI.modal({title:'Arsipkan ' + named(it) + '?',
      body:'<p>' + (live ? noun(it) + ' ini sedang tayang. Setelah diarsipkan, ' + noun(it).toLowerCase() + ' hilang dari halaman News & Article dan tautannya tidak bisa dibuka.' :
        'Draft ini dipindah ke tab Archived.') + '</p><p>Anda bisa memulihkannya kapan saja dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan', kind:'primary', onClick:function(){
        it.status = 'archived'; it.pending = false; touch(it); save(); A.toast(noun(it) + ' diarsipkan.'); after && after(); }}]});
  }
  function restore(it, after){
    it.status = 'draft'; touch(it); save(); A.toast(noun(it) + ' dipulihkan ke Draft.'); after && after();
  }
  function remove(it, after){
    var live = it.status === 'published';
    UI.modal({title:'Hapus ' + named(it) + '?',
      body:'<p>Hapus permanen tidak bisa dibatalkan. Teks ID dan EN serta foto sampul ikut terhapus.' + (live ? ' ' + noun(it) + ' ini sedang tayang dan akan hilang dari halaman News & Article.' : '') + '</p>' +
        (it.status !== 'archived' ? '<p>Kalau hanya ingin menurunkannya dari website, arsipkan saja. Arsip bisa dipulihkan.</p>' : ''),
      actions:[{label:'Batal'}].concat(it.status !== 'archived' ? [{label:'Arsipkan saja', onClick:function(){ setTimeout(function(){ archive(it, after); }, 0); }}] : [])
        .concat([{label:'Hapus ' + named(it, 28), kind:'danger', onClick:function(){
          db.items = db.items.filter(function(x){ return x !== it; }); save(); A.toast(noun(it) + ' dihapus.'); after && after(); }}])});
  }

  /* ---------- FORM ---------- */
  var W = null, dirty = false, lang = 'id', tried = false, slugTouched = false, demoFailSave = false, demoFailUpload = false;
  var TB = [
    [['undo','undo','Urungkan','Ctrl+Z'], ['redo','redo','Ulangi','Ctrl+Y']],
    [['p','para','Paragraf'], ['h2','heading','Subjudul']],
    [['bold','bold','Tebal','Ctrl+B'], ['italic','italic','Miring','Ctrl+I']],
    [['ul','ul','Daftar berpoin'], ['ol','ol','Daftar bernomor'], ['blockquote','quote','Kutipan']],
    [['link','link','Tautan','Ctrl+K'], ['img','image','Gambar']]
  ];
  var TOOLBAR = TB.map(function(g){ return '<span class="eb-group">' + g.map(function(t){
    var tip = t[2] + (t[3] ? ' (' + t[3] + ')' : '');
    return '<button type="button" class="eb" data-cmd="' + t[0] + '" data-tt="' + tip + '" aria-label="' + tip + '"' + (/^(bold|italic|ul|ol)$/.test(t[0]) ? ' aria-pressed="false"' : '') + '>' + UI.icon(t[1], 'ic') + '</button>'; }).join('') + '</span>'; }).join('<span class="eb-sep"></span>');
  function blank(){
    return {id:'b' + Date.now(), slug:'', kind:'berita', cat:'', label:'', date:new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), cover:{src:'', credit:''},
      title:{id:'', en:''}, excerpt:{id:'', en:''}, alt:{id:'', en:''}, body:{id:'', en:''}, status:'draft', access:'public', pending:false, updatedAt:null, isNew:true};
  }
  function form(id, keepWorking){
    var it = id === 'baru' ? null : find(id);
    var sameNew = !!(W && W.isNew && W.id === id);
    if (id !== 'baru' && !it && !sameNew){ return notFound(); }
    if (!(keepWorking && W && W.id === id) && !sameNew){
      W = it ? JSON.parse(JSON.stringify(it)) : blank();
      dirty = false; tried = false; lang = 'id'; slugTouched = !!(it && it.slug);
    }
    A.setCrumbs(['Publikasi', 'Berita & Artikel', W.isNew ? (noun(W) + ' baru') : short(titleOf(W), 50)]);
    document.title = (W.isNew ? noun(W) + ' baru' : short(titleOf(W), 50)) + ' \u00b7 PECI Admin';
    renderForm();
  }
  function notFound(){
    A.setCrumbs(['Publikasi', 'Berita & Artikel']);
    A.main.innerHTML = '<div class="page"><h1 class="page-title" tabindex="-1">Berita tidak ditemukan</h1><section class="empty"><h2>Berita ini mungkin sudah dihapus</h2>' +
      '<p>Tautan yang Anda buka tidak cocok dengan berita mana pun.</p><a class="btn btn-primary" href="#/berita">Ke daftar Berita & Artikel</a></section></div>';
  }
  function fieldErr(key){ return '<p class="field-err" id="err-' + key + '" hidden></p>'; }
  function langPane(l){
    var L = l === 'id' ? 'Indonesia' : 'English';
    return '<div class="lang-pane" id="pane-' + l + '" role="tabpanel" aria-labelledby="tab-' + l + '"' + (lang === l ? '' : ' hidden') + '>' +
      '<div class="field"><label for="f-title-' + l + '">Judul <span class="req">(' + L + ')</span></label>' +
      '<input id="f-title-' + l + '" class="input input-lg" data-k="title" data-l="' + l + '" value="' + esc(W.title[l]) + '" aria-describedby="err-title-' + l + '">' + fieldErr('title-' + l) + '</div>' +
      '<div class="field"><label for="f-excerpt-' + l + '">Ringkasan</label><p class="hint" id="h-ex-' + l + '">Tampil di kartu berita dan di bawah judul. Maksimal 200 karakter.</p>' +
      '<textarea id="f-excerpt-' + l + '" class="input" rows="3" maxlength="200" data-k="excerpt" data-l="' + l + '" aria-describedby="h-ex-' + l + ' err-excerpt-' + l + '">' + esc(W.excerpt[l]) + '</textarea>' +
      '<p class="counter" id="c-ex-' + l + '">' + (W.excerpt[l] || '').length + ' / 200</p>' + fieldErr('excerpt-' + l) + '</div>' +
      '<div class="field"><label for="f-alt-' + l + '">Teks alt foto sampul</label><p class="hint" id="h-alt-' + l + '">Jelaskan isi foto untuk pembaca layar, satu kalimat.</p>' +
      '<input id="f-alt-' + l + '" class="input" data-k="alt" data-l="' + l + '" value="' + esc(W.alt[l]) + '" aria-describedby="h-alt-' + l + ' err-alt-' + l + '">' + fieldErr('alt-' + l) + '</div>' +
      '<div class="field"><span class="label" id="lbl-body-' + l + '">Isi</span>' +
      '<div class="editor-bar" role="toolbar" aria-label="Format isi ' + L + '" data-l="' + l + '">' + TOOLBAR + '</div>' +
      '<div class="editor" id="f-body-' + l + '" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="lbl-body-' + l + '" aria-describedby="err-body-' + l + '" data-k="body" data-l="' + l + '">' + fixBody(W.body[l]) + '</div>' +
      fieldErr('body-' + l) + '</div></div>';
  }
  function renderForm(){
    var live = W.status === 'published', arch = W.status === 'archived';
    var c = cat(W.cat);
    var h = '<div class="page page-wide"><a class="back" href="#/berita"><svg class="ic ic-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Berita & Artikel</a>' +
      '<div class="form-grid"><div class="form-main">' +
      '<h1 class="page-title" tabindex="-1" id="f-h1">' + esc(W.isNew && !W.title.id ? noun(W) + ' baru' : titleOf(W)) + '</h1>' +
      (arch ? '<p class="note-arch">' + noun(W) + ' ini diarsipkan dan tidak tayang. Pulihkan ke Draft untuk menyuntingnya.</p>' : '') +
      '<fieldset class="form-body"' + (arch ? ' disabled' : '') + '>' +
      /* cover (language-neutral) */
      '<div class="field"><span class="label" id="lbl-cover">Foto sampul</span><div class="cover' + (W.cover.src ? ' has' : '') + '" id="cover">' +
      (W.cover.src ? '<img src="' + esc(src(W.cover.src)) + '" alt="">' : '<p>JPG, PNG, WebP, atau AVIF, maksimal 15 MB. Rasio 2:1 paling pas.</p>') +
      '<div class="cover-actions"><label class="btn btn-sm" for="f-cover">' + (W.cover.src ? 'Ganti foto' : 'Pilih foto') + '</label>' +
      '<input id="f-cover" class="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-labelledby="lbl-cover" aria-describedby="err-cover">' +
      (W.cover.src ? '<button type="button" class="link-btn" id="cover-rm">Hapus foto</button>' : '') + '</div></div>' + fieldErr('cover') +
      '<label class="sub-label" for="f-credit">Kredit foto</label><input id="f-credit" class="input" data-k="credit" placeholder="Tim PECI / WWF-Indonesia" value="' + esc(W.cover.credit) + '"></div>' +
      /* language tabs */
      '<div class="lang-tabs"><div role="tablist" aria-label="Bahasa konten">' +
      ['id', 'en'].map(function(l){
        var n = missing(W, l).length;
        return '<button type="button" role="tab" id="tab-' + l + '" aria-controls="pane-' + l + '" aria-selected="' + (lang === l) + '" tabindex="' + (lang === l ? 0 : -1) + '" class="ltab">' +
          (l === 'id' ? 'Indonesia' : 'English') + '<span class="ltab-n' + (n ? ' has' : '') + '">' + (n ? n + ' field kosong' : 'Lengkap') + '</span></button>';
      }).join('') + '</div><button type="button" class="btn btn-sm" id="f-compare">' + UI.icon('compare') + 'Bandingkan</button></div>' +
      langPane('id') + langPane('en') + '</fieldset></div>';

    /* status panel (sticky, 320px) */
    function prop(ic, label, forId, ctl, extra){
      return '<div class="pr"><' + (forId ? 'label for="' + forId + '"' : 'span') + ' class="pr-k">' + UI.icon(ic) + label + '</' + (forId ? 'label' : 'span') + '><div class="pr-v">' + ctl + '</div>' + (extra || '') + '</div>';
    }
    h += '<aside class="status-panel" aria-label="Status dan pengaturan">' +
      '<div class="sp-sec sp-head2">' + UI.statusBadge(W.status) +
      '<p class="sp-v">' + (live ? 'Tayang di halaman News & Article.' : arch ? 'Tidak tayang.' : 'Belum tayang.') + '</p>' +
      (W.pending || (live && dirty) ? '<p class="sp-note">Perubahan belum tayang. Klik Publish ulang untuk menayangkannya.</p>' : '') +
      '<div class="sp-actions">' + (arch ?
        '<button type="button" class="btn btn-primary" id="a-restore">' + UI.icon('restore') + 'Pulihkan ke Draft</button>' :
        (canPub() ? '<button type="button" class="btn btn-primary" id="a-publish">' + UI.icon('send') + (live ? 'Publish ulang' : 'Publish') + '</button>' : '<p class="sp-note nopub">' + PECI_UI.icon('lock') + '<span>Role Anda hanya bisa menyimpan draft. Minta rekan dengan izin Publish untuk menayangkan.</span></p>') +
        '<button type="button" class="btn" id="a-save" data-tt="Ctrl+S">' + UI.icon('save') + (live ? 'Simpan' : 'Simpan draft') + '</button>' +
        '<button type="button" class="btn" id="a-preview">' + UI.icon('eye') + 'Preview</button>') + '</div>' +
      '<div class="sp-msg" id="sp-msg" role="alert" hidden></div></div>' +
      '<fieldset class="sp-sec sp-props"' + (arch ? ' disabled' : '') + '><legend class="sr-only">Pengaturan</legend>' +
      prop('doc', 'Jenis', '', '<div class="seg" role="radiogroup" aria-label="Jenis">' + ['berita', 'artikel'].map(function(k){
        return '<label class="seg-i" data-tt="' + (k === 'berita' ? 'Kabar kegiatan, tanggal penting' : 'Cerita yang tahan lama') + '"><input type="radio" name="f-kind" value="' + k + '"' + (W.kind === k ? ' checked' : '') + '><span>' + (k === 'berita' ? 'Berita' : 'Artikel') + '</span></label>'; }).join('') + '</div>') +
      prop('folder', 'Kategori', 'f-cat', '<select id="f-cat" class="pr-in" aria-describedby="err-cat"><option value="">Pilih kategori</option>' +
        TAX.cats().map(function(x){ return '<option value="' + x.id + '"' + (W.cat === x.id ? ' selected' : '') + '>' + esc(x.name.id) + '</option>'; }).join('') + '</select>', fieldErr('cat')) +
      prop('tag', 'Label', 'f-label', '<select id="f-label" class="pr-in"' + (c ? '' : ' disabled') + '><option value="">' + (c ? 'Tanpa label' : '\u2013') + '</option>' + (c ? c.labels.map(function(l){
        return '<option value="' + l.id + '"' + (W.label === l.id ? ' selected' : '') + '>' + esc(l.name.id) + '</option>'; }).join('') : '') + '</select>') +
      prop('cal', 'Tanggal terbit', 'f-date', '<input id="f-date" class="pr-in" type="date" value="' + esc(W.date) + '" aria-describedby="err-date">', fieldErr('date')) +
      prop('link', 'Slug', 'f-slug', '<input id="f-slug" class="pr-in" value="' + esc(W.slug) + '" placeholder="Otomatis dari judul" spellcheck="false" title="Alamat: baca?id=' + esc(W.slug) + '">',
        live ? '<p class="hint pr-hint">Mengubah slug berita yang tayang memutus tautan lama.</p>' : '') +
      prop('globe', 'Akses', '', '<span class="pr-txt" data-tt="Selalu untuk semua pengunjung">Public</span>') +
      prop('clock', 'Diubah', '', '<span class="pr-txt">' + (W.isNew ? 'Belum disimpan' : esc(UI.byOf(W)) + ' \u00b7 ' + UI.when(W.updatedAt)) + '</span>') +
      '</fieldset>' +
      (W.isNew ? '' : '<div class="sp-more">' + (arch || !canPub() ? '' : '<button type="button" class="link-btn" id="a-archive">' + UI.icon('archive') + 'Arsipkan</button>') +
        (canPub() || W.status !== 'published' ? '<button type="button" class="link-btn" id="a-delete">' + UI.icon('trash') + 'Hapus</button>' : '') + '</div>') +
      '<div class="rk-demo sp-demo"><span class="tag-demo">Demo</span><label><input type="checkbox" id="d-save"' + (demoFailSave ? ' checked' : '') + '> Gagal simpan</label>' +
      '<label><input type="checkbox" id="d-upload"' + (demoFailUpload ? ' checked' : '') + '> Gagal upload</label></div></aside></div></div>';
    A.main.innerHTML = h;
    bindForm();
    if (tried) validate(false);
  }

  function markDirty(){
    if (!dirty){ dirty = true; var live = W.status === 'published'; if (live) refreshPanelNote(); }
  }
  function refreshPanelNote(){
    var sec = A.main.querySelector('.status-panel .sp-sec');
    if (sec && !sec.querySelector('.sp-note')) sec.insertAdjacentHTML('beforeend', '<p class="sp-note">Perubahan belum tayang. Klik Publish ulang untuk menayangkannya.</p>');
  }
  function refreshTabs(){
    ['id', 'en'].forEach(function(l){
      var n = missing(W, l).length, el = A.main.querySelector('#tab-' + l + ' .ltab-n');
      if (el){ el.textContent = n ? n + ' field kosong' : 'Lengkap'; el.classList.toggle('has', !!n); }
    });
  }
  function bindForm(){
    var m = A.main;
    function $(s){ return m.querySelector(s); }
    m.querySelectorAll('[data-k]').forEach(function(el){
      var ev = el.isContentEditable ? 'input' : 'input';
      el.addEventListener(ev, function(){
        var k = el.dataset.k, l = el.dataset.l;
        if (k === 'credit') W.cover.credit = el.value;
        else if (k === 'body') W.body[l] = el.innerHTML;
        else W[k][l] = el.value;
        if (k === 'excerpt'){ $('#c-ex-' + l).textContent = el.value.length + ' / 200'; }
        if (k === 'title' && l === 'id'){
          $('#f-h1').textContent = el.value.trim() || noun(W) + ' baru';
          if (!slugTouched){ W.slug = slugify(el.value); $('#f-slug').value = W.slug; }
        }
        markDirty(); refreshTabs(); if (tried) validate(false);
      });
    });
    /* language tabs: arrow keys move between tabs */
    var tabs = [ $('#tab-id'), $('#tab-en') ];
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ switchLang(i === 0 ? 'id' : 'en'); });
      t.addEventListener('keydown', function(e){
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); var n = tabs[1 - i]; n.focus(); switchLang(i === 0 ? 'en' : 'id'); }
      });
    });
    $('#f-compare').addEventListener('click', compare);
    /* editor toolbar */
    m.querySelectorAll('.editor-bar').forEach(function(bar){
      var ed = $('#f-body-' + bar.dataset.l);
      bar.addEventListener('mousedown', function(e){ if (e.target.closest('.eb')) e.preventDefault(); });
      bar.addEventListener('click', function(e){
        var b = e.target.closest('.eb'); if (!b) return;
        var cmd = b.dataset.cmd;
        if (document.activeElement !== ed && !ed.contains(window.getSelection().anchorNode)){ ed.focus(); placeCaretEnd(ed); }
        if (cmd === 'link') return insertLink(ed);
        if (cmd === 'img') return insertImage(ed);
        var map = {bold:'bold', italic:'italic', ul:'insertUnorderedList', ol:'insertOrderedList', undo:'undo', redo:'redo'};
        if (map[cmd]) document.execCommand(map[cmd], false, null);
        else document.execCommand('formatBlock', false, cmd);
        ed.dispatchEvent(new Event('input')); syncToolbar();
      });
      ed.addEventListener('keydown', function(e){
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); insertLink(ed); }
      });
      ed.addEventListener('keyup', syncToolbar); ed.addEventListener('mouseup', syncToolbar);
    });
    /* cover */
    $('#f-cover') && $('#f-cover').addEventListener('change', function(e){
      var f = e.target.files[0]; if (!f) return;
      var err = $('#err-cover');
      if (demoFailUpload){ showErr(err, 'Foto belum terunggah karena koneksi terputus. Pilih foto lagi.'); return; }
      if (f.size > 15 * 1024 * 1024){ showErr(err, 'Foto ' + (f.size / 1048576).toFixed(1) + ' MB, lebih dari batas 15 MB. Perkecil ukurannya lalu pilih lagi.'); return; }
      if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)){ showErr(err, 'Format belum didukung. Gunakan JPG, PNG, WebP, atau AVIF.'); return; }
      W.cover.src = URL.createObjectURL(f); markDirty(); renderForm(); A.toast('Foto sampul diunggah.');
    });
    $('#cover-rm') && $('#cover-rm').addEventListener('click', function(){ W.cover.src = ''; markDirty(); renderForm(); });
    /* metadata */
    m.querySelectorAll('input[name="f-kind"]').forEach(function(r){ r.addEventListener('change', function(){ W.kind = r.value; markDirty(); renderForm(); m.querySelector('input[name="f-kind"]:checked').focus(); }); });
    $('#f-cat').addEventListener('change', function(e){
      var had = W.label; W.cat = e.target.value; W.label = ''; markDirty(); renderForm(); $('#f-cat').focus();
      if (had) A.toast('Label dikosongkan karena kategori diganti.');
    });
    $('#f-label').addEventListener('change', function(e){ W.label = e.target.value; markDirty(); });
    $('#f-date').addEventListener('input', function(e){ W.date = e.target.value; markDirty(); if (tried) validate(false); });
    $('#f-slug').addEventListener('input', function(e){ slugTouched = true; W.slug = slugify(e.target.value) || e.target.value; markDirty(); });
    $('#f-slug').addEventListener('blur', function(e){ e.target.value = W.slug = slugify(e.target.value); });
    /* actions */
    $('#a-save') && $('#a-save').addEventListener('click', function(){ saveDraft(); });
    $('#a-preview') && $('#a-preview').addEventListener('click', function(){ location.hash = '#/berita/' + encodeURIComponent(W.id) + '/preview'; });
    $('#a-publish') && $('#a-publish').addEventListener('click', publish);
    $('#a-restore') && $('#a-restore').addEventListener('click', function(){ var it = find(W.id); restore(it, function(){ form(W.id); }); });
    $('#a-archive') && $('#a-archive').addEventListener('click', function(){ var it = find(W.id); archive(it, function(){ dirty = false; form(W.id); }); });
    $('#a-delete') && $('#a-delete').addEventListener('click', function(){ var it = find(W.id); remove(it, function(){ dirty = false; W = null; location.hash = '#/berita'; }); });
    $('#d-save').addEventListener('change', function(e){ demoFailSave = e.target.checked; });
    $('#d-upload').addEventListener('change', function(e){ demoFailUpload = e.target.checked; });
  }
  function syncToolbar(){
    var map = {bold:'bold', italic:'italic', ul:'insertUnorderedList', ol:'insertOrderedList'};
    A.main.querySelectorAll('.eb[aria-pressed]').forEach(function(b){
      var on = false; try { on = document.queryCommandState(map[b.dataset.cmd]); } catch (e){}
      b.setAttribute('aria-pressed', String(!!on));
    });
  }
  function placeCaretEnd(el){ var r = document.createRange(); r.selectNodeContents(el); r.collapse(false); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
  function showErr(el, msg){ el.textContent = msg; el.hidden = false; }
  function switchLang(l){
    lang = l;
    ['id', 'en'].forEach(function(x){
      var t = A.main.querySelector('#tab-' + x); t.setAttribute('aria-selected', String(x === l)); t.tabIndex = x === l ? 0 : -1;
      A.main.querySelector('#pane-' + x).hidden = x !== l;
    });
  }
  function insertLink(ed){
    var sel = window.getSelection(), range = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    var text = range ? range.toString() : '';
    UI.modal({title:'Sisipkan tautan', body:'<div class="field"><label for="m-url">Alamat tautan</label><input id="m-url" class="input" type="url" placeholder="https://wwf.id">' +
      '<p class="field-err" id="m-url-err" hidden></p></div>' + (text ? '' : '<div class="field"><label for="m-txt">Teks tautan</label><input id="m-txt" class="input"></div>'),
      actions:[{label:'Batal'}, {label:'Sisipkan tautan', kind:'primary', onClick:function(w){
        var u = w.querySelector('#m-url').value.trim(), t = text || (w.querySelector('#m-txt') || {}).value;
        if (!/^(https?:\/\/|mailto:)/.test(u)){ showErr(w.querySelector('#m-url-err'), 'Awali alamat dengan https://'); return true; }
        if (!t){ t = u; }
        ed.focus(); if (range){ sel.removeAllRanges(); sel.addRange(range); }
        if (text) document.execCommand('createLink', false, u);
        else document.execCommand('insertHTML', false, '<a href="' + esc(u) + '">' + esc(t) + '</a>');
        ed.dispatchEvent(new Event('input'));
      }}]});
  }
  function insertImage(ed){
    var sel = window.getSelection(), range = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null, url = '';
    var w = UI.modal({title:'Sisipkan gambar', body:'<div class="field"><label for="m-file">Gambar</label><input id="m-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif"><p class="field-err" id="m-file-err" hidden></p></div>' +
      '<div class="field"><label for="m-alt">Teks alt</label><input id="m-alt" class="input"></div>' +
      '<div class="field"><label for="m-cap">Keterangan <span class="opt">opsional</span></label><input id="m-cap" class="input"></div>' +
      '<div class="field"><label for="m-cr">Kredit foto</label><input id="m-cr" class="input" placeholder="Tim PECI / WWF-Indonesia"></div>',
      actions:[{label:'Batal'}, {label:'Sisipkan gambar', kind:'primary', onClick:function(w){
        var err = w.querySelector('#m-file-err'), alt = w.querySelector('#m-alt').value.trim();
        if (!url){ showErr(err, 'Pilih gambar dulu.'); return true; }
        if (!alt){ showErr(err, 'Isi teks alt supaya gambar bisa dipahami pembaca layar.'); return true; }
        var cap = w.querySelector('#m-cap').value.trim(), cr = w.querySelector('#m-cr').value.trim();
        ed.focus(); if (range){ sel.removeAllRanges(); sel.addRange(range); }
        document.execCommand('insertHTML', false, '<figure><img src="' + url + '" alt="' + esc(alt) + '"><figcaption>' + esc(cap) + (cr ? ' <span>\u00a9 ' + esc(cr) + '</span>' : '') + '</figcaption></figure><p><br></p>');
        ed.dispatchEvent(new Event('input'));
      }}]});
    w.querySelector('#m-file').addEventListener('change', function(e){
      var f = e.target.files[0], err = w.querySelector('#m-file-err'); err.hidden = true;
      if (!f) return;
      if (demoFailUpload){ showErr(err, 'Gambar belum terunggah karena koneksi terputus. Pilih lagi.'); return; }
      if (f.size > 15 * 1024 * 1024){ showErr(err, 'Gambar lebih dari 15 MB. Perkecil ukurannya lalu pilih lagi.'); return; }
      if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)){ showErr(err,'Gunakan JPEG, PNG, WebP, atau AVIF.');return; }
      url = URL.createObjectURL(f);
    });
  }
  function compare(){
    function col(l){
      var e = function(v){ return v && String(v).trim() ? v : '<span class="cmp-empty">Belum diisi</span>'; };
      return '<div class="cmp-col"><h3>' + (l === 'id' ? 'Indonesia' : 'English') + '</h3>' +
        '<p class="cmp-k">Judul</p><p class="cmp-title">' + e(esc(W.title[l])) + '</p><p class="cmp-k">Ringkasan</p><p>' + e(esc(W.excerpt[l])) + '</p>' +
        '<p class="cmp-k">Teks alt foto sampul</p><p>' + e(esc(W.alt[l])) + '</p><p class="cmp-k">Isi</p><div class="cmp-body">' + (plain(W.body[l]) ? fixBody(W.body[l]) : e('')) + '</div></div>';
    }
    var w = UI.modal({title:'Bandingkan Indonesia dan English', body:'<div class="cmp">' + col('id') + col('en') + '</div>', actions:[{label:'Tutup'}]});
    w.querySelector('.modal').classList.add('modal-wide');
  }

  function validate(focusFirst){
    var errs = [], m = A.main;
    function flag(key, msg, lng){
      var el = m.querySelector('#err-' + key); if (!el) return;
      if (msg){ el.textContent = msg; el.hidden = false; errs.push({key:key, msg:msg, lang:lng}); }
      else el.hidden = true;
      var input = m.querySelector('#f-' + key); if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    flag('cover', W.cover.src ? '' : 'Pilih foto sampul.');
    flag('cat', W.cat ? '' : 'Pilih kategori.');
    flag('date', W.date ? '' : 'Isi tanggal terbit.');
    ['id', 'en'].forEach(function(l){
      var miss = missing(W, l).map(function(f){ return f[0]; });
      LANG_FIELDS.forEach(function(f){ flag(f[0] + '-' + l, miss.indexOf(f[0]) > -1 ? f[1] + ' ' + (l === 'id' ? 'Indonesia' : 'English') + ' belum diisi.' : '', l); });
    });
    return errs;
  }
  function panelMsg(html, kind){
    var b = A.main.querySelector('#sp-msg'); b.className = 'sp-msg ' + (kind || 'err'); b.innerHTML = html; b.hidden = !html;
  }
  function commit(status){
    var it = find(W.id), copy = JSON.parse(JSON.stringify(W));
    delete copy.isNew; copy.status = status; copy.sample = false; copy.updatedAt = Date.now();
    if (!copy.slug) copy.slug = slugify(copy.title.id) || copy.id;
    if (it) db.items[db.items.indexOf(it)] = copy; else db.items.unshift(copy);
    save(); W = JSON.parse(JSON.stringify(copy)); dirty = false;
    return copy;
  }
  function saveDraft(){
    if (demoFailSave){ panelMsg('<p>' + (W.status === 'published' ? 'Perubahan' : 'Draft') + ' belum tersimpan karena koneksi terputus. Isian Anda masih ada di layar. Coba simpan lagi.</p>'); return false; }
    var wasNew = W.isNew, live = W.status === 'published';
    if (live){ W.pending = true; }
    commit(live ? 'published' : 'draft');
    A.toast(live ? 'Perubahan disimpan. Belum tayang sampai Publish ulang.' : 'Draft disimpan.');
    if (wasNew){ history.replaceState(null, '', '#/berita/' + encodeURIComponent(W.id)); A.syncHash(); }
    form(W.id);
    return true;
  }
  function publish(){
    tried = true;
    var errs = validate(true);
    if (errs.length){
      var idErr = errs.filter(function(e){ return e.lang !== 'en'; }), enErr = errs.filter(function(e){ return e.lang === 'en'; });
      var html = '<p><strong>Belum bisa dipublikasi.</strong></p><ul>';
      if (idErr.length) html += '<li>' + idErr.map(function(e){ return e.msg.replace(/\.$/, ''); }).join(', ') + '.</li>';
      if (enErr.length) html += '<li>English belum lengkap: ' + enErr.map(function(e){ return LANG_FIELDS.filter(function(f){ return e.key.indexOf(f[0]) === 0; })[0][1]; }).join(', ') + '. <button type="button" class="link-btn" id="go-en">Buka tab English</button></li>';
      panelMsg(html + '</ul>');
      var g = A.main.querySelector('#go-en'); if (g) g.addEventListener('click', function(){ switchLang('en'); A.main.querySelector('#f-' + enErr[0].key).focus(); });
      var first = idErr[0] || enErr[0];
      if (first.lang) switchLang(first.lang);
      var el = first.key === 'cover' ? A.main.querySelector('#f-cover + .link-btn, label[for="f-cover"]') : A.main.querySelector('#f-' + first.key);
      if (el) el.focus();
      return;
    }
    var live = W.status === 'published';
    UI.modal({title:(live ? 'Publish ulang ' : 'Publish ') + named(W) + '?',
      body:'<p>' + (live ? 'Perubahan ' + noun(W).toLowerCase() + ' ini akan menggantikan versi yang sedang tayang' : noun(W) + ' ini akan tayang') +
        ' di halaman News & Article untuk semua pengunjung, dalam bahasa Indonesia dan English.</p>',
      actions:[{label:'Batal'}, {label:live ? 'Publish ulang' : 'Publish', kind:'primary', onClick:function(){
        if (demoFailSave){ setTimeout(function(){ panelMsg('<p>' + noun(W) + ' belum terpublikasi karena koneksi terputus. Isian Anda masih ada di layar. Coba lagi.</p>'); }, 0); return; }
        var wasNew = W.isNew; W.pending = false; W.publishedAt=Date.now(); commit('published'); tried = false;
        A.toast(noun(W) + (live ? ' dipublikasi ulang.' : ' dipublikasi.'));
        if (wasNew){ history.replaceState(null, '', '#/berita/' + encodeURIComponent(W.id)); A.syncHash(); }
        form(W.id);
      }}]});
  }

  /* ---------- PREVIEW ---------- */
  var pvLang = 'id';
  function preview(id){
    var it = W && W.id === id ? W : find(id);
    if (!it) return notFound();
    A.setCrumbs(['Publikasi', 'Berita & Artikel', short(titleOf(it), 40), 'Preview']);
    document.title = 'Preview \u00b7 ' + short(titleOf(it), 40) + ' \u00b7 PECI Admin';
    var l = pvLang, c = cat(it.cat), en = l === 'en';
    var cname = c ? c.name[l] || c.name.id : '';
    var h = '<div class="pv">' +
      '<div class="pv-bar" role="region" aria-label="Kontrol preview"><strong>Preview, belum tayang</strong>' +
      '<span class="pv-sub">' + (it.status === 'published' && !(W && W.id === id && (dirty || W.pending)) ? 'Sama dengan versi yang tayang.' : 'Menampilkan isian terakhir di form.') + '</span>' +
      '<div class="pv-seg" role="group" aria-label="Bahasa preview">' + ['id', 'en'].map(function(x){
        return '<button type="button" data-pl="' + x + '" aria-pressed="' + (l === x) + '">' + (x === 'id' ? 'Indonesia' : 'English') + '</button>'; }).join('') + '</div>' +
      '<a class="btn btn-sm" href="#/berita/' + encodeURIComponent(it.id) + '">' + UI.icon('back') + 'Kembali ke form</a></div>' +
      '<article class="pv-page" lang="' + l + '">';
    if (!it.title[l] && !plain(it.body[l])){
      h += '<div class="empty"><h2>' + (en ? 'Versi English belum diisi' : 'Versi Indonesia belum diisi') + '</h2><p>Isi judul dan isi di tab ' + (en ? 'English' : 'Indonesia') + ' untuk melihat preview-nya.</p>' +
        '<a class="btn" href="#/berita/' + encodeURIComponent(it.id) + '">Kembali ke form</a></div>';
    } else {
      h += '<p class="pv-crumbs">' + (en ? 'Home / News & Article' : 'Beranda / Berita & Artikel') + '</p>' +
        '<h1 class="pv-title">' + esc(it.title[l] || it.title.id) + '</h1>' +
        '<p class="pv-dateline"><span class="pv-kind">' + (it.kind === 'artikel' ? (en ? 'Article' : 'Artikel') : (en ? 'News' : 'Berita')) + '</span>' + fmtDate(it.date) +
        (cname ? ' \u00b7 ' + esc(cname) : '') + (it.label ? ' \u00b7 ' + esc(labelName(it.cat, it.label)) : '') + '</p>' +
        (it.cover.src ? '<figure class="pv-cover"><img src="' + esc(src(it.cover.src)) + '" alt="' + esc(it.alt[l]) + '"><figcaption>' + (it.cover.credit ? '\u00a9 ' + esc(it.cover.credit) : '') + '</figcaption></figure>' : '') +
        '<div class="pv-body">' + (it.excerpt[l] ? '<p class="pv-lead">' + esc(it.excerpt[l]) + '</p>' : '') + fixBody(it.body[l]) + '</div>';
    }
    A.main.innerHTML = h + '</article></div>';
    A.main.querySelectorAll('[data-pl]').forEach(function(b){ b.addEventListener('click', function(){ pvLang = b.dataset.pl; preview(id); A.main.querySelector('[data-pl="' + pvLang + '"]').focus(); }); });
  }

  /* ---------- KATEGORI & LABEL (side panel) ---------- */
  function openCats(){ TAX.open(A, function(){ if (location.hash === '#/berita') renderList('#bl-cats'); }); }
  TAX.register({noun:'berita',
    count:function(cid, lid){ if (!db) load(); return db.items.filter(function(i){ return i.cat === cid && (lid == null || i.label === lid); }).length; },
    move:function(cid, lid, toC, toL){ if (!db) load(); db.items.forEach(function(i){ if (i.cat === cid && (lid == null || i.label === lid)){ i.cat = toC; i.label = toL; touch(i); } }); save(); }});

  /* ---------- router entry + unsaved-changes guard ---------- */
  function render(sub, helpers){
    A = helpers; load();
    var parts = sub ? sub.split('/') : [];
    if (!parts.length) return list();
    if (parts[0] === 'hero' && parts.length === 1){
      if (!canPub()){ A.setCrumbs(['Publikasi', 'Berita & Artikel', 'Hero halaman']); A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Hero News & Article perlu izin Publish</h1><p>Perubahan hero langsung tayang saat disimpan. Minta Super Admin menambah izin Publish untuk Berita & Artikel.</p><a class="btn" href="#/berita">Kembali ke Berita & Artikel</a></section></div>'; return; }
      return PECI_HERO.render(A, {crumbs:['Publikasi', 'Berita & Artikel', 'Hero halaman'], back:'#/berita', backLabel:'Berita & Artikel', page:'News & Article', sub:true, button:null, hero:hero(),
        onSave:function(h){ localStorage.setItem(HKEY, JSON.stringify({title:h.title, sub:h.sub, intro:h.intro, slides:h.slides, by:'Superadmin', updatedAt:Date.now(), sample:false}));
          if (window.PECI_LOG) PECI_LOG.add({action:'Mengubah', module:'Berita & Artikel', target:'Hero halaman News & Article', changes:[], result:'Berhasil'}); }});
    }
    var id = decodeURIComponent(parts[0]);
    if (parts[1] === 'preview') return preview(id);
    if (parts.length > 1) return notFound();
    var back = W && W.id === id && dirty;   /* returning from preview keeps unsaved edits */
    form(id, back);
  }
  var guard = {
    dirty: function(){ return location.hash === '#/berita/hero' ? PECI_HERO.guard.dirty() : !!(W && dirty); },
    allows: function(target){ return W && (target === '#/berita/' + encodeURIComponent(W.id) + '/preview' || target === '#/berita/' + encodeURIComponent(W.id)); },
    ask: function(proceed){
      if (location.hash === '#/berita/hero') return PECI_HERO.guard.ask(proceed);
      UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pada \u201c' + esc(short(titleOf(W), 60)) + '\u201d belum disimpan dan akan hilang.</p>',
        actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tinggalkan', onClick:function(){ dirty = false; W = null; proceed(); }}]});
    }
  };
  /* keyboard shortcuts: / search, N new (list); Ctrl/Cmd+S save (form) */
  document.addEventListener('keydown', function(e){
    if (!/^#\/berita/.test(location.hash) || document.getElementById('ui-modal') || document.getElementById('ui-panel')) return;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){
      var s = document.getElementById('a-save'); if (s){ e.preventDefault(); s.click(); } return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/' && document.getElementById('bl-q')){ e.preventDefault(); document.getElementById('bl-q').focus(); }
    else if ((e.key === 'n' || e.key === 'N') && document.getElementById('bl-q')){ e.preventDefault(); location.hash = '#/berita/baru'; }
  });
  window.addEventListener('beforeunload', function(e){ if (guard.dirty()){ e.preventDefault(); e.returnValue = ''; } });
  return {render:render, guard:guard};
})();
