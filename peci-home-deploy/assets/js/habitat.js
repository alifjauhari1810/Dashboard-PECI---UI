/* Habitat page: content only. Rendering lives in facts.js, tabs and hero in topic.js.
   FACTS is what the CMS will provide, one entry per field in docs/spec-topik.md (Habitat, data 2 to 7). */
(function(){
  var TOPIC = getComputedStyle(document.body).getPropertyValue('--topic').trim() || '#007932';

  var FACTS = {
    /* Spec 2, 3, 4: three stat values, drawn together on one scale */
    area: [
      {type:'scale', size:12, label:'Luas kawasan',
       /* TODO copy: konfirmasi dasar pemilihan area kelola ke tim */
       context:'Area kelola dipilih di jalur jelajah dan sumber pakan utama gajah.',
       source:'Tim PECI, WWF-Indonesia', year:'2025',
       /* TODO: angka dummy dari spec (± 85%, ± 6 ribu ha), ganti dengan data terverifikasi dari klien.
          Hektar habitat (± 48.600 ha) DIHITUNG dari 85% x lanskap: perlu konfirmasi tim, lebih baik isi angka ha langsung. */
       data:{items:[
         {label:'Lanskap Peusangan', value:57172, unit:'ha'},
         {label:'Kawasan habitat gajah', value:85, unit:'%'},
         {label:'Area pengelolaan habitat', value:6000, unit:'ha'}]}}
    ],
    /* Spec 5 */
    cover: [
      {type:'trend', size:12, label:'Tutupan hutan',
       context:'Saat hutan menyusut, gajah kehilangan pakan dan jalur jelajah, lalu lebih sering masuk ke kebun warga.',
       source:'Tim PECI, WWF-Indonesia', year:'2020 sampai 2025',
       /* TODO: satuan belum jelas (persen tutupan, indeks, atau hektar). Isi unit setelah dikonfirmasi klien. */
       data:{unit:'', points:[[2020, 100], [2021, 97], [2022, 95], [2023, 94], [2024, 92], [2025, 91]]}}
    ],
    /* Spec 6: kartu foto + grafis. Foto dari tim PECI (21 Des 2026). TODO: keterangan resmi dari klien; teks di bawah masih contoh. */
    core: [
      {type:'cards', size:12, flat:true, label:'Habitat inti',
       context:'Enam cara tim menjaga bagian hutan yang paling dibutuhkan gajah.',
       source:'Tim PECI, WWF-Indonesia',
       data:{items:[
         {photo:'assets/habitat/efg.webp', alt:'Tim PECI dan warga menanam bibit di kebun ramah gajah', icon:'tree', name:'EFG',
          text:'Elephant Friendly Garden: kebun ramah gajah yang ditanam bersama warga di tepi habitat.'},
         {photo:'assets/habitat/menara.webp', alt:'Dua petugas mengamati hutan dari menara pantau kayu', icon:'tower', name:'Tower',
          text:'Menara pantau untuk melihat pergerakan gajah dan gangguan hutan dari ketinggian.'},
         {photo:'assets/habitat/biochar.webp', alt:'Tim menaburkan arang hayati di sekitar bibit pohon', icon:'biochar', name:'Biochar',
          text:'Arang hayati dari sisa tanaman untuk menyuburkan tanah di lahan yang dipulihkan.'},
         {photo:'assets/habitat/koridor.webp', alt:'Tiga gajah berjalan di jalur hutan koridor', icon:'corridor', name:'Connectivity',
          text:'Koridor yang menyambung petak hutan, supaya gajah bisa berpindah tanpa melewati kebun warga.'},
         {photo:'assets/habitat/salt-lick.webp', alt:'Gajah di tanah berlumpur sumber garam alami', icon:'saltlick', name:'Salt lick',
          text:'Sumber garam mineral alami yang dibutuhkan gajah, dijaga agar tetap bisa dijangkau.'},
         {photo:'assets/habitat/pakan.webp', alt:'Gajah memakan rumput di area tanaman pakan', icon:'leaf', name:'Feeding',
          text:'Area tanaman pakan di dalam habitat, supaya gajah tidak perlu mencari makan ke kebun.'}]}}
    ],
    /* Spec 7: tabel (nama lokal, nama latin, foto, keterangan). TODO: daftar contoh, ganti dengan data klien. */
    forage: [
      {type:'forage', size:12, flat:true, label:'Katalog pakan',
       context:'Gajah dewasa bisa makan hingga 150 kg tumbuhan sehari, jadi hutan harus menyediakan pakan yang beragam.',
       source:'Tim PECI, WWF-Indonesia',
       data:{items:[
         {photo:'assets/pakan/rumput-gajah.jpg', name:'Rumput gajah', latin:'Pennisetum purpureum', text:'Daun dan batang muda.'},
         {photo:'assets/pakan/pisang-hutan.jpg', name:'Pisang hutan', latin:'Musa acuminata', text:'Batang semu, daun, dan buah.'},
         {photo:'assets/pakan/bambu.jpg', name:'Bambu', latin:'Bambusa sp.', text:'Rebung dan daun muda.'},
         {photo:'assets/pakan/rotan.jpg', name:'Rotan', latin:'Calamus sp.', text:'Pucuk dan batang muda.'},
         {photo:'assets/pakan/aren.jpg', name:'Aren', latin:'Arenga pinnata', text:'Umbut dan pelepah muda.'},
         {photo:'assets/pakan/simpur.jpg', name:'Simpur', latin:'Dillenia indica', text:'Buah yang jatuh ke tanah.'},
         {photo:'assets/pakan/beringin.jpg', name:'Beringin', latin:'Ficus sp.', text:'Daun, ranting, dan buah.'},
         {photo:'assets/pakan/kelapa-sawit.jpg', name:'Kelapa sawit', latin:'Elaeis guineensis', text:'Pucuk muda. Sering jadi sumber konflik saat gajah masuk kebun.'},
         {photo:'assets/pakan/tepus.jpg', name:'Tepus', latin:'Amomum sp.', text:'Batang dan daun.'}]}}
    ]
  };

  PECI.facts.page({   /* CMS: section questions + story card */
    sections:{'h-umum':'Seberapa luas rumah gajah Peusangan?', 'h-gambaran':'Bagaimana hutan berubah?',
              'h-inti':'Bagaimana habitat inti dijaga?', 'h-pakan':'Apa yang dimakan gajah?'},
    story:{title:'Kabar dari lapangan', text:'Restorasi lahan, koridor satwa, dan kerja warga memulihkan rumah gajah di Peusangan.'}
  });
  function renderFacts(panel){
    panel.querySelectorAll('[data-facts]').forEach(function(grid){
      PECI.facts.render(grid, FACTS[grid.dataset.facts], {color:TOPIC});
    });
  }
  function renderOverview(){ renderFacts(document.getElementById('overview')); }
  function renderPengelolaan(){ renderFacts(document.getElementById('pengelolaan')); }

  PECI.topic.init({
    renderers:{overview:renderOverview, pengelolaan:renderPengelolaan},
    redraw:['overview']
  });
})();
