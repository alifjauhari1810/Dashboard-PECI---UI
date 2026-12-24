/* PECI detail page: one page for every story, baca.html?id=<slug>.
   Head, cover, lead, donate block and "Cerita lain" come from the story's row in news-data.js.
   Only the sample story (kebun-ramah-gajah) has a full body in the HTML; the others show their lead
   plus a note until the CMS provides the body. Related = same topic, same label first, newest first. */
(function(){
  var MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  var TOPICS = window.NEWS_TOPICS || [], LABELS = window.NEWS_LABELS || {};
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function topicName(id){ var t = TOPICS.filter(function(x){ return x.id === id; })[0]; return t ? t.name : id; }
  function labelName(t, id){ var l = (LABELS[t] || []).filter(function(x){ return x.id === id; })[0]; return l ? l.name : ''; }
  function fmtDate(iso){ var p = iso.split('-'); return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }

  var NEWS = window.NEWS || [];
  var FULL = 'kebun-ramah-gajah';  /* the story whose full body is written in baca.html */
  function href(d){ return 'baca.html?id=' + encodeURIComponent(d.slug); }
  var $ = function(id){ return document.getElementById(id); };

  /* the donate block speaks to the story's topic (same CTA wording as the homepage hero) */
  var DONATE = {
    wildlife:   { title: 'Bantu lindungi gajah Peusangan', text: 'Donasi Anda membantu patroli, pemantauan, dan mitigasi konflik agar gajah sumatera tetap aman di alam liar.', btn: 'DUKUNG PERLINDUNGAN GAJAH' },
    habitat:    { title: 'Bantu pulihkan habitat gajah', text: 'Donasi Anda membantu warga dan tim lapangan menanam dan merawat kebun ramah gajah di Koridor Peusangan.', btn: 'DUKUNG PEMULIHAN HABITAT' },
    community:  { title: 'Dukung warga yang berbagi ruang', text: 'Donasi Anda membantu pelatihan dan pendampingan desa agar warga siap hidup berdampingan dengan gajah.', btn: 'DUKUNG MASYARAKAT PEUSANGAN' },
    livelihood: { title: 'Dukung usaha yang ramah gajah', text: 'Donasi Anda membantu petani mengembangkan kebun dan usaha yang tidak merugikan gajah.', btn: 'DUKUNG USAHA RAMAH GAJAH' }
  };

  /* ---------- Story ---------- */
  var id = new URLSearchParams(location.search).get('id') || FULL;
  var d = NEWS.filter(function(x){ return x.slug === id; })[0];
  if (!d){
    /* unknown id: say so instead of showing the wrong story */
    $('a-title').textContent = 'Cerita tidak ditemukan';
    $('a-meta').hidden = true; $('a-dateline').hidden = true; document.querySelector('.a-cover').hidden = true;
    $('c-topic').parentNode.hidden = true; $('c-label-li').hidden = true;
    $('a-lead').textContent = 'Cerita yang Anda cari mungkin sudah dipindah atau dihapus.';
    $('a-full').innerHTML = '<p><a class="btn btn-outline" href="berita.html">LIHAT SEMUA CERITA</a></p>';
    document.querySelector('.a-donate').hidden = true; document.querySelector('.a-related').hidden = true;
    document.title = 'Cerita tidak ditemukan | PECI';
  } else if (d.slug !== FULL || d.body){   /* d.body = full text published from the dashboard (cms.js) */
    var tName = topicName(d.topic), lName = labelName(d.topic, d.label);
    var story = $('story'); story.className = 'a-story t-' + d.topic;
    document.title = d.title + ' | PECI';
    $('c-topic').textContent = tName; $('c-topic').href = 'berita.html#topik=' + d.topic;
    $('c-label-li').hidden = !lName;
    if (lName){ $('c-label').textContent = lName; $('c-label').href = 'berita.html#topik=' + d.topic + '&label=' + d.label; }
    $('a-meta').innerHTML = '<span class="rule"></span><span class="topic">' + esc(tName) + '</span>' + (lName ? '<span class="label">' + esc(lName) + '</span>' : '');
    $('a-title').textContent = d.title;
    $('a-dateline').innerHTML = '<span class="kind">' + (d.kind === 'berita' ? 'Berita' : 'Artikel') + '</span><time datetime="' + d.date + '">' + fmtDate(d.date) + '</time>';
    var cover = $('a-cover'); cover.src = d.img; cover.alt = d.alt || ''; cover.style.objectPosition = d.pos || '';
    $('a-cover-cap').innerHTML = esc(d.alt || '') + '. <span>© ' + esc(d.credit || 'Tim PECI / WWF-Indonesia') + '</span>';
    $('a-lead').textContent = d.excerpt;
    /* TODO: isi lengkap dari CMS. Sampai ada, tampilkan catatan, bukan teks karangan. */
    if (d.body) $('a-full').innerHTML = d.body;
    else $('a-full').innerHTML = '<p class="a-pending">Isi lengkap ' + (d.kind === 'berita' ? 'berita' : 'artikel') + ' ini sedang disiapkan tim PECI.</p>' +
      '<p class="a-sample">Judul, ringkasan, dan foto di halaman ini masih contoh.</p>';
    var dn = DONATE[d.topic];
    if (dn){ $('d-title').textContent = dn.title; $('d-text').textContent = dn.text; $('d-btn').textContent = dn.btn;
      document.querySelector('.a-donate').setAttribute('aria-label', dn.title); }
    $('h-related').textContent = 'Cerita lain dari ' + tName;
    $('r-all').textContent = 'SEMUA CERITA ' + tName.toUpperCase(); $('r-all').href = 'berita.html#topik=' + d.topic;
    var rel = $('related'); rel.dataset.topic = d.topic; rel.dataset.label = d.label || ''; rel.dataset.slug = d.slug;
  }

  /* ---------- Share ---------- */
  var url = location.href.split('#')[0];
  var done = document.getElementById('copy-done'), t;
  document.getElementById('copy-link').addEventListener('click', function(){
    function ok(){ done.textContent = 'Link disalin'; clearTimeout(t); t = setTimeout(function(){ done.textContent = ''; }, 2400); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function(){ done.textContent = 'Salin manual dari kolom alamat'; });
    else done.textContent = 'Salin manual dari kolom alamat';
  });

  /* ---------- Related ---------- */
  var list = document.getElementById('related');
  if (!list) return;
  var topic = list.dataset.topic, label = list.dataset.label, slug = list.dataset.slug;
  var items = NEWS.filter(function(d){ return d.topic === topic && d.slug !== slug; })
    .sort(function(a, b){
      var la = a.label === label ? 1 : 0, lb = b.label === label ? 1 : 0;
      return lb - la || (a.date < b.date ? 1 : -1);
    }).slice(0, 3);
  if (!items.length){ list.closest('section').hidden = true; return; }
  list.innerHTML = items.map(function(d){
    var link = href(d);
    return '<li><article class="n-card t-' + d.topic + '">' +
      '<a class="photo" href="' + link + '" tabindex="-1" aria-hidden="true"><img src="' + d.img + '" alt="" width="800" height="600" loading="lazy"' + (d.pos ? ' style="object-position:' + d.pos + '"' : '') + '></a>' +
      '<span class="n-meta-line"><span class="rule"></span><span class="topic">' + esc(topicName(d.topic)) + '</span>' +
      (d.label ? '<span class="label">' + esc(labelName(d.topic, d.label)) + '</span>' : '') + '</span>' +
      '<a href="' + link + '"><h3>' + esc(d.title) + '</h3></a><p>' + esc(d.excerpt) + '</p>' +
      '<div class="n-foot"><span class="kind">' + (d.kind === 'berita' ? 'Berita' : 'Artikel') + '</span><time datetime="' + d.date + '">' + fmtDate(d.date) + '</time></div>' +
      '</article></li>';
  }).join('');
})();
