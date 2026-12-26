/* Wildlife page: content + behaviour.
   FACTS is what the CMS will provide: one entry per field the client defined.
   Every entry has the same shape (see assets/js/facts.js). No chart code here. */
(function(){
  var css = getComputedStyle(document.body);
  var TOPIC = css.getPropertyValue('--topic').trim() || '#9A681C';
  var FEMALE = css.getPropertyValue('--female').trim();
  var MALE = css.getPropertyValue('--male').trim();
  var UNKNOWN = '#A8A397';

  var AGE = {
    calf:     {label:'Anak',       en:'Calf'},
    juvenile: {label:'Remaja',     en:'Juvenile'},
    subadult: {label:'Pradewasa',  en:'Subadult'},
    adult:    {label:'Dewasa',     en:'Adult'}
  };
  if (window.PECI_CMS && PECI_CMS.bands) PECI_CMS.bands.forEach(function(b){ if (AGE[b[0]]) AGE[b[0]].label = b[1]; });   /* age band names from Katalog Gajah */

  /* Catalog entries use only spec fields: nama, jenis kelamin, estimasi usia, kelompok usia, foto.
     Example data for layout: names and photos are placeholders, counts follow the spec.
     Spec: 20 betina + 14 jantan = 34, but age groups sum to 38, so 4 calves have no sex recorded yet. */
  /* Example photos, picked so they fit the record: only males get the tusker, young ones get the calf photo. */
  var PHOTOS = {
    tusker: {src:'assets/gajah/sungai.webp', pos:'45% 55%'},
    young:  {src:'assets/gajah/anak.webp',   pos:'40% 55%'},
    adult: [
      {src:'assets/gajah/lumpur.webp', pos:'45% 55%'},
      {src:'assets/gajah/hutan.webp',  pos:'50% 55%'},
      {src:'assets/gajah/bukit.webp',  pos:'55% 60%'}
    ]
  };
  function pickPhoto(sex, group, n){
    if (group === 'calf' || group === 'juvenile') return PHOTOS.young;
    if (sex === 'M' && n % 2 === 0) return PHOTOS.tusker;
    return PHOTOS.adult[n % PHOTOS.adult.length];
  }
  var NAMES = {
    F:['Dara', 'Melati', 'Intan', 'Sari', 'Wulan', 'Kemala', 'Putri', 'Ratna', 'Ayu', 'Laila', 'Rinai', 'Seruni', 'Tiara', 'Cahaya',
       'Kirana', 'Mawar', 'Nirmala', 'Puspa', 'Sekar', 'Lestari'],
    M:['Bima', 'Guntur', 'Tegar', 'Bintang', 'Rimba', 'Bayu', 'Sakti', 'Arjuna', 'Raja', 'Halilintar', 'Gagah', 'Samudra', 'Damar', 'Perkasa'],
    U:['Embun', 'Senja', 'Awan', 'Rintik']
  };
  var BODY = [
    {photo:{src:'assets/body/telinga.webp', pos:'50% 50%'}, caption:'Telinga'},
    {photo:{src:'assets/body/ekor.webp',    pos:'50% 50%'}, caption:'Ekor'},
    {photo:{src:'assets/body/kaki.webp',    pos:'50% 50%'}, caption:'Kaki'},
    {photo:{src:'assets/body/belalai.webp', pos:'50% 50%'}, caption:'Belalai'}
  ];
  function buildCatalog(){
    var groups = [].concat(rep('adult', 18), rep('subadult', 9), rep('juvenile', 7), rep('calf', 4));
    var ages = {adult:[38,31,27,45,22,19,34,29,41,24,17,36,21,30,26,18,33,20],
                subadult:[12,9,14,10,8,13,11,9,15], juvenile:[5,3,6,4,7,4,5], calf:[1,2,1,2]};
    var used = {adult:0, subadult:0, juvenile:0, calf:0}, named = {F:0, M:0, U:0};
    var sexes = '';
    for (var i = 0; i < 34; i++) sexes += (i % 5 === 1 || i % 5 === 3 || i % 7 === 6) ? 'M' : 'F';
    sexes = fixCount(sexes, 'M', 14) + 'UUUU';
    return groups.map(function(g, i){
      var sx = sexes[i], name = NAMES[sx][named[sx]++];
      var ph = pickPhoto(sx, g, i);
      /* gallery: spec "foto detail bagian tubuh" (foto + keterangan), donor only. Example: same 4 sample photos for every elephant. */
      var gallery = BODY;
      return {slug:name.toLowerCase(), name:name, sex:sx === 'U' ? null : sx, age:ages[g][used[g]++], group:g, photo:ph, gallery:gallery};
    }).sort(function(a, b){ return a.name.localeCompare(b.name, 'id'); });
  }
  function rep(v, n){ var a = []; while (n--) a.push(v); return a; }
  function fixCount(s, ch, want){
    var a = s.split(''), have = a.filter(function(c){ return c === ch; }).length, i = a.length - 1;
    while (have > want && i >= 0){ if (a[i] === ch){ a[i] = 'F'; have--; } i--; }
    i = 0; while (have < want && i < a.length){ if (a[i] !== ch){ a[i] = ch; have++; } i += 2; }
    return a.join('');
  }


  var FACTS = {
    status: [
      {type:'status', size:12, label:'Status IUCN',
       context:'Artinya, risiko punahnya sangat tinggi dalam waktu dekat.',
       source:'IUCN Red List', link:{text:'Lihat penilaian di situs IUCN', href:'https://www.iucnredlist.org/species/199856/9129626'},
       data:{active:'CR', marker:'Gajah sumatera', steps:[
         {code:'NE', name:'Belum dievaluasi'}, {code:'DD', name:'Kurang data'},
         {code:'LC', name:'Risiko rendah'}, {code:'NT', name:'Hampir terancam'}, {code:'VU', name:'Rentan'},
         {code:'EN', name:'Genting'}, {code:'CR', name:'Kritis'}, {code:'EW', name:'Punah di alam liar'}, {code:'EX', name:'Punah'}]}}
    ],
    population: [
      {type:'stat', size:4, label:'Populasi saat ini',
       /* TODO copy: konfirmasi klaim ke tim */
       context:'Salah satu kawanan gajah sumatera yang masih bertahan di koridor Peusangan.',
       source:'Tim PECI, WWF-Indonesia', year:'2025',
       /* TODO: angka dummy, ganti dengan data terverifikasi dari klien */
       data:{value:38, unit:'gajah', line:{before:'hidup dalam', value:6, unit:'kelompok'}}},
      {type:'trend', size:8, label:'Jumlah gajah',
       context:'Di populasi sekecil ini, setiap individu baru berarti besar bagi masa depan kawanan.',
       source:'Tim PECI, WWF-Indonesia', year:'2020 sampai 2025',
       data:{unit:'gajah', points:[[2020, 28], [2021, 30], [2022, 31], [2023, 33], [2024, 35], [2025, 38]]}},
      {type:'composition', size:7, label:'Jenis kelamin',
       context:'Betina adalah kunci kawanan: mereka yang melahirkan dan memimpin kelompok.',
       source:'Tim PECI, WWF-Indonesia', year:'2025',
       data:{unit:'gajah', focus:'Betina', items:[{label:'Betina', value:20, tone:'female'}, {label:'Jantan', value:14, tone:'male'}]}},
      {type:'trend', size:5, label:'Jumlah kelompok',
       context:'Gajah hidup berkelompok, biasanya dipimpin betina tertua yang hafal jalur jelajah.',
       source:'Tim PECI, WWF-Indonesia', year:'2020 sampai 2025',
       data:{unit:'kelompok', points:[[2020, 4], [2021, 4], [2022, 5], [2023, 5], [2024, 6], [2025, 6]]}},
      {type:'composition', size:12, label:'Struktur umur',
       context:'Masih ada anak gajah, artinya kawanan ini masih berkembang biak.',
       source:'Tim PECI, WWF-Indonesia', year:'2025',
       data:{unit:'gajah', items:[
         {label:'Dewasa', value:18}, {label:'Pradewasa', value:9},
         {label:'Remaja', value:7}, {label:'Anak', value:4}]}}
    ],
    conflict: [
      {type:'trend', size:7, label:'Konflik manusia dan gajah',
       context:'Lebih sedikit konflik berarti kebun warga lebih aman dan gajah tidak terluka.',
       source:'Tim PECI, WWF-Indonesia', year:'2022 sampai 2025',
       data:{unit:'kejadian', points:[[2022, 100], [2023, 85], [2024, 72], [2025, 60]]}},
      {type:'list', size:5, label:'Strategi pengelolaan',
       title:'Strategi pengelolaan konflik manusia dan gajah',
       source:'Tim PECI, WWF-Indonesia',
       data:{items:[
         {icon:'fence', title:'Pencegahan dan mitigasi', text:'Gajah dijaga agar tidak masuk ke kebun dan rumah warga.', href:'baca.html?id=pagar-listrik-kebun'},
         {icon:'patrol', title:'Patroli dan monitoring', text:'Tim memantau kawanan, jadi warga bisa bersiap sebelum gajah datang.', href:'baca.html?id=patroli-gabungan-koridor'},
         {icon:'community', title:'Kelompok mitigasi masyarakat', text:'Warga desa dilatih menghalau gajah dengan cara yang aman.', href:'baca.html?id=pelatihan-mitigasi-desa'}]}}
    ],
    technology: [
      {type:'cards', size:12, flat:true, label:'Teknologi konservasi',
       context:'Sebagian besar alat ini membantu satu hal: tahu lebih cepat saat gajah mendekat.',
       source:'Tim PECI, WWF-Indonesia',
       data:{items:[
         {icon:'sound', photo:'assets/tech/bioakustik.webp', name:'Bioakustik', text:'Merekam suara frekuensi rendah gajah, lalu mengirim peringatan dini ke petugas dan warga.'},
         {icon:'gps', photo:'assets/tech/kalung-gps.webp', name:'Kalung GPS', text:'Melacak pergerakan gajah secara langsung, jadi area rawan konflik diketahui lebih awal.'},
         {icon:'drone', photo:'assets/tech/drone-termal.webp', name:'Drone termal', text:'Melihat gajah di malam hari atau cuaca buruk dan membantu memperkirakan jumlah populasi.'},
         {icon:'thermal', photo:'assets/tech/kamera-termal.webp', name:'Kamera termal genggam', text:'Membantu tim patroli melihat gajah dalam gelap dan bergerak lebih cepat.'},
         {icon:'efence', photo:'assets/tech/pagar-listrik.webp', name:'Pagar listrik komunal', text:'Dikelola bersama warga untuk menahan gajah masuk kebun tanpa melukainya.'}]}}
    ]
  };

  PECI.facts.page({   /* CMS: section questions + story card */
    sections:{'h-status':'Seberapa terancam gajah sumatera?', 'h-pop':'Berapa gajah di Peusangan?',
              'h-hec':'Bagaimana warga hidup berdampingan?', 'h-tech':'Alat apa yang dipakai di lapangan?'},
    story:{title:'Kabar dari lapangan', text:'Patroli, teknologi, dan kisah warga yang hidup berdampingan dengan gajah sumatera.'}
  });
  function renderFacts(panel){
    panel.querySelectorAll('[data-facts]').forEach(function(grid){
      PECI.facts.render(grid, FACTS[grid.dataset.facts], {color:TOPIC, tones:{female:FEMALE, male:MALE, muted:UNKNOWN}});
    });
  }
  function renderOverview(){
    const root=document.getElementById('overview');renderFacts(root);
    if(!document.getElementById('unknown-sex')){
      const note=document.createElement('p');note.id='unknown-sex';note.className='f-context';
      const unknown=DATA.catalog.filter(x=>!x.sex).length;
      note.textContent=window.PECI_LANG==='en'?'Unknown sex: '+unknown+'. Percentages use only catalogued elephants of known sex.':'Jenis kelamin belum diketahui · '+unknown+' individu. Persentase hanya mencakup individu katalog dengan jenis kelamin diketahui.';
      root.querySelector('[data-facts="population"]').after(note);
    }
  }
  function renderAksi(){ renderFacts(document.getElementById('aksi')); }

  var DATA = {catalog: (window.PECI_CMS && PECI_CMS.catalog) || buildCatalog()};   /* dashboard Katalog Gajah when published, else the sample */


  /* ---------------- Katalog ---------------- */
  var AGE_ORDER = ['calf', 'juvenile', 'subadult', 'adult'];
  var state = {q:'', sex:[], age:[]}, list = [], current = null;
  var grid = document.getElementById('catalog');
  var countEl = document.getElementById('count');
  var profile = document.getElementById('profile');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Donor access comes from login later. For the prototype it follows the demo role switcher (role.js). */
  function isDonor(){ return PECI.role.isDonor() || PECI.accounts.allowed('catalog'); }
  var LOCK = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 0a3.5 3.5 0 0 0-3.5 3.5V6H1.5A1.5 1.5 0 0 0 0 7.5v5A1.5 1.5 0 0 0 1.5 14h9a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 10.5 6H9.5V3.5A3.5 3.5 0 0 0 6 0zm-2 3.5a2 2 0 1 1 4 0V6H4z"/></svg>';
  function sexKey(s){ return s || 'U'; }
  function sexLabel(s){ return s === 'F' ? 'Betina' : s === 'M' ? 'Jantan' : 'Belum diketahui'; }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]; }); }

  function filtered(){
    return DATA.catalog.filter(function(e){
      return (!state.q || e.name.toLowerCase().indexOf(state.q) > -1) &&
             (!state.sex.length || state.sex.includes(sexKey(e.sex))) && (!state.age.length || state.age.includes(e.group||'unknown'));
    });
  }
  /* "38 gajah", "20 gajah betina", "11 gajah betina dewasa", "1 gajah bernama \"mel\"" */
  function countText(){
    var t = list.length + ' gajah';
    if (state.q) t += ' bernama "' + state.q + '"';
    return t;
  }
  function renderCatalog(){
    list = filtered();
    countEl.textContent = countText();
    grid.innerHTML = '';
    if (!list.length){
      var none = !DATA.catalog.length;
      var li = document.createElement('li');
      li.innerHTML = '<div class="c-empty"><p class="c-empty-title">' + (none ? 'Data belum tersedia' : 'Tidak ada gajah yang cocok') + '</p>' +
        '<p class="c-empty-text">' + (none ? 'Katalog gajah belum diisi.' : 'Coba nama lain atau hapus filter.') + '</p>' +
        (none ? '' : '<button type="button" class="btn btn-outline" id="reset">HAPUS FILTER</button>') + '</div>';
      grid.appendChild(li);
      var r = document.getElementById('reset'); if (r) r.addEventListener('click', resetFilters);
      return;
    }
    var frag = document.createDocumentFragment();
    list.forEach(function(e){
      var li = document.createElement('li'), k = sexKey(e.sex);
      li.innerHTML =
        '<button type="button" class="tile" data-slug="' + e.slug + '" aria-current="false">' +
          '<span class="tile-photo"><img src="' + e.photo.src + '" alt="" loading="lazy" width="300" height="225" style="object-position:' + e.photo.pos + '">' +
          '<span class="tile-sex sex-' + k + '">' + sexLabel(e.sex) + '</span></span>' +
          '<span class="tile-name">' + esc(e.name) + '</span>' +
          '<span class="tile-meta">' + (e.group && e.age != null ? AGE[e.group].label + ', ± ' + e.age + ' tahun' : 'Usia N/A') + '</span>' +
        '</button>';
      frag.appendChild(li);
    });
    grid.appendChild(frag);
    if (!current || list.indexOf(current) < 0) select(list[0]);
    else markCurrent(false);
  }

  function markCurrent(scroll){
    grid.querySelectorAll('.tile').forEach(function(t){
      var on = !!current && t.dataset.slug === current.slug;
      t.setAttribute('aria-current', String(on));
      if (on && scroll){
        var r = t.getBoundingClientRect(), top = document.querySelector('.cat-bar').getBoundingClientRect().bottom;
        if (r.top < top || r.bottom > window.innerHeight) window.scrollBy({top: r.top - top - 24, behavior: reduceMotion ? 'auto' : 'smooth'});
      }
    });
  }

  function select(e, scroll){
    if (!e) return;
    var first = !current;
    current = e;
    markCurrent(scroll);
    if (location.hash.indexOf('#katalog') === 0) history.replaceState(null, '', '#katalog/' + e.slug);
    var paint = function(){
      var img = document.getElementById('p-photo');
      img.src = e.photo.src; img.style.objectPosition = e.photo.pos; img.alt = 'Foto ' + e.name;
      document.getElementById('p-name').textContent = e.name;
      var k = sexKey(e.sex);
      document.getElementById('p-sex').innerHTML = '<span class="sex-tag sex-' + k + '">' + sexLabel(e.sex) + '</span>';
      document.getElementById('p-age').textContent = e.age == null ? 'Usia N/A' : '± ' + e.age + ' tahun';
      var shades = PECI.facts.ramp(TOPIC, AGE_ORDER.length);
      document.getElementById('p-stage').innerHTML = AGE_ORDER.map(function(g, n){
        var on = g === e.group;
        return '<li class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="step"' : '') + '><span class="bar" style="background:' + shades[n] + '"></span>' + AGE[g].label + '</li>';
      }).join('');
      var gal = e.gallery || [], lock = document.getElementById('p-locked');
      lock.hidden = !gal.length;
      lock.innerHTML = gal.slice(0, 4).map(function(g, n){
        return '<button type="button" class="locked-thumb" data-i="' + n + '" aria-label="Lihat foto detail ' + (n + 1) + ' dari ' + gal.length + '">' +
          '<img src="' + (isDonor()?esc(g.photo.src):esc(current.photo.src)) + '" alt="" width="80" height="80" style="object-position:' + g.photo.pos + '">' + (isDonor() ? '' : LOCK) + '</button>';
      }).join('') + '<p class="locked-text">' + gal.length + ' foto detail tubuh ' + esc(e.name) + (isDonor() ? '' : ', khusus donatur') + '</p>';
      lock.classList.toggle('open', isDonor());
      document.getElementById('p-donate').textContent = 'DUKUNG ' + e.name.toUpperCase();
      document.getElementById('p-note').textContent = 'Donasi disalurkan untuk perlindungan gajah Peusangan, termasuk ' + e.name + '.';
      profile.classList.remove('swap');
    };
    if (first || reduceMotion) paint();
    else { profile.classList.add('swap'); setTimeout(paint, 160); }
  }
  function step(n){
    if (!list.length) return;
    var i = list.indexOf(current);
    select(list[(i + n + list.length) % list.length], false);
  }

  function setChips(attr, val){
    document.querySelectorAll('.chip[data-' + attr + ']').forEach(function(c){ c.setAttribute('aria-pressed', String(c.dataset[attr]?val.includes(c.dataset[attr]):!val.length)); });
  }
  function resetFilters(){
    state = {q:'', sex:[], age:[]};
    document.getElementById('q').value = '';
    setChips('sex', ''); setChips('age', '');
    renderCatalog();
  }
  document.getElementById('q').addEventListener('input', function(e){ state.q = e.target.value.trim().toLowerCase(); renderCatalog(); });
  document.querySelectorAll('.chip').forEach(function(c){
    c.addEventListener('click', function(){
      var attr = 'sex' in c.dataset ? 'sex' : 'age';
      const k=c.dataset[attr],a=state[attr];state[attr]=!k?[]:a.includes(k)?a.filter(x=>x!==k):[...a,k];
      setChips(attr, state[attr]);
      renderCatalog();
    });
  });
  grid.addEventListener('click', function(ev){
    var t = ev.target.closest('.tile'); if (!t) return;
    select(DATA.catalog.filter(function(x){ return x.slug === t.dataset.slug; })[0], false);
  });
  document.getElementById('p-prev').addEventListener('click', function(){ step(-1); });
  document.getElementById('p-next').addEventListener('click', function(){ step(1); });
  document.getElementById('random').addEventListener('click', function(){
    if (list.length < 2) return;
    var pick; do { pick = list[Math.floor(Math.random() * list.length)]; } while (pick === current);
    select(pick, false);
  });

  /* Foto detail popup: locked preview for the public, full photos for donors */
  var gdlg = document.getElementById('gallery'), gIndex = 0, gOpener = null;
  function gShow(i){
    var gal = current.gallery; gIndex = (i + gal.length) % gal.length;
    var g = gal[gIndex], img = document.getElementById('g-img');
    img.src = isDonor()?g.photo.src:current.photo.src; img.style.objectPosition = g.photo.pos;
    img.alt = isDonor() ? g.caption + ' ' + current.name : '';
    document.getElementById('g-caption').textContent = isDonor() ? g.caption : 'Foto terkunci';
    document.getElementById('g-count').textContent = (gIndex + 1) + ' / ' + gal.length;
    document.querySelectorAll('#g-thumbs button').forEach(function(b, n){ b.setAttribute('aria-current', String(n === gIndex)); });
  }
  function gOpen(i, opener){
    var gal = current.gallery || []; if (!gal.length) return;
    gOpener = opener;
    gdlg.classList.toggle('locked', !isDonor());
    document.getElementById('g-title').textContent = 'Foto detail tubuh ' + current.name;
    document.getElementById('g-lock-text').textContent = gal.length + ' foto detail tubuh ' + current.name + ' terbuka untuk donatur.';
    document.getElementById('g-donate').textContent = 'DUKUNG ' + current.name.toUpperCase();
    document.getElementById('g-thumbs').innerHTML = gal.map(function(g, n){
      return '<button type="button" data-i="' + n + '" aria-label="Foto ' + (n + 1) + '"><img src="' + (isDonor()?esc(g.photo.src):esc(current.photo.src)) + '" alt="" width="64" height="48" style="object-position:' + g.photo.pos + '"></button>';
    }).join('');
    gShow(i);
    gdlg.showModal();
  }
  document.getElementById('p-locked').addEventListener('click', function(ev){
    var b = ev.target.closest('.locked-thumb'); if (b) gOpen(+b.dataset.i, b);
  });
  document.getElementById('g-thumbs').addEventListener('click', function(ev){
    var b = ev.target.closest('button'); if (b) gShow(+b.dataset.i);
  });
  document.getElementById('g-prev').addEventListener('click', function(){ gShow(gIndex - 1); });
  document.getElementById('g-next').addEventListener('click', function(){ gShow(gIndex + 1); });
  gdlg.querySelector('.gallery-close').addEventListener('click', function(){ gdlg.close(); });
  /* demo role switch: repaint the profile, and an open gallery locks or unlocks on the spot */
  document.addEventListener('peci:role', function(){
    if (current) select(current, false);
    if(!isDonor()){gdlg.close();document.getElementById('g-img').removeAttribute('src');document.getElementById('g-thumbs').replaceChildren();}else if(gdlg.open)gShow(gIndex);
  });
  gdlg.addEventListener('click', function(ev){ if (ev.target === gdlg) gdlg.close(); });
  gdlg.addEventListener('keydown', function(ev){
    if (ev.key === 'ArrowRight'){ ev.preventDefault(); gShow(gIndex + 1); }
    if (ev.key === 'ArrowLeft'){ ev.preventDefault(); gShow(gIndex - 1); }
  });
  gdlg.addEventListener('close', function(){ if (gOpener && gOpener.isConnected) gOpener.focus(); });

  /* Arrow keys move between elephants while the catalog is open (not while typing or on tabs) */
  document.addEventListener('keydown', function(ev){
    if (document.getElementById('katalog').hidden || gdlg.open) return;
    var a = document.activeElement;
    if (/INPUT|SELECT|TEXTAREA/.test(a.tagName) || a.getAttribute('role') === 'tab') return;
    if (ev.key === 'ArrowRight'){ ev.preventDefault(); step(1); }
    if (ev.key === 'ArrowLeft'){ ev.preventDefault(); step(-1); }
  });

  /* ---------------- Tabs, hero (shared: assets/js/topic.js) ---------------- */
  document.querySelectorAll('.js-cat-count').forEach(function(el){ el.textContent = DATA.catalog.length; });
  PECI.topic.init({
    renderers:{overview:renderOverview, katalog:renderCatalog, aksi:renderAksi},
    redraw:['overview', 'aksi'],
    onShow:function(id, parts){
      if (id !== 'katalog' || !parts[1]) return;
      var hit = DATA.catalog.filter(function(e){ return e.slug === parts[1]; })[0];
      if (hit && hit !== current){ if (list.indexOf(hit) < 0) resetFilters(); select(hit, true); }
    },
    afterTabClick:function(id){ if (id === 'katalog' && current) history.replaceState(null, '', '#katalog/' + current.slug); }
  });
})();
