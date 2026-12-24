/* Community page: content only. Charts are drawn by facts.js, tabs and hero by topic.js.
   Aksi Masyarakat (spec data 5) is not stored here: it mirrors Berita & Artikel (topic community, label "aksi"). */
(function(){
  var css = getComputedStyle(document.body);
  var TOPIC = css.getPropertyValue('--topic').trim() || '#00728F';
  var TONES = {female:css.getPropertyValue('--female').trim(), male:css.getPropertyValue('--male').trim()};

  /* What the CMS provides, drawn by facts.js like every other topic.
     TODO: semua angka masih dummy dari spec; ganti dengan data terverifikasi dari klien. */
  var SRC = 'Tim PECI, WWF-Indonesia';
  var FACTS = [
    /* Spec 2. LPHD = Lembaga Pengelola Hutan Desa (konfirmasi ke klien) */
    /* TODO copy: konteks (kenapa penting) perlu dari tim */
    {type:'stat', size:12, label:'Kelompok warga didampingi', source:SRC, year:'2025',
     data:{value:48, unit:'kelompok', parts:[
       {icon:'leaf', label:'Tani & wanita tani', value:20},
       {icon:'shield', label:'Mitigasi konflik', value:12},
       {icon:'shop', label:'Usaha', value:10},
       {icon:'tree', label:'Hutan desa (LPHD)', value:6}]}},
    /* Spec 3 */
    {type:'composition', size:6, label:'Penerima manfaat', source:SRC, year:'2025',
     data:{unit:'orang', wholeWord:'penerima manfaat', focus:'Perempuan', showTotal:true, items:[
       {label:'Laki-laki', value:620, tone:'male'},
       {label:'Perempuan', value:540, tone:'female'}]}},
    /* Spec 4: tahapan, yang terakhir adalah tujuan */
    {type:'donut', size:6, label:'Progres desa ramah gajah', source:SRC, year:'2025',
     data:{unit:'desa', goal:true, share:true, items:[
       {label:'Direncanakan', value:8},
       {label:'Dipersiapkan', value:2},
       {label:'Berjalan', value:0}]}}
  ];

  PECI.facts.page({   /* CMS: section questions */
    sections:{'h-aksi':'Apa yang dilakukan warga?', 'h-angka':'Siapa yang didampingi?'}
  });
  function renderFacts(){ PECI.facts.render(document.getElementById('cm-facts'), FACTS, {color:TOPIC, tones:TONES}); }

  /* ---------- Aksi Masyarakat: the newest 4 stories from Berita & Artikel ----------
     Same layout as the homepage highlight (Kabar Terbaru): one big story on the left, three in a list, then the button. */
  var SHOW = 4, ALL_HREF = 'berita.html#topik=community&label=aksi';
  var MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function fmt(iso){ var p = iso.split('-'); return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
  function href(d){ return 'baca.html?id=' + encodeURIComponent(d.slug); }
  function pos(d){ return d.pos ? ' style="object-position:' + d.pos + '"' : ''; }
  function meta(d){ return '<span class="ax-meta"><span class="rule"></span><span class="lab">AKSI MASYARAKAT</span><time datetime="' + d.date + '">' + fmt(d.date) + '</time></span>'; }

  function renderAksi(){
    var box = document.getElementById('ax-body');
    var all = (window.NEWS || []).filter(function(d){ return d.topic === 'community' && d.label === 'aksi'; })
      .sort(function(a, b){ return a.date < b.date ? 1 : -1; });
    if (!all.length){
      box.innerHTML = '<div class="c-empty"><p class="c-empty-title">Belum ada cerita aksi masyarakat</p>' +
        '<p class="c-empty-text">Cerita akan muncul di sini setelah ditambahkan di Berita &amp; Artikel dengan label Aksi Masyarakat.</p></div>';
      return;
    }
    var f = all[0], rest = all.slice(1, SHOW);
    var btn = all.length > SHOW ? 'LIHAT SEMUA ' + all.length + ' AKSI' : 'LIHAT SEMUA AKSI';
    box.innerHTML =
      '<article class="ax-feat">' +
        '<a class="ax-media" href="' + href(f) + '"><img src="' + f.img + '" alt="' + esc(f.alt || '') + '"' + pos(f) + '>' +
        '<span class="ax-credit">© Tim PECI / WWF-Indonesia</span></a>' +
        meta(f) +
        '<a href="' + href(f) + '"><h3>' + esc(f.title) + '</h3></a>' +
        '<p class="ax-excerpt">' + esc(f.excerpt) + '</p>' +
      '</article>' +
      '<div class="ax-list">' + rest.map(function(d){
        return '<a class="ax-item" href="' + href(d) + '"><span class="thumb"><img src="' + d.img + '" alt=""' + pos(d) + '></span>' +
          '<span class="text">' + meta(d) + '<h4>' + esc(d.title) + '</h4><p>' + esc(d.excerpt) + '</p></span></a>';
      }).join('') +
      '<a class="btn btn-outline" href="' + ALL_HREF + '">' + btn + '</a></div>';
  }

  PECI.topic.init({
    renderers:{overview:function(){ renderFacts(); renderAksi(); }}
  });
})();
