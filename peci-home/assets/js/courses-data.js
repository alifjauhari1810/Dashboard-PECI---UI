/* E-Learning: course recommendations, typed in by hand in the CMS. SAMPLE content ("contoh").
   The courses live on the WWF LMS (learning.wwf.id). A course there has no link of its own we can point to,
   so a card only names the course; the one way in is the "Buka E-Learning WWF" button.
   COURSE = {title, topic, desc, image, pos?}   (DR-008: photo, topic, title, description; no organizer)
     topic: wildlife | habitat | community | livelihood */
window.COURSES = [
  {title:'Mitigasi Konflik Manusia dan Gajah untuk Tim Desa', topic:'wildlife',
   desc:'Langkah aman menghalau gajah dan cara melapor saat kawanan mendekati kebun.',
   image:'assets/gajah/anak.webp'},
  {title:'Dasar Agroforestri di Lahan Penyangga', topic:'livelihood',
   desc:'Memadukan tanaman keras dan tanaman pangan agar kebun produktif dan ramah gajah.',
   image:'assets/habitat/efg.webp', pos:'center 40%'},
  {title:'Pemantauan Satwa dengan Kamera Jebak', topic:'wildlife',
   desc:'Memasang kamera jebak, membaca hasil rekaman, dan mencatat temuan di lapangan.',
   image:'assets/tech/kamera-termal.webp'},
  {title:'Restorasi Habitat dan Koridor Satwa', topic:'habitat',
   desc:'Memilih lokasi, jenis bibit, dan cara merawat lahan yang dipulihkan.',
   image:'assets/habitat/koridor.webp'}
];
