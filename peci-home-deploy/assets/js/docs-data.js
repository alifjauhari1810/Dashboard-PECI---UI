/* Knowledge & Download Center: what the CMS will provide. All rows are SAMPLE content ("contoh"), not real documents.
   DOC = {id, title, author, topic, type, format, size (bytes), date, sensitive, pages, summary, files?}
     topic:  wildlife | habitat | community | livelihood (same four as the topic pages)
     type:   laporan | riset | artikel   (artikel = PDF version of an article; the blog-style stories live in Berita & Artikel)
     format: pdf | docx | zip           (zip has no pages: it lists `files` instead)
     sensitive: true = only donors see the row at all; the public never learns it exists */
window.DOC_TYPES = [
  {id:'laporan', name:'Laporan'},
  {id:'riset', name:'Riset Populer'},
  {id:'artikel', name:'Artikel'}
];

window.DOCS = [
  {id:'status-populasi-2026', title:'Status Populasi Gajah Peusangan 2026', author:'Tim Monitoring', topic:'wildlife', type:'laporan',
   format:'pdf', size:7130000, date:'2026-08-18', sensitive:true, pages:24,
   summary:'Hasil pemantauan kawanan sepanjang 2026: jumlah individu, sebaran kelompok, dan titik lokasi terakhir dari kalung GPS.'},
  {id:'mitigasi-blang-rheum', title:'Cerita Kelompok Mitigasi Desa Blang Rheum', author:'Tim Komunikasi', topic:'community', type:'artikel',
   format:'pdf', size:758000, date:'2026-08-12', pages:4,
   summary:'Bagaimana warga satu desa membagi jadwal jaga dan menghalau gajah tanpa melukainya.'},
  {id:'mengenal-gajah-koridor', title:'Mengenal Gajah Sumatera di Koridor Peusangan', author:'Tim Komunikasi', topic:'wildlife', type:'riset',
   format:'pdf', size:2200000, date:'2026-07-03', pages:12,
   summary:'Ringkasan populer tentang perilaku, pakan, dan jalur jelajah gajah sumatera di lanskap Peusangan.'},
  {id:'lampiran-monitoring-q2', title:'Lampiran Data Monitoring Q2 2026', author:'Tim Monitoring', topic:'wildlife', type:'laporan',
   format:'zip', size:23170000, date:'2026-07-02', sensitive:true,
   summary:'Data mentah pemantauan triwulan kedua: titik GPS, foto kamera jebak, dan catatan patroli.',
   files:[['titik-gps-q2-2026.csv', 1840000], ['kamera-jebak-apr-jun.zip', 19400000], ['catatan-patroli-q2.xlsx', 612000], ['README.txt', 3000]]},
  {id:'agroforestri-kopi-jahe', title:'Agroforestri Kopi dan Jahe Merah di Desa Penyangga', author:'Tim Agroforestri', topic:'livelihood', type:'artikel',
   format:'docx', size:880000, date:'2026-06-21', pages:6,
   summary:'Pengalaman petani menanam kopi dan jahe merah di bawah naungan pohon, di desa yang berbatasan dengan hutan.'},
  {id:'skema-karbon-desa', title:'Skema Pendanaan Karbon untuk Desa Dampingan', author:'Tim Sustainable Finance', topic:'livelihood', type:'riset',
   format:'pdf', size:1990000, date:'2026-06-05', sensitive:true, pages:18,
   summary:'Kajian awal peluang pendanaan karbon bagi desa dampingan, termasuk perkiraan nilai dan syarat yang perlu dipenuhi.'},
  {id:'tutupan-lahan-2020-2025', title:'Perubahan Tutupan Lahan Lanskap Peusangan 2020 sampai 2025', author:'Tim GIS', topic:'habitat', type:'laporan',
   format:'pdf', size:9400000, date:'2026-05-14', pages:32,
   summary:'Analisis citra satelit tentang perubahan hutan, kebun, dan lahan terbuka di lanskap Peusangan selama lima tahun.'},
  {id:'panduan-efg', title:'Menanam Kebun Ramah Gajah: Catatan dari Lapangan', author:'Tim Restorasi', topic:'habitat', type:'riset',
   format:'pdf', size:3100000, date:'2026-04-30', pages:14,
   summary:'Jenis tanaman, cara menanam, dan pelajaran dari kebun ramah gajah yang dibangun bersama warga.'},
  {id:'peta-koridor-detail', title:'Peta Detail Koridor dan Titik Rawan Konflik', author:'Tim GIS', topic:'habitat', type:'laporan',
   format:'pdf', size:15800000, date:'2026-04-02', sensitive:true, pages:9,
   summary:'Peta beresolusi tinggi jalur koridor dan titik rawan konflik. Tidak untuk publik karena memuat lokasi kawanan.'},
  {id:'laporan-tahunan-2025', title:'Laporan Tahunan PECI 2025', author:'Tim PECI', topic:'community', type:'laporan',
   format:'pdf', size:12600000, date:'2026-03-18', pages:48,
   summary:'Ringkasan capaian program sepanjang 2025 di empat topik: satwa, habitat, masyarakat, dan penghidupan.'},
  {id:'fpic-pembelajaran', title:'Belajar dari Proses FPIC di Desa Koridor', author:'Tim Community', topic:'community', type:'riset',
   format:'pdf', size:1450000, date:'2026-02-11', pages:10,
   summary:'Catatan proses musyawarah dan persetujuan warga sebelum kegiatan dimulai, beserta pelajaran yang bisa dipakai desa lain.'},
  {id:'kopi-gayo-rantai-pasok', title:'Rantai Pasok Kopi dari Kebun yang Berbagi Ruang', author:'Tim Livelihood', topic:'livelihood', type:'laporan',
   format:'pdf', size:2750000, date:'2026-01-27', pages:16,
   summary:'Pemetaan jalur kopi dari petani ke pembeli dan peluang harga yang lebih baik untuk kopi ramah gajah.'},
  {id:'drone-termal-artikel', title:'Melihat Gajah di Malam Hari dengan Drone Termal', author:'Tim Komunikasi', topic:'wildlife', type:'artikel',
   format:'pdf', size:640000, date:'2025-12-09', pages:3,
   summary:'Cara tim jaga memakai drone termal untuk memantau kawanan saat gelap tanpa mendekat.'},
  {id:'patroli-gajah-semester-1', title:'Rekap Patroli Gajah Semester I 2026', author:'Tim Patroli', topic:'wildlife', type:'laporan',
   format:'pdf', size:3400000, date:'2026-07-20', pages:14,
   summary:'Jumlah patroli, jarak tempuh, dan temuan lapangan selama enam bulan pertama 2026.'},
  {id:'pakan-alami-gajah', title:'Apa yang Dimakan Gajah Peusangan?', author:'Tim Monitoring', topic:'wildlife', type:'riset',
   format:'pdf', size:1800000, date:'2026-05-27', pages:8,
   summary:'Catatan jenis pakan alami gajah dari pengamatan lapangan dan sisa makanan di jalur jelajah.'},
  {id:'restorasi-lahan-kritis', title:'Laporan Restorasi Lahan Kritis 2025', author:'Tim Restorasi', topic:'habitat', type:'laporan',
   format:'pdf', size:6200000, date:'2026-03-02', pages:28,
   summary:'Lokasi penanaman, jenis bibit, dan tingkat tumbuh tanaman di lahan kritis yang dipulihkan pada 2025.'},
  {id:'menara-pantau-artikel', title:'Satu Malam di Menara Pantau', author:'Tim Komunikasi', topic:'habitat', type:'artikel',
   format:'pdf', size:520000, date:'2026-02-24', pages:3,
   summary:'Cerita warga yang berjaga di menara pantau dan cara mereka memberi kabar saat gajah mendekat.'},
  {id:'data-penerima-manfaat', title:'Data Penerima Manfaat per Desa 2025', author:'Tim Community', topic:'community', type:'laporan',
   format:'zip', size:4100000, date:'2026-01-15', sensitive:true,
   summary:'Daftar penerima manfaat per desa beserta kegiatan yang diikuti. Memuat data pribadi warga.',
   files:[['penerima-manfaat-2025.xlsx', 2950000], ['rekap-per-desa.csv', 310000], ['README.txt', 2000]]},
  {id:'perempuan-penjaga-kebun', title:'Perempuan Penjaga Kebun di Desa Koridor', author:'Tim Komunikasi', topic:'community', type:'artikel',
   format:'pdf', size:690000, date:'2025-12-18', pages:4,
   summary:'Kisah kelompok wanita tani yang ikut menjaga kebun dan membagi hasil panen.'},
  {id:'biochar-petani', title:'Biochar untuk Kebun Petani: Uji Coba Lapangan', author:'Tim Agroforestri', topic:'livelihood', type:'riset',
   format:'pdf', size:2400000, date:'2025-11-28', pages:12,
   summary:'Hasil uji coba biochar di kebun warga dan pengaruhnya pada kesuburan tanah.'},
  {id:'usaha-desa-2025', title:'Laporan Usaha Kelompok Desa 2025', author:'Tim Livelihood', topic:'livelihood', type:'laporan',
   format:'docx', size:1300000, date:'2025-11-10', pages:20,
   summary:'Perkembangan usaha kelompok desa dampingan: produk, penjualan, dan kendala yang dihadapi.'},
  {id:'konflik-gajah-2025', title:'Catatan Kejadian Konflik Gajah dan Manusia 2025', author:'Tim Mitigasi', topic:'wildlife', type:'laporan',
   format:'pdf', size:5600000, date:'2025-10-22', sensitive:true, pages:22,
   summary:'Daftar kejadian konflik, lokasi, kerugian, dan tanggapan tim sepanjang 2025.'}
];

