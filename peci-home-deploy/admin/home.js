/* Halaman Home (layout A, kanvas 3 kolom): outline kiri, preview halaman di tengah, editor section kanan.
   Klik section di outline atau di preview untuk memilih. Field yang difokus menyorot elemennya di preview, dan sebaliknya.
   Diisi di sini: Hero (4 slide), Kabar terbaru (pilih berita), Tentang PECI, kartu Topik.
   Dikunci (dari modul lain): Capaian (Angka Kunci, Layer Peta, Mitra & Footer).
   Seed = teks website saat ini (index.html). Teks EN masih draf. Simpan = langsung tayang. */
window.PECI_HOME = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-home-v2', FEAT = 'home', MOD = 'Home', NEWS_N = 4;
  var LIM = {title:60, lead:140, btn:40, ph:110, p1:320, p2:400, card:60, alt:120};
  var A, db, W, sec = 'hero', sel = 0, card = 0, lang = 'id', state = 'normal', demoFail = false, dirty = false, err = '', q = '', restoreNav = null;
  var SECS = [['hero', 'Hero', 'image'], ['kabar', 'Kabar terbaru', 'doc'], ['profil', 'Tentang PECI', 'info'], ['capaian', 'Capaian', 'hash'], ['topik', 'Topik', 'layers']];
  var TOPIC = {wildlife:'Wildlife', habitat:'Habitat', community:'Community', livelihood:'Livelihood'};

  function seed(){
    var t = new Date('2026-12-10T09:00:00').getTime();
    function s(id, img, alt, altEn, fy, ti, tiEn, le, leEn, b1, b1En, b2, b2En, url){
      return {id:id, img:'../assets/' + img, alt:{id:alt, en:altEn}, fy:fy, title:{id:ti, en:tiEn}, lead:{id:le, en:leEn}, donate:{id:b1, en:b1En}, more:{id:b2, en:b2En}, url:url, on:true}; }
    return {at:t, by:'Admin 1',
      hero:[
        s('habitat', 'hero-forest.jpg', 'Hutan berkabut di lanskap Koridor Peusangan', 'Misty forest in the Peusangan Corridor landscape', 40, 'Memulihkan habitat dan koridor gajah', 'Restoring elephant habitat and corridors',
          'Hutan yang utuh memberi gajah pakan dan jalur jelajah, sehingga mereka tidak perlu masuk ke kebun warga.', 'Intact forests give elephants food and roaming routes, so they do not need to enter village gardens.',
          'Dukung pemulihan habitat', 'Support habitat restoration', 'Lihat cara habitat dijaga', 'See how habitat is protected', 'habitat.html#pengelolaan'),
        s('wildlife', 'topic-wildlife.jpg', 'Kawanan gajah sumatera di padang rumput, dilihat dari udara', 'Aerial view of a Sumatran elephant herd on grassland', 55, 'Menjaga gajah sumatera tetap di alam liar', 'Keeping Sumatran elephants in the wild',
          'Setiap gajah di Peusangan punya nama. Kenali mereka dan bantu lindungi kawanannya.', 'Every elephant in Peusangan has a name. Get to know them and help protect the herd.',
          'Dukung perlindungan gajah', 'Support elephant protection', 'Kenali gajah Peusangan', 'Meet the Peusangan elephants', 'wildlife.html#katalog'),
        s('community', 'topic-community.jpg', 'Warga desa berkumpul dalam kegiatan bersama', 'Villagers gathering for a community activity', 50, 'Masyarakat yang siap hidup berdampingan', 'Communities ready to live side by side',
          'Membangun desa yang aman, tangguh, dan mampu berbagi ruang dengan gajah.', 'Building villages that are safe, resilient, and able to share space with elephants.',
          'Dukung masyarakat Peusangan', 'Support Peusangan communities', 'Lihat kegiatan masyarakat', 'See community activities', 'community.html'),
        s('livelihood', 'topic-livelihood.jpg', 'Petani memetik buah kopi di kebun', 'A farmer picking coffee cherries', 50, 'Penghasilan yang tidak merugikan gajah', 'Livelihoods that do not harm elephants',
          'Usaha warga yang selaras dengan konservasi, agar ekonomi dan hutan sama-sama tumbuh.', 'Local businesses in line with conservation, so the economy and the forest grow together.',
          'Dukung usaha ramah gajah', 'Support elephant-friendly business', 'Informasi lebih lanjut', 'Learn more', '#tentang')
      ],
      profil:{img:'../assets/profil-elephant.png', alt:{id:'Induk gajah sumatra bersama anaknya di hutan', en:'A Sumatran elephant mother with her calf in the forest'},
        title:{id:'Mewujudkan koeksistensi manusia dan gajah, agar konservasi dan ekonomi lokal berjalan beriringan.', en:'Realising human-elephant coexistence, so conservation and the local economy move forward together.'},
        p1:{id:'Peusangan Elephant Conservation Initiative (PECI) adalah inisiatif kolaboratif WWF-Indonesia yang berfokus pada pelestarian gajah sumatra dan mitigasi konflik manusia–satwa liar di lanskap Koridor Peusangan, Provinsi Aceh.',
          en:'The Peusangan Elephant Conservation Initiative (PECI) is a collaborative WWF-Indonesia initiative focused on conserving Sumatran elephants and mitigating human-wildlife conflict in the Peusangan Corridor landscape, Aceh Province.'},
        p2:{id:'PECI mendorong koeksistensi manusia dan gajah serta pengurangan risiko bencana. Melalui tata kelola yang inklusif, PECI menghubungkan pemerintah, sektor swasta, masyarakat sipil, dan masyarakat lokal untuk manfaat yang berkelanjutan, berkeadilan, dan tangguh bencana.',
          en:'PECI promotes human-elephant coexistence and disaster risk reduction. Through inclusive governance, PECI connects government, the private sector, civil society, and local communities for benefits that are sustainable, fair, and disaster-resilient.'},
        url:'profil.html'},
      topik:[['wildlife', 'Perlindungan dan pengelolaan satwa liar', 'Wildlife protection and management'], ['habitat', 'Perlindungan dan pengelolaan habitat', 'Habitat protection and management'],
        ['community', 'Penguatan kesejahteraan dan ketahanan masyarakat', 'Strengthening community welfare and resilience'], ['livelihood', 'Pengembangan mata pencaharian ramah satwa liar', 'Developing wildlife-friendly livelihoods']]
        .map(function(x){ return {key:x[0], img:'../assets/topic-' + x[0] + '.jpg', desc:{id:x[1], en:x[2]}}; })};
  }


  var HEADS = {
    kabar:[['label', 'Label', 40, 'Kabar terbaru', 'Latest news'], ['title', 'Judul', 80, 'Cerita dan capaian dari lanskap Peusangan', 'Stories and achievements from the Peusangan landscape'], ['btn', 'Tombol ke semua berita', 30, 'Semua berita', 'All news']],
    profil:[['label', 'Label', 40, 'Tentang PECI', 'About PECI'], ['donate', 'Tombol donasi', 30, 'Donasi', 'Donate'], ['btn', 'Tombol kedua', 30, 'Informasi lebih lanjut', 'Learn more']],
    capaian:[['label', 'Label', 40, 'Capaian', 'Achievements'], ['title', 'Judul', 80, 'Cerita dan capaian dari lanskap Peusangan', 'Stories and achievements from the Peusangan landscape'], ['btn', 'Tombol peta', 30, 'Lihat peta interaktif', 'View interactive map'],
      ['cap', 'Keterangan peta', 300, 'Batas desa dampingan PECI di Koridor Peusangan, Aceh. Pilih kabupaten untuk memperbesar areanya, klik desa untuk detail. Sumber batas desa tertera di detail tiap desa. Kawasan hutan: SIGAP Kemenhut, 2026.', 'Boundaries of PECI partner villages in the Peusangan Corridor, Aceh. Choose a regency to zoom in, click a village for details. Village boundary sources are listed in each village detail. Forest areas: SIGAP Kemenhut, 2026.'], ['mitra', 'Label mitra', 30, 'Didukung oleh', 'Supported by']],
    topik:[['label', 'Label', 40, 'Topik', 'Topics'], ['title', 'Judul', 80, 'Cara kami menjaga Koridor Peusangan', 'How we protect the Peusangan Corridor'], ['btn', 'Tombol kartu', 30, 'Jelajahi topik', 'Explore topic']]};
  var HSEL = {label:'.section-label span:last-child', title:'.section-title', cap:'.peta-caption', mitra:'.mitra .label'};
  var HBTN = {kabar:'#hl-list .btn', profil:'.profil .btn-ghost', capaian:'.peta-open', topik:'.topic-card .panel .btn'};
  function headSeed(){ var o = {}; Object.keys(HEADS).forEach(function(k){ o[k] = {}; HEADS[k].forEach(function(f){ o[k][f[0]] = {id:f[3], en:f[4]}; }); }); return o; }
  function headFields(k){
    return '<h3 class="hm-h3 hc-hh">Teks section</h3>' + HEADS[k].map(function(f){ return field('hd-' + k + '-' + f[0], 'h-' + f[0], f[1], W.heads[k][f[0]], f[2], f[2] > 60); }).join('');
  }
  function asset(p){ return !p || /^(https?:|data:|\.\.\/)/.test(p) ? p : '../' + p; }
  function stories(){
    var b = null; try { b = JSON.parse(localStorage.getItem('peci-admin-berita-v1')); } catch (e){}
    var items = b && b.items ? b.items.map(function(n){ return {id:n.id, kind:n.kind, cat:n.cat, date:n.date, img:n.cover && n.cover.src, title:n.title, excerpt:n.excerpt, status:n.status}; })
      : (window.NEWS || []).map(function(n){ return {id:n.slug, kind:n.kind, cat:n.topic, date:n.date, img:n.img, title:{id:n.title, en:''}, excerpt:{id:n.excerpt, en:''},
        status:{'fpic-desa-koridor':'draft', 'kopi-gayo-ramah-gajah':'draft', 'musrenbang-ramah-gajah':'archived'}[n.slug] || 'published'}; });
    return items.filter(function(n){ return n.status === 'published'; }).sort(function(a, c){ return (c.date || '').localeCompare(a.date || ''); });
  }
  function load(){
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; }
    if (db && db.hero && !db.heads) db.heads = headSeed();
    if (!db || !db.hero){ db = seed(); db.heads = headSeed(); db.news = {ids:stories().slice(0, NEWS_N).map(function(n){ return n.id; }), auto:true}; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (x){} }
  }
  function persist(){ if (demoFail) return false; try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ return false; } }
  function canEdit(){ var l = A.level ? A.level(FEAT) : 'publish'; return l === 'publish'; }   /* halaman langsung tayang: tanpa draft, jadi hanya level Publish yang boleh mengubah */
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function L(o){ return (o && o[lang]) || ''; }

  /* news actually shown: chosen ids that are still published, then (if auto) newest to fill */
  function shownNews(){
    var all = stories(), map = {}; all.forEach(function(n){ map[n.id] = n; });
    var out = W.news.ids.map(function(id){ return map[id] ? {n:map[id], pick:true} : null; }).filter(Boolean);
    if (W.news.auto) all.forEach(function(n){ if (out.length < NEWS_N && !out.some(function(o){ return o.n.id === n.id; })) out.push({n:n, pick:false}); });
    return out.slice(0, NEWS_N);
  }

  /* ---------- validation ---------- */
  function slideMiss(x){ var m = []; if (!x.img) m.push('foto');
    [['title', 'judul'], ['lead', 'teks'], ['donate', 'tombol donasi'], ['more', 'tombol kedua'], ['alt', 'teks alt']].forEach(function(k){ ['id', 'en'].forEach(function(l){ if (!(x[k[0]][l] || '').trim()) m.push(k[1] + ' ' + l.toUpperCase()); }); });
    if (!(x.url || '').trim()) m.push('tautan tombol kedua'); return m; }
  function issues(){
    var out = [];
    W.hero.forEach(function(s, i){ if (s.on && slideMiss(s).length) out.push(['hero', 'Slide ' + (i + 1) + ' belum lengkap: ' + slideMiss(s).join(', ') + '.', i]); });
    W.hero.forEach(function(s, i){ if ([['title', LIM.title], ['lead', LIM.lead], ['donate', LIM.btn], ['more', LIM.btn]].some(function(z){ return s[z[0]].id.length > z[1] || s[z[0]].en.length > z[1]; })) out.push(['hero', 'Slide ' + (i + 1) + ' punya teks yang melebihi batas karakter.', i]); });
    var p = W.profil, pm = []; [['title', 'judul'], ['p1', 'paragraf utama'], ['alt', 'teks alt']].forEach(function(k){ ['id', 'en'].forEach(function(l){ if (!p[k[0]][l].trim()) pm.push(k[1] + ' ' + l.toUpperCase()); }); });
    if (pm.length) out.push(['profil', 'Tentang PECI belum lengkap: ' + pm.join(', ') + '.']);
    if ([['title', LIM.ph], ['p1', LIM.p1], ['p2', LIM.p2]].some(function(z){ return p[z[0]].id.length > z[1] || p[z[0]].en.length > z[1]; })) out.push(['profil', 'Tentang PECI punya teks yang melebihi batas karakter.']);
    W.topik.forEach(function(c, i){ ['id', 'en'].forEach(function(l){ if (!c.desc[l].trim()) out.push(['topik', 'Deskripsi ' + TOPIC[c.key] + ' ' + l.toUpperCase() + ' masih kosong.', i]); }); if (c.desc.id.length > LIM.card || c.desc.en.length > LIM.card) out.push(['topik', 'Deskripsi ' + TOPIC[c.key] + ' melebihi ' + LIM.card + ' karakter.', i]); });
    Object.keys(HEADS).forEach(function(k){ HEADS[k].forEach(function(f){ var v = W.heads[k][f[0]]; ['id', 'en'].forEach(function(l){ if (!(v[l] || '').trim()) out.push([k, f[1] + ' ' + l.toUpperCase() + ' di ' + SECS.filter(function(x){ return x[0] === k; })[0][1] + ' masih kosong.']); }); if (v.id.length > f[2] || v.en.length > f[2]) out.push([k, f[1] + ' di ' + SECS.filter(function(x){ return x[0] === k; })[0][1] + ' melebihi ' + f[2] + ' karakter.']); }); });
    if (!shownNews().length) out.push(['kabar', 'Kabar terbaru kosong. Pilih minimal satu berita, atau nyalakan isi otomatis.']);
    return out;
  }
  function secMiss(k){ return issues().filter(function(x){ return x[0] === k; }).length; }

  /* ---------- page ---------- */
  function render(sub, helpers){
    A = helpers; load(); W = clone(db); dirty = false; err = ''; q = '';
    var tok = A.token(), app = document.getElementById('app');
    if (app && !app.classList.contains('collapsed')){ app.classList.add('collapsed'); restoreNav = function(){ app.classList.remove('collapsed'); }; }
    window.addEventListener('hashchange', function un(){ if (location.hash.indexOf('#/home') !== 0){ if (restoreNav){ restoreNav(); restoreNav = null; } window.removeEventListener('hashchange', un); } });
    A.main.innerHTML = '<div class="hc" aria-busy="true" aria-label="Memuat"><div class="hc-out"><div class="skel" style="height:220px"></div></div><div class="hc-cv"><div class="skel" style="height:520px;border-radius:8px"></div></div><div class="hc-ed"><div class="skel" style="height:300px"></div></div></div>';
    setTimeout(function(){ if (tok !== A.current()) return; A.setCrumbs(['Halaman website', MOD]); document.title = MOD + ' \u00b7 PECI Admin'; draw(); }, 150);
  }
  var focusKeep = 0;
  function grow(el){ (el ? [el] : A.main.querySelectorAll('.hc-grow')).forEach(function(t){ t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }); }
  function draw(focus){
    if (state === 'gagal'){ A.main.innerHTML = '<div class="page"><h1 class="page-title" tabindex="-1">Home</h1><section class="empty" role="alert"><h2>Isi halaman Home belum bisa dimuat</h2><p>Koneksi ke server terputus. Website tetap menampilkan isi terakhir. Coba muat ulang.</p><button type="button" class="btn" id="hm-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bind(); }
    var ed = canEdit();
    if (!A.main.querySelector('#hc-if')){
      A.main.innerHTML = '<div class="hc"><div id="hc-o"></div><div class="hc-cv" id="hc-cv"><div class="hc-bar">' +
        '<span class="row-meta">Tampilan website asli, lebar desktop 1440 px. Klik bagian halaman untuk mengubahnya.</span><a class="btn btn-sm" href="../index.html" target="_blank" rel="noopener">' + I('external') + 'Buka website</a></div>' +
        '<div class="hc-fw" id="hc-fw"><div class="skel hc-fsk"></div><iframe id="hc-if" title="Preview halaman Home" src="../index.html?preview=admin" scrolling="no" tabindex="-1"></iframe></div></div><div id="hc-e"></div></div>';
      initFrame();
    }
    A.main.querySelector('#hc-o').outerHTML = '<div id="hc-o">' + outline(ed) + '</div>';
    A.main.querySelector('#hc-e').outerHTML = '<div id="hc-e">' + editor(ed) + '</div>';
    var ob = A.main.querySelector('.hc-body'), keep = ob ? ob.scrollTop : 0;
    bind(); apply(); grow(); if (focusKeep) { var nb = A.main.querySelector('.hc-body'); if (nb) nb.scrollTop = focusKeep; } focusKeep = 0;
    if (focus){ var f = A.main.querySelector(focus); if (f){ f.focus(); if (f.dataset.hf) mark(f.dataset.hf); } }
  }

  /* ---------- live preview: the real website in an iframe, patched from W ---------- */
  var FR = null, SEL = {hero:'.hero', kabar:'.highlight', profil:'.profil', capaian:'.fakta', topik:'.topik'};
  function D(){ var f = A.main.querySelector('#hc-if'); try { return f && f.contentDocument && f.contentDocument.querySelector('.hero') ? f.contentDocument : null; } catch (e){ return null; } }
  function site(p){ return !p ? '' : /^(https?:|data:)/.test(p) ? p : p.replace(/^\.\.\//, ''); }
  function initFrame(){
    var f = A.main.querySelector('#hc-if'), wrap = A.main.querySelector('#hc-fw');
    f.addEventListener('load', function(){
      var d = D(); if (!d) return;
      var st = d.createElement('style');
      st.textContent = '.hero{height:calc(900px - var(--header-h)) !important;}.ck-bar,.ck-dlg,.ck-open{display:none !important;}' +
        '[data-psec]{position:relative;cursor:pointer;}[data-psec]:hover{outline:4px solid rgba(46,125,50,.45);outline-offset:-4px;}' +
        '[data-psec].p-on{outline:4px solid #2E7D32 !important;outline-offset:-4px;cursor:default;}' +
        '.p-tag{position:absolute;top:12px;left:12px;z-index:50;padding:4px 12px;border-radius:4px;background:#2E7D32;color:#fff;font:600 18px "Open Sans",sans-serif;pointer-events:none;}' +
        '.p-src{position:absolute;top:12px;right:12px;z-index:50;padding:4px 12px;border-radius:4px;background:#fff;color:#555;font:600 16px "Open Sans",sans-serif;pointer-events:none;}' +
        '.p-hl{outline:4px dashed #2E7D32 !important;outline-offset:6px;}.hero .p-hl,.profil .p-hl,.topik .p-hl{outline-color:#fff !important;}' +
        '.p-hidden{position:absolute;top:12px;right:12px;z-index:50;padding:4px 12px;border-radius:4px;background:rgba(0,0,0,.7);color:#fff;font:600 16px "Open Sans",sans-serif;}' +
        '.p-auto{position:absolute;top:8px;left:8px;z-index:5;padding:2px 8px;border-radius:4px;background:rgba(255,255,255,.92);color:#555;font:600 13px "Open Sans",sans-serif;}' +
        '*,*::before,*::after{transition:none !important;animation:none !important;scroll-behavior:auto !important;}.hero > .p-tag{top:calc(var(--header-h,72px) + 12px);}';
      d.head.appendChild(st);
      var hero = d.querySelector('.hero'); hero.classList.add('paused');
      Object.keys(SEL).forEach(function(k){ var s = d.querySelector(SEL[k]); if (s) s.setAttribute('data-psec', k); });
      d.addEventListener('click', onFrameClick, true);
      d.addEventListener('submit', function(e){ e.preventDefault(); }, true);
      var fit = function(){ var w = wrap.clientWidth, s = w / 1440, h = d.documentElement.scrollHeight; f.style.height = h + 'px'; f.style.transform = 'scale(' + s + ')'; wrap.style.height = Math.ceil(h * s) + 'px'; FR = s; };
      fit(); if (window.ResizeObserver){ new ResizeObserver(fit).observe(d.body); new ResizeObserver(fit).observe(wrap); }
      wrap.classList.add('is-ready'); apply();
    });
  }
  function onFrameClick(e){
    e.preventDefault(); e.stopPropagation();
    var t = e.target, s = t.closest('[data-psec]'); if (!s) return;
    var k = s.getAttribute('data-psec'), fid = null;
    var step = t.closest('.hero-step'); if (step){ var steps = [].slice.call(s.querySelectorAll('.hero-step')); var id = (W.hero.filter(function(x){ return x.on; })[steps.indexOf(step)] || {}).id; if (id) sel = W.hero.map(function(x){ return x.id; }).indexOf(id); }
    if (k === 'hero'){ fid = t.closest('.hero-title') ? 'title' : t.closest('.lead') ? 'lead' : t.closest('.btn-primary') ? 'donate' : t.closest('.btn-ghost') ? 'more' : t.closest('.hero-slide') ? 'img' : null; }
    if (k === 'kabar'){ var it = t.closest('#hl-featured, .news-item'); if (it){ fid = it.id === 'hl-featured' ? 'news-0' : 'news-' + ([].slice.call(s.querySelectorAll('.news-item')).indexOf(it) + 1); } }
    if (k === 'profil'){ fid = t.closest('h2') ? 'ptitle' : t.closest('.lead') ? 'p1' : t.closest('.sub') ? 'p2' : t.closest('.btn-ghost') ? 'purl' : 'pimg'; }
    if (k === 'topik'){ var c = t.closest('.topic-card'); if (c){ card = W.topik.map(function(x){ return x.key; }).indexOf(c.dataset.topic); fid = 'card-' + card; } }
    if (HEADS[k]){ if (t.closest('.section-label')) fid = 'h-label'; else if (t.closest('.section-title')) fid = 'h-title'; else if (t.closest('.peta-caption')) fid = 'h-cap'; else if (t.closest('.mitra .label')) fid = 'h-mitra';
      else if (t.closest(HBTN[k])) fid = 'h-btn'; else if (k === 'profil' && t.closest('.cta-row .btn-primary')) fid = 'h-donate'; }
    var target = fid ? '.hc-ed [data-hf="' + fid + '"]' : null;
    if (k !== sec){ pickSlot = -1; focusKeep = 0; } sec = k; q = ''; draw(target);
  }
  function txt(el, v){ if (el && el.textContent !== v) el.textContent = v; }
  function apply(){
    var d = D(); if (!d) return;
    var up = function(s){ return (s || '').toUpperCase(); };
    d.documentElement.lang = lang;
    d.querySelectorAll('.p-tag,.p-src,.p-hidden,.p-auto').forEach(function(x){ x.remove(); });
    d.querySelectorAll('[data-psec]').forEach(function(s){ var k = s.getAttribute('data-psec'), on = k === sec; s.classList.toggle('p-on', on);
      if (on){ var t = d.createElement('span'); t.className = 'p-tag'; t.textContent = SECS.filter(function(x){ return x[0] === k; })[0][1] + ' \u00b7 sedang diedit'; s.appendChild(t); }
      if (k === 'capaian'){ var r = d.createElement('span'); r.className = 'p-src'; r.textContent = 'Dari Angka Kunci, Layer Peta, Mitra & Footer'; s.appendChild(r); } });
    /* section texts */
    Object.keys(HEADS).forEach(function(k){ var root = d.querySelector(SEL[k]); if (!root) return; HEADS[k].forEach(function(f){ var v = up(L(W.heads[k][f[0]]));
      if (f[0] === 'cap') v = L(W.heads[k][f[0]]);
      if (f[0] === 'btn') root.querySelectorAll(HBTN[k]).forEach(function(b){ txt(b, v); });
      else if (f[0] === 'donate') txt(root.querySelector('.cta-row .btn-primary'), v);
      else txt(root.querySelector(HSEL[f[0]]), v); }); });
    /* hero */
    var cur = W.hero[sel];
    W.hero.forEach(function(x){ var el = d.getElementById('hero-' + x.id); if (!el) return; var on = x === cur;
      el.classList.toggle('on', on); el.toggleAttribute('inert', !on);
      var img = el.querySelector('.hero-bg'); if (img){ if (x.img && img.getAttribute('src') !== site(x.img)) img.setAttribute('src', site(x.img)); img.style.objectPosition = 'center ' + x.fy + '%'; img.removeAttribute('loading'); img.alt = L(x.alt); }
      txt(el.querySelector('.hero-title'), L(x.title) || (lang === 'en' ? '(Judul English kosong)' : '(Judul kosong)'));
      txt(el.querySelector('.lead'), L(x.lead)); txt(el.querySelector('.btn-primary'), up(L(x.donate))); txt(el.querySelector('.btn-ghost'), up(L(x.more)));
      if (on && !x.on){ var b = d.createElement('span'); b.className = 'p-hidden'; b.textContent = 'Slide disembunyikan, tidak tayang'; el.appendChild(b); } });
    d.querySelectorAll('.hero-step').forEach(function(b, k){ var vis = W.hero.filter(function(x){ return x.on; }); b.style.display = k < vis.length ? '' : 'none'; b.setAttribute('aria-current', String(vis[k] === cur)); });
    /* kabar terbaru: 1 featured + 3 list, same markup as the site */
    var ns = shownNews(), feat = d.getElementById('hl-featured'), list = d.getElementById('hl-list');
    if (feat && list){
      var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], TP = {}; (window.NEWS_TOPICS || []).forEach(function(t){ TP[t.id] = t.name; });
      var fmt = function(iso){ var p = (iso || '').split('-'); return p.length < 3 ? '' : +p[2] + ' ' + MON[+p[1] - 1] + ' ' + p[0]; };
      var meta = function(n){ return '<span class="rule"></span><span class="topic">' + esc(up(TP[n.cat] || n.cat)) + '</span><time>' + fmt(n.date) + '</time>'; };
      var tt = function(n){ return esc(L(n.title) || n.title.id); }, ex = function(n){ return esc(L(n.excerpt) || (n.excerpt && n.excerpt.id) || ''); };
      var auto = function(o){ return o.pick ? '' : '<span class="p-auto">Otomatis</span>'; };
      var f0 = ns[0];
      if (f0){ feat.style.display = ''; feat.className = 'featured t-' + f0.n.cat; feat.innerHTML = '<a href="#" class="featured-media" style="position:relative">' + auto(f0) + '<img src="' + esc(site(f0.n.img)) + '" alt=""><span class="photo-credit">\u00a9 Tim PECI / WWF-Indonesia</span></a><div class="meta">' + meta(f0.n) + '</div><a href="#"><h3>' + tt(f0.n) + '</h3></a><p class="excerpt">' + ex(f0.n) + '</p>'; }
      else { feat.style.display = 'none'; }
      var all = list.querySelector('.btn'); list.querySelectorAll('.news-item').forEach(function(x){ x.remove(); });
      ns.slice(1).forEach(function(o){ var a = d.createElement('a'); a.className = 'news-item t-' + o.n.cat; a.href = '#';
        a.innerHTML = '<span class="thumb" style="position:relative">' + auto(o) + '<img src="' + esc(site(o.n.img)) + '" alt=""></span><span class="text"><span class="meta">' + meta(o.n) + '</span><h4>' + tt(o.n) + '</h4><p>' + ex(o.n) + '</p></span>'; list.insertBefore(a, all); });
    }
    /* tentang PECI */
    var p = W.profil, pr = d.querySelector('.profil');
    if (pr){ var pi = pr.querySelector('.profil-photo'); if (pi && pi.getAttribute('src') !== site(p.img)) pi.setAttribute('src', site(p.img)); if (pi) pi.alt = L(p.alt);
      txt(pr.querySelector('h2'), up(L(p.title)) || '(JUDUL KOSONG)'); txt(pr.querySelector('.profil-body .lead'), L(p.p1)); var sb = pr.querySelector('.profil-body .sub'); if (sb){ txt(sb, L(p.p2)); sb.style.display = L(p.p2) ? '' : 'none'; } }
    /* topik */
    W.topik.forEach(function(c, i){ var el = d.querySelector('.topic-card[data-topic="' + c.key + '"]'); if (!el) return;
      var im = el.querySelector('img'); if (im && im.getAttribute('src') !== site(c.img)) im.setAttribute('src', site(c.img));
      txt(el.querySelector('.panel p'), L(c.desc)); if (sec === 'topik'){ el.classList.toggle('active', i === card); el.querySelector('.toggle').setAttribute('aria-expanded', String(i === card)); } });
    setTimeout(function(){ var f = A.main.querySelector('.hc-ed :focus'); if (f && f.dataset.hf) mark(f.dataset.hf); }, 0);
  }
  function outline(ed){
    var n = issues().length;
    return '<nav class="hc-out" aria-label="Section Home"><h1 class="hc-h1" tabindex="-1">Home</h1><p class="row-meta">Urutan section di website.</p><ol>' + SECS.map(function(s, i){
      var m = s[3] ? 0 : secMiss(s[0]);
      return '<li><button type="button" class="hc-o' + (sec === s[0] ? ' is-on' : '') + '" data-sec="' + s[0] + '" aria-current="' + (sec === s[0]) + '"><span class="hc-on">' + (i + 1) + '</span>' + esc(s[1]) +
        (s[3] ? '<span class="hc-lock" data-tt="Dari modul lain">' + I('lock') + '</span>' : (m ? '<span class="hc-dot" aria-label="' + m + ' perlu dilengkapi"></span>' : '')) + '</button></li>'; }).join('') + '</ol>' +
      '<div class="hc-save">' + '<p class="row-meta">Terakhir tayang: ' + esc(db.by) + ', ' + UI.when(db.at) + '.</p></div>' + demoBar() + '</nav>';
  }
  function demoBar(){
    return '<div class="rk-demo hc-demo"><span class="tag-demo">Demo</span><select id="hm-state" aria-label="State demo">' + [['normal', 'Normal'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === state ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="hm-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="hm-seed">Data contoh</button></div>';
  }

  /* ---------- editor panel ---------- */
  function field(id, f, label, obj, max, area, short){
    var v = obj[lang] || '', n = v.length;
    return '<div class="tk-field hc-f' + (short ? ' hc-short' : '') + '"><div class="hm-lab"><label for="' + id + '">' + label + '</label><span class="hm-cnt' + (n > max ? ' over' : n >= max * .8 ? ' near' : '') + '" id="c-' + id + '">' + n + '/' + max + '</span></div>' +
      (area ? '<textarea id="' + id + '" class="input hc-grow" rows="1" data-hf="' + f + '" data-max="' + max + '">' + esc(v) + '</textarea>' : '<input id="' + id + '" class="input" value="' + esc(v) + '" data-hf="' + f + '" data-max="' + max + '">') +
      (lang === 'en' && obj.id ? '<p class="hm-ref"><span>Indonesia:</span> ' + esc(obj.id) + '</p>' : '') + '</div>';
  }
  function hf(k, key){ var f = HEADS[k].filter(function(x){ return x[0] === key; })[0]; return field('hd-' + k + '-' + key, 'h-' + key, f[1], W.heads[k][key], f[2], f[2] > 60, f[2] <= 40); }
  function grp(t){ return '<h3 class="hc-g">' + t + '</h3>'; }
  function photo(id, src, fy){
    return '<div class="hm-photo">' + (src ? '<img src="' + esc(src) + '" alt=""' + (fy != null ? ' style="object-position:center ' + fy + '%"' : '') + '>' : '<span class="hm-nophoto">Belum ada</span>') +
      '<div><label class="btn btn-sm hm-up">' + I('upload') + 'Ganti foto<input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" id="' + id + '"></label><span class="row-meta">JPG, PNG, WebP. Maks 3 MB.</span></div></div>';
  }
  /* texts of the current section that are empty in English */
  function enMiss(){
    var o = [];
    if (sec === 'hero'){ var x = W.hero[sel]; o = [x.title, x.lead, x.donate, x.more, x.alt]; }
    if (sec === 'profil'){ var p = W.profil; o = [p.title, p.p1, p.alt]; }
    if (sec === 'topik') o = W.topik.map(function(c){ return c.desc; });
    if (HEADS[sec]) o = o.concat(HEADS[sec].map(function(f){ return W.heads[sec][f[0]]; }));
    return o.filter(function(v){ return !(v.en || '').trim(); }).length;
  }
  var pickSlot = -1;
  function editor(ed){
    var h = '', name = SECS.filter(function(s){ return s[0] === sec; })[0][1], miss = enMiss(), n = issues().length;
    var head = '<div class="hc-eh"><h2>' + esc(name) + '</h2><div class="pv-seg kg-lang" role="group" aria-label="Bahasa isi dan preview">' + [['id', 'Indonesia'], ['en', 'English']].map(function(l){
      return '<button type="button" data-lang="' + l[0] + '" aria-pressed="' + (lang === l[0]) + '">' + l[1] + (l[0] === 'en' && miss ? ' <span class="kg-miss">' + miss + ' kosong</span>' : '') + '</button>'; }).join('') + '</div></div>';
    if (sec === 'hero'){
      var x = W.hero[sel], vis = W.hero.filter(function(s){ return s.on; }).length;
      h = '<p class="row-meta hc-sub">' + vis + ' dari ' + W.hero.length + ' slide tampil. Seret untuk mengurutkan.</p><ol class="hc-slides">' + W.hero.map(function(s, i){
        return '<li class="hc-sli' + (s.on ? '' : ' is-off') + '" draggable="' + ed + '" data-drag="' + i + '"><button type="button" class="hc-sl' + (i === sel ? ' is-sel' : '') + '" data-slide="' + i + '" aria-pressed="' + (i === sel) + '" aria-label="Slide ' + (i + 1) + (s.on ? '' : ', disembunyikan') + '">' +
          (s.img ? '<img src="' + esc(s.img) + '" alt="" draggable="false">' : '') + '<span>' + (i + 1) + '</span>' + (s.on && slideMiss(s).length ? '<i class="hc-dot"></i>' : '') + (s.on ? '' : '<em>Disembunyikan</em>') + '</button>' +
          (ed ? '<button type="button" class="hc-eye" data-eye="' + i + '" aria-pressed="' + !s.on + '" aria-label="' + (s.on ? 'Sembunyikan' : 'Tampilkan') + ' slide ' + (i + 1) + '" data-tt="' + (s.on ? 'Sembunyikan slide' : 'Tampilkan slide') + '">' + I('eye') + '</button>' : '') + '</li>'; }).join('') + '</ol>' +
        field('hs-title', 'title', 'Judul', x.title, LIM.title, true) + field('hs-lead', 'lead', 'Teks', x.lead, LIM.lead, true) +
        grp('Tombol') + field('hs-donate', 'donate', 'Tombol donasi', x.donate, LIM.btn, false, true) + '<p class="hint hm-hint">Selalu menuju halaman donasi WWF.</p>' +
        field('hs-more', 'more', 'Tombol kedua', x.more, LIM.btn, false, true) + '<div><div class="tk-field hc-f"><label for="hs-url">Tautan tombol kedua</label><input id="hs-url" class="input" value="' + esc(x.url) + '" data-hf="more" spellcheck="false"></div></div>' +
        grp('Foto') + photo('hs-file', x.img, x.fy) +
        '<div class="tk-field hc-f"><label for="hs-fy">Titik fokus vertikal</label><div class="lyr-range hm-range"><input type="range" id="hs-fy" data-hf="img" min="0" max="100" step="5" value="' + x.fy + '"><span id="hs-fyv">' + x.fy + '%</span></div></div>' +
        field('hs-alt', 'img', 'Teks alt foto', x.alt, LIM.alt) + (x.on && slideMiss(x).length ? '<p class="sp-note hm-miss">Belum diisi: ' + slideMiss(x).join(', ') + '.</p>' : '');
    } else if (sec === 'kabar'){
      var all = stories(), shown = shownNews(), picked = W.news.ids.filter(function(id){ return all.some(function(nn){ return nn.id === id; }); });
      var slots = []; for (var i = 0; i < NEWS_N; i++) slots.push(shown[i] || null);
      h = hf('kabar', 'label') + hf('kabar', 'title') +
        grp('Berita') + '<p class="row-meta hc-sub">Slot 1 tampil besar, slot 2 sampai 4 tampil kecil. Seret untuk mengurutkan.</p><ol class="hc-picks">' + slots.map(function(o, i){
          var nn = o && o.n, open = pickSlot === i, pk = o && o.pick;
          var li = '<li class="hc-pk' + (pk ? '' : ' is-auto') + (open ? ' is-open' : '') + '" data-hf="news-' + i + '"' + (pk && ed ? ' draggable="true" data-nd="' + i + '"' : '') + ' tabindex="-1">'  +
            '<span class="hc-pn">' + (pk && ed ? '<span class="hc-grip">' + I('grip') + '</span>' : '') + (i ? i + 1 : 'Utama') + '</span>' +
            (nn ? '<img src="' + esc(asset(nn.img)) + '" alt=""><div class="hc-pt"><strong>' + esc(L(nn.title) || nn.title.id) + '</strong><span class="row-meta">' + (pk ? (nn.kind === 'artikel' ? 'Artikel' : 'Berita') + ' \u00b7 ' + esc(nn.date) : 'Otomatis, berita terbaru') + '</span></div>' : '<span class="hc-empty">Slot kosong</span><span></span>') +
            (ed ? '<span class="hc-pa">' + (nn ? '<button type="button" class="icon-btn" data-slot="' + i + '" aria-label="' + (open ? 'Tutup pilihan' : 'Ganti berita slot ' + (i + 1)) + '" data-tt="' + (open ? 'Tutup' : 'Ganti berita') + '" aria-expanded="' + open + '">' + I(open ? 'x' : 'edit') + '</button>' : '<button type="button" class="btn btn-sm" data-slot="' + i + '">' + (open ? 'Tutup' : 'Pilih') + '</button>') + (pk && !open ? '<button type="button" class="icon-btn" data-rm="' + nn.id + '" aria-label="Lepas ' + esc(nn.title.id) + '" data-tt="Lepas dari Home">' + I('x') + '</button>' : '') + '</span>' : '') + '</li>';
          if (open){ var res = all.filter(function(r){ return picked.indexOf(r.id) < 0 && (!q || (r.title.id + ' ' + (r.title.en || '')).toLowerCase().indexOf(q.toLowerCase()) > -1); });
            li += '<li class="hc-picker"><input class="input" id="kb-q" type="search" placeholder="Cari judul berita" value="' + esc(q) + '" aria-label="Cari berita"><ul class="hc-res">' + (res.length ? res.slice(0, 6).map(function(r){
              return '<li><button type="button" data-add="' + r.id + '"><img src="' + esc(asset(r.img)) + '" alt=""><span><strong>' + esc(r.title.id) + '</strong><span class="row-meta">' + (r.kind === 'artikel' ? 'Artikel' : 'Berita') + ' \u00b7 ' + esc(r.date) + '</span></span></button></li>'; }).join('')
              : '<li class="row-meta hc-nores">' + (q ? 'Tidak ada berita Published dengan kata "' + esc(q) + '".' : 'Semua berita Published sudah dipilih.') + '</li>') + '</ul><p class="row-meta">Hanya berita Published. <a href="#/berita">Kelola di Berita & Artikel</a></p></li>'; }
          return li; }).join('') + '</ol>' +
        '<label class="hc-chk"><input type="checkbox" id="kb-auto"' + (W.news.auto ? ' checked' : '') + '> Isi slot kosong dengan berita terbaru</label><p class="row-meta">Berita yang di-archive atau kembali ke draft otomatis lepas dari Home.</p>' +
        grp('Tombol') + hf('kabar', 'btn');
    } else if (sec === 'profil'){
      var p = W.profil;
      h = hf('profil', 'label') + field('pf-title', 'ptitle', 'Judul', p.title, LIM.ph, true) + field('pf-p1', 'p1', 'Paragraf utama', p.p1, LIM.p1, true) + field('pf-p2', 'p2', 'Paragraf kedua (opsional)', p.p2, LIM.p2, true) +
        grp('Tombol') + hf('profil', 'donate') + '<p class="hint hm-hint">Selalu menuju halaman donasi WWF.</p>' +
        hf('profil', 'btn') + '<div><div class="tk-field hc-f"><label for="pf-url">Tautan tombol kedua</label><input id="pf-url" class="input" value="' + esc(p.url) + '" data-hf="h-btn" spellcheck="false"></div></div>' +
        grp('Foto latar') + photo('pf-file', p.img) + field('pf-alt', 'pimg', 'Teks alt foto', p.alt, LIM.alt);
    } else if (sec === 'capaian'){
      h = hf('capaian', 'label') + hf('capaian', 'title') +
        grp('Angka') + '<div class="hc-src">' + I('lock') + '<div><span class="row-meta">Empat angka diambil dari Angka Kunci agar sama di semua halaman. Periode, jumlah topik, dan jumlah mitra belum ada di sana.</span><a href="#/angka-kunci">Buka Angka Kunci</a></div></div>' +
        grp('Peta Wilayah Kerja') + '<div class="hc-src">' + I('map') + '<div><span class="row-meta">Layer yang dicentang "Peta Wilayah Kerja" tampil di peta.</span><a href="#/layer-peta">Buka Layer Peta</a></div></div>' + hf('capaian', 'btn') + hf('capaian', 'cap') +
        grp('Mitra') + hf('capaian', 'mitra') + '<div class="hc-src">' + I('users') + '<div><span class="row-meta">Logo mitra diatur di modul Mitra & Footer, yang belum dibuat.</span></div></div>';
    } else {
      var c = W.topik[card];
      h = hf('topik', 'label') + hf('topik', 'title') +
        grp('Kartu') + '<div class="hc-cards" role="group" aria-label="Pilih kartu">' + W.topik.map(function(t, i){ return '<button type="button" data-card="' + i + '" aria-pressed="' + (i === card) + '">' + TOPIC[t.key] + (!t.desc.id.trim() || !t.desc.en.trim() ? '<i class="hc-dot"></i>' : '') + '</button>'; }).join('') + '</div>' +
        '<p class="row-meta hc-sub">Nama dan tautan topik tetap.</p>' + field('tc-desc', 'card-' + card, 'Deskripsi ' + TOPIC[c.key], c.desc, LIM.card, true) + photo('tc-file', c.img) +
        grp('Tombol') + hf('topik', 'btn');
    }
    var foot = '<div class="hc-foot">' + (err ? '<div class="sp-msg err" id="hc-msg" role="alert">' + esc(err) + '</div>' : '<div id="hc-msg" hidden></div>') +
      '<div class="hc-foot-row">' + (ed ? '' : '<span hidden>') + '<span class="row-meta" id="hc-state">' + (dirty ? '<span class="tx-warn">Belum tayang</span>' + (n ? ' \u00b7 ' + n + ' perlu dilengkapi' : '') : 'Sama dengan yang tayang') + '</span>' + (ed ? '' : '</span>') +
      (ed ? '<button type="button" class="btn btn-primary" id="hc-save">' + I('send') + 'Simpan dan tayangkan</button>' : '<span class="row-meta tp-ro">' + I('lock') + 'Halaman ini langsung tayang saat disimpan. Role Anda hanya bisa melihat; minta rekan dengan izin Publish untuk mengubahnya.</span>') + '</div></div>';
    return '<aside class="hc-ed" aria-label="Editor ' + esc(name) + '">' + head + '<div class="hc-body"><fieldset class="md-fs"' + (ed ? '' : ' disabled') + '>' + h + '</fieldset></div>' + foot + '</aside>';
  }

  /* ---------- events ---------- */
  function setDirty(){ if (dirty) return; dirty = true; var s = A.main.querySelector('#hc-state'); if (s) s.innerHTML = '<span class="tx-warn">Belum tayang</span>'; }
  function frameEl(f){
    var d = D(); if (!d) return null;
    if (/^h-/.test(f)){ var key = f.slice(2), root = d.querySelector(SEL[sec]); if (!root) return null; return root.querySelector(key === 'btn' ? HBTN[sec] : key === 'donate' ? '.cta-row .btn-primary' : HSEL[key]); }
    if (sec === 'hero'){ var s = d.getElementById('hero-' + W.hero[sel].id); return s && ({title:'.hero-title', lead:'.lead', donate:'.btn-primary', more:'.btn-ghost', img:'.hero-bg'}[f] ? s.querySelector({title:'.hero-title', lead:'.lead', donate:'.btn-primary', more:'.btn-ghost', img:'.hero-content'}[f]) : null); }
    if (sec === 'kabar' && /^news-/.test(f)){ var i = +f.split('-')[1]; return i === 0 ? d.getElementById('hl-featured') : d.querySelectorAll('#hl-list .news-item')[i - 1]; }
    if (sec === 'profil'){ var m = {ptitle:'.profil h2', p1:'.profil-body .lead', p2:'.profil-body .sub', purl:'.profil .btn-ghost', pimg:'.profil-content'}[f]; return m ? d.querySelector(m) : null; }
    if (sec === 'topik' && /^card-/.test(f)){ var c = W.topik[+f.split('-')[1]]; return c ? d.querySelector('.topic-card[data-topic="' + c.key + '"] .panel') : null; }
    return null;
  }
  function scrollTo(el){ var cv = A.main.querySelector('#hc-cv'), wrap = A.main.querySelector('#hc-fw'); if (!el || !cv || !FR) return;
    var y = el.getBoundingClientRect().top * FR + wrap.offsetTop - 64; if (y < cv.scrollTop || y > cv.scrollTop + cv.clientHeight - 120) cv.scrollTop = Math.max(0, y); }
  function mark(f){ var d = D(); if (!d) return; d.querySelectorAll('.p-hl').forEach(function(e){ e.classList.remove('p-hl'); }); if (!f) return; var el = frameEl(f); if (el){ el.classList.add('p-hl'); scrollTo(el); } }
  function pick(k, focus){ sec = k; q = ''; pickSlot = -1; focusKeep = 0; draw(focus); var d = D(); if (d) scrollTo(d.querySelector(SEL[k])); }
  function rePv(){ apply(); }
  function bindCanvas(){}
  function bind(){
    var m = A.main; function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#hm-retry', 'click', function(){ state = 'normal'; draw(); });
    on('#hm-state', 'change', function(e){ state = e.target.value; draw(); });
    on('#hm-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#hm-seed', 'click', function(){ localStorage.removeItem(KEY); load(); W = clone(db); dirty = false; err = ''; draw(); A.toast('Data contoh dikembalikan.'); });
    if (state === 'gagal') return;
    m.querySelectorAll('.hc-o').forEach(function(b){ b.addEventListener('click', function(){ pick(b.dataset.sec, '.hc-o[data-sec="' + b.dataset.sec + '"]'); }); });
    m.querySelectorAll('[data-lang]').forEach(function(b){ b.addEventListener('click', function(){ lang = b.dataset.lang; draw('[data-lang="' + lang + '"]'); }); });
    bindCanvas();
    /* two-way highlight */
    m.querySelectorAll('.hc-ed [data-hf]').forEach(function(el){ el.addEventListener('focus', function(){ mark(el.dataset.hf); }); el.addEventListener('blur', function(){ mark(null); }); });
    /* text fields */
    var objOf = {'hs-title':function(){ return W.hero[sel].title; }, 'hs-lead':function(){ return W.hero[sel].lead; }, 'hs-donate':function(){ return W.hero[sel].donate; }, 'hs-more':function(){ return W.hero[sel].more; }, 'hs-alt':function(){ return W.hero[sel].alt; },
      'pf-title':function(){ return W.profil.title; }, 'pf-p1':function(){ return W.profil.p1; }, 'pf-p2':function(){ return W.profil.p2; }, 'pf-alt':function(){ return W.profil.alt; }, 'tc-desc':function(){ return W.topik[card].desc; }};
    Object.keys(objOf).forEach(function(id){ on('#' + id, 'input', function(e){ objOf[id]()[lang] = e.target.value; setDirty(); var c = m.querySelector('#c-' + id), mx = +e.target.dataset.max; c.textContent = e.target.value.length + '/' + mx; c.classList.toggle('over', e.target.value.length > mx); rePv(); mark(e.target.dataset.hf); }); });
    m.querySelectorAll('.hc-ed [id^="hd-"]').forEach(function(el){ var pr = el.id.split('-'); el.addEventListener('input', function(){ W.heads[pr[1]][pr[2]][lang] = el.value; setDirty(); var c = m.querySelector('#c-' + el.id), mx = +el.dataset.max; c.textContent = el.value.length + '/' + mx; c.classList.toggle('over', el.value.length > mx); apply(); mark(el.dataset.hf); }); });
    on('#hs-url', 'input', function(e){ W.hero[sel].url = e.target.value; setDirty(); });
    on('#pf-url', 'input', function(e){ W.profil.url = e.target.value; setDirty(); });
    on('#hs-fy', 'input', function(e){ W.hero[sel].fy = +e.target.value; m.querySelector('#hs-fyv').textContent = e.target.value + '%'; setDirty(); rePv(); mark('img'); });
    /* keep the panel scroll position across redraws */
    var bd = m.querySelector('.hc-body'); if (bd) bd.addEventListener('scroll', function(){ focusKeep = bd.scrollTop; });
    m.querySelectorAll('.hc-grow').forEach(function(t){ t.addEventListener('input', function(){ grow(t); }); });
    m.querySelectorAll('.hc-ed input[data-max], .hc-ed textarea[data-max]').forEach(function(t){ t.addEventListener('input', function(){ var c = m.querySelector('#c-' + t.id), mx = +t.dataset.max; c.classList.toggle('near', t.value.length >= mx * .8 && t.value.length <= mx); }); });
    m.querySelectorAll('[data-eye]').forEach(function(b){ b.addEventListener('click', function(){ var i = +b.dataset.eye, s = W.hero[i];
      if (s.on && W.hero.filter(function(z){ return z.on; }).length === 1){ A.toast('Minimal satu slide harus tampil.'); return; } s.on = !s.on; sel = i; dirty = true; draw('[data-eye="' + i + '"]'); A.toast('Slide ' + (i + 1) + (s.on ? ' ditampilkan.' : ' disembunyikan.') + ' Simpan untuk menayangkan.'); }); });
    function dragList(sel_, attr, move){ var from = -1; m.querySelectorAll(sel_).forEach(function(li){ var i = +li.getAttribute(attr);
      li.addEventListener('dragstart', function(e){ from = i; li.classList.add('is-drag'); try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); } catch (x){} });
      li.addEventListener('dragend', function(){ li.classList.remove('is-drag'); });
      li.addEventListener('dragover', function(e){ e.preventDefault(); li.classList.add('is-over'); }); li.addEventListener('dragleave', function(){ li.classList.remove('is-over'); });
      li.addEventListener('drop', function(e){ e.preventDefault(); li.classList.remove('is-over'); if (from > -1 && from !== i) move(from, i); from = -1; }); }); }
    dragList('[data-drag]', 'data-drag', function(a, b){ var cur = W.hero[sel], it = W.hero.splice(a, 1)[0]; W.hero.splice(b, 0, it); sel = W.hero.indexOf(cur); dirty = true; draw(); A.toast('Urutan slide diubah. Simpan untuk menayangkan.'); });
    dragList('[data-nd]', 'data-nd', function(a, b){ var ids = W.news.ids; if (b >= ids.length) b = ids.length - 1; var it = ids.splice(a, 1)[0]; ids.splice(b, 0, it); dirty = true; draw(); A.toast('Urutan berita diubah.'); });
    m.querySelectorAll('.hc-sl').forEach(function(b){ b.addEventListener('keydown', function(e){ if (!e.altKey || !canEdit() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault(); var i = +b.dataset.slide, j = i + (e.key === 'ArrowRight' ? 1 : -1); if (j < 0 || j >= W.hero.length) return; var it = W.hero.splice(i, 1)[0]; W.hero.splice(j, 0, it); sel = j; dirty = true; draw('.hc-sl[data-slide="' + j + '"]'); A.toast('Slide dipindah ke urutan ' + (j + 1) + '.'); }); });
    m.querySelectorAll('[data-slot]').forEach(function(b){ b.addEventListener('click', function(){ var i = +b.dataset.slot; pickSlot = pickSlot === i ? -1 : i; q = ''; draw(pickSlot > -1 ? '#kb-q' : '[data-slot="' + i + '"]'); }); });
    on('#hs-on', 'change', function(e){ if (!e.target.checked && W.hero.filter(function(s){ return s.on; }).length === 1){ e.target.checked = true; A.toast('Minimal satu slide harus tampil.'); return; } W.hero[sel].on = e.target.checked; dirty = true; draw('#hs-on'); });
    m.querySelectorAll('.hc-ed [data-slide]').forEach(function(b){ b.addEventListener('click', function(){ sel = +b.dataset.slide; draw('.hc-ed [data-slide="' + sel + '"]'); }); });
    m.querySelectorAll('.hc-ed [data-card]').forEach(function(b){ b.addEventListener('click', function(){ card = +b.dataset.card; draw('.hc-ed [data-card="' + card + '"]'); }); });
    function img(id, set){ on('#' + id, 'change', function(e){ var f = e.target.files[0]; if (!f) return;
      if (!/image\/(jpeg|png|webp)/.test(f.type)){ A.toast('"' + f.name + '" bukan JPG, PNG, atau WebP.'); return; } if (f.size > 3 * 1048576){ A.toast('Foto lebih dari 3 MB. Kecilkan dulu lalu unggah ulang.'); return; }
      var r = new FileReader(); r.onload = function(){ set(r.result); dirty = true; draw(); A.toast('Foto diganti. Simpan untuk menayangkan.'); }; r.readAsDataURL(f); }); }
    img('hs-file', function(v){ W.hero[sel].img = v; }); img('pf-file', function(v){ W.profil.img = v; }); img('tc-file', function(v){ W.topik[card].img = v; });
    /* news picker */
    on('#kb-q', 'keydown', function(e){ if (e.key === 'Escape'){ pickSlot = -1; draw(); } });
    on('#kb-q', 'input', function(e){ q = e.target.value; draw('#kb-q'); var i = m.querySelector('#kb-q'); if (i) i.setSelectionRange(q.length, q.length); });
    on('#kb-auto', 'change', function(e){ W.news.auto = e.target.checked; dirty = true; draw('#kb-auto'); });
    m.querySelectorAll('[data-add]').forEach(function(b){ b.addEventListener('click', function(){ W.news.ids = W.news.ids.filter(function(id){ return stories().some(function(n){ return n.id === id; }); }); var ids = W.news.ids, slot = pickSlot; if (slot > -1 && slot < ids.length) ids[slot] = b.dataset.add; else ids.push(b.dataset.add); pickSlot = -1; q = ''; dirty = true; draw(); A.toast('Berita dipasang di slot ' + (Math.min(slot, ids.length - 1) + 1) + '.'); }); });
    m.querySelectorAll('[data-rm]').forEach(function(b){ b.addEventListener('click', function(){ W.news.ids = W.news.ids.filter(function(id){ return id !== b.dataset.rm; }); dirty = true; pickSlot = -1; draw(); A.toast('Berita dilepas dari Home.'); }); });
    m.querySelectorAll('.hc-pk[data-hf]').forEach(function(li){ li.addEventListener('mouseenter', function(){ mark(li.dataset.hf); }); li.addEventListener('mouseleave', function(){ mark(null); }); });
    /* save */
    on('#hc-save', 'click', function(){
      var is = issues();
      if (is.length){ err = is[0][1] + (is.length > 1 ? ' (dan ' + (is.length - 1) + ' lainnya)' : ''); sec = is[0][0]; if (sec === 'hero') sel = is[0][2]; if (sec === 'topik') card = is[0][2]; draw(); return; }
      if (!dirty){ err = ''; draw(); A.toast('Tidak ada perubahan untuk ditayangkan.'); return; }
      var before = db, changed = SECS.filter(function(s){ return JSON.stringify(before[s[0] === 'kabar' ? 'news' : s[0]]) !== JSON.stringify(W[s[0] === 'kabar' ? 'news' : s[0]]); }).map(function(s){ return s[1]; });
      db = clone(W); db.at = Date.now(); db.by = 'Superadmin';
      if (!persist()){ db = before; err = 'Belum tersimpan karena koneksi terputus. Website tetap menampilkan versi lama. Coba lagi.'; draw(); return; }
      if (window.PECI_LOG) PECI_LOG.add({action:'Mengubah', module:MOD, target:'Halaman Home', changes:[['Section diubah', '', changed.join(', ')]], result:'Berhasil'});
      W = clone(db); dirty = false; err = ''; draw(); A.toast('Home disimpan dan tayang.');
    });
  }

  return {render:render, guard:{dirty:function(){ return dirty; }, allows:function(){ return false; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan di Home belum disimpan dan belum tayang.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ dirty = false; proceed(); }}]}); }}};
})();
