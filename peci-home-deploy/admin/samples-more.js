/* Extra sample content: Berita & Artikel, Gallery, and Knowledge get at least 20 items each (request 23 Des 2026).
   E-Learning, FAQ, Katalog Pakan, and Teknologi Konservasi keep their existing samples; Katalog Gajah already has 40.
   Every item is sample:true and shows the "Contoh" label in the dashboard; no real people's names; photos reuse existing assets.
   - Each module's seed() appends PECI_EXTRA.<module>() so "Kembalikan data contoh" includes these items.
   - Once per browser (flag peci-admin-extra-v1) the items are also merged into data that already exists, by id,
     without touching items the team has edited. */
window.PECI_EXTRA = (function(){
  'use strict';
  var H = 3600000, NOW = new Date('2026-12-23T09:00:00').getTime();
  function ed(k){ return window.PECI_UI && PECI_UI.editor ? PECI_UI.editor(k) : 'Admin 1'; }
  function p(s){ return '<p>' + s + '</p>'; }
  var CREDIT = 'Tim PECI / WWF-Indonesia';
  /* public WWF videos, only to test the YouTube embed; replace with PECI's own videos */
  var SAMPLE_YT = ['https://www.youtube.com/watch?v=qYMeSetJ0kg', 'https://www.youtube.com/watch?v=Hq6rsIgS5ao'];

  /* ---------- Berita & Artikel: 14 more ---------- */
  var B = [
    /* slug, kind, cat, label, date, img, status, title id, title en, excerpt id, excerpt en, alt id, alt en */
    ['kalung-gps-betina-dewasa', 'berita', 'wildlife', 'teknologi', '2026-12-16', 'assets/tech/kalung-gps.webp', 'published',
      'Kalung GPS baru dipasang pada betina pemimpin kawanan', 'A new GPS collar fitted on a herd matriarch',
      'Data lokasi tiap jam membantu tim memberi kabar ke desa sebelum kawanan tiba.', 'Hourly location data helps the team alert villages before the herd arrives.',
      'Kalung GPS untuk gajah', 'A GPS collar for elephants'],
    ['mengenal-suara-gajah', 'artikel', 'wildlife', 'teknologi', '2026-12-09', 'assets/tech/bioakustik.webp', 'published',
      'Mengenal suara gajah yang tidak terdengar telinga manusia', 'The elephant calls human ears cannot hear',
      'Gajah berkomunikasi dengan suara frekuensi rendah. Alat bioakustik merekamnya untuk peringatan dini.', 'Elephants communicate with low-frequency calls. Bioacoustic devices record them for early warning.',
      'Perangkat bioakustik di hutan', 'A bioacoustic device in the forest'],
    ['patroli-malam-musim-panen', 'berita', 'wildlife', 'patroli', '2026-12-02', 'assets/tech/kamera-termal.webp', 'published',
      'Patroli malam diperketat menjelang musim panen padi', 'Night patrols stepped up ahead of the rice harvest',
      'Tim desa bergiliran berjaga dengan kamera termal di titik yang sering dilalui kawanan.', 'Village teams take turns on watch with thermal cameras at spots the herd often passes.',
      'Petugas memegang kamera termal', 'A ranger holding a thermal camera'],
    ['laporan-konflik-turun', 'berita', 'wildlife', 'konflik', '2026-11-27', 'assets/gajah/bukit.webp', 'draft',
      'Catatan konflik di tiga desa dampingan selama musim hujan', 'Conflict records in three partner villages during the rainy season',
      'Ringkasan kejadian, lokasi, dan respons tim selama tiga bulan terakhir.', 'A summary of incidents, locations, and team responses over the last three months.',
      'Gajah di lereng bukit', 'An elephant on a hillside'],
    ['anak-gajah-terpantau', 'berita', 'wildlife', 'patroli', '2026-11-20', 'assets/gajah/anak.webp', 'published',
      'Anak gajah terpantau bersama kawanan di koridor', 'A calf seen with the herd in the corridor',
      'Tim patroli mencatat seekor anak gajah berjalan bersama induknya di jalur jelajah utama.', 'The patrol team recorded a calf walking with its mother along the main roaming route.',
      'Anak gajah bersama induknya', 'A calf with its mother'],
    ['menanam-koridor-sungai', 'berita', 'habitat', 'koridor', '2026-11-14', 'assets/habitat/koridor.webp', 'published',
      'Warga menanam pohon di tepi sungai untuk menyambung koridor', 'Villagers plant trees along the river to reconnect the corridor',
      'Penanaman di sempadan sungai menghubungkan dua petak hutan yang terpisah kebun.', 'Planting on the riverbank links two forest patches separated by farms.',
      'Bibit pohon di tepi sungai', 'Tree seedlings on a riverbank'],
    ['arang-hayati-lahan-kritis', 'artikel', 'habitat', 'restorasi', '2026-11-06', 'assets/habitat/biochar.webp', 'published',
      'Arang hayati: cara sederhana menyuburkan lahan kritis', 'Biochar: a simple way to restore degraded land',
      'Sisa ranting diolah jadi arang hayati yang membantu bibit tumbuh di tanah miskin hara.', 'Leftover twigs become biochar that helps seedlings grow in poor soil.',
      'Arang hayati di sekitar bibit', 'Biochar around seedlings'],
    ['sumber-garam-dijaga', 'berita', 'habitat', 'restorasi', '2026-10-29', 'assets/habitat/salt-lick.webp', 'archived',
      'Sumber garam alami di hulu sungai dipagari dari ternak', 'A natural salt lick upstream fenced off from livestock',
      'Warga sepakat menjaga sumber garam agar tetap bisa didatangi gajah.', 'Villagers agreed to protect the salt lick so elephants can keep visiting it.',
      'Gajah di sumber garam', 'An elephant at a salt lick'],
    ['menara-pantau-baru', 'berita', 'habitat', 'koridor', '2026-10-22', 'assets/habitat/menara.webp', 'published',
      'Menara pantau kedua berdiri di tepi kawasan hutan', 'A second lookout tower rises at the forest edge',
      'Dari menara ini tim bisa melihat pergerakan kawanan dan tanda pembukaan lahan.', 'From the tower the team can watch herd movement and signs of land clearing.',
      'Menara pantau kayu', 'A wooden lookout tower'],
    ['pelatihan-tim-mitigasi', 'berita', 'community', 'pelatihan', '2026-10-15', 'assets/topic-community.jpg', 'published',
      'Tim mitigasi desa berlatih menghalau gajah dengan aman', 'Village mitigation teams practise driving elephants away safely',
      'Latihan meliputi komunikasi tim, cara mendekat yang aman, dan alur pelaporan.', 'The training covers team communication, safe approach, and reporting.',
      'Warga mengikuti pelatihan', 'Villagers at a training session'],
    ['dialog-desa-ruang-gajah', 'artikel', 'community', 'dialog', '2026-10-08', 'assets/thumb2.jpg', 'draft',
      'Berbagi ruang: hasil dialog warga tentang jalur gajah', 'Sharing space: what villagers said about elephant routes',
      'Warga memetakan sendiri jalur yang biasa dilalui kawanan dan mengusulkan aturan desa.', 'Villagers mapped the routes the herd uses and proposed village rules.',
      'Warga berdiskusi di balai desa', 'Villagers in discussion at the village hall'],
    ['aksi-bersih-sungai', 'berita', 'community', 'aksi', '2026-09-30', 'assets/thumb3.jpg', 'published',
      'Aksi bersih sungai melibatkan pelajar dan pemuda desa', 'River clean-up brings together students and village youth',
      'Sampah plastik di sepanjang sungai dikumpulkan dan dipilah bersama bank sampah desa.', 'Plastic waste along the river was collected and sorted with the village waste bank.',
      'Pemuda desa membersihkan sungai', 'Village youth cleaning the river'],
    ['kopi-agroforestri-panen', 'berita', 'livelihood', 'kopi', '2026-09-22', 'assets/topic-livelihood.jpg', 'published',
      'Panen perdana kopi dari kebun agroforestri', 'First coffee harvest from the agroforestry gardens',
      'Petani memetik kopi yang ditanam di bawah naungan pohon buah, tanpa membuka hutan baru.', 'Farmers picked coffee grown under fruit trees, without clearing new forest.',
      'Petani memetik kopi', 'A farmer picking coffee'],
    ['memilih-bibit-tak-disukai-gajah', 'artikel', 'livelihood', 'agroforestri', '2026-09-15', 'assets/habitat/efg.webp', 'published',
      'Memilih bibit yang tidak disukai gajah', 'Choosing seedlings elephants do not like',
      'Kombinasi kopi, alpukat, dan jeruk memberi hasil untuk petani dan jarang dirusak gajah.', 'A mix of coffee, avocado, and citrus gives farmers income and is rarely damaged by elephants.',
      'Bibit di kebun agroforestri', 'Seedlings in an agroforestry garden']
  ];
  function berita(){
    return B.map(function(r, i){
      return {id:r[0], slug:r[0], kind:r[1], cat:r[2], label:r[3], date:r[4], cover:{src:r[5], credit:CREDIT},
        title:{id:r[7], en:r[8]}, excerpt:{id:r[9], en:r[10]}, alt:{id:r[11], en:r[12]},
        body:{id:p(r[9]) + p('Isi lengkap contoh ini sedang disiapkan tim PECI.'), en:p(r[10]) + p('The full text of this sample is being prepared by the PECI team.')},
        status:r[6], access:'public', pending:false, updatedAt:NOW - (6 + i * 17) * H, sample:true, by:ed(r[0])};
    });
  }

  /* ---------- Gallery: 13 more albums ---------- */
  var G = [
    /* id, cat, label, date, status, title id, title en, desc id, desc en, [photos] */
    ['kawanan-di-padang-rumput', 'wildlife', '', '2026-12-14', 'published', 'Kawanan di padang rumput', 'A herd in the grassland', 'Kawanan beristirahat di padang rumput saat siang.', 'The herd rests in the grassland at midday.', ['gajah/bukit', 'gajah/hutan', 'gajah/anak']],
    ['induk-dan-anak', 'wildlife', 'patroli', '2026-12-05', 'published', 'Induk dan anak', 'Mother and calf', 'Momen induk menjaga anaknya di tepi hutan.', 'A mother watching over her calf at the forest edge.', ['gajah/anak', 'gajah/sungai']],
    ['berkubang-di-lumpur', 'wildlife', '', '2026-11-28', 'published', 'Berkubang di lumpur', 'Wallowing in mud', 'Lumpur melindungi kulit gajah dari panas dan serangga.', 'Mud protects elephant skin from heat and insects.', ['gajah/lumpur', 'body/kaki']],
    ['alat-di-lapangan', 'wildlife', 'teknologi', '2026-11-21', 'published', 'Alat-alat di lapangan', 'Tools in the field', 'Kalung GPS, bioakustik, dan kamera termal yang dipakai tim.', 'GPS collars, bioacoustics, and thermal cameras used by the team.', ['tech/kalung-gps', 'tech/bioakustik', 'tech/kamera-termal', 'tech/drone-termal']],
    ['pagar-listrik-komunal', 'wildlife', 'konflik', '2026-11-12', 'draft', 'Pagar listrik komunal', 'Community electric fence', 'Warga merawat pagar listrik yang melindungi kebun.', 'Villagers maintain the electric fence that protects their farms.', ['tech/pagar-listrik']],
    ['koridor-dari-udara', 'habitat', 'koridor', '2026-11-03', 'published', 'Koridor dari udara', 'The corridor from above', 'Petak hutan yang tersambung terlihat dari ketinggian.', 'Connected forest patches seen from above.', ['habitat/koridor', 'hero-forest']],
    ['menara-dan-hutan', 'habitat', '', '2026-10-25', 'published', 'Menara dan hutan', 'Tower and forest', 'Pemandangan dari menara pantau di tepi kawasan.', 'The view from the lookout tower at the forest edge.', ['habitat/menara', 'topic-habitat']],
    ['tanaman-pakan', 'habitat', 'restorasi', '2026-10-17', 'published', 'Area tanaman pakan', 'Fodder planting area', 'Rumput dan tanaman pakan ditanam di dalam habitat.', 'Grass and fodder plants grown inside the habitat.', ['habitat/pakan', 'pakan/rumput-gajah', 'pakan/bambu']],
    ['arang-hayati', 'habitat', 'restorasi', '2026-10-09', 'archived', 'Membuat arang hayati', 'Making biochar', 'Proses membuat arang hayati dari sisa ranting.', 'Making biochar from leftover twigs.', ['habitat/biochar']],
    ['pelatihan-warga', 'community', 'pelatihan', '2026-10-01', 'published', 'Pelatihan warga', 'Village training', 'Warga belajar cara aman menghadapi kawanan.', 'Villagers learn how to stay safe around the herd.', ['topic-community', 'thumb2']],
    ['menanam-kebun-desa', 'community', 'aksi', '2026-09-23', 'published', 'Menanam kebun ramah gajah', 'Planting an elephant-friendly garden', 'Hari menanam bersama di tepi koridor.', 'A planting day together at the edge of the corridor.', ['habitat/efg', 'thumb1']],
    ['kebun-kopi', 'livelihood', 'kopi', '2026-09-14', 'published', 'Kebun kopi', 'Coffee gardens', 'Kopi tumbuh di bawah naungan pohon buah.', 'Coffee grows under the shade of fruit trees.', ['topic-livelihood', 'thumb3']],
    ['bibit-agroforestri', 'livelihood', 'agroforestri', '2026-09-05', 'draft', 'Bibit agroforestri', 'Agroforestry seedlings', 'Bibit siap dibagikan ke kelompok tani.', 'Seedlings ready to be handed to farmer groups.', ['habitat/efg']]
  ];
  function src(n){ return 'assets/' + n + (/\//.test(n) ? (/^pakan\//.test(n) ? '.jpg' : '.webp') : '.jpg'); }
  function gallery(){
    return G.map(function(r, i){
      return {id:r[0], cat:r[1], label:r[2], date:r[3], status:r[4], home:false, cover:null, pending:false, sample:true, updatedAt:NOW - (10 + i * 19) * H,
        title:{id:r[5], en:r[6]}, desc:{id:r[7], en:r[8]},
        items:r[9].map(function(n, j){ return {id:'x' + r[0].slice(0, 6) + j, type:'foto', src:src(n), credit:CREDIT, pos:'50% 50%', caption:{id:j ? '' : r[7], en:j ? '' : r[8]}}; })
          .concat(i % 4 === 0 ? [{id:'x' + r[0].slice(0, 6) + 'v', type:'video', youtube:SAMPLE_YT[i % 2], poster:src(r[9][0]), duration:'2:40', caption:{id:'Video contoh dari kanal YouTube WWF.', en:'Sample video from a WWF YouTube channel.'}}] : [])};
    });
  }

  /* ---------- Knowledge: 9 more documents ---------- */
  var K = [
    /* id, cat, type, author, date, access, status, title id, title en, summary id, summary en, format, size MB, pages */
    ['panduan-mitigasi-desa', 'wildlife', 'laporan', 'Tim PECI', '2026-12-01', 'public', 'published', 'Panduan Mitigasi Konflik untuk Tim Desa', 'Conflict Mitigation Guide for Village Teams', 'Langkah aman saat kawanan mendekat, alur lapor, dan peran tiap anggota tim.', 'Safe steps when a herd approaches, reporting flow, and each team member\u2019s role.', 'pdf', 3.4, 18],
    ['data-kalung-gps-2026', 'wildlife', 'laporan', 'Tim Monitoring', '2026-11-18', 'donor', 'published', 'Ringkasan Data Kalung GPS 2026', 'GPS Collar Data Summary 2026', 'Pola pergerakan bulanan kawanan dan area yang paling sering dilalui.', 'Monthly herd movement patterns and the most visited areas.', 'pdf', 5.2, 30],
    ['riset-pakan-musiman', 'habitat', 'riset', 'Tim Restorasi', '2026-11-05', 'public', 'published', 'Pakan Gajah Sepanjang Musim', 'Elephant Food Across the Seasons', 'Jenis tumbuhan yang dimakan gajah pada musim hujan dan kemarau.', 'Plants elephants eat in the rainy and dry seasons.', 'pdf', 2.1, 12],
    ['peta-tutupan-hutan', 'habitat', 'laporan', 'Tim GIS', '2026-10-21', 'donor', 'published', 'Peta Tutupan Hutan Lanskap Peusangan', 'Forest Cover Map of the Peusangan Landscape', 'Paket peta dan data tutupan hutan untuk perencanaan restorasi.', 'Map package and forest cover data for restoration planning.', 'zip', 18.6, null],
    ['koridor-dan-desa', 'habitat', 'artikel', 'Tim Komunikasi', '2026-10-02', 'public', 'draft', 'Koridor Satwa dan Desa di Sekitarnya', 'Wildlife Corridors and Nearby Villages', 'Mengapa koridor penting bagi gajah dan warga.', 'Why corridors matter for elephants and villagers.', 'pdf', 1.3, 6],
    ['modul-pelatihan-warga', 'community', 'laporan', 'Tim PECI', '2026-09-19', 'public', 'published', 'Modul Pelatihan Warga Hidup Berdampingan', 'Training Module: Living Alongside Elephants', 'Materi pelatihan untuk kelompok warga dan fasilitator desa.', 'Training material for community groups and village facilitators.', 'docx', 1.8, 24],
    ['profil-kelompok-dampingan', 'community', 'riset', 'Tim PECI', '2026-09-03', 'donor', 'published', 'Profil Kelompok Warga Dampingan', 'Profile of Supported Community Groups', 'Ringkasan jenis kelompok, kegiatan, dan kebutuhan pendampingan.', 'A summary of group types, activities, and support needs.', 'pdf', 2.6, 16],
    ['kopi-ramah-gajah', 'livelihood', 'artikel', 'Tim Komunikasi', '2026-08-20', 'public', 'published', 'Kopi yang Tumbuh Bersama Hutan', 'Coffee That Grows With the Forest', 'Cerita petani yang beralih ke kebun kopi agroforestri.', 'Farmers who switched to agroforestry coffee gardens.', 'pdf', 1.1, 5],
    ['baseline-agroforestri', 'livelihood', 'laporan', 'Tim Monitoring', '2026-08-04', 'donor', 'archived', 'Baseline Agroforestri 2025', 'Agroforestry Baseline 2025', 'Data awal luas lahan dan jenis bibit, tanpa identitas petani.', 'Baseline land area and seedling types, without farmer identities.', 'pdf', 4.0, 22]
  ];
  function knowledge(){
    return K.map(function(r, i){
      return {id:r[0], cat:r[1], type:r[2], author:r[3], date:r[4], access:r[5], status:r[6], sample:true, pending:false, updatedAt:NOW - (8 + i * 23) * H,
        title:{id:r[7], en:r[8]}, summary:{id:r[9], en:r[10]}, file:{name:r[0] + '.' + r[11], format:r[11], size:Math.round(r[12] * 1e6), pages:r[13], files:r[11] === 'zip' ? 6 : null}};
    });
  }

  var API = {berita:berita, gallery:gallery, knowledge:knowledge};

  /* ---------- one-time merge into existing data ---------- */
  var FLAG = 'peci-admin-extra-v1';
  var MAP = [['peci-admin-berita-v1', 'items', berita], ['peci-admin-gallery-v2', 'albums', gallery], ['peci-admin-knowledge-v1', 'docs', knowledge]];
  try {
    if (!localStorage.getItem(FLAG)){
      MAP.forEach(function(m){
        var raw = localStorage.getItem(m[0]); if (!raw) return;   /* not seeded yet: the module's seed adds the extras */
        var d = JSON.parse(raw), list = d && d[m[1]]; if (!list) return;
        var have = {}; list.forEach(function(x){ have[x.id] = 1; });
        m[2]().forEach(function(x){ if (!have[x.id]) list.push(x); });
        localStorage.setItem(m[0], JSON.stringify(d));
      });
      localStorage.setItem(FLAG, '1');
    }
  } catch (e){}
  /* 23 Des 2026: E-Learning shows 4 course cards; publish the 4th sample card once, if nobody has edited it */
  try {
    if (!localStorage.getItem('peci-admin-extra-v2')){
      var raw = localStorage.getItem('peci-admin-elearning-v2'), d = raw && JSON.parse(raw);
      if (d && d.courses){ d.courses.forEach(function(c){ if (c.sample && c.status === 'draft' && c.title && c.title.id === 'Restorasi Habitat dan Koridor Satwa') c.status = 'published'; });
        localStorage.setItem('peci-admin-elearning-v2', JSON.stringify(d)); }
      localStorage.setItem('peci-admin-extra-v2', '1');
    }
  } catch (e){}
  /* 24 Des 2026: sample videos get a public WWF YouTube link (once), so the embed can be tested; videos the team filled in stay */
  try {
    if (!localStorage.getItem('peci-admin-extra-v4')){
      var gr = localStorage.getItem('peci-admin-gallery-v2'), gd = gr && JSON.parse(gr), k = 0;
      if (gd && gd.albums){ gd.albums.forEach(function(al){ if (!al.sample) return; (al.items || []).forEach(function(it){ if (it.type === 'video' && !it.youtube){ it.youtube = SAMPLE_YT[k++ % 2]; }
          if (it.type === 'video' && it.caption && it.caption.id === 'Video contoh, tautan YouTube belum diisi.') it.caption = {id:'Video contoh dari kanal YouTube WWF.', en:'Sample video from a WWF YouTube channel.'}; }); });
        localStorage.setItem('peci-admin-gallery-v2', JSON.stringify(gd)); }
      localStorage.setItem('peci-admin-extra-v4', '1');
    }
  } catch (e){}
  /* 24 Des 2026: Peta Interaktif page exists now; the two sample layers with a real file are placed on it too (once) */
  try {
    if (!localStorage.getItem('peci-admin-extra-v5')){
      var lr = localStorage.getItem('peci-admin-layer-v2'), ld = lr && JSON.parse(lr);
      if (ld && ld.items){ ld.items.forEach(function(x){ if (x.sample && (x.id === 'desa' || x.id === 'hutan') && x.place && x.place.pi) x.place.pi = {on:true, visible:true}; });
        localStorage.setItem('peci-admin-layer-v2', JSON.stringify(ld)); }
      localStorage.setItem('peci-admin-extra-v5', '1');
    }
  } catch (e){}
  return API;
})();