;(function(){
  /* ---------- seed ---------- */
  var STATUS = {'mitigasi-blang-rheum':'published', 'mengenal-gajah-koridor':'published', 'status-populasi-2026':'published', 'lampiran-monitoring-q2':'published',
    'tutupan-lahan-2020-2025':'published', 'panduan-efg':'published', 'peta-koridor-detail':'published', 'laporan-tahunan-2025':'published',
    'skema-karbon-desa':'draft', 'drone-termal-artikel':'draft', 'agroforestri-kopi-jahe':'draft', 'usaha-desa-2025':'archived'};
  var EN = {
    'mitigasi-blang-rheum':['The Blang Rheum Village mitigation group', 'How villagers in one village share night watches and drive elephants away without hurting them.'],
    'mengenal-gajah-koridor':['Getting to know Sumatran elephants in the Peusangan corridor', 'A popular summary of the behaviour, diet, and ranging paths of Sumatran elephants in the Peusangan landscape.'],
    'status-populasi-2026':['Peusangan Elephant Population Status 2026', 'Herd monitoring results for 2026: number of individuals, group distribution, and the latest GPS collar locations.'],
    'lampiran-monitoring-q2':['Monitoring Data Annex Q2 2026', 'Raw monitoring data for the second quarter: GPS points, camera trap photos, and patrol notes.'],
    'tutupan-lahan-2020-2025':['Land Cover Change in the Peusangan Landscape 2020 to 2025', 'Satellite image analysis of changes in forest, plantations, and open land in the Peusangan landscape over five years.'],
    'panduan-efg':['Planting Elephant-Friendly Gardens: Notes from the Field', 'Plant species, planting methods, and lessons from elephant-friendly gardens built with villagers.'],
    'peta-koridor-detail':['Detailed Map of the Corridor and Conflict Hotspots', 'High-resolution map of corridor paths and conflict hotspots. Not public because it shows herd locations.'],
    'laporan-tahunan-2025':['PECI Annual Report 2025', '']
  };
  var AGO = {'mitigasi-blang-rheum':5, 'skema-karbon-desa':2, 'drone-termal-artikel':20, 'status-populasi-2026':28, 'agroforestri-kopi-jahe':50, 'lampiran-monitoring-q2':75,
    'mengenal-gajah-koridor':120, 'tutupan-lahan-2020-2025':200, 'panduan-efg':300, 'peta-koridor-detail':420, 'laporan-tahunan-2025':700, 'usaha-desa-2025':1000};
  var uid = 0; function nid(p){ return (p || 'k') + Date.now().toString(36) + (uid++); }
  window.seedknowledge=function(){
    var types = (window.DOC_TYPES || [{id:'laporan', name:'Laporan'}, {id:'riset', name:'Riset Populer'}, {id:'artikel', name:'Artikel'}])
      .map(function(t){ return {id:t.id, name:{id:t.name, en:{laporan:'Report', riset:'Popular Research', artikel:'Article'}[t.id] || ''}}; });
    var docs = (window.DOCS || []).filter(function(d){ return STATUS[d.id]; }).map(function(d){
      var en = EN[d.id] || ['', ''];
      return {id:d.id, cat:d.topic, type:d.type, author:d.author, date:d.date, access:d.sensitive ? 'donor' : 'public', status:STATUS[d.id], sample:true, pending:false,
        updatedAt:Date.now() - AGO[d.id] * 3600000, title:{id:d.title, en:en[0]}, summary:{id:d.summary, en:en[1]},
        file:{name:d.id + '.' + d.format, format:d.format, size:d.size, pages:d.pages || null, files:d.files || null}};
    });
    if (window.PECI_EXTRA) docs = docs.concat(PECI_EXTRA.knowledge());   /* samples-more.js */
    for(const d of docs)if(d.file.format!=='pdf')d.file={name:d.id+'.pdf',size:d.file.size,format:'pdf',pages:1};
    return {docs:docs, types:types, emails:[]};
  }
})();
