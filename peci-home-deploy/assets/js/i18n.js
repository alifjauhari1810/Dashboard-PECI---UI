/* PECI website language: Indonesian (default) or English.
   - The choice lives in localStorage 'peci-lang' (set by the IND / ENG menu in site.js, which reloads the page).
   - Content managed in the Admin Dashboard has its own English text: cms.js picks it when the language is English.
   - Everything else (page chrome, fixed copy, generated sentences) is translated here: DICT for fixed strings,
     RULES for sentences that contain numbers, dates or names. A MutationObserver also translates content that
     page scripts draw later (tabs, modals, charts, lists).
   Must load before cms.js and every page script. TODO: English copy is a working draft, to be reviewed by the WWF team. */
(function(){
  'use strict';
  var lang = 'id';
  try { lang = localStorage.getItem('peci-lang') === 'en' ? 'en' : 'id'; } catch (e){}
  if (new URLSearchParams(location.search).get('preview') === 'admin') lang = 'id';
  window.PECI_LANG = lang;
  if (lang !== 'en') return;
  document.documentElement.lang = 'en';

  var DICT = {
    /* header, footer, cookie */
    'PROFIL PROGRAM':'PROGRAM PROFILE', 'PETA INTERAKTIF':'INTERACTIVE MAP', 'BERITA & ARTIKEL':'NEWS & ARTICLES', 'GALERI':'GALLERY',
    'IND':'ENG', 'DONASI':'DONATE', 'MASUK':'SIGN IN', 'Masuk':'Sign in', 'Beranda PECI':'PECI home', 'Menu utama':'Main menu',
    'Pilih bahasa, sekarang Bahasa Indonesia':'Choose language, currently English', 'Buka menu':'Open menu', 'Tutup menu':'Close menu',
    'ALAMAT':'ADDRESS', 'KONTAK':'CONTACT', 'HUBUNGI KAMI':'CONTACT US', 'Menu footer':'Footer menu', 'Kembali ke atas':'Back to top',
    '© 2026 WWF Indonesia. Hak cipta dilindungi.':'© 2026 WWF Indonesia. All rights reserved.', 'Kebijakan Privasi':'Privacy Policy', 'Syarat Penggunaan':'Terms of Use',
    'DIDUKUNG OLEH':'SUPPORTED BY', 'Didukung oleh':'Supported by', 'Pemerintah Aceh':'Government of Aceh', 'Mitra':'Partner',
    'Pengaturan Cookie':'Cookie Settings', 'PENGATURAN COOKIE':'COOKIE SETTINGS', 'TOLAK SEMUA':'REJECT ALL', 'TERIMA SEMUA':'ACCEPT ALL', 'Kebijakan Cookie':'Cookie Policy',
    'Kami memakai cookie agar situs PECI berjalan dengan baik dan untuk memahami cara situs ini digunakan. Cookie yang diperlukan selalu aktif. Cookie lain hanya dipakai jika Anda mengizinkan, dan pilihan bisa diubah kapan saja di Pengaturan Cookie.':
      'We use cookies to keep the PECI site working well and to understand how it is used. Necessary cookies are always on. Other cookies are only used if you allow them, and you can change your choice at any time in Cookie Settings.',
    'Persetujuan cookie':'Cookie consent', 'Tutup':'Close', 'TUTUP':'CLOSE',
    'Beranda':'Home', 'Lokasi halaman':'Page location', 'Halaman lain':'Other pages',

    /* home */
    'PECI, Peusangan Elephant Conservation Initiative':'PECI, Peusangan Elephant Conservation Initiative', 'Sorotan PECI':'PECI highlights',
    'Memulihkan habitat dan koridor gajah':'Restoring elephant habitat and corridors',
    'Hutan yang utuh memberi gajah pakan dan jalur jelajah, sehingga mereka tidak perlu masuk ke kebun warga.':'Intact forests give elephants food and roaming routes, so they do not need to enter villagers\u2019 farms.',
    'DUKUNG PEMULIHAN HABITAT':'SUPPORT HABITAT RESTORATION', 'LIHAT CARA HABITAT DIJAGA':'SEE HOW HABITAT IS PROTECTED',
    'Menjaga gajah sumatera tetap di alam liar':'Keeping Sumatran elephants in the wild',
    'Setiap gajah di Peusangan punya nama. Kenali mereka dan bantu lindungi kawanannya.':'Every elephant in Peusangan has a name. Get to know them and help protect their herd.',
    'DUKUNG PERLINDUNGAN GAJAH':'SUPPORT ELEPHANT PROTECTION', 'KENALI GAJAH PEUSANGAN':'MEET THE PEUSANGAN ELEPHANTS',
    'Masyarakat yang siap hidup berdampingan':'Communities ready to live side by side',
    'Membangun desa yang aman, tangguh, dan mampu berbagi ruang dengan gajah.':'Building villages that are safe, resilient, and able to share space with elephants.',
    'DUKUNG MASYARAKAT PEUSANGAN':'SUPPORT PEUSANGAN COMMUNITIES', 'LIHAT KEGIATAN MASYARAKAT':'SEE COMMUNITY ACTIVITIES',
    'Penghasilan yang tidak merugikan gajah':'Income that does not harm elephants',
    'Usaha warga yang selaras dengan konservasi, agar ekonomi dan hutan sama-sama tumbuh.':'Village businesses in line with conservation, so the economy and the forest grow together.',
    'DUKUNG USAHA RAMAH GAJAH':'SUPPORT ELEPHANT-SAFE FARMS', 'INFORMASI LEBIH LANJUT':'LEARN MORE',
    'Hutan berkabut di lanskap Koridor Peusangan':'Misty forest in the Peusangan Corridor landscape',
    'Kawanan gajah sumatera di padang rumput, dilihat dari udara':'A herd of Sumatran elephants in a grassland, seen from the air',
    'Warga desa berkumpul dalam kegiatan bersama':'Villagers gathering for a shared activity', 'Petani memetik buah kopi di kebun':'A farmer picking coffee cherries in a garden',
    'Jeda pergantian topik':'Pause topic rotation', 'Lanjutkan pergantian topik':'Resume topic rotation',
    'KABAR TERBARU':'LATEST NEWS', 'CERITA DAN CAPAIAN DARI LANSKAP PEUSANGAN':'STORIES AND ACHIEVEMENTS FROM THE PEUSANGAN LANDSCAPE', 'SEMUA BERITA':'ALL NEWS',
    '© Tim PECI / WWF-Indonesia':'© PECI Team / WWF-Indonesia', 'TENTANG PECI':'ABOUT PECI',
    'MEWUJUDKAN KOEKSISTENSI MANUSIA DAN GAJAH, AGAR KONSERVASI DAN EKONOMI LOKAL BERJALAN BERIRINGAN.':'REALISING HUMAN-ELEPHANT COEXISTENCE, SO CONSERVATION AND THE LOCAL ECONOMY MOVE FORWARD TOGETHER.',
    'Peusangan Elephant Conservation Initiative (PECI) adalah inisiatif kolaboratif WWF-Indonesia yang berfokus pada pelestarian gajah sumatra dan mitigasi konflik manusia–satwa liar di lanskap Koridor Peusangan, Provinsi Aceh.':
      'The Peusangan Elephant Conservation Initiative (PECI) is a collaborative WWF-Indonesia initiative focused on conserving the Sumatran elephant and mitigating human-wildlife conflict in the Peusangan Corridor landscape, Aceh Province.',
    'PECI mendorong koeksistensi manusia dan gajah serta pengurangan risiko bencana. Melalui tata kelola yang inklusif, PECI menghubungkan pemerintah, sektor swasta, masyarakat sipil, dan masyarakat lokal untuk manfaat yang berkelanjutan, berkeadilan, dan tangguh bencana.':
      'PECI promotes human-elephant coexistence and disaster risk reduction. Through inclusive governance, PECI connects government, the private sector, civil society, and local communities for benefits that are sustainable, fair, and disaster resilient.',
    'Induk gajah sumatra bersama anaknya di hutan':'A Sumatran elephant mother with her calf in the forest',
    'FAKTA PROGRAM':'PROGRAM FACTS','LANSKAP PEUSANGAN DALAM ANGKA':'PEUSANGAN IN NUMBERS', 'Luas lanskap':'Landscape area', 'Koridor Peusangan':'Peusangan Corridor', 'Periode':'Program', 'program':'period',
    'topik':'topics', 'Fokus kerja':'Connected', 'yang saling terhubung':'areas of work', 'mitra':'partners', 'Kelompok mitra':'Partner groups', 'lintas sektor':'across sectors',
    'LIHAT PETA INTERAKTIF':'VIEW INTERACTIVE MAP',
    'Batas desa dampingan PECI di Koridor Peusangan, Aceh. Pilih kabupaten untuk memperbesar areanya, klik desa untuk detail. Sumber batas desa tertera di detail tiap desa. Kawasan hutan: SIGAP Kemenhut, 2026.':
      'Boundaries of PECI partner villages in the Peusangan Corridor, Aceh. Pick a regency to zoom in, click a village for details. The source of each village boundary is shown in its details. Forest areas: SIGAP Ministry of Forestry, 2026.',
    'Peta Koridor Peusangan, Provinsi Aceh':'Map of the Peusangan Corridor, Aceh Province', 'Peta interaktif desa dampingan PECI':'Interactive map of PECI partner villages',
    'Kembali ke tampilan awal peta':'Back to the initial map view', 'Kembali ke tampilan awal':'Back to the initial view',
    'Desa dampingan PECI':'PECI partner villages', 'Desa':'Villages', 'Kawasan hutan':'Forest area', 'Semua area':'All areas', 'Warna peta':'Map colours', 'Tampilkan area':'Show area',
    'Lindung':'Protection', 'Produksi terbatas':'Limited production', 'Produksi tetap':'Permanent production', 'Bukan hutan':'Non-forest',
    'TOPIK':'TOPICS', 'CARA KAMI MENJAGA KORIDOR PEUSANGAN':'HOW WE PROTECT THE PEUSANGAN CORRIDOR', 'JELAJAHI TOPIK':'EXPLORE TOPIC',
    'Perlindungan dan pengelolaan satwa liar':'Wildlife protection and management', 'Perlindungan dan pengelolaan habitat':'Habitat protection and management',
    'Penguatan kesejahteraan dan ketahanan masyarakat':'Strengthening community welfare and resilience', 'Pengembangan mata pencaharian ramah satwa liar':'Developing wildlife-friendly livelihoods',
    'Buka topik Wildlife':'Open the Wildlife topic', 'Buka topik Habitat':'Open the Habitat topic', 'Buka topik Community':'Open the Community topic', 'Buka topik Livelihood':'Open the Livelihood topic',

    /* news list + story */
    'Berita & Artikel':'News & Articles', 'Berita dan Artikel':'News and Articles', 'Kabar dari Lanskap Peusangan':'News from the Peusangan Landscape',
    'Cerita lapangan, kegiatan bersama warga, dan pengetahuan tentang gajah dan habitatnya.':'Field stories, activities with villagers, and knowledge about elephants and their habitat.',
    'Semua':'All', 'Berita':'News', 'Artikel':'Article', 'Cari berita dan artikel':'Search news and articles', 'Semua topik':'All topics', 'Tahun':'Year', 'Semua tahun':'All years',
    'Hapus filter':'Clear filters', 'HAPUS FILTER':'CLEAR FILTERS', 'Jenis konten':'Content type', 'Cari judul atau kata kunci':'Search titles or keywords', 'Topik':'Topic', 'Daftar cerita':'Story list',
    'Label':'Label', 'Semua label':'All labels', 'Tidak ada cerita yang cocok':'No matching stories', 'Tidak ada cerita yang cocok.':'No matching stories.',
    'Judul, ringkasan, dan foto di halaman ini masih contoh.':'The titles, summaries, and photos on this page are still samples.',
    'Tiga gajah berjalan di jalur hutan koridor':'Three elephants walking along a corridor forest trail', 'Dua petugas mengamati hutan dari menara pantau kayu':'Two rangers watching the forest from a wooden lookout tower',
    'Kontrol foto':'Photo controls', 'Jeda pergantian foto':'Pause photo rotation', 'Lanjutkan pergantian foto':'Resume photo rotation',
    'Aksi Masyarakat':'Community Action', 'Pelatihan':'Training', 'Dialog Komunitas':'Community Dialogue', 'Patroli':'Patrol', 'Konflik':'Conflict', 'Teknologi':'Technology',
    'Restorasi':'Restoration', 'Koridor':'Corridor', 'Agroforestri':'Agroforestry', 'Kopi':'Coffee',
    'Bagikan':'Share', 'Bagikan cerita ini':'Share this story', 'Salin link cerita':'Copy story link', 'Bagikan halaman ini':'Share this page', 'Salin link halaman':'Copy page link',
    'Link disalin':'Link copied', 'Salin manual dari kolom alamat':'Copy it from the address bar',
    'Lihat cerita per topik':'See stories by topic', 'Cerita lain':'Other stories', 'Cerita tidak ditemukan':'Story not found',
    'Cerita yang Anda cari mungkin sudah dipindah atau dihapus.':'The story you are looking for may have been moved or removed.', 'LIHAT SEMUA CERITA':'SEE ALL STORIES',
    'Bantu lindungi gajah Peusangan':'Help protect the Peusangan elephants', 'Bantu pulihkan habitat gajah':'Help restore elephant habitat',
    'Dukung warga yang berbagi ruang':'Support villagers who share their space', 'Dukung usaha yang ramah gajah':'Support elephant-friendly businesses',
    'Donasi Anda membantu patroli, pemantauan, dan mitigasi konflik agar gajah sumatera tetap aman di alam liar.':'Your donation supports patrols, monitoring, and conflict mitigation so Sumatran elephants stay safe in the wild.',
    'Donasi Anda membantu warga dan tim lapangan menanam dan merawat kebun ramah gajah di Koridor Peusangan.':'Your donation helps villagers and field teams plant and care for elephant-friendly gardens in the Peusangan Corridor.',
    'Donasi Anda membantu pelatihan dan pendampingan desa agar warga siap hidup berdampingan dengan gajah.':'Your donation supports village training and mentoring so people are ready to live alongside elephants.',
    'Donasi Anda membantu petani mengembangkan kebun dan usaha yang tidak merugikan gajah.':'Your donation helps farmers develop gardens and businesses that do not harm elephants.',
    'DUKUNG PEMULIHAN HABITAT ':'SUPPORT HABITAT RESTORATION',
    'Tim PECI dan warga menanam bibit di kebun ramah gajah.':'The PECI team and villagers planting seedlings in an elephant-friendly garden.',
    'Tim PECI dan warga menanam bibit di kebun ramah gajah':'The PECI team and villagers planting seedlings in an elephant-friendly garden',
    'Tim menaburkan arang hayati di sekitar bibit pohon':'The team spreading biochar around tree seedlings',
    'Warga membuat dan menaburkan arang hayati':'Villagers making and spreading biochar',
    'Pagi itu, warga desa bersama tim lapangan PECI membawa bibit dalam polibag ke lahan di tepi Koridor Peusangan. Lahan ini dulu dibuka untuk kebun, lalu ditinggalkan. Sekarang lahan tersebut menjadi Elephant Friendly Garden, atau kebun ramah gajah.':
      'That morning, villagers and the PECI field team carried seedlings in polybags to a plot on the edge of the Peusangan Corridor. The land was once cleared for farming and then abandoned. Now it has become an Elephant Friendly Garden.',
    'Kebun untuk gajah, bukan untuk dipanen warga':'A garden for elephants, not for villagers to harvest',
    'Kebun ramah gajah ditanami jenis yang disukai gajah, seperti rumput pakan, pisang hutan, dan bambu. Letaknya di jalur yang biasa dilalui kawanan. Gajah yang menemukan pakan di jalurnya tidak perlu berbelok ke kebun warga.':
      'Elephant-friendly gardens are planted with species elephants like, such as fodder grass, wild banana, and bamboo. They sit on routes the herds usually take. Elephants that find food along their route do not need to turn into villagers\u2019 farms.',
    'Arang hayati (biochar) dicampur ke tanah di sekitar bibit supaya tanah bekas kebun kembali subur.':'Biochar is mixed into the soil around the seedlings so the old farmland becomes fertile again.',
    'Tanah bekas kebun perlu dipulihkan dulu':'Old farmland needs restoring first',
    'Tanah yang lama dibiarkan terbuka biasanya miskin unsur hara. Sebelum menanam, tim membuat arang hayati dari sisa ranting dan dahan.':'Soil left bare for a long time is usually poor in nutrients. Before planting, the team makes biochar from leftover twigs and branches.',
    'Kalau gajah sudah dapat makan di sini, kami bisa lebih tenang menjaga kebun di bawah.':'If the elephants can eat here, we can guard the farms below with more peace of mind.',
    'Judul, ringkasan, dan foto di halaman ini masih contoh':'The titles, summaries, and photos on this page are still samples',

    /* gallery */
    'Galeri':'Gallery', 'Foto dan video dari lapangan: gajah, hutan, dan warga Peusangan.':'Photos and videos from the field: the elephants, forests, and people of Peusangan.',
    'Cari album':'Search albums', 'Tidak ada album yang cocok.':'No matching albums.', 'Hapus pencarian':'Clear search',
    'Semua album di halaman ini masih contoh. Video contoh memakai video publik WWF untuk menguji embed.':'All albums on this page are still samples. Sample videos use public WWF videos to test the embed.',
    'Semua media':'All media', 'Tutup album':'Close album', 'Media sebelumnya':'Previous media', 'Media berikutnya':'Next media', 'Pilih media':'Choose media',
    'Mengenal tubuh gajah':'Getting to know the elephant\u2019s body', 'Kebun ramah gajah di Desa Blang Rheum':'An elephant-friendly garden in Blang Rheum village',
    'Kawanan di tepi Sungai Peusangan':'A herd on the banks of the Peusangan River', 'Sumber garam alami':'A natural salt lick', 'Video':'Video', 'Foto':'Photo',
    'Tautan video belum diisi.':'The video link has not been added yet.',

    /* knowledge */
    'Knowledge & Download Center':'Knowledge & Download Center',
    'Laporan, riset populer, dan artikel program PECI. Saring menurut topik dan jenis, lalu buka pratinjaunya.':'Reports, popular research, and articles from the PECI program. Filter by topic and type, then open the preview.',
    'Cari dokumen':'Search documents', 'Jenis dokumen':'Document type', 'Semua jenis':'All types', 'Laporan':'Report', 'Riset Populer':'Popular Research',
    'Urutkan':'Sort', 'Terbaru':'Newest', 'Nama A–Z':'Name A–Z', 'Nama dokumen':'Document name', 'Jenis':'Type', 'Ukuran':'Size', 'Tanggal':'Date', 'Aksi':'Actions',
    'Tidak ada dokumen yang cocok':'No matching documents', 'Coba kata lain atau hapus filter.':'Try another word or clear the filters.',
    'Semua dokumen di halaman ini masih contoh.':'All documents on this page are still samples.', 'Permintaan dokumen':'Document request', 'Butuh dokumen ini?':'Need this document?',
    'Dokumen:':'Document:', 'Isi data berikut. Tim PECI akan meninjau permintaan Anda dan menghubungi lewat email.':'Fill in the details below. The PECI team will review your request and contact you by email.',
    'Nama lengkap':'Full name', 'Instansi atau lembaga':'Institution or organisation', 'Keperluan':'Purpose', 'Pilih keperluan':'Choose a purpose',
    'Penelitian atau akademik':'Research or academic', 'Kebijakan atau pemerintahan':'Policy or government', 'Media atau jurnalistik':'Media or journalism', 'Mitra program':'Program partner',
    'Lainnya':'Other', 'Pesan':'Message', '(opsional)':'(optional)', 'KIRIM PERMINTAAN':'SEND REQUEST', 'Permintaan terkirim':'Request sent',
    'Demo: formulir ini belum terhubung ke server, jadi belum ada yang terkirim.':'Demo: this form is not connected to a server yet, so nothing has been sent.',
    'Mode demo':'Demo mode', 'hapus sebelum rilis':'remove before release', 'Publik':'Public', 'Donor':'Donor', 'Cari judul atau penyusun':'Search titles or authors',
    'Halaman daftar dokumen':'Document list pages', 'Tutup pratinjau':'Close preview', 'Isi dokumen':'Document contents', 'Tutup formulir':'Close form', 'Mode demo: pilih peran':'Demo mode: choose a role',
    'Tim Komunikasi':'Communications Team', 'Tim GIS':'GIS Team', 'Tim Restorasi':'Restoration Team', 'Tim PECI':'PECI Team', 'Tim Monitoring':'Monitoring Team',
    'Unduh':'Download', 'UNDUH':'DOWNLOAD', 'Pratinjau':'Preview', 'Lihat':'View', 'halaman':'pages',

    /* e-learning */
    'Belajar dari Lapangan Peusangan':'Learning from the Peusangan Field',
    'Kelas daring tentang mitigasi konflik, patroli, dan agroforestri dari WWF-Indonesia.':'Online classes on conflict mitigation, patrolling, and agroforestry from WWF-Indonesia.',
    'BUKA E-LEARNING WWF':'OPEN WWF E-LEARNING', '(membuka situs learning.wwf.id di tab baru)':'(opens learning.wwf.id in a new tab)', 'Rekomendasi course':'Recommended courses',
    'Mitigasi Konflik Manusia dan Gajah untuk Tim Desa':'Human-Elephant Conflict Mitigation for Village Teams',
    'Langkah aman menghalau gajah dan cara melapor saat kawanan mendekati kebun.':'Safe steps to drive elephants away and how to report when a herd approaches farms.',
    'Dasar Agroforestri di Lahan Penyangga':'Agroforestry Basics in Buffer Zones',
    'Memadukan tanaman keras dan tanaman pangan agar kebun produktif dan ramah gajah.':'Combining tree crops and food crops so gardens are productive and elephant-friendly.',
    'Pemantauan Satwa dengan Kamera Jebak':'Wildlife Monitoring with Camera Traps',
    'Memasang kamera jebak, membaca hasil rekaman, dan mencatat temuan di lapangan.':'Setting up camera traps, reading the footage, and recording findings in the field.',
    'Restorasi Habitat dan Koridor Satwa':'Habitat and Wildlife Corridor Restoration',
    'Memilih lokasi, jenis bibit, dan cara merawat lahan yang dipulihkan.':'Choosing locations, seedling species, and how to care for restored land.',
    'Daftar course masih contoh.':'The course list is still a sample.', 'Petugas dan warga menanam bibit di kebun ramah gajah':'Rangers and villagers planting seedlings in an elephant-friendly garden',

    /* faq, contact, profile */
    'Pertanyaan yang sering diajukan tentang PECI.':'Frequently asked questions about PECI.', 'Pertanyaan Anda belum terjawab?':'Question not answered?',
    'Apa itu PECI?':'What is PECI?',
    'Peusangan Elephant Conservation Initiative (PECI) adalah inisiatif kolaboratif WWF-Indonesia yang berfokus pada pelestarian gajah sumatra dan mitigasi konflik manusia dan satwa liar.':
      'The Peusangan Elephant Conservation Initiative (PECI) is a collaborative WWF-Indonesia initiative focused on conserving the Sumatran elephant and mitigating human-wildlife conflict.',
    'Di mana PECI bekerja?':'Where does PECI work?', 'PECI bekerja di lanskap Koridor Peusangan, Provinsi Aceh.':'PECI works in the Peusangan Corridor landscape, Aceh Province.',
    'Apa tujuan PECI?':'What is PECI\u2019s goal?',
    'PECI bertujuan mewujudkan koeksistensi manusia dan gajah serta pengurangan risiko bencana, sehingga konservasi gajah dan pembangunan ekonomi lokal dapat berjalan beriringan.':
      'PECI aims to realise human-elephant coexistence and disaster risk reduction, so that elephant conservation and local economic development can move forward together.',
    'Siapa saja yang terlibat dalam PECI?':'Who is involved in PECI?',
    'PECI dijalankan melalui tata kelola yang inklusif dan kolaborasi antara pemerintah, sektor swasta, organisasi masyarakat sipil, dan masyarakat lokal.':
      'PECI runs through inclusive governance and collaboration between government, the private sector, civil society organisations, and local communities.',
    'Bagaimana cara mendukung atau menghubungi PECI?':'How can I support or contact PECI?',
    'Dukungan dapat diberikan melalui tombol Donasi. Untuk pertanyaan lain, hubungi PECI melalui email atau lewat halaman Hubungi Kami.':
      'You can give support through the Donate button. For other questions, contact PECI by email or through the Contact Us page.',
    'Hubungi kami':'Contact us', 'Hubungi Kami':'Contact Us',
    'Punya pertanyaan, masukan, atau ingin bekerja sama dengan PECI? Kirim pesan lewat formulir, atau email kami langsung.':'Have a question, feedback, or want to work with PECI? Send a message through the form, or email us directly.',
    'Email':'Email', 'Kantor lapangan':'Field office', 'Pertanyaan umum':'General questions', 'Lihat jawabannya di FAQ':'See the answers in the FAQ',
    'Butuh laporan atau data':'Need a report or data', 'Cari di Knowledge Center':'Search the Knowledge Center', 'Ingin mendukung PECI':'Want to support PECI',
    'Donasi lewat WWF-Indonesia':'Donate through WWF-Indonesia', 'Mungkin yang Anda cari':'You may be looking for', 'Kirim pesan':'Send a message', 'Organisasi':'Organisation',
    'Topik pesan':'Message topic', 'Umum':'General', 'Kerja sama':'Partnership', 'Media':'Media', 'Data & dokumen':'Data & documents',
    'Data Anda hanya dipakai untuk membalas pesan ini.':'Your data is only used to reply to this message.', 'Baca':'Read', 'Website':'Website', 'KIRIM PESAN':'SEND MESSAGE',
    'Pesan terkirim':'Message sent', 'Terima kasih,':'Thank you,', '. Tim PECI akan membalas ke':'. The PECI team will reply to', 'KIRIM PESAN LAIN':'SEND ANOTHER MESSAGE',
    'Isi nama Anda.':'Enter your name.', 'Isi email Anda.':'Enter your email.', 'Tulis pesan Anda.':'Write your message.', 'Format email belum benar.':'The email format is not valid.',
    'Prototipe: formulir belum terhubung ke server. Coba tampilan gagal dengan menambahkan #demo-gagal atau #demo-batas di URL. Saat ini pesan tidak benar-benar terkirim.':
      'Prototype: the form is not connected to a server yet. Try the failure states by adding #demo-gagal or #demo-batas to the URL. Messages are not actually sent.',
    'About':'About', 'Profil PECI':'PECI Profile', 'Profil Program PECI':'PECI Program Profile', 'Diperbarui':'Updated', 'Hutan di lanskap Koridor Peusangan, Aceh.':'Forest in the Peusangan Corridor landscape, Aceh.',
    'Mewujudkan koeksistensi manusia dan gajah, agar konservasi dan ekonomi lokal berjalan beriringan.':'Realising human-elephant coexistence, so conservation and the local economy move forward together.',
    'Peusangan Elephant Conservation Initiative (PECI) adalah inisiatif kolaboratif WWF-Indonesia yang berfokus pada pelestarian gajah sumatra dan mitigasi konflik manusia dan satwa liar di lanskap Koridor Peusangan, Provinsi Aceh.':
      'The Peusangan Elephant Conservation Initiative (PECI) is a collaborative WWF-Indonesia initiative focused on conserving the Sumatran elephant and mitigating human-wildlife conflict in the Peusangan Corridor landscape, Aceh Province.',
    'Wilayah kerja':'Where we work',
    'PECI bekerja di lanskap Koridor Peusangan seluas 57.172 ha, mendampingi 13 desa di Kabupaten Bener Meriah, Aceh Tengah, dan Bireuen. Program berjalan pada periode 2025 sampai 2030.':
      'PECI works in the 57,172 ha Peusangan Corridor landscape, supporting 13 villages in the Bener Meriah, Central Aceh, and Bireuen regencies. The program runs from 2025 to 2030.',
    'Empat pilar program':'Four program pillars',
    'Upaya memastikan satwa liar dapat hidup secara aman, sehat, dan lestari.':'Ensuring wildlife can live safely, healthily, and sustainably.',
    'Upaya menjaga, memulihkan, dan mengelola bentang alam agar tetap mampu mendukung keberlangsungan hidup satwa liar sekaligus memberikan ruang yang aman bagi masyarakat.':
      'Protecting, restoring, and managing the landscape so it keeps supporting wildlife while giving communities a safe space.',
    'Upaya membangun masyarakat yang aman, tangguh, dan memiliki kapasitas untuk hidup berdampingan secara harmonis dengan satwa liar.':
      'Building communities that are safe, resilient, and able to live in harmony alongside wildlife.',
    'Upaya memperkuat ketahanan ekonomi dan keberlanjutan mata pencaharian masyarakat melalui pengembangan kegiatan ekonomi yang selaras dengan prinsip konservasi satwa liar.':
      'Strengthening economic resilience and sustainable livelihoods by developing economic activities in line with wildlife conservation principles.',
    'Bekerja bersama mitra':'Working with partners', 'PECI dijalankan bersama 5 mitra dari pemerintah, sektor swasta, dan masyarakat sipil.':'PECI runs with 5 partners from government, the private sector, and civil society.',
    'Sebagian isi halaman ini masih menunggu naskah final dari tim PECI.':'Part of this page is still waiting for final copy from the PECI team.',
    'Data contoh.':'Sample data.', 'Layer dan pembagian topik di peta ini masih contoh untuk prototipe, belum data resmi PECI.':'The layers and topic grouping on this map are samples for the prototype, not official PECI data.',
    'Peta Interaktif':'Interactive Map', 'Jelajahi lanskap Peusangan menurut empat pilar program PECI.':'Explore the Peusangan landscape through the four PECI programme pillars.', 'Pilar program':'Programme pillars', 'Layer peta':'Map layers', 'Layer untuk topik ini sedang disiapkan.':'Layers for this topic are being prepared.', 'Memuat peta…':'Loading map…', 'Peta belum bisa dimuat.':'The map could not be loaded.', 'Periksa koneksi internet, lalu muat ulang halaman.':'Check your internet connection, then reload the page.', 'MUAT ULANG':'RELOAD', 'Batas pada peta bersifat indikatif dan bukan acuan hukum.':'Boundaries on the map are indicative and not a legal reference.', 'Peta lanskap Peusangan':'Map of the Peusangan landscape', 'Desa dampingan':'Assisted villages', 'Kecamatan':'District', 'Luas (ha)':'Area (ha)', 'Fungsi kawasan':'Forest function', 'Hutan lindung':'Protection forest', 'Hutan produksi terbatas':'Limited production forest', 'Hutan produksi tetap':'Permanent production forest', 'Bukan hutan':'Non-forest',
    'Ikut menjaga gajah sumatra':'Help protect the Sumatran elephant', 'Donasi Anda membantu tim lapangan dan warga di Koridor Peusangan hidup berdampingan dengan gajah.':'Your donation helps field teams and villagers in the Peusangan Corridor live alongside elephants.',
    'Dukung PECI':'Support PECI',

    /* volunteer */
    'Volunteer':'Volunteer', 'Cara mendaftar':'How to apply', 'Isi formulir':'Fill in the form', 'Ceritakan minat dan waktu luang Anda.':'Tell us about your interests and free time.',
    'Tim PECI meninjau':'The PECI team reviews', 'Kami mencocokkan minat Anda dengan kegiatan yang ada.':'We match your interests with the activities available.',
    'Kami menghubungi Anda':'We contact you', 'Lewat email, saat ada kegiatan yang sesuai.':'By email, when there is a suitable activity.', 'Kabupaten':'Regency', 'Pilih kabupaten':'Choose a regency',
    'Aceh Tengah':'Central Aceh', 'Kabupaten lain di Aceh':'Another regency in Aceh', 'Di luar Aceh':'Outside Aceh', 'Kampus atau organisasi':'University or organisation',
    'Bidang yang diminati':'Areas of interest', 'Boleh pilih lebih dari satu.':'You can pick more than one.', 'Ceritakan tentang diri Anda':'Tell us about yourself',
    'Pengalaman, keahlian, dan kapan Anda punya waktu luang.':'Experience, skills, and when you have free time.', 'DAFTAR':'APPLY', 'Pendaftaran diterima':'Application received',
    '. Tim PECI akan menghubungi Anda di':'. The PECI team will contact you at', 'saat ada kegiatan yang sesuai.':'when there is a suitable activity.', 'DAFTARKAN ORANG LAIN':'REGISTER SOMEONE ELSE',
    'Prototipe: formulir belum terhubung ke server. Coba tampilan gagal dengan menambahkan #demo-gagal atau #demo-batas di URL. Saat ini data tidak benar-benar terkirim.':
      'Prototype: the form is not connected to a server yet. Try the failure states by adding #demo-gagal or #demo-batas to the URL. Data is not actually sent.',

    /* topic pages: shared */
    'Overview':'Overview', 'Kabar dari lapangan':'News from the field', 'LIHAT CERITA':'SEE STORIES', 'Berita & artikel':'News & articles', 'Topik lain':'Other topics',
    'Lihat juga:':'See also:', 'Sumber':'Source', '(membuka tab baru)':'(opens a new tab)', 'Baca artikel':'Read article',
    'Foto sebelumnya':'Previous photo', 'Foto berikutnya':'Next photo',
    /* wildlife */
    'TOPIK 01':'TOPIC 01', 'TOPIK 02':'TOPIC 02', 'TOPIK 03':'TOPIC 03', 'TOPIK 04':'TOPIC 04',
    'Perlindungan dan Pengelolaan Satwa Liar':'Wildlife Protection and Management', 'Katalog Gajah':'Elephant Catalogue', 'Aksi Konservasi':'Conservation Action',
    'Bagian topik Wildlife':'Wildlife topic sections', 'Bagian topik Habitat':'Habitat topic sections', 'Bagian topik Community':'Community topic sections', 'Bagian topik Livelihood':'Livelihood topic sections',
    'Patroli, teknologi, dan kisah warga yang hidup berdampingan dengan gajah sumatera.':'Patrols, technology, and stories of villagers living alongside Sumatran elephants.',
    'Seberapa terancam gajah sumatera?':'How threatened is the Sumatran elephant?', 'Status IUCN':'IUCN Status', 'Skala status':'Status scale',
    'Belum dievaluasi':'Not evaluated', 'Kurang data':'Data deficient', 'Risiko rendah':'Least concern', 'Hampir terancam':'Near threatened', 'Rentan':'Vulnerable',
    'Genting':'Endangered', 'Kritis':'Critically endangered', 'Gajah sumatera':'Sumatran elephant', 'Punah di alam liar':'Extinct in the wild', 'Punah':'Extinct',
    'Artinya, risiko punahnya sangat tinggi dalam waktu dekat.':'This means its risk of extinction in the near future is very high.', 'Lihat penilaian di situs IUCN':'See the assessment on the IUCN site',
    'Berapa gajah di Peusangan?':'How many elephants live in Peusangan?', 'Populasi saat ini':'Current population', 'hidup dalam':'living in',
    'Salah satu kawanan gajah sumatera yang masih bertahan di koridor Peusangan.':'One of the Sumatran elephant herds still holding on in the Peusangan corridor.',
    'Jumlah gajah':'Number of elephants', 'Di populasi sekecil ini, setiap individu baru berarti besar bagi masa depan kawanan.':'In a population this small, every new individual matters greatly for the herd\u2019s future.',
    'Jenis kelamin':'Sex', 'Betina':'Female', 'Jantan':'Male', 'Betina adalah kunci kawanan: mereka yang melahirkan dan memimpin kelompok.':'Females are key to the herd: they give birth and lead the group.',
    'Jumlah kelompok':'Number of groups', 'Gajah hidup berkelompok, biasanya dipimpin betina tertua yang hafal jalur jelajah.':'Elephants live in groups, usually led by the oldest female who knows the roaming routes.',
    'Struktur umur':'Age structure', 'Dewasa':'Adult', 'Pradewasa':'Subadult', 'Remaja':'Juvenile', 'Anak':'Calf',
    'Masih ada anak gajah, artinya kawanan ini masih berkembang biak.':'There are still calves, which means this herd is still breeding.',
    'Setiap gajah punya nama':'Every elephant has a name', 'Kenali':'Meet the', 'gajah di lanskap Peusangan, lalu pilih yang ingin Anda dukung.':'elephants in the Peusangan landscape, then choose the one you want to support.',
    'LIHAT KATALOG GAJAH':'SEE THE ELEPHANT CATALOGUE', 'Lanjut ke katalog gajah':'Go to the elephant catalogue', 'Kenali dan dukung gajah Peusangan':'Meet and support the Peusangan elephants',
    'Cari nama gajah':'Search elephant names', 'Semua usia':'All ages', 'Kelompok usia':'Age group', 'GAJAH ACAK':'RANDOM ELEPHANT', 'Daftar gajah':'Elephant list',
    'Belum diketahui':'Unknown', 'Usia belum diketahui':'Age unknown', 'Nama dan foto di katalog ini masih contoh.':'The names and photos in this catalogue are still samples.', 'Usia':'Age',
    'Gajah sebelumnya':'Previous elephant', 'Gajah berikutnya':'Next elephant', 'Semua':'All', 'Tidak ada gajah yang cocok.':'No matching elephants.',
    'Bagaimana warga hidup berdampingan?':'How do villagers live alongside elephants?', 'Konflik manusia dan gajah':'Human-elephant conflict',
    'Lebih sedikit konflik berarti kebun warga lebih aman dan gajah tidak terluka.':'Less conflict means safer farms and elephants that are not hurt.',
    'Strategi pengelolaan':'Management strategy', 'Strategi pengelolaan konflik manusia dan gajah':'Human-elephant conflict management strategy',
    'Pencegahan dan mitigasi':'Prevention and mitigation', 'Gajah dijaga agar tidak masuk ke kebun dan rumah warga.':'Elephants are kept from entering farms and homes.',
    'Patroli dan monitoring':'Patrols and monitoring', 'Tim memantau kawanan, jadi warga bisa bersiap sebelum gajah datang.':'The team monitors the herds, so villagers can prepare before elephants arrive.',
    'Kelompok mitigasi masyarakat':'Community mitigation groups', 'Warga desa dilatih menghalau gajah dengan cara yang aman.':'Villagers are trained to drive elephants away safely.',
    'Alat apa yang dipakai di lapangan?':'What tools are used in the field?', 'Teknologi konservasi':'Conservation technology',
    'Bioakustik':'Bioacoustics', 'Merekam suara frekuensi rendah gajah, lalu mengirim peringatan dini ke petugas dan warga.':'Records low-frequency elephant calls, then sends early warnings to rangers and villagers.',
    'Kalung GPS':'GPS collars', 'Melacak pergerakan gajah secara langsung, jadi area rawan konflik diketahui lebih awal.':'Tracks elephant movement in real time, so conflict-prone areas are known earlier.',
    'Drone termal':'Thermal drones', 'Melihat gajah di malam hari atau cuaca buruk dan membantu memperkirakan jumlah populasi.':'Spots elephants at night or in bad weather and helps estimate population size.',
    'Kamera termal genggam':'Handheld thermal cameras', 'Membantu tim patroli melihat gajah dalam gelap dan bergerak lebih cepat.':'Helps patrol teams see elephants in the dark and move faster.',
    'Pagar listrik komunal':'Communal electric fences', 'Dikelola bersama warga untuk menahan gajah masuk kebun tanpa melukainya.':'Managed with villagers to keep elephants out of farms without hurting them.',
    'Sebagian besar alat ini membantu satu hal: tahu lebih cepat saat gajah mendekat.':'Most of these tools help with one thing: knowing sooner when elephants approach.',
    'Mereka yang dijaga alat ini':'The ones these tools protect',
    'Gajah jantan bergading menyeberangi sungai berbatu di tepi hutan':'A tusked male elephant crossing a rocky river at the forest edge', 'Gajah sumatera makan daun di semak hutan':'A Sumatran elephant eating leaves in forest undergrowth',
    'IUCN Red List':'IUCN Red List', 'Sumber: IUCN Red List':'Source: IUCN Red List',
    /* habitat */
    'Perlindungan dan Pengelolaan Habitat':'Habitat Protection and Management', 'Pengelolaan Habitat':'Habitat Management',
    'Restorasi lahan, koridor satwa, dan kerja warga memulihkan rumah gajah di Peusangan.':'Land restoration, wildlife corridors, and villagers\u2019 work restoring the elephants\u2019 home in Peusangan.',
    'Seberapa luas rumah gajah Peusangan?':'How large is the Peusangan elephants\u2019 home?', 'Luas kawasan':'Area', 'Lanskap Peusangan':'Peusangan Landscape',
    'Kawasan habitat gajah':'Elephant habitat area', 'Area pengelolaan habitat':'Habitat management area', 'Area kelola dipilih di jalur jelajah dan sumber pakan utama gajah.':'Managed areas are chosen along the elephants\u2019 roaming routes and main food sources.',
    'Bagaimana hutan berubah?':'How is the forest changing?', 'Tutupan hutan':'Forest cover',
    'Saat hutan menyusut, gajah kehilangan pakan dan jalur jelajah, lalu lebih sering masuk ke kebun warga.':'When the forest shrinks, elephants lose food and roaming routes, and enter farms more often.',
    'Hutan ini rumah mereka':'This forest is their home', 'Donasi Anda membantu menjaga dan memulihkan habitat gajah di lanskap Peusangan.':'Your donation helps protect and restore elephant habitat in the Peusangan landscape.',
    'DUKUNG HABITAT GAJAH':'SUPPORT ELEPHANT HABITAT', 'Dukung perlindungan habitat':'Support habitat protection', 'Bagaimana habitat inti dijaga?':'How is the core habitat protected?', 'Habitat inti':'Core habitat',
    'Elephant Friendly Garden: kebun ramah gajah yang ditanam bersama warga di tepi habitat.':'Elephant Friendly Garden: elephant-friendly gardens planted with villagers on the habitat edge.',
    'Menara pantau untuk melihat pergerakan gajah dan gangguan hutan dari ketinggian.':'Lookout towers to watch elephant movement and forest disturbance from above.',
    'Arang hayati dari sisa tanaman untuk menyuburkan tanah di lahan yang dipulihkan.':'Biochar from plant residues to enrich the soil on restored land.',
    'Koridor yang menyambung petak hutan, supaya gajah bisa berpindah tanpa melewati kebun warga.':'Corridors linking forest patches, so elephants can move without crossing farms.',
    'Sumber garam mineral alami yang dibutuhkan gajah, dijaga agar tetap bisa dijangkau.':'Natural mineral salt sources elephants need, kept within their reach.',
    'Area tanaman pakan di dalam habitat, supaya gajah tidak perlu mencari makan ke kebun.':'Fodder planting areas inside the habitat, so elephants do not need to forage in farms.',
    'Enam cara tim menjaga bagian hutan yang paling dibutuhkan gajah.':'Six ways the team protects the parts of the forest elephants need most.',
    'Apa yang dimakan gajah?':'What do elephants eat?', 'Katalog pakan':'Food plant catalogue', 'Cari tumbuhan pakan':'Search food plants', 'Cari nama lokal atau latin':'Search local or Latin names',
    'Tidak ada tumbuhan yang cocok.':'No matching plants.', 'Rumput gajah':'Elephant grass', 'Daun dan batang muda.':'Young leaves and stems.', 'Pisang hutan':'Wild banana',
    'Batang semu, daun, dan buah.':'Pseudostems, leaves, and fruit.', 'Bambu':'Bamboo', 'Rebung dan daun muda.':'Bamboo shoots and young leaves.', 'Rotan':'Rattan',
    'Pucuk dan batang muda.':'Shoots and young stems.', 'Aren':'Sugar palm', 'Umbut dan pelepah muda.':'Palm heart and young fronds.', 'Simpur':'Elephant apple',
    'Buah yang jatuh ke tanah.':'Fruit that has fallen to the ground.', 'Beringin':'Fig', 'Daun, ranting, dan buah.':'Leaves, twigs, and fruit.', 'Kelapa sawit':'Oil palm',
    'Pucuk muda. Sering jadi sumber konflik saat gajah masuk kebun.':'Young shoots. Often a source of conflict when elephants enter plantations.', 'Tepus':'Tepus', 'Batang dan daun.':'Stems and leaves.',
    'Gajah dewasa bisa makan hingga 150 kg tumbuhan sehari, jadi hutan harus menyediakan pakan yang beragam.':'An adult elephant can eat up to 150 kg of plants a day, so the forest has to provide varied food.',
    'Bantu jaga ruang hidup mereka':'Help protect their living space',
    'Hutan hujan berkabut di perbukitan':'Misty rainforest in the hills', 'Gajah di padang rumput dengan perbukitan berhutan di belakangnya':'An elephant in a grassland with forested hills behind',
    'Gajah berjalan di jalan tanah di tepi kebun sawit':'An elephant walking on a dirt road beside an oil palm plantation',
    'Gajah di tanah berlumpur sumber garam alami':'An elephant on the muddy ground of a natural salt lick', 'Gajah memakan rumput di area tanaman pakan':'An elephant eating grass in a fodder planting area',
    /* community */
    'Penguatan Kesejahteraan dan Ketahanan Masyarakat':'Strengthening Community Welfare and Resilience', 'Apa yang dilakukan warga?':'What are villagers doing?',
    'AKSI MASYARAKAT':'COMMUNITY ACTION', 'LIHAT SEMUA AKSI':'SEE ALL ACTIONS', 'Siapa yang didampingi?':'Who is supported?', 'Kelompok warga didampingi':'Community groups supported',
    'Tani & wanita tani':'Farmers & women farmers', 'Mitigasi konflik':'Conflict mitigation', 'Usaha':'Business', 'Hutan desa (LPHD)':'Village forest (LPHD)',
    'Penerima manfaat':'Beneficiaries', 'Laki-laki':'Men', 'Perempuan':'Women', 'Progres desa ramah gajah':'Elephant-friendly village progress',
    'Direncanakan':'Planned', 'Dipersiapkan':'In preparation', 'Berjalan':'Running',
    'Donasi Anda membantu warga Peusangan hidup aman dan sejahtera berdampingan dengan gajah.':'Your donation helps the people of Peusangan live safely and prosperously alongside elephants.',
    'Dukung usaha ramah gajah':'Support elephant-friendly businesses', 'Dukung masyarakat Peusangan':'Support the Peusangan communities', 'Dua petugas berjaga di menara pantau':'Two rangers on watch in a lookout tower',
    'Warga dan tim PECI menanam bibit di kebun ramah gajah':'Villagers and the PECI team planting seedlings in an elephant-friendly garden',
    /* livelihood */
    'Pengembangan Mata Pencaharian Ramah Satwa Liar':'Developing Wildlife-Friendly Livelihoods', 'Data Petani':'Farmer Data',
    'Kebun agroforestri, kopi, dan usaha warga yang tumbuh tanpa mengorbankan rumah gajah.':'Agroforestry gardens, coffee, and village businesses that grow without sacrificing the elephants\u2019 home.',
    'Seberapa jauh agroforestri berjalan?':'How far has agroforestry come?', 'Luas agroforestri':'Agroforestry area', 'dari':'of', 'target agroforestri':'agroforestry target',
    'Lahan bertambah setiap musim tanam, mengikuti kesiapan bibit dan petani.':'The area grows every planting season, following seedling and farmer readiness.',
    'Apa yang ditanam warga?':'What do villagers plant?', 'Luas per komoditas':'Area per commodity', 'Kakao':'Cocoa', 'Kemiri':'Candlenut', 'Pinang':'Areca nut',
    'Kopi dan kakao memberi hasil, sementara pohon seperti durian dan kemiri menjaga tutupan lahan.':'Coffee and cocoa provide income, while trees such as durian and candlenut keep the land covered.',
    'Kebun yang memberi hidup':'Gardens that sustain lives', 'Donasi Anda membantu petani di lanskap Peusangan menanam dan merawat kebun agroforestri yang ramah gajah.':'Your donation helps farmers in the Peusangan landscape plant and care for elephant-friendly agroforestry gardens.',
    'Profil lahan agroforestri':'Agroforestry plots', 'Unit lahan tercatat':'Recorded land units', 'Kelompok tani':'Farmer groups', 'Wadah pelatihan dan pembagian bibit.':'A channel for training and seedling distribution.',
    'Total luas lahan':'Total land area', 'Lahan petani yang ditanami bibit agroforestri.':'Farmers\u2019 land planted with agroforestry seedlings.', 'Bibit tertanam':'Seedlings planted',
    'Ditanam di lahan petani penerima manfaat.':'Planted on beneficiary farmers\u2019 land.', 'Ketersediaan bibit':'Available seedlings', 'Jenis bibit':'Seedling types',
    'Kopi Robusta':'Robusta coffee', 'Kopi Arabica':'Arabica coffee', 'Alpokat':'Avocado', 'Jeruk Sayur':'Jeruk Sayur citrus', 'Jeruk Nipis':'Lime', 'Petai Papan':'Petai Papan', 'Lamtaro':'Lamtoro',
    'Campuran tanaman buah dan kayu: memberi hasil untuk petani, dan tidak disukai gajah.':'A mix of fruit and timber trees: income for farmers, and not liked by elephants.',
    'Jumlah dalam bibit':'Count in seedlings', 'Satu bibit, satu langkah':'One seedling, one step', 'Donasi Anda membantu petani menanam lebih banyak bibit di kebun agroforestri yang ramah gajah.':'Your donation helps farmers plant more seedlings in elephant-friendly agroforestry gardens.',
    'Perlindungan Satwa Liar':'Wildlife Protection',
    'Jadi relawan':'Become a volunteer', 'Ingin ikut menjaga gajah dan hutan Peusangan? Daftarkan minat Anda. Tim PECI akan menghubungi saat ada kegiatan yang sesuai.':
      'Want to help protect the elephants and forests of Peusangan? Register your interest. The PECI team will contact you when there is a suitable activity.',
    'Lihat kegiatan masyarakat':'See community activities', 'Aksi warga di desa sekitar koridor':'Villager action in the villages around the corridor',
    'Punya pertanyaan dulu?':'Have a question first?',
    'Kegiatan lapangan':'Field activities', 'Penanaman pohon':'Tree planting', 'Pendampingan warga':'Community support', 'Foto & video':'Photo & video', 'Edukasi':'Education',
    'Data Anda hanya dipakai untuk menghubungi Anda soal kegiatan relawan PECI. Baca':'Your data is only used to contact you about PECI volunteer activities. Read',
    'Data Anda hanya dipakai untuk membalas pesan ini. Baca':'Your data is only used to reply to this message. Read',
    'Kampus atau organisasi (opsional)':'University or organisation (optional)', 'Isi kabupaten Anda.':'Choose your regency.', 'Pilih minimal satu bidang.':'Pick at least one area.', 'Hubungi tim PECI':'Contact the PECI team', 'Daftar relawan':'Volunteer registration', 'Jadi Relawan':'Become a Volunteer', 'Galeri':'Gallery',
    'Admin masuk dengan akun Microsoft WWF.':'Admins sign in with their WWF Microsoft account.', 'Masuk dengan Microsoft':'Sign in with Microsoft', 'Menghubungkan ke Microsoft…':'Connecting to Microsoft…',
    'Demo: tombol ini mensimulasikan login Microsoft, lalu membuka Admin PECI.':'Demo: this button simulates the Microsoft sign-in, then opens PECI Admin.',
    'Username':'Username', 'Password':'Password', 'Lupa password?':'Forgot password?', 'Pertama kali masuk?':'Signing in for the first time?', 'Aktifkan akun':'Activate account',
    'Verifikasi':'Verification', 'VERIFIKASI':'VERIFY', 'Buka Microsoft Authenticator, lalu masukkan 6 digit kode untuk PECI.':'Open Microsoft Authenticator, then enter the 6-digit code for PECI.',
    'Kode Authenticator':'Authenticator code', 'Lupa password':'Forgot password', 'Kode aktivasi':'Activation code', 'LANJUT':'CONTINUE', 'Buat password':'Create password',
    'Masukkan username dan kode aktivasi yang Anda terima dari admin PECI.':'Enter the username and activation code you received from the PECI admin.',
    'Password ini hanya Anda yang tahu. Admin tidak bisa melihatnya.':'Only you know this password. Admins cannot see it.', 'Password baru':'New password', 'Minimal 8 karakter.':'At least 8 characters.',
    'Ulangi password':'Repeat password', 'Hubungkan Authenticator':'Connect Authenticator', 'AKTIFKAN AKUN':'ACTIVATE ACCOUNT', 'Akun aktif':'Account active', 'SELESAI':'DONE',
    'Akun donor':'Donor account', 'KELUAR':'SIGN OUT', 'Kembali':'Back', 'Tampilkan password':'Show password', 'Sembunyikan password':'Hide password', 'Masuk sebagai':'Sign in as',
    'Isi username Anda.':'Enter your username.', 'Isi password Anda.':'Enter your password.', 'Isi kode aktivasi dari admin.':'Enter the activation code from the admin.',
    'Masukkan 6 digit kode.':'Enter the 6-digit code.', 'Kode harus 6 angka.':'The code must be 6 digits.', 'Buat password Anda.':'Create your password.', 'Password minimal 8 karakter.':'The password needs at least 8 characters.',
    'Ulangi password Anda.':'Repeat your password.', 'Password tidak sama.':'The passwords do not match.', 'Username atau password salah.':'Wrong username or password.',
    'Akun ini belum diaktifkan. Pilih Aktifkan akun di bawah, lalu masukkan kode dari admin PECI.':'This account is not activated yet. Choose Activate account below, then enter the code from the PECI admin.',
    'Akun ini sudah dinonaktifkan. Hubungi admin PECI bila perlu akses lagi.':'This account has been disabled. Contact the PECI admin if you need access again.',
    'Username tidak ditemukan. Periksa lagi username dari admin PECI.':'Username not found. Check the username from the PECI admin.',
    'Akun ini sudah aktif. Masuk dengan username dan password Anda.':'This account is already active. Sign in with your username and password.',
    'Kode aktivasi salah. Periksa lagi, atau minta kode baru ke admin PECI.':'Wrong activation code. Check it again, or ask the PECI admin for a new one.',
    'Kode aktivasi sudah kedaluwarsa. Minta kode baru ke admin PECI.':'The activation code has expired. Ask the PECI admin for a new one.',
    'Buka aplikasi Microsoft Authenticator di ponsel Anda.':'Open the Microsoft Authenticator app on your phone.', 'Pilih tambah akun, lalu pindai kode QR ini.':'Choose add account, then scan this QR code.',
    'Masukkan 6 digit kode yang muncul.':'Enter the 6-digit code that appears.', 'Tidak bisa memindai? Masukkan kunci ini:':'Cannot scan? Enter this key:', 'QR dan kunci masih contoh.':'The QR and key are samples.',
    'Password donor hanya bisa direset oleh admin PECI. Kirim email dengan menyebutkan username Anda ke:':'Only the PECI admin can reset a donor password. Email your username to:',
    'Prototipe: akun diambil dari Admin PECI di browser ini.':'Prototype: accounts come from the PECI Admin in this browser.',
    'Pilih akun':'Choose an account', 'Masuk ke Admin PECI dengan akun Microsoft WWF. Menu yang tampil mengikuti role akun.':'Sign in to PECI Admin with a WWF Microsoft account. The menus shown follow the account\u2019s role.',
    'Demo: daftar ini adalah admin aktif di menu Pengguna.':'Demo: this list shows the active admins in Users.', 'Verifikasi Microsoft':'Microsoft verification',
    'Buka Microsoft Authenticator, lalu masukkan 6 digit kode untuk':'Open Microsoft Authenticator, then enter the 6-digit code for', 'MEMBUKA ADMIN PECI…':'OPENING PECI ADMIN…',
    'Super Admin':'Super Admin', 'Admin Konten':'Content Admin', 'Admin Data':'Data Admin',
    'DASHBOARD':'DASHBOARD', 'Anda sudah keluar dari akun donor.':'You have signed out of the donor account.', 'Buka Admin PECI':'Open PECI Admin',
    'Buka aplikasi, lalu masukkan 6 digit kode untuk PECI.':'Open the app, then enter the 6-digit code for PECI.', 'Buka aplikasi, lalu masukkan 6 digit kode untuk':'Open the app, then enter the 6-digit code for',
    'Pasang aplikasi ini di ponsel Anda bila belum ada.':'Install this app on your phone if you do not have it yet.', 'Kode aktivasi terdiri dari 8 karakter.':'The activation code has 8 characters.',
    /* 404 */
    'Halaman tidak ditemukan':'Page not found', 'Alamatnya mungkin salah ketik, atau halaman ini sudah dipindahkan.':'The address may be mistyped, or this page has moved.',
    'KEMBALI KE BERANDA':'BACK TO HOME', 'BACA BERITA & ARTIKEL':'READ NEWS & ARTICLES',
    /* fact-card units and words used inside generated sentences */
    'gajah':'elephants', 'kelompok':'groups', 'orang':'people', 'desa':'villages', 'bibit':'seedlings', 'lahan':'land', 'kejadian':'incidents', 'komoditas':'commodities',
    'petani':'farmers', 'penerima manfaat':'beneficiaries', 'individu':'individuals', 'jenis':'types', 'tahun':'years', 'dewasa':'adults', 'betina':'female', 'jantan':'male', 'perempuan':'women', 'laki-laki':'men'
  };
  var MON = {Jan:'Jan', Feb:'Feb', Mar:'Mar', Apr:'Apr', Mei:'May', Jun:'Jun', Jul:'Jul', Agu:'Aug', Sep:'Sep', Okt:'Oct', Nov:'Nov', Des:'Dec',
    Januari:'January', Februari:'February', Maret:'March', April:'April', Juni:'June', Juli:'July', Agustus:'August', September:'September', Oktober:'October', November:'November', Desember:'December'};
  var FRAC = {'seperempat':'a quarter of', 'sepertiga':'a third of', 'separuh':'half of', 'dua pertiga':'two thirds of', 'tiga perempat':'three quarters of'};
  var NUMW = {nol:'zero', satu:'one', dua:'two', tiga:'three', empat:'four', lima:'five', enam:'six', tujuh:'seven', delapan:'eight', sembilan:'nine'};
  var UP = {}; Object.keys(DICT).forEach(function(k){ UP[k.toUpperCase()] = DICT[k]; });
  function T(s){ if (s == null) return s; var k = String(s).trim(); if (DICT[k] != null) return DICT[k];
    var low = k.toLowerCase(); for (var key in DICT){ if (key.toLowerCase() === low) return DICT[key].toLowerCase(); } return k; }
  function unit(u, n){ var t = T(u); if (n === '1' || n === 1) t = t.replace(/s$/, '').replace(/^people$/, 'person').replace(/^villages$/, 'village'); return t; }
  function frac(w){ var m = /^(hampir |lebih dari )?(.+)$/.exec(w); var pre = m[1] === 'hampir ' ? 'almost ' : m[1] ? 'more than ' : ''; return pre + (FRAC[m[2]] || m[2].replace(/ dari /, ' in ') + ' of'); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function date(s){ return s.replace(/\b(\d{1,2}) ([A-Z][a-z]+) (\d{4})\b/g, function(m, d, mo, y){ return MON[mo] ? d + ' ' + MON[mo] + ' ' + y : m; }); }
  var RULES = [
    [/^(\d+) desa · (.+) ha$/, '$1 villages · $2 ha'],
    [/^Ke halaman (Wildlife|Habitat|Community|Livelihood)$/, 'Go to the $1 page'],
    [/^(Angka|Karakter) (\d+) dari (\d+)$/, function(m, k, a, b){ return (k === 'Angka' ? 'Digit ' : 'Character ') + a + ' of ' + b; }],
    [/^Masuk sebagai (.+)$/, 'Signed in as $1'], [/^Keluar dari akun donor (.+)$/, 'Sign out of donor account $1'],
    [/^Anda masuk sebagai (.+)\. Foto detail gajah dan dokumen donor kini terbuka\.$/, 'You are signed in as $1. Elephant detail photos and donor documents are now open.'],
    [/^(\d+) dari (\d+)$/, '$1 of $2'], [/^Slide (\d+) dari (\d+)$/, 'Slide $1 of $2'], [/^Foto (\d+) dari (\d+)$/, 'Photo $1 of $2'],
    [/^Lihat foto detail (\d+) dari (\d+)$/, 'View detail photo $1 of $2'],
    [/^(\d+) album$/, function(m, n){ return n + (n === '1' ? ' album' : ' albums'); }], [/^(\d+) foto$/, function(m, n){ return n + (n === '1' ? ' photo' : ' photos'); }],
    [/^(\d+) video$/, function(m, n){ return n + (n === '1' ? ' video' : ' videos'); }], [/^(\d+) dokumen$/, function(m, n){ return n + (n === '1' ? ' document' : ' documents'); }],
    [/^(\d+) artikel$/, function(m, n){ return n + (n === '1' ? ' article' : ' articles'); }], [/^(\d+) berita$/, function(m, n){ return n + (n === '1' ? ' news item' : ' news items'); }],
    [/^(\d+) cerita$/, function(m, n){ return n + (n === '1' ? ' story' : ' stories'); }],
    [/^([\d.,]+) (gajah|orang|desa|bibit|kelompok|petani|kejadian|lahan|individu)$/, function(m, n, u){ return n + ' ' + unit(u, n); }],
    [/^(\d+) (betina|jantan|dewasa|pradewasa|remaja|anak)$/, function(m, n, w){ return n + ' ' + ({betina:'female', jantan:'male', dewasa:'adult', pradewasa:'subadult', remaja:'juvenile', anak:'calf'}[w]) + (n === '1' || w === 'betina' || w === 'jantan' ? '' : 's'); }],
    [/^(Dewasa|Pradewasa|Remaja|Anak), ± (\d+) tahun$/, function(m, g, n){ return T(g) + ', ± ' + n + (n === '1' ? ' year' : ' years'); }],
    [/^± (\d+) tahun$/, function(m, n){ return '± ' + n + (n === '1' ? ' year' : ' years'); }],
    [/^(\d+) foto detail tubuh (.+), khusus donatur$/, '$1 body detail photos of $2, for donors only'], [/^DUKUNG (.+)$/, function(m, n){ return 'SUPPORT ' + n; }],
    [/^Donasi disalurkan untuk perlindungan gajah Peusangan, termasuk (.+)\.$/, 'Donations go to protecting the Peusangan elephants, including $1.'], [/^Foto (.+)$/, 'Photo of $1'],
    [/^Cerita lain dari (.+)$/, 'More stories from $1'], [/^SEMUA CERITA (.+)$/, 'ALL $1 STORIES'],
    [/^Isi lengkap (berita|artikel) ini sedang disiapkan tim PECI\.$/, function(m, k){ return 'The full text of this ' + (k === 'berita' ? 'news item' : 'article') + ' is being prepared by the PECI team.'; }],
    [/^Sumber: (.+)$/, function(m, s){ return 'Source: ' + s.replace(/\bTim PECI\b/g, 'PECI Team').replace(/ sampai /g, ' to ').replace('data baseline agroforestri (tanpa nama)', 'agroforestry baseline data (anonymised)').replace('data baseline agroforestri', 'agroforestry baseline data'); }],
    [/^Data diperbarui: (.+)$/, 'Data updated: $1'], [/^Pilih bahasa, sekarang (.+)$/, 'Choose language, currently $1'],
    [/^(Wildlife|Habitat|Community|Livelihood) · (.+)$/, function(m, t, d){ return t + ' · ' + date(d); }],
    [/^(\d+) teknologi konservasi$/, '$1 conservation technologies'], [/^(\d+) habitat inti$/, '$1 core habitats'], [/^(\d+) jenis tumbuhan pakan gajah$/, '$1 elephant food plants'],
    [/^Lainnya · (\d+) jenis$/, 'Other · $1 types'], [/^Lihat semua (\d+) jenis$/, 'See all $1 types'],
    [/^dalam (\d+) jenis kelompok$/, 'in $1 types of group'], [/^([\d.,]+ )?ha · (\d+) komoditas$/, function(m, n, k){ return (n || '') + 'ha · ' + k + ' commodities'; }],
    [/^Bertambah ([\d.,]+) (.+?) dalam (\d+) tahun$/, function(m, n, u, y){ return 'Up ' + n + ' ' + unit(u, n) + ' in ' + y + ' years'; }],
    [/^(.+) berkurang (\d+)% dalam (\d+) tahun$/, function(m, s, p, y){ return T(s) + ' down ' + p + '% in ' + y + ' years'; }],
    [/^Stabil di ([\d.,]+) (.*?) sejak (\d+)$/, function(m, n, u, y){ return 'Steady at ' + n + ' ' + T(u) + ' since ' + y; }],
    [/^(\d+)% (.+?) adalah (.+)$/, function(m, p, w, l){ return p + '% of ' + T(w) + ' are ' + T(l); }],
    [/^(hampir |lebih dari )?(seperempat|sepertiga|separuh|dua pertiga|tiga perempat|\d+ dari \d+) (.+?) adalah (.+)$/i, function(m, pre, f, w, l){ return cap(frac((pre || '').toLowerCase() + f.toLowerCase())) + ' ' + T(w) + ' are ' + T(l); }],
    [/^(hampir |lebih dari )?(\d+) dari 10 (hektar|bagian) (.+?) adalah (.+)$/i, function(m, pre, n, u, w, l){ return cap((pre ? (pre.toLowerCase() === 'hampir ' ? 'almost ' : 'more than ') : '') + n + ' in 10 ' + (u === 'hektar' ? 'hectares' : 'parts') + ' of the ' + T(w) + ' are ' + T(l).toLowerCase()); }],
    [/^(.+) menempati (\d+)% (.+)$/, function(m, t, p, w){ return T(t) + ' covers ' + p + '% of the ' + T(w); }],
    [/^(.+) terbanyak: (\d+)% dari semua (.+)$/, function(m, t, p, u){ return T(t) + ' leads: ' + p + '% of all ' + T(u); }],
    [/^(Baru )?(\d+)% dari target ([\d.,]+) (.*) tercapai$/, function(m, b, p, n, u){ return (b ? 'Only ' : '') + p + '% of the ' + n + ' ' + u + ' target reached'; }],
    [/^Target ([\d.,]+) (.*) tercapai$/, 'Target of $1 $2 reached'], [/^Target ([\d.,]+ .*)$/, 'Target $1'],
    [/^Belum ada (.+?) yang (.+?)(, ([\d.,]+) (.+?) sedang (.+))?$/, function(m, u, l, x, n, u2, l2){ return 'No ' + T(u) + ' ' + T(l).toLowerCase() + ' yet' + (x ? ', ' + n + ' ' + unit(u2, n) + ' ' + T(l2).toLowerCase() : ''); }],
    [/^([\d.,]+) dari ([\d.,]+) (.+?) sudah (.+)$/, function(m, a, b, u, l){ return a + ' of ' + b + ' ' + T(u) + ' already ' + T(l).toLowerCase(); }],
    [/^(\S+) langkah lagi, punah di alam liar$/, function(m, w){ return cap(NUMW[w.toLowerCase()] || w) + (w.toLowerCase() === 'satu' ? ' step' : ' steps') + ' away from extinct in the wild'; }],
    [/^Sudah (.+)$/, function(m, s){ return 'Already ' + T(s).toLowerCase(); }], [/^Status: (.+)$/, function(m, s){ return 'Status: ' + T(s).toLowerCase(); }],
    [/^(\d{4}: [\d.,]+)(, \d{4}: [\d.,]+)*$/, function(m){ return m; }],
    [/^([\d.,]+) dari ([\d.,]+) ha, (\d+) persen$/, '$1 of $2 ha, $3 percent'],
    [/^(\d+) desa: direncanakan (\d+)%, dipersiapkan (\d+)%, berjalan (\d+)%$/, '$1 villages: planned $2%, in preparation $3%, running $4%'],
    [/^(.+): ([\d.,]+) bibit$/, function(m, t, n){ return (tr(t) || T(t)) + ': ' + n + ' seedlings'; }],
    [/^: (.+)$/, function(m, x){ return ': ' + T(x); }],
    [/^([^,]+ [\d.,]+ ?(ha|%))(, [^,]+ [\d.,]+ ?(ha|%))+$/, function(m){ return m.split(', ').map(function(p){ var q = /^(.+) ([\d.,]+ ?\S*)$/.exec(p); return T(q[1]) + ' ' + q[2]; }).join(', '); }],
    [/^(\d{1,2} [A-Z][a-z]+ \d{4})$/, function(m){ return date(m); }],
    [/^\d{1,2} [A-Z][a-z]{2} \d{4}$/, function(m){ return date(m); }],
    [/^Lihat (.+)$/, function(m, x){ return 'View ' + x; }]
  ];
  function tr(s){
    var k = s.replace(/\s+/g, ' ').trim(); if (!k || !/[A-Za-z]/.test(k)) return null;
    if (DICT[k] != null) return DICT[k] === k ? null : DICT[k];
    if (UP[k] != null && k === k.toUpperCase()) return UP[k].toUpperCase();
    for (var i = 0; i < RULES.length; i++){ var r = RULES[i]; if (r[0].test(k)){ var out = k.replace(r[0], r[1]); return out === k ? null : out; } }
    return null;
  }
  function node(n){
    var v = n.nodeValue, out = tr(v); if (out == null) return;
    var lead = /^\s*/.exec(v)[0], tail = /\s*$/.exec(v)[0]; n.nodeValue = lead + out + tail;
  }
  var ATTRS = ['alt', 'aria-label', 'placeholder', 'title', 'data-msg'];
  function el(e){ ATTRS.forEach(function(a){ var v = e.getAttribute && e.getAttribute(a); if (v){ var out = tr(v); if (out != null) e.setAttribute(a, out); } }); }
  function walk(root){
    if (!root) return;
    if (root.nodeType === 3){ if (!root.parentNode || !root.parentNode.closest('script,style')) node(root); return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(root.tagName)) return;
    el(root); root.querySelectorAll('*').forEach(el);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (!n.parentNode.closest('script,style')) node(n);
  }
  window.PECI_I18N = {t:tr, T:T, walk:walk};
  /* translate what page scripts add later; the observer is paused while we write, so our own edits never re-trigger it */
  var OPTS = {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:ATTRS};
  var mo = new MutationObserver(function(list){
    mo.disconnect();
    try { list.forEach(function(m){
      if (m.type === 'characterData') node(m.target);
      else if (m.type === 'attributes') el(m.target);
      else m.addedNodes.forEach(walk); }); }
    catch (e){}
    mo.takeRecords(); mo.observe(document.body, OPTS);
  });
  function title(){ var full = document.title, base = full.replace(/ \| PECI$/, ''), suf = full === base ? '' : ' | PECI';
    var t = tr(base); if (!t){ var m = /^([^:]+): (.+)$/.exec(base); if (m && tr(m[2])) t = m[1] + ': ' + tr(m[2]); } if (t) document.title = t + suf; }
  function start(){ walk(document.body); title();
    mo.observe(document.body, OPTS); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
