/* Halaman website > Topik (Wildlife, Habitat, Community, Livelihood). Layout A (sama dengan Home):
   kiri urutan section per tab, tengah halaman topik asli di iframe (dipatch dari W), kanan panel edit.
   Angka tidak pernah diketik di sini: setiap kartu data menunjukkan modul sumbernya (pemetaan tetap, SRC).
   Yang diedit: hero (subjudul, narasi, foto), kartu "Kabar dari lapangan", judul pertanyaan, kalimat konteks,
   serta isi naratif (strategi konflik Wildlife, habitat inti Habitat).
   PROTOTYPE: isi awal dibaca dari halaman website itu sendiri; EN belum ada di website, jadi kosong. */
window.PECI_TOPIK = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-topik-v1', FEAT = 'topik';
  const statuses={NE:'Belum dievaluasi',DD:'Kurang data',LC:'Risiko rendah',NT:'Hampir terancam',VU:'Rentan',EN:'Genting',CR:'Kritis',EW:'Punah di alam liar',EX:'Punah'};
  var NAME = {wildlife:'Wildlife', habitat:'Habitat', community:'Community', livelihood:'Livelihood'};
  var LIM = {nt:50, ntx:160, nb:30, sub:80, lead:240, title:90, ctx:200, it:60, itx:200, alt:120, st:60, stx:160};
  /* fixed source per card (by section heading id, card order). NARR = isi naratif, diedit di sini. */
  /* card -> exact source item (module label, route incl. item key, item name as it appears in that module) */
  var SRC = {
    'h-status':[['IUCN Red List', '', 'Pilih kategori sesuai penilaian resmi IUCN']],
    'h-pop':[['Angka Kunci', 'angka-kunci/ind', 'Individu gajah di lanskap'], ['Dataset Statistik', 'dataset/pop', 'Tren populasi gajah (panel jumlah gajah)'], ['Katalog Gajah', 'katalog-gajah', 'dihitung otomatis dari individu yang tayang'], ['Dataset Statistik', 'dataset/pop', 'Tren populasi gajah (panel jumlah kelompok)'], ['Katalog Gajah', 'katalog-gajah', 'dihitung otomatis dari individu yang tayang']],
    'h-hec':[['Dataset Statistik', 'dataset/conflict', 'Tren konflik manusia dan gajah'], 'NARR'],
    'h-tech':[['Teknologi Konservasi', 'teknologi', 'semua alat yang tayang']],
    'h-umum':[['Angka Kunci', 'angka-kunci', 'Luas lanskap Peusangan, Kawasan habitat gajah, Area pengelolaan habitat']],
    'h-gambaran':[['Dataset Statistik', 'dataset/forest', 'Tren tutupan hutan']],
    'h-inti':['NARR'],
    'h-pakan':[['Katalog Pakan', 'katalog-pakan', 'semua tumbuhan yang tayang']],
    'h-angka':[['Angka Kunci', 'angka-kunci/com', 'Kelompok warga didampingi'], ['Dataset Statistik', 'dataset/gender', 'Penerima manfaat menurut jenis kelamin'], ['Dataset Statistik', 'dataset/village', 'Progres desa ramah gajah']],
    'h-agro':[['Angka Kunci', 'angka-kunci', 'Realisasi agroforestri dan Target agroforestri']],
    'h-tanam':[['Dataset Statistik', 'dataset/commodity', 'Luas per komoditas']],
    'h-petani':[['Data Petani', 'data-petani', 'ringkasan dari CSV petani']],
    'h-bibit':[['Data Petani', 'data-petani', 'jenis bibit dari CSV petani']]
  };
  var WHOLE = {'h-katalog':['Katalog Gajah', 'katalog-gajah', 'Daftar dan profil individu diambil dari Katalog Gajah.'],
    'h-aksi':['Berita & Artikel', 'berita', '4 cerita terbaru bertopik Community dengan label Aksi Masyarakat.']};
  var A, all = {}, W, topic = 'wildlife', sel = 'hero', lang = 'id', dirty = false, err = '', demoFail = false, state = 'normal', restoreNav = null, FR = null;

  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  /* starting English for the website's own Indonesian text (draft translation, to be reviewed by the team) */
  var TR = {"Satu lahan dapat ditanami beberapa komoditas. Luas tiap komoditas tidak dapat dijumlahkan sebagai luas lahan unik.":"Plots can support multiple crops. Do not sum these areas.", "Setiap gajah punya nama": "Every elephant has a name", "Kenali {jumlah} gajah di lanskap Peusangan, lalu pilih yang ingin Anda dukung.": "Meet {jumlah} elephants in the Peusangan landscape, then choose the one you want to support.", "LIHAT KATALOG GAJAH": "SEE THE ELEPHANT CATALOG", "Mereka yang dijaga alat ini": "The ones these tools protect", "Hutan ini rumah mereka": "This forest is their home", "Donasi Anda membantu menjaga dan memulihkan habitat gajah di lanskap Peusangan.": "Your donation helps protect and restore elephant habitat in the Peusangan landscape.", "DUKUNG HABITAT GAJAH": "SUPPORT ELEPHANT HABITAT", "Bantu jaga ruang hidup mereka": "Help protect their living space", "Dukung warga yang berbagi ruang": "Support the people who share their space", "Donasi Anda membantu warga Peusangan hidup aman dan sejahtera berdampingan dengan gajah.": "Your donation helps Peusangan communities live safely and prosper alongside elephants.", "DUKUNG MASYARAKAT PEUSANGAN": "SUPPORT PEUSANGAN COMMUNITIES", "Kebun yang memberi hidup": "Gardens that sustain lives", "Donasi Anda membantu petani di lanskap Peusangan menanam dan merawat kebun agroforestri yang ramah gajah.": "Your donation helps farmers in the Peusangan landscape plant and care for elephant-friendly agroforestry gardens.", "DUKUNG USAHA RAMAH GAJAH": "SUPPORT ELEPHANT-SAFE FARMS", "Satu bibit, satu langkah": "One seedling, one step", "Donasi Anda membantu petani menanam lebih banyak bibit di kebun agroforestri yang ramah gajah.": "Your donation helps farmers plant more seedlings in elephant-friendly agroforestry gardens.", "Perlindungan dan Pengelolaan Satwa Liar": "Wildlife Protection and Management", "Upaya memastikan satwa liar dapat hidup secara aman, sehat, dan lestari.": "Efforts to ensure wildlife can live safely, healthily, and sustainably.", "Kawanan gajah sumatera di padang rumput, dilihat dari udara": "A herd of Sumatran elephants on a grassland, seen from the air", "Gajah jantan bergading menyeberangi sungai berbatu di tepi hutan": "A tusked male elephant crossing a rocky river at the forest edge", "Gajah sumatera makan daun di semak hutan": "A Sumatran elephant eating leaves in the forest undergrowth", "Kabar dari lapangan": "News from the field", "Patroli, teknologi, dan kisah warga yang hidup berdampingan dengan gajah sumatera.": "Patrols, technology, and stories of people living alongside Sumatran elephants.", "Seberapa terancam gajah sumatera?": "How threatened is the Sumatran elephant?", "Berapa gajah di Peusangan?": "How many elephants live in Peusangan?", "Kenali dan dukung gajah Peusangan": "Meet and support the Peusangan elephants", "Bagaimana warga hidup berdampingan?": "How do people live alongside elephants?", "Alat apa yang dipakai di lapangan?": "What tools are used in the field?", "Artinya, risiko punahnya sangat tinggi dalam waktu dekat.": "This means its risk of extinction in the near future is extremely high.", "Salah satu kawanan gajah sumatera yang masih bertahan di koridor Peusangan.": "One of the Sumatran elephant herds still surviving in the Peusangan corridor.", "Di populasi sekecil ini, setiap individu baru berarti besar bagi masa depan kawanan.": "In a population this small, every new individual matters greatly for the herd's future.", "Betina adalah kunci kawanan: mereka yang melahirkan dan memimpin kelompok.": "Females are key to the herd: they give birth and lead the groups.", "Gajah hidup berkelompok, biasanya dipimpin betina tertua yang hafal jalur jelajah.": "Elephants live in groups, usually led by the oldest female who knows the roaming routes.", "Masih ada anak gajah, artinya kawanan ini masih berkembang biak.": "There are still calves, which means this herd is still breeding.", "Lebih sedikit konflik berarti kebun warga lebih aman dan gajah tidak terluka.": "Fewer conflicts mean safer farms for people and no injured elephants.", "Sebagian besar alat ini membantu satu hal: tahu lebih cepat saat gajah mendekat.": "Most of these tools help with one thing: knowing sooner when elephants approach.", "Pencegahan dan mitigasi": "Prevention and mitigation", "Gajah dijaga agar tidak masuk ke kebun dan rumah warga.": "Elephants are kept from entering farms and homes.", "Patroli dan monitoring": "Patrols and monitoring", "Tim memantau kawanan, jadi warga bisa bersiap sebelum gajah datang.": "The team monitors the herds, so people can prepare before elephants arrive.", "Kelompok mitigasi masyarakat": "Community mitigation groups", "Warga desa dilatih menghalau gajah dengan cara yang aman.": "Villagers are trained to drive elephants away safely.", "Perlindungan dan Pengelolaan Habitat": "Habitat Protection and Management", "Upaya menjaga, memulihkan, dan mengelola bentang alam agar tetap mampu mendukung keberlangsungan hidup satwa liar sekaligus memberikan ruang yang aman bagi masyarakat.": "Efforts to protect, restore, and manage the landscape so it can keep supporting wildlife while giving people a safe space to live.", "Hutan hujan berkabut di perbukitan": "Misty rainforest in the hills", "Gajah di padang rumput dengan perbukitan berhutan di belakangnya": "An elephant on a grassland with forested hills behind it", "Gajah berjalan di jalan tanah di tepi kebun sawit": "An elephant walking on a dirt road beside an oil palm plantation", "Restorasi lahan, koridor satwa, dan kerja warga memulihkan rumah gajah di Peusangan.": "Land restoration, wildlife corridors, and community work are restoring the elephants' home in Peusangan.", "Seberapa luas rumah gajah Peusangan?": "How large is the Peusangan elephants' home?", "Bagaimana hutan berubah?": "How is the forest changing?", "Bagaimana habitat inti dijaga?": "How is the core habitat protected?", "Apa yang dimakan gajah?": "What do elephants eat?", "Area kelola dipilih di jalur jelajah dan sumber pakan utama gajah.": "Managed areas are chosen along the elephants' roaming routes and main food sources.", "Saat hutan menyusut, gajah kehilangan pakan dan jalur jelajah, lalu lebih sering masuk ke kebun warga.": "As forests shrink, elephants lose food and roaming routes, and enter farms more often.", "Enam cara tim menjaga bagian hutan yang paling dibutuhkan gajah.": "Six ways the team protects the parts of the forest elephants need most.", "Gajah dewasa bisa makan hingga 150 kg tumbuhan sehari, jadi hutan harus menyediakan pakan yang beragam.": "An adult elephant can eat up to 150 kg of plants a day, so the forest must provide varied food.", "EFG": "EFG", "Elephant Friendly Garden: kebun ramah gajah yang ditanam bersama warga di tepi habitat.": "Elephant Friendly Garden: elephant-friendly gardens planted with villagers at the habitat edge.", "Tower": "Tower", "Menara pantau untuk melihat pergerakan gajah dan gangguan hutan dari ketinggian.": "Watchtowers to observe elephant movements and forest disturbances from above.", "Biochar": "Biochar", "Arang hayati dari sisa tanaman untuk menyuburkan tanah di lahan yang dipulihkan.": "Biochar made from crop residue to enrich the soil on restored land.", "Connectivity": "Connectivity", "Koridor yang menyambung petak hutan, supaya gajah bisa berpindah tanpa melewati kebun warga.": "Corridors linking forest patches, so elephants can move without crossing farms.", "Salt lick": "Salt lick", "Sumber garam mineral alami yang dibutuhkan gajah, dijaga agar tetap bisa dijangkau.": "Natural mineral salt sources elephants need, kept within their reach.", "Feeding": "Feeding", "Area tanaman pakan di dalam habitat, supaya gajah tidak perlu mencari makan ke kebun.": "Food plant areas inside the habitat, so elephants don't need to forage on farms.", "Penguatan Kesejahteraan dan Ketahanan Masyarakat": "Strengthening Community Welfare and Resilience", "Upaya membangun masyarakat yang aman, tangguh, dan memiliki kapasitas untuk hidup berdampingan secara harmonis dengan satwa liar.": "Efforts to build safe, resilient communities with the capacity to live in harmony with wildlife.", "Warga desa berkumpul dalam kegiatan bersama": "Villagers gathering for a community activity", "Warga dan tim PECI menanam bibit di kebun ramah gajah": "Villagers and the PECI team planting seedlings in an elephant-friendly garden", "Dua petugas berjaga di menara pantau": "Two rangers on watch in a watchtower", "Apa yang dilakukan warga?": "What are the communities doing?", "Siapa yang didampingi?": "Who do we support?", "Pengembangan Mata Pencaharian Ramah Satwa Liar": "Developing Wildlife-Friendly Livelihoods", "Upaya memperkuat ketahanan ekonomi dan keberlanjutan mata pencaharian masyarakat melalui pengembangan kegiatan ekonomi yang selaras dengan prinsip konservasi satwa liar.": "Efforts to strengthen communities' economic resilience and sustainable livelihoods through economic activities aligned with wildlife conservation principles.", "Petani memetik buah kopi di kebun": "A farmer picking coffee cherries in a garden", "Tim PECI dan warga menanam bibit di kebun ramah gajah": "The PECI team and villagers planting seedlings in an elephant-friendly garden", "Kebun agroforestri, kopi, dan usaha warga yang tumbuh tanpa mengorbankan rumah gajah.": "Agroforestry gardens, coffee, and local businesses that grow without sacrificing the elephants' home.", "Seberapa jauh agroforestri berjalan?": "How far has agroforestry progressed?", "Apa yang ditanam warga?": "What do farmers plant?", "Profil lahan agroforestri": "Agroforestry plots", "Ketersediaan bibit": "Available seedlings", "Lahan bertambah setiap musim tanam, mengikuti kesiapan bibit dan petani.": "The area grows every planting season, following the readiness of seedlings and farmers.", "Kopi dan kakao memberi hasil, sementara pohon seperti durian dan kemiri menjaga tutupan lahan.": "Coffee and cocoa provide income, while trees like durian and candlenut keep the land covered.", "Campuran tanaman buah dan kayu: memberi hasil untuk petani, dan tidak disukai gajah.": "A mix of fruit and timber trees: income for farmers, and not attractive to elephants."};
  function B(id){ return {id:id || '', en:(id && TR[id]) || ''}; }
  function loadAll(){ try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e){ all = {}; } }
  function persist(){ if (demoFail) return false; try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch (e){ return false; } }
  function canEdit(){ var l = A.level ? A.level(FEAT) : 'publish'; return l === 'publish'; }   /* langsung tayang tanpa draft: hanya level Publish */
  function L(o){ return (o && o[lang]) || ''; }
  function asset(p){ return !p || /^(https?:|data:|blob:|\.\.\/)/.test(p) ? p : '../' + p; }

  /* ---------- seed from the website's own DOM ---------- */
  function seedFrom(d){
    var t = d.querySelector('.t-hero'), m = {hero:{sub:B(t.querySelector('.sub').textContent.trim()), lead:B(t.querySelector('.lead').textContent.trim()), photos:[]}, story:null, secs:[], nexts:[], at:null, by:''};
    t.querySelectorAll('img.slide').forEach(function(im){ var fy = /center (\d+)%/.exec(im.getAttribute('style') || ''); m.hero.photos.push({src:im.getAttribute('src'), alt:B(im.getAttribute('alt')), fy:fy ? +fy[1] : 50}); });
    var st = d.querySelector('.t-stories'); if (st) m.story = {title:B(st.querySelector('.t-stories-title').textContent.trim()), text:B(st.querySelector('.t-stories-text').textContent.trim()), img:st.querySelector('img').getAttribute('src')};
    d.querySelectorAll('.t-panel').forEach(function(p){
      var tab = d.getElementById(p.getAttribute('aria-labelledby')); tab = tab ? tab.textContent.trim() : '';
      p.querySelectorAll('h2.section-title[id]').forEach(function(h){
        var id = h.id, s = {id:id, tab:tab, title:B(h.textContent.trim()), cards:[]};
        var root = h.closest('section') || h.closest('.t-panel'), grid = root.querySelector('.fact-grid');
        if (grid && !WHOLE[id]) grid.querySelectorAll(':scope > .f-card').forEach(function(c, i){
          var src = (SRC[id] || [])[i], lab = c.querySelector('.f-label'), ctx = c.querySelector('.f-context');
          var card = {label:lab ? lab.textContent.trim() : (c.querySelector('.f-headline') || {}).textContent || 'Kartu ' + (i + 1), ctx:ctx ? B(ctx.textContent.trim()) : null, src:src || null};
          if (src === 'NARR') card.items = [].map.call(c.querySelectorAll('.v-list > li, .v-cards > li'), function(li){ var p = li.querySelector('p'); return {t:B(li.querySelector('h4').textContent.trim()), d:B(p ? p.textContent.trim() : '')}; });
          var lk = c.querySelector('a.f-link'); if (lk) card.url = lk.getAttribute('href');
          s.cards.push(card);
        });
        m.secs.push(s);
      });
      p.querySelectorAll('.t-next').forEach(function(nx){ var i = m.nexts.length, pe = nx.querySelector('p'), c = pe.cloneNode(true), cc = c.querySelector('.js-cat-count'); if (cc) cc.replaceWith('{jumlah}');
        var bt = nx.querySelector('.btn'), bc = bt.cloneNode(true); bc.querySelectorAll('.visually-hidden').forEach(function(v){ v.remove(); });
        m.nexts.push({key:'next-' + i, tab:tab, title:B(nx.querySelector('.t-next-title').textContent.trim()), text:B(c.textContent.replace(/\s+/g, ' ').trim()), btn:B(bc.textContent.trim()), dest:/katalog/.test(bt.getAttribute('href')) ? 'Tab Katalog Gajah' : 'halaman donasi WWF-Indonesia'}); });
    });
    return m;
  }

  /* ---------- validation ---------- */
  function texts(m){
    var o = [['hero', m.hero.sub, 'Subjudul', LIM.sub], ['hero', m.hero.lead, 'Narasi', LIM.lead]];
    m.hero.photos.forEach(function(p, i){ o.push(['hero', p.alt, 'Teks alt foto ' + (i + 1), LIM.alt]); });
    if (m.story){ o.push(['story', m.story.title, 'Judul kartu berita', LIM.st], ['story', m.story.text, 'Teks kartu berita', LIM.stx]); }
    m.secs.forEach(function(s){ o.push([s.id, s.title, 'Judul pertanyaan', LIM.title]);
      s.cards.forEach(function(c){ if (c.ctx) o.push([s.id, c.ctx, 'Konteks ' + c.label, LIM.ctx]); (c.items || []).forEach(function(it, j){ o.push([s.id, it.t, 'Judul butir ' + (j + 1), LIM.it], [s.id, it.d, 'Teks butir ' + (j + 1), LIM.itx]); }); }); });
    (m.nexts || []).forEach(function(n){ o.push([n.key, n.title, 'Judul ajakan', LIM.nt], [n.key, n.text, 'Teks ajakan', LIM.ntx], [n.key, n.btn, 'Tombol', LIM.nb]); });
    return o;
  }
  function issues(){
    var out = [];
    texts(W).forEach(function(x){ if (!(x[1].id || '').trim()) out.push([x[0], x[2] + ' Indonesia masih kosong.', 'id']);
      else if (!(x[1].en || '').trim()) out.push([x[0], x[2] + ' English masih kosong.', 'en']);
      if ((x[1].id || '').length > x[3] || (x[1].en || '').length > x[3]) out.push([x[0], x[2] + ' lebih dari ' + x[3] + ' karakter.', 'len']); });
    W.secs.forEach(function(s){ s.cards.forEach(function(c){ if (c.url !== undefined && !/^https:\/\/[^\s.]+\.[^\s]+$/.test((c.url || '').trim())) out.push([s.id, 'Link penilaian IUCN belum benar (harus diawali https://).', 'id']); }); });
    if (!W.hero.photos.length) out.push(['hero', 'Hero butuh minimal 1 foto.', 'id']);
    return out;
  }
  function secMiss(k){ return issues().filter(function(x){ return x[0] === k; }).length; }
  function enMiss(k){ return texts(W).filter(function(x){ return x[0] === k && !(x[1].en || '').trim(); }).length; }

  /* ---------- render ---------- */

  // A page draft lives outside the published record, one per page or pillar.
  function draftKey(){return KEY + '-draft'+'-'+topic;}
  function readDraft(){
    try{return JSON.parse(localStorage.getItem(draftKey()));}catch(e){return null;}
  }
  function saveDraft(){
    if (!W || !canEdit()) return;
    try {
      if (demoFail) throw new Error();
      localStorage.setItem(draftKey(),JSON.stringify(W));
    } catch(e){err='Draf gagal disimpan. Perubahan masih ada di editor.';draw();return;}
    dirty=false;err='';draw();
    if(window.PECI_LOG) PECI_LOG.add({action:'update',module:'Topik '+NAME[topic],target:'Simpan draf'});
    A.toast('Draf tersimpan. Versi publik tetap sama.');
  }

  function render(sub, helpers){
    A = helpers; topic = NAME[sub] ? sub : 'wildlife'; loadAll(); W = readDraft() || (all[topic] ? clone(all[topic]) : null); sel = 'hero'; dirty = false; err = '';
    var tok = A.token(), app = document.getElementById('app');
    if (app && !app.classList.contains('collapsed')){ app.classList.add('collapsed'); restoreNav = function(){ app.classList.remove('collapsed'); }; }
    window.addEventListener('hashchange', function un(){ if (location.hash.indexOf('#/topik') !== 0){ if (restoreNav){ restoreNav(); restoreNav = null; } window.removeEventListener('hashchange', un); } });
    A.main.innerHTML = '<div class="hc" aria-busy="true"><div class="hc-out"><div class="skel" style="height:220px"></div></div><div class="hc-cv"><div class="skel" style="height:520px;border-radius:8px"></div></div><div class="hc-ed"><div class="skel" style="height:300px"></div></div></div>';
    setTimeout(function(){ if (tok !== A.current()) return; A.setCrumbs(['Halaman website', 'Topik', NAME[topic]]); document.title = 'Topik ' + NAME[topic] + ' \u00b7 PECI Admin'; shell(); }, 150);
  }
  function shell(){
    if (state === 'gagal'){ A.main.innerHTML = '<div class="page"><h1 class="page-title" tabindex="-1">' + NAME[topic] + '</h1><section class="empty" role="alert"><h2>Isi halaman ' + NAME[topic] + ' belum bisa dimuat</h2><p>Koneksi ke server terputus. Website tetap menampilkan isi terakhir. Coba muat ulang.</p><button type="button" class="btn" id="tp-retry">Muat ulang</button></section>' + demoBar() + '</div>'; return bindDemo(); }
    A.main.innerHTML = '<div class="hc"><div id="hc-o"><nav class="hc-out"><h1 class="hc-h1" tabindex="-1">' + NAME[topic] + '</h1><div class="skel" style="height:180px;margin-top:12px"></div></nav></div><div class="hc-cv" id="hc-cv"><div class="hc-bar">' +
      '<span class="row-meta">Halaman ' + NAME[topic] + ' asli, lebar desktop 1440 px. Semua tab ditampilkan berurutan. Klik bagian halaman untuk mengubahnya.</span><a class="btn btn-sm" href="../' + topic + '.html" target="_blank" rel="noopener">' + I('external') + 'Buka halaman</a></div>' +
      '<div class="hc-fw" id="hc-fw"><div class="skel hc-fsk"></div><iframe id="hc-if" title="Preview halaman ' + NAME[topic] + '" src="../' + topic + '.html?preview=admin" scrolling="no" tabindex="-1"></iframe></div></div><div id="hc-e"><aside class="hc-ed"><div class="skel" style="height:300px;margin:20px"></div></aside></div></div>';
    initFrame();
  }
  function draw(focus){
    if (!W) return;
    var ed = canEdit(), bd = A.main.querySelector('.hc-body'), keep = bd ? bd.scrollTop : 0, same = draw.last === sel; draw.last = sel;
    A.main.querySelector('#hc-o').outerHTML = '<div id="hc-o">' + outline() + '</div>';
    A.main.querySelector('#hc-e').outerHTML = '<div id="hc-e">' + editor(ed) + '</div>';
    bind(); apply(); grow();
    if (same){ var nb = A.main.querySelector('.hc-body'); if (nb) nb.scrollTop = keep; }
    if (focus){ var f = A.main.querySelector(focus); if (f){ f.focus(); if (f.dataset.pf) mark(f.dataset.pf); } }
  }
  function grow(){ A.main.querySelectorAll('.hc-grow').forEach(function(t){ t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }); }
  function demoBar(){
    return '<div class="rk-demo hc-demo"><span class="tag-demo">Demo</span><select id="tp-state" aria-label="State demo">' + [['normal', 'Normal'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === state ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="tp-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label></div>';
  }
  function outline(){
    var rows = [['hero', 'Hero', ''], W.story ? ['story', 'Kabar dari lapangan', ''] : null].filter(Boolean), tab = null;
    var tabs = []; W.secs.concat(W.nexts || []).forEach(function(x){ if (tabs.indexOf(x.tab) < 0) tabs.push(x.tab); });
    tabs.forEach(function(tb){ W.secs.forEach(function(s){ if (s.tab === tb) rows.push([s.id, s.title.id || '(Tanpa judul)', s.tab]); });
      (W.nexts || []).forEach(function(n){ if (n.tab === tb) rows.push([n.key, 'Ajakan: ' + (n.title.id || '(Tanpa judul)'), n.tab]); }); });
    var h = '<nav class="hc-out" aria-label="Section ' + NAME[topic] + '"><h1 class="hc-h1" tabindex="-1">' + NAME[topic] + '</h1><p class="row-meta">Urutan section di halaman, per tab.</p><ol class="tp-ol">';
    rows.forEach(function(r){
      if (r[2] && r[2] !== tab){ tab = r[2]; h += '<li class="tp-tab">Tab ' + esc(tab) + '</li>'; }
      var m = secMiss(r[0]), lock = WHOLE[r[0]];
      h += '<li><button type="button" class="hc-o' + (sel === r[0] ? ' is-on' : '') + '" data-sec="' + r[0] + '" aria-current="' + (sel === r[0]) + '"><span class="tp-ot">' + esc(r[1]) + '</span>' +
        (m ? '<span class="hc-dot" aria-label="' + m + ' perlu dilengkapi"></span>' : lock ? '<span class="hc-lock" data-tt="Isi dari ' + lock[0] + '">' + I('lock') + '</span>' : '') + '</button></li>';
    });
    var cur = all[topic];
    return h + '</ol><div class="hc-save"><p class="row-meta">' + (cur && cur.at ? 'Terakhir tayang: ' + esc(cur.by) + ', ' + UI.when(cur.at) + '.' : 'Belum pernah diubah dari dashboard. Isi awal = teks website.') + '</p></div>' + demoBar() + '</nav>';
  }

  /* ---------- editor panel ---------- */
  function field(id, pf, label, obj, max, area, short){
    var v = obj[lang] || '', n = v.length;
    return '<div class="tk-field hc-f' + (short ? ' hc-short' : '') + '"><div class="hm-lab"><label for="' + id + '">' + label + '</label><span class="hm-cnt' + (n > max ? ' over' : n >= max * .8 ? ' near' : '') + '" id="c-' + id + '">' + n + '/' + max + '</span></div>' +
      (area ? '<textarea id="' + id + '" class="input hc-grow" rows="1" data-pf="' + pf + '" data-max="' + max + '">' + esc(v) + '</textarea>' : '<input id="' + id + '" class="input" value="' + esc(v) + '" data-pf="' + pf + '" data-max="' + max + '">') +
      (lang === 'en' && obj.id ? '<p class="hm-ref"><span>Indonesia:</span> ' + esc(obj.id) + '</p>' : '') + '</div>';
  }
  function grp(t){ return '<h3 class="hc-g">' + t + '</h3>'; }
  function srcRow(s){ return '<div class="hc-src tp-src">' + I('lock') + '<div><span class="row-meta">' + (s[1] ? 'Angka dari' : 'Sumber:') + ' <strong>' + esc(s[0]) + '</strong> \u00b7 ' + esc(s[2]) + '</span>' + (s[1] ? '<a href="#/' + s[1] + '">' + (s[1].indexOf('/') > 0 ? 'Buka angka ini' : 'Buka ' + esc(s[0])) + '</a>' : '') + '</div></div>'; }
  function editor(ed){
    var name, h = '', s = null;
    if (sel === 'hero'){ name = 'Hero';
      h = '<div class="hc-src">' + I('info') + '<div><span class="row-meta">Judul hero selalu nama topik ("' + NAME[topic] + '") dan tidak diubah di sini.</span></div></div>' +
        field('tp-sub', 'sub', 'Subjudul', W.hero.sub, LIM.sub) + field('tp-lead', 'lead', 'Narasi', W.hero.lead, LIM.lead, true) +
        grp('Foto (' + W.hero.photos.length + ')') + '<p class="row-meta tp-hint">Foto bergantian otomatis. Foto pertama tampil lebih dulu.</p>' +
        W.hero.photos.map(function(p, i){ return '<div class="tp-card tp-ph" data-pf="ph-' + i + '">' +
          '<div class="tp-card-h tp-ph-r"><strong>Foto ' + (i + 1) + (i ? '' : ' <span class="row-meta">\u00b7 tampil pertama</span>') + '</strong><span class="tp-ph-a">' +
          (i ? '<button type="button" class="icon-btn" data-up="' + i + '" data-tt="Naikkan" aria-label="Naikkan foto ' + (i + 1) + '">' + I('chevu') + '</button>' : '') +
          '<label class="icon-btn" data-tt="Ganti foto" aria-label="Ganti foto ' + (i + 1) + '">' + I('upload') + '<input type="file" class="sr-only" accept="image/jpeg,image/png,image/webp,image/avif" data-file="' + i + '"></label>' +
          (W.hero.photos.length > 1 ? '<button type="button" class="icon-btn" data-del="' + i + '" data-tt="Lepas foto" aria-label="Lepas foto ' + (i + 1) + '">' + I('x') + '</button>' : '') + '</span></div>' +
          '<img class="tp-ph-img" src="' + esc(asset(p.src)) + '" alt="" style="object-position:center ' + p.fy + '%">' +
          field('tp-alt-' + i, 'ph-' + i, 'Teks alt', p.alt, LIM.alt) +
          '<div class="field tp-fy-f"><label for="tp-fy-' + i + '">Titik fokus vertikal</label><div class="tp-fy"><input id="tp-fy-' + i + '" type="range" min="0" max="100" value="' + p.fy + '" data-fy="' + i + '"><span>' + p.fy + '%</span></div></div></div>'; }).join('') +
        (W.hero.photos.length < 3 ? '<label class="btn btn-sm tp-add">' + I('upload') + 'Tambah foto<input type="file" class="sr-only" accept="image/jpeg,image/png,image/webp,image/avif" data-file="new"></label>' : '<p class="row-meta">Maksimal 3 foto.</p>');
    } else if (sel === 'story'){ name = 'Kabar dari lapangan';
      h = field('tp-st', 'st', 'Judul', W.story.title, LIM.st) + field('tp-stx', 'stx', 'Teks', W.story.text, LIM.stx, true) +
        grp('Foto') + '<div class="hm-photo"><img src="' + esc(asset(W.story.img)) + '" alt=""><div><label class="btn btn-sm hm-up">' + I('upload') + 'Ganti foto<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" class="sr-only" data-file="story"></label><span class="row-meta">Bukan foto hero.</span></div></div>' +
        '<div class="hc-src">' + I('external') + '<div><span class="row-meta">Tombol selalu menuju Berita & Artikel dengan filter topik ' + NAME[topic] + '.</span><a href="#/berita">Buka Berita & Artikel</a></div></div>';
    } else if (/^next-/.test(sel)){ var nx = W.nexts.filter(function(x){ return x.key === sel; })[0]; name = 'Kotak ajakan';
      h = field('tp-nt', 'nt', 'Judul', nx.title, LIM.nt) + field('tp-ntx', 'ntx', 'Teks', nx.text, LIM.ntx, true) +
        (/\{jumlah\}/.test(nx.text.id) ? '<p class="row-meta tp-hint">{jumlah} diganti otomatis dengan jumlah gajah di Katalog Gajah.</p>' : '') +
        field('tp-nb', 'nb', 'Tombol', nx.btn, LIM.nb, false, true) +
        '<div class="hc-src">' + I('lock') + '<div><span class="row-meta">Tombol selalu menuju ' + esc(nx.dest) + '.</span></div></div>';
    } else {
      s = W.secs.filter(function(x){ return x.id === sel; })[0]; name = s.tab || 'Section';
      h = field('tp-title', 'title', 'Judul pertanyaan', s.title, LIM.title, true);
      if (WHOLE[s.id]) h += '<div class="hc-src">' + I('lock') + '<div><span class="row-meta">' + esc(WHOLE[s.id][2]) + '</span><a href="#/' + WHOLE[s.id][1] + '">Buka ' + esc(WHOLE[s.id][0]) + '</a></div></div>';
      s.cards.forEach(function(c, i){
        h += '<div class="tp-card" data-pf="card-' + i + '"><div class="tp-card-h"><strong>' + esc(c.label) + '</strong><span class="row-meta">Kartu ' + (i + 1) + ' dari ' + s.cards.length + '</span></div>' +
          (c.src && c.src !== 'NARR' ? srcRow(c.src) : '') +
          (s.id==='h-status' ? '<label class="field">Status konservasi IUCN<select id="tp-iucn" class="input">'+Object.entries(statuses).map(([code,label])=>'<option value="'+code+'" '+((W.iucn||'CR')===code?'selected':'')+'>'+code+' · '+label+'</option>').join('')+'</select></label><p class="hint">Pastikan uraian kedua bahasa dan tautan sumber sesuai kategori.</p>':'')+
          (c.url !== undefined ? '<div class="field"><label for="tp-url-' + i + '">Link penilaian di situs IUCN</label><input id="tp-url-' + i + '" class="input tp-url" data-i="' + i + '" type="url" spellcheck="false" value="' + esc(c.url) + '"><p class="row-meta tp-hint">Tautan "Lihat penilaian di situs IUCN" di kartu. Sama untuk Indonesia dan English.</p></div>' : '') +
          (c.ctx ? field('tp-ctx-' + i, 'card-' + i, 'Kalimat konteks', c.ctx, LIM.ctx, true) : '') +
          (c.items || []).map(function(it, j){ return '<div class="tp-item"><span class="tp-item-n">Butir ' + (j + 1) + '</span>' + field('tp-it-' + i + '-' + j, 'card-' + i, 'Judul', it.t, LIM.it) + field('tp-itx-' + i + '-' + j, 'card-' + i, 'Teks', it.d, LIM.itx, true) + '</div>'; }).join('') +
          '</div>';
      });
    }
    var miss = enMiss(sel), n = issues().length;
    var head = '<div class="hc-eh"><h2>' + esc(name) + '</h2><div class="pv-seg kg-lang" role="group" aria-label="Bahasa isi dan preview">' + [['id', 'Indonesia'], ['en', 'English']].map(function(l){
      return '<button type="button" data-lang="' + l[0] + '" aria-pressed="' + (lang === l[0]) + '">' + l[1] + (l[0] === 'en' && miss ? ' <span class="kg-miss">' + miss + ' kosong</span>' : '') + '</button>'; }).join('') + '</div></div>';
    var foot = '<div class="hc-foot">' + (err ? '<div class="sp-msg err" id="hc-msg" role="alert">' + esc(err) + '</div>' : '') +
      '<div class="hc-foot-row">' + (ed ? '' : '<span hidden>') + '<span class="row-meta" id="hc-state">' + (dirty ? 'Versi lama masih tayang' + (n ? ' \u00b7 ' + n + ' perlu dilengkapi' : '') : (readDraft() ? 'Draf tersimpan' : 'Versi publik')) + '</span>' + (ed ? '' : '</span>') +
      (ed ? '<button type="button" class="btn" id="hc-draft">Simpan Draf</button><button type="button" class="btn btn-primary" id="hc-save">Terbitkan</button>' : '<span class="row-meta tp-ro">' + I('lock') + 'Anda tidak memiliki izin mengubah halaman ini.</span>') + '</div></div>';
    return '<aside class="hc-ed" aria-label="Editor ' + esc(name) + '">' + head + '<div class="hc-body"><fieldset class="md-fs"' + (ed ? '' : ' disabled') + '>' + h + '</fieldset></div>' + foot + '</aside>';
  }

  /* ---------- live preview ---------- */
  function D(){ var f = A.main.querySelector('#hc-if'); try { return f && f.contentDocument && f.contentDocument.querySelector('.t-hero') ? f.contentDocument : null; } catch (e){ return null; } }
  function initFrame(){
    var f = A.main.querySelector('#hc-if'), wrap = A.main.querySelector('#hc-fw');
    f.addEventListener('load', function(){
      var d = D(); if (!d) return;
      /* render every tab once, then show all panels stacked */
      [].forEach.call(d.querySelectorAll('.t-tab'), function(t){ try { t.click(); } catch (e){} });
      var st = d.createElement('style');
      st.textContent = '.t-hero{height:calc(900px - var(--header-h)) !important;}.ck-bar,.ck-dlg,.ck-open,.t-tabs,.role-switch{display:none !important;}.t-panel[hidden]{display:block !important;}' +
        '.p-tab{display:block;margin:48px 0 0;padding:10px 16px;background:#EDEDED;color:#444;font:600 20px "Open Sans",sans-serif;}' +
        '[data-psec]{position:relative;cursor:pointer;}[data-psec]:hover{outline:4px solid rgba(46,125,50,.45);outline-offset:-4px;}[data-psec].p-on{outline:4px solid #2E7D32 !important;outline-offset:-4px;}' +
        '.p-hl{outline:4px dashed #2E7D32 !important;outline-offset:6px;}.t-hero .p-hl,.t-stories .p-hl{outline-color:#fff !important;}' +
        '.p-empty{color:#B42318 !important;font-style:italic;}' +
        '*,*::before,*::after{transition:none !important;animation:none !important;scroll-behavior:auto !important;}.f-card{opacity:1 !important;transform:none !important;}';
      d.head.appendChild(st);
      var hero = d.querySelector('.t-hero'); hero.classList.add('paused'); var pz = hero.querySelector('.pause'); if (pz && pz.getAttribute('aria-pressed') === 'false') try { pz.click(); } catch (e){}
      d.querySelectorAll('.t-panel').forEach(function(p){ var t = d.getElementById(p.getAttribute('aria-labelledby')); if (t){ var b = d.createElement('div'); b.className = 'p-tab'; b.textContent = 'Tab ' + t.textContent.trim(); p.parentNode.insertBefore(b, p); } });
      if (!W){ W = seedFrom(d); }
      hero.setAttribute('data-psec', 'hero'); var sto = d.querySelector('.t-stories'); if (sto) sto.setAttribute('data-psec', 'story');
      W.secs.forEach(function(s){ var h = d.getElementById(s.id); var r = h && (h.closest('section') || h.closest('.t-panel')); if (r) r.setAttribute('data-psec', s.id); });
      d.querySelectorAll('.t-next').forEach(function(nx, i){ nx.setAttribute('data-psec', 'next-' + i); nx.setAttribute('data-count', (nx.querySelector('.js-cat-count') || {}).textContent || ''); });
      d.addEventListener('click', onFrameClick, true);
      d.addEventListener('submit', function(e){ e.preventDefault(); }, true);
      var fit = function(){ var w = wrap.clientWidth, sc = w / 1440, hh = d.documentElement.scrollHeight; f.style.height = hh + 'px'; f.style.transform = 'scale(' + sc + ')'; wrap.style.height = Math.ceil(hh * sc) + 'px'; FR = sc; };
      fit();
      if(window.ResizeObserver){
        let frame;
        const observer=new ResizeObserver(()=>{
          cancelAnimationFrame(frame);
          frame=requestAnimationFrame(()=>{
            if(!f.isConnected){observer.disconnect();return;}
            fit();
          });
        });
        observer.observe(d.body);
        observer.observe(wrap);
        f.contentWindow.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
      }
      /* charts animate in on scroll on the website; in the preview show their final state at once */
      var settle = function(){ d.querySelectorAll('.f-card').forEach(function(c){ c.classList.add('f-in'); c.querySelectorAll('.v-donut-fig, .v-share').forEach(function(x){ x.classList.add('is-in', 'f-in'); });
        c.querySelectorAll('circle[data-len]').forEach(function(a){ a.setAttribute('stroke-dasharray', a.dataset.len + ' ' + (2 * Math.PI * +a.getAttribute('r'))); }); }); };
      settle(); setTimeout(settle, 300);
      wrap.classList.add('is-ready'); draw();
    });
  }
  function onFrameClick(e){
    e.preventDefault(); e.stopPropagation();
    var t = e.target, s = t.closest('[data-psec]'); if (!s) return;
    var k = s.getAttribute('data-psec'), focus = null;
    if (k === 'hero') focus = t.closest('.sub') ? '#tp-sub' : t.closest('.lead') ? '#tp-lead' : null;
    else if (k === 'story') focus = t.closest('.t-stories-text') ? '#tp-stx' : '#tp-st';
    else if (/^next-/.test(k)) focus = t.closest('.btn') ? '#tp-nb' : t.closest('p') ? '#tp-ntx' : '#tp-nt';
    else if (t.closest('.section-title')) focus = '#tp-title';
    else { var c = t.closest('.f-card'); if (c){ var i = [].indexOf.call(c.parentNode.children, c); focus = '#tp-ctx-' + i + ', #tp-it-' + i + '-0, .tp-card[data-pf="card-' + i + '"] .tp-src a'; } }
    sel = k; draw(focus);
    var el = focus && A.main.querySelector(focus); if (el) el.scrollIntoView({block:'center'});
  }
  function put(el, o){ if (!el) return; var v = (o[lang] || '').trim(); el.classList.toggle('p-empty', !v); var tx = v || (lang === 'en' ? '(English kosong)' : '(Kosong)'); if (el.textContent !== tx) el.textContent = tx; }
  function apply(){
    var d = D(); if (!d || !W) return;
    var hero = d.querySelector('.t-hero'); put(hero.querySelector('.sub'), W.hero.sub); put(hero.querySelector('.lead'), W.hero.lead);
    var imgs = hero.querySelectorAll('img.slide');
    W.hero.photos.forEach(function(p, i){ var im = imgs[i]; if (!im){ im = d.createElement('img'); im.className = 'slide'; hero.insertBefore(im, hero.querySelector('.scrim')); imgs = hero.querySelectorAll('img.slide'); }
      var s = /^(data:|blob:|https?:)/.test(p.src) ? p.src : p.src.replace(/^\.\.\//, ''); if (im.getAttribute('src') !== s) im.setAttribute('src', s); im.alt = p.alt[lang] || p.alt.id; im.style.objectPosition = 'center ' + p.fy + '%'; im.classList.toggle('on', i === 0); });
    for (var x = W.hero.photos.length; x < imgs.length; x++) imgs[x].remove();
    var sto = d.querySelector('.t-stories'); if (sto && W.story){ put(sto.querySelector('.t-stories-title'), W.story.title); put(sto.querySelector('.t-stories-text'), W.story.text); var si = sto.querySelector('img'), ss = W.story.img.replace(/^\.\.\//, ''); if (si.getAttribute('src') !== ss) si.setAttribute('src', ss); }
    W.secs.forEach(function(s){
      put(d.getElementById(s.id), s.title);
      var root = d.querySelector('[data-psec="' + s.id + '"]'), grid = root && root.querySelector('.fact-grid'); if (!grid) return;
      [].forEach.call(grid.querySelectorAll(':scope > .f-card'), function(c, i){ var m = s.cards[i]; if (!m) return;
        if(s.id==='h-status' && W.iucn){
          const active=c.querySelector('.v-status-step.on');
          const next=c.querySelector('.iucn-'+W.iucn.toLowerCase()+':not(.v-status-ghost)');
          if(active && next && active!==next){
            const ghost=c.querySelector('.v-status-ghost');
            active.classList.remove('on'); active.removeAttribute('aria-current');
            if(ghost)ghost.remove();
            const slot=next.cloneNode(true); slot.classList.add('v-status-ghost');slot.setAttribute('aria-hidden','true');
            next.before(slot); next.classList.add('on');next.setAttribute('aria-current','step');
            next.prepend(active.querySelector('.v-status-marker'));
            next.querySelector('.v-status-bar').append(active.querySelector('.v-status-logo'));
          }
          put(c.querySelector('.f-headline'),{id:'Status IUCN · '+W.iucn,en:'IUCN status · '+W.iucn});
        }
        if (m.ctx) put(c.querySelector('.f-context'), m.ctx);
        if (m.url !== undefined){ var lk = c.querySelector('a.f-link'); if (lk) lk.setAttribute('href', m.url); }
        if (m.items) [].forEach.call(c.querySelectorAll('.v-list > li, .v-cards > li'), function(li, j){ var it = m.items[j]; if (!it) return; put(li.querySelector('h4'), it.t); put(li.querySelector('p'), it.d); });
      });
    });
    (W.nexts || []).forEach(function(n){ var el = d.querySelector('[data-psec="' + n.key + '"]'); if (!el) return; put(el.querySelector('.t-next-title'), n.title);
      var pe = el.querySelector('p'), v = (n.text[lang] || '').trim(); pe.classList.toggle('p-empty', !v); pe.textContent = v ? v.replace('{jumlah}', el.getAttribute('data-count')) : (lang === 'en' ? '(English kosong)' : '(Kosong)');
      var bt = el.querySelector('.btn'), bv = (n.btn[lang] || '').trim(); bt.textContent = (bv || '(Kosong)').toUpperCase(); });
    d.querySelectorAll('.p-on').forEach(function(e){ e.classList.remove('p-on'); }); var on = d.querySelector('[data-psec="' + sel + '"]'); if (on) on.classList.add('p-on');
  }
  function frameEl(pf){
    var d = D(); if (!d) return null; var root = d.querySelector('[data-psec="' + sel + '"]'); if (!root) return null;
    if (sel === 'hero'){ if (pf === 'sub') return root.querySelector('.sub'); if (pf === 'lead') return root.querySelector('.lead'); return root.querySelector('.t-hero-text'); }
    if (sel === 'story') return root.querySelector(pf === 'stx' ? '.t-stories-text' : '.t-stories-title');
    if (/^next-/.test(sel)) return root.querySelector(pf === 'nb' ? '.btn' : pf === 'ntx' ? 'p' : '.t-next-title');
    if (pf === 'title') return root.querySelector('.section-title');
    var m = /^card-(\d+)/.exec(pf); if (m){ var g = root.querySelector('.fact-grid'); return g && g.querySelectorAll(':scope > .f-card')[+m[1]]; }
    return null;
  }
  function scrollTo(el){ var cv = A.main.querySelector('#hc-cv'), wrap = A.main.querySelector('#hc-fw'); if (!el || !cv || !FR) return;
    var y = el.getBoundingClientRect().top * FR + wrap.offsetTop - 64; if (y < cv.scrollTop || y > cv.scrollTop + cv.clientHeight - 120) cv.scrollTop = Math.max(0, y); }
  function mark(pf){ var d = D(); if (!d) return; d.querySelectorAll('.p-hl').forEach(function(e){ e.classList.remove('p-hl'); }); if (!pf) return; var el = frameEl(pf); if (el){ el.classList.add('p-hl'); scrollTo(el); } }
  function cur(){ return W.secs.filter(function(x){ return x.id === sel; })[0]; }
  function setDirty(){ if (dirty) return; dirty = true; var s = A.main.querySelector('#hc-state'); if (s) s.textContent = 'Versi lama masih tayang'; }

  function bindDemo(){ var m = A.main; function on(s, ev, fn){ var el = m.querySelector(s); if (el) el.addEventListener(ev, fn); }
    on('#tp-retry', 'click', function(){ state = 'normal'; shell(); }); on('#tp-state', 'change', function(e){ state = e.target.value; shell(); }); on('#tp-fail', 'change', function(e){ demoFail = e.target.checked; }); }
  function bind(){
    var m = A.main; bindDemo();
    m.querySelectorAll('.hc-o').forEach(function(b){ b.addEventListener('click', function(){ sel = b.dataset.sec; draw('.hc-o[data-sec="' + sel + '"]'); var d = D(); if (d) scrollTo(d.querySelector('[data-psec="' + sel + '"]')); }); });
    m.querySelectorAll('[data-lang]').forEach(function(b){ b.addEventListener('click', function(){ lang = b.dataset.lang; draw('[data-lang="' + lang + '"]'); }); });
    m.querySelectorAll('.hc-ed [data-pf]').forEach(function(el){ el.addEventListener('focusin', function(){ mark(el.dataset.pf); }); el.addEventListener('focusout', function(){ mark(null); }); });
    function obj(id){
      var p = id.split('-'), s = cur();
      if (id === 'tp-sub') return W.hero.sub; if (id === 'tp-lead') return W.hero.lead; if (p[1] === 'alt') return W.hero.photos[+p[2]].alt;
      if (id === 'tp-st') return W.story.title; if (id === 'tp-stx') return W.story.text; if (id === 'tp-title') return s.title;
      if (/^tp-n/.test(id)){ var nx = W.nexts.filter(function(x){ return x.key === sel; })[0]; return id === 'tp-nt' ? nx.title : id === 'tp-ntx' ? nx.text : nx.btn; }
      if (p[1] === 'ctx') return s.cards[+p[2]].ctx; if (p[1] === 'it') return s.cards[+p[2]].items[+p[3]].t; if (p[1] === 'itx') return s.cards[+p[2]].items[+p[3]].d;
    }
    m.querySelectorAll('.hc-ed input[data-max], .hc-ed textarea[data-max]').forEach(function(el){ el.addEventListener('input', function(){
      obj(el.id)[lang] = el.value; setDirty(); var c = m.querySelector('#c-' + el.id), mx = +el.dataset.max, n = el.value.length;
      c.textContent = n + '/' + mx; c.classList.toggle('over', n > mx); c.classList.toggle('near', n >= mx * .8 && n <= mx);
      if (el.tagName === 'TEXTAREA'){ el.style.height = 'auto'; el.style.height = (el.scrollHeight + 2) + 'px'; }
      apply(); mark(el.dataset.pf); }); });
    const status=m.querySelector('#tp-iucn');
    if(status)status.onchange=()=>{
      W.iucn=status.value; setDirty();
      const card=cur().cards[0];
      if(card.ctx && (card.ctx.id.startsWith('Status konservasi IUCN: ') || card.ctx.id==='Artinya, risiko punahnya sangat tinggi dalam waktu dekat.'))card.ctx={id:'Status konservasi IUCN: '+statuses[W.iucn],en:'IUCN conservation status: '+W.iucn};
      draw('#tp-iucn');
    };
    m.querySelectorAll('.tp-url').forEach(function(el){ el.addEventListener('input', function(){ cur().cards[+el.dataset.i].url = el.value.trim(); el.classList.toggle('is-err', !/^https:\/\/[^\s.]+\.[^\s]+$/.test(el.value.trim())); setDirty(); apply(); }); });
    m.querySelectorAll('[data-fy]').forEach(function(r){ r.addEventListener('input', function(){ var i = +r.dataset.fy; W.hero.photos[i].fy = +r.value; r.nextElementSibling.textContent = r.value + '%'; m.querySelector('.tp-ph[data-pf="ph-' + i + '"] img').style.objectPosition = 'center ' + r.value + '%'; setDirty(); apply(); }); });
    m.querySelectorAll('[data-up]').forEach(function(b){ b.addEventListener('click', function(){ var i = +b.dataset.up, a = W.hero.photos, it = a.splice(i, 1)[0]; a.splice(i - 1, 0, it); dirty = true; draw('[data-file="' + (i - 1) + '"]'); A.toast('Foto dipindah ke urutan ' + i + '.'); }); });
    m.querySelectorAll('[data-del]').forEach(function(b){ b.addEventListener('click', function(){ var i = +b.dataset.del; W.hero.photos.splice(i, 1); dirty = true; draw(); A.toast('Foto ' + (i + 1) + ' dilepas dari hero. Simpan untuk menayangkan.'); }); });
    m.querySelectorAll('[data-file]').forEach(function(inp){ inp.addEventListener('change', function(e){ var f = e.target.files[0], k = inp.dataset.file; if (!f) return;
      if (!/image\/(jpeg|png|webp|avif)/.test(f.type)){ A.toast('"' + f.name + '" bukan JPG, PNG, WebP, atau AVIF.'); return; } if (f.size > 15 * 1048576){ A.toast('Foto lebih dari 15 MB. Kecilkan dulu lalu unggah ulang.'); return; }
      var r = new FileReader(); r.onload = function(){ if (k === 'story') W.story.img = r.result; else if (k === 'new') W.hero.photos.push({src:r.result, alt:B(''), fy:50}); else W.hero.photos[+k].src = r.result;
        dirty = true; draw(k === 'new' ? '#tp-alt-' + (W.hero.photos.length - 1) : null); A.toast(k === 'new' ? 'Foto ditambahkan. Isi teks alt-nya.' : 'Foto diganti. Simpan untuk menayangkan.'); }; r.readAsDataURL(f); }); });
    var save = m.querySelector('#hc-save'), draftBtn=m.querySelector('#hc-draft');
    if(save) save.addEventListener('click',commit);
    if(draftBtn) draftBtn.addEventListener('click',saveDraft);
    m.querySelector('.hc-ed').onkeydown=function(e){
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveDraft();}
    };
  }
  function commit(){
    var is = issues();
    if (is.length){ var first = is.filter(function(x){ return x[2] !== 'en'; })[0] || is[0]; err = first[1] + (is.length > 1 ? ' (dan ' + (is.length - 1) + ' lainnya)' : ''); sel = first[0]; if (first[2] === 'en') lang = 'en'; draw(); return; }
    if(!canEdit())return; loadAll(); if (!dirty && all[topic] && !readDraft()){ err = ''; draw(); A.toast('Tidak ada perubahan untuk ditayangkan.'); return; }
    var before = all[topic]; all[topic] = clone(W); all[topic].at = Date.now(); all[topic].by = PECI.accounts.current().name;
    if (!persist()){ if (before) all[topic] = before; else delete all[topic]; err = 'Belum tersimpan karena koneksi terputus. Website tetap menampilkan versi lama. Coba lagi.'; draw(); return; }
    localStorage.removeItem(draftKey());
    if(window.PECI_LOG) PECI_LOG.add({action:'publish',module:'Topik '+NAME[topic],target:NAME[topic]});
    W = clone(all[topic]); dirty = false; err = ''; draw(); A.toast('Halaman ' + NAME[topic] + ' disimpan dan tayang.');
  }
  return {render:render, guard:{dirty:function(){ return dirty; }, allows:function(){ return false; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan di halaman ' + NAME[topic] + ' belum disimpan dan belum tayang.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ dirty = false; proceed(); }}]}); }}};
})();
