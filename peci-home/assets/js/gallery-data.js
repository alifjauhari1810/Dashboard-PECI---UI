/* Galeri: what the CMS will provide. All albums are SAMPLE content ("contoh").
   ALBUM = {id, title, topic, date, desc, cover?, items:[ITEM]}
     cover: optional; without it the first item is the cover.
   ITEM  = {type:'foto', src, caption, credit?, pos?}           photo: uploaded to the CMS
         | {type:'video', youtube, caption, poster?, duration?}  video: a YouTube link or id, embedded (youtube-nocookie)
     Video thumbnails come from YouTube itself. `poster` is only a stand-in while the sample has no real link:
     sample videos use two public WWF videos to test the embed; a video with an empty `youtube` shows its poster and a "link not filled in yet" note instead of a player.
   One album can hold 1 item or many, photos and videos mixed; the page adapts to what is inside. */
window.GALLERY = [
  {id:'patroli-malam-hari', title:'Patroli malam di koridor gajah', topic:'wildlife', date:'2026-12-12',
   desc:'Tim jaga memantau pergerakan kawanan di sekitar kebun warga, dari senja sampai subuh.',
   items:[
     {type:'video', youtube:'https://www.youtube.com/watch?v=qYMeSetJ0kg', poster:'assets/tech/drone-termal.webp', duration:'3:12', caption:'Drone termal menangkap kawanan yang melintas di tepi kebun.'},
     {type:'foto', src:'assets/tech/kamera-termal.webp', caption:'Kamera termal dipasang di titik rawan.'},
     {type:'foto', src:'assets/habitat/menara.webp', caption:'Menara pantau di batas desa.'},
     {type:'foto', src:'assets/gajah/hutan.webp', caption:'Kawanan kembali ke hutan menjelang pagi.'},
     {type:'video', youtube:'https://www.youtube.com/watch?v=Hq6rsIgS5ao', poster:'assets/tech/bioakustik.webp', duration:'1:48', caption:'Mendengarkan suara gajah lewat alat bioakustik.'},
     {type:'foto', src:'assets/tech/pagar-listrik.webp', caption:'Pagar kejut dicek setiap sore.'}
   ]},
  {id:'mengenal-tubuh-gajah', title:'Mengenal tubuh gajah', topic:'wildlife', date:'2026-11-30',
   desc:'Ciri tubuh yang dipakai tim untuk mengenali tiap individu gajah.',
   items:[
     {type:'foto', src:'assets/body/telinga.webp', caption:'Robekan dan pola telinga berbeda pada tiap gajah.'},
     {type:'foto', src:'assets/body/belalai.webp', caption:'Belalai, dipakai untuk makan, minum, dan menyapa.'},
     {type:'foto', src:'assets/body/kaki.webp', caption:'Jejak kaki membantu memperkirakan umur.'},
     {type:'foto', src:'assets/body/ekor.webp', caption:'Ujung ekor yang patah menjadi tanda pengenal.'}
   ]},
  {id:'kebun-ramah-gajah', title:'Kebun ramah gajah di Desa Blang Rheum', topic:'habitat', date:'2026-11-18',
   desc:'Warga menanam tanaman yang tidak disukai gajah di sekitar kebun.',
   items:[
     {type:'foto', src:'assets/habitat/efg.webp', caption:'Kebun ramah gajah setelah enam bulan.'},
     {type:'foto', src:'assets/habitat/pakan.webp', caption:'Tanaman pakan ditanam di luar batas kebun.'},
     {type:'foto', src:'assets/habitat/koridor.webp', caption:'Jalur koridor dibiarkan terbuka.'}
   ]},
  {id:'video-profil-peci', title:'Video profil PECI', topic:'community', date:'2026-11-02',
   desc:'Tiga menit tentang apa yang dikerjakan PECI bersama warga Peusangan.',
   items:[
     {type:'video', youtube:'https://www.youtube.com/watch?v=qYMeSetJ0kg', poster:'assets/topic-community.jpg', duration:'3:05', caption:'Video profil program PECI.'}
   ]},
  {id:'pakan-alami', title:'Pakan alami gajah sumatera', topic:'wildlife', date:'2026-10-21',
   desc:'Tumbuhan yang sering dimakan gajah di lanskap Peusangan.',
   items:[
     {type:'foto', src:'assets/pakan/bambu.jpg', caption:'Bambu.'},
     {type:'foto', src:'assets/pakan/pisang-hutan.jpg', caption:'Pisang hutan.'},
     {type:'foto', src:'assets/pakan/rotan.jpg', caption:'Rotan.'},
     {type:'foto', src:'assets/pakan/aren.jpg', caption:'Aren.'},
     {type:'foto', src:'assets/pakan/rumput-gajah.jpg', caption:'Rumput gajah.'},
     {type:'foto', src:'assets/pakan/simpur.jpg', caption:'Simpur.'},
     {type:'foto', src:'assets/pakan/beringin.jpg', caption:'Beringin.'},
     {type:'foto', src:'assets/pakan/tepus.jpg', caption:'Tepus.'}
   ]},
  {id:'biochar-warga', title:'Membuat biochar bersama warga', topic:'livelihood', date:'2026-10-05',
   desc:'Sisa panen diolah menjadi biochar untuk menyuburkan kebun.',
   items:[
     {type:'foto', src:'assets/habitat/biochar.webp', caption:'Biochar siap ditabur ke kebun.'}
   ]},
  {id:'seri-teknologi', title:'Seri video: teknologi pemantauan', topic:'wildlife', date:'2026-09-14',
   desc:'Cara kerja alat yang dipakai tim untuk memantau gajah tanpa mendekat.',
   items:[
     {type:'video', youtube:'https://www.youtube.com/watch?v=Hq6rsIgS5ao', poster:'assets/tech/kalung-gps.webp', duration:'2:40', caption:'Kalung GPS: memasang dan membaca datanya.'},
     {type:'video', youtube:'https://www.youtube.com/watch?v=qYMeSetJ0kg', poster:'assets/tech/drone-termal.webp', duration:'2:05', caption:'Drone termal untuk patroli malam.'},
     {type:'video', youtube:'https://www.youtube.com/watch?v=Hq6rsIgS5ao', poster:'assets/tech/bioakustik.webp', duration:'1:58', caption:'Bioakustik: mendengar gajah dari jauh.'},
     {type:'video', youtube:'https://www.youtube.com/watch?v=qYMeSetJ0kg', poster:'assets/tech/pagar-listrik.webp', duration:'2:22', caption:'Pagar kejut yang aman bagi gajah.'}
   ]},
  {id:'sungai-peusangan', title:'Kawanan di tepi Sungai Peusangan', topic:'wildlife', date:'2026-08-28',
   desc:'Momen kawanan turun ke sungai untuk minum dan mandi.',
   items:[
     {type:'foto', src:'assets/gajah/sungai.webp', caption:'Kawanan turun ke sungai.'},
     {type:'foto', src:'assets/gajah/lumpur.webp', caption:'Berkubang lumpur untuk mendinginkan tubuh.'},
     {type:'foto', src:'assets/gajah/anak.webp', caption:'Anak gajah tidak pernah jauh dari induknya.'},
     {type:'foto', src:'assets/gajah/bukit.webp', caption:'Kembali naik ke bukit.'}
   ]},
  {id:'salt-lick', title:'Sumber garam alami', topic:'habitat', date:'2026-08-09',
   desc:'Titik garam alami yang rutin didatangi kawanan.',
   items:[
     {type:'foto', src:'assets/habitat/salt-lick.webp', caption:'Salt lick di tengah hutan.'}
   ]},
  {id:'kopi-gayo', title:'Panen kopi di desa penyangga', topic:'livelihood', date:'2026-07-19',
   desc:'Petani kopi yang kebunnya berbatasan dengan jalur gajah.',
   items:[
     {type:'foto', src:'assets/topic-livelihood.jpg', caption:'Panen kopi di desa penyangga.'},
     {type:'video', youtube:'https://www.youtube.com/watch?v=Hq6rsIgS5ao', poster:'assets/topic-livelihood.jpg', duration:'4:10', caption:'Cerita petani tentang kopi ramah gajah.'}
   ]},
  {id:'dialog-desa', title:'Dialog warga dan tim mitigasi', topic:'community', date:'2026-06-30',
   desc:'Warga dan tim membahas jadwal jaga dan jalur halau.',
   items:[
     {type:'foto', src:'assets/topic-community.jpg', caption:'Diskusi di balai desa.'},
     {type:'foto', src:'assets/highlight-featured.jpg', caption:'Peta jalur halau dibahas bersama.'},
     {type:'foto', src:'assets/thumb2.jpg', caption:'Pembagian jadwal jaga.'}
   ]},
  {id:'lanskap-peusangan', title:'Lanskap Peusangan dari udara', topic:'habitat', date:'2026-06-04',
   desc:'Hutan, kebun, dan sungai dalam satu bentang lanskap.',
   items:[
     {type:'video', youtube:'https://www.youtube.com/watch?v=qYMeSetJ0kg', poster:'assets/hero-forest.jpg', duration:'1:30', caption:'Lanskap Peusangan dari udara.'},
     {type:'foto', src:'assets/topic-habitat.jpg', caption:'Tutupan hutan di hulu.'},
     {type:'foto', src:'assets/hero-forest.jpg', caption:'Kabut pagi di atas hutan.'}
   ]}
];
