/* Livelihood page: content only. Rendering lives in facts.js, tabs and hero in topic.js.
   FACTS is what the CMS will provide, one entry per field in docs/spec-topik.md (Livelihood).
   Data Petani = version A (short): totals from the farmer baseline CSV. Names in the CSV are only COUNTED,
   never shown (decision 23 Dec 2026). All numbers below are dummy until the client sends real data. */
(function(){
  var TOPIC = getComputedStyle(document.body).getPropertyValue('--topic').trim() || '#812990';
  var SRC = 'Tim PECI, WWF-Indonesia';

  var FACTS = {
    /* Spec 2: target vs realisation (year and numbers are dynamic). Spec 3: farmer groups. */
    agro: [
      {type:'progress', size:12, label:'Luas agroforestri', source:SRC, year:'2026',
       context:'Lahan bertambah setiap musim tanam, mengikuti kesiapan bibit dan petani.',
       /* TODO: angka dummy dari spec, ganti dengan data klien */
       data:{unit:'ha', value:400, year:2026, target:{value:6000, label:'target agroforestri'}}}
    ],
    /* Spec 4: area per commodity (ha). TODO: dummy; total 900 ha > realisasi 400 ha, confirm the scope with the client. */
    crops: [
      {type:'donut', size:12, label:'Luas per komoditas', source:SRC, year:'2026',
       context:'Kopi dan kakao memberi hasil, sementara pohon seperti durian dan kemiri menjaga tutupan lahan.',
       data:{unit:'ha', wholeWord:'lahan', share:true, countLabel:'komoditas', items:[
         {label:'Kopi', value:320, icon:'kopi'}, {label:'Kakao', value:240, icon:'kakao'}, {label:'Durian', value:150, icon:'durian'},
         {label:'Kemiri', value:110, icon:'kemiri'}, {label:'Pinang', value:80, icon:'pinang'}]}}
    ],
    /* Spec 5, version A: three totals. TODO: dummy until the baseline CSV is in. */
    farmers: [
      /* Spec 3 + 5: four totals from one source, one panel, source written once. TODO: dummy */
      {type:'statrow', size:12, headline:false, source:SRC + ', data baseline agroforestri (tanpa nama)', year:'2026',
       data:{items:[
         {label:'Penerima manfaat', value:412, unit:'petani', context:'Petani yang menerima bibit dan pendampingan.'},
         {label:'Kelompok tani', value:35, unit:'kelompok', context:'Wadah pelatihan dan pembagian bibit.'},
         {label:'Total luas lahan', value:386, unit:'ha', context:'Lahan petani yang ditanami bibit agroforestri.'},
         {label:'Bibit tertanam', value:48250, unit:'bibit', context:'Ditanam di lahan petani penerima manfaat.'}]}}
    ],
    /* Spec 5, version A: the 10 seedlings planted. Order = largest first. TODO: dummy. */
    seedlings: [
      {type:'columns', size:12, label:'Jenis bibit', source:SRC + ', data baseline agroforestri', year:'2026',
       context:'Campuran tanaman buah dan kayu: memberi hasil untuk petani, dan tidak disukai gajah.',
       data:{unit:'bibit', items:[
         {label:'Kopi Robusta', value:9800}, {label:'Kopi Arabica', value:7600}, {label:'Kakao', value:6200},
         {label:'Durian', value:5100}, {label:'Alpokat', value:4300}, {label:'Kemiri', value:4000},
         {label:'Jeruk Sayur', value:3500}, {label:'Jeruk Nipis', value:3150}, {label:'Petai Papan', value:2600},
         {label:'Lamtaro', value:2000}]}}
    ]
  };

  PECI.facts.page({   /* CMS: section questions + story card */
    sections:{'h-agro':'Seberapa jauh agroforestri berjalan?', 'h-tanam':'Apa yang ditanam warga?',
              'h-petani':'Siapa yang menanam?', 'h-bibit':'Bibit apa yang paling banyak?'},
    story:{title:'Kabar dari lapangan', text:'Kebun agroforestri, kopi, dan usaha warga yang tumbuh tanpa mengorbankan rumah gajah.'}
  });
  function renderFacts(panel){
    panel.querySelectorAll('[data-facts]').forEach(function(grid){
      PECI.facts.render(grid, FACTS[grid.dataset.facts], {color:TOPIC});
    });
  }
  PECI.topic.init({
    renderers:{overview:function(){ renderFacts(document.getElementById('overview')); },
               petani:function(){ renderFacts(document.getElementById('petani')); }},
    redraw:['overview']
  });
})();
