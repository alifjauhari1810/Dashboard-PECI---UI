/* Livelihood: panel agregat dan statistik program. */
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
      ,{type:'statrow',size:12,label:'Kelompok tani',headline:false,source:SRC,year:'2026',data:{items:[{label:'Kelompok tani',value:35,unit:'kelompok'}]}}
    ],
    /* Spec 4: area per commodity (ha). TODO: dummy; total 900 ha > realisasi 400 ha, confirm the scope with the client. */
    crops: [
      {type:'cropbars', headline:false, size:12, label:'Luas per komoditas', source:SRC, year:'2026',
       context:window.PECI_LANG==='en'?'Plots can support multiple crops. Do not sum these areas.':'Satu lahan dapat ditanami beberapa komoditas. Luas tiap komoditas tidak dapat dijumlahkan sebagai luas lahan unik.',
       data:{unit:'ha', wholeWord:'lahan', share:true, countLabel:'komoditas', items:[
         {label:'Kopi', value:320, icon:'kopi'}, {label:'Kakao', value:240, icon:'kakao'}, {label:'Durian', value:150, icon:'durian'},
         {label:'Kemiri', value:110, icon:'kemiri'}, {label:'Pinang', value:80, icon:'pinang'}]}}
    ],
  };

  PECI.facts.page({   /* CMS: section questions + story card */
    sections:{'h-agro':'Seberapa jauh agroforestri berjalan?', 'h-tanam':'Apa yang ditanam warga?',
              'h-petani':'Profil lahan agroforestri', 'h-bibit':'Ketersediaan bibit'},
    story:{title:'Kabar dari lapangan', text:'Kebun agroforestri, kopi, dan usaha warga yang tumbuh tanpa mengorbankan rumah gajah.'}
  });
  function renderFacts(panel){
    panel.querySelectorAll('[data-facts]').forEach(function(grid){
      PECI.facts.render(grid, FACTS[grid.dataset.facts], {color:TOPIC});
    });
  }
  function renderFarms(){
    const root=document.querySelector('#petani'), main=root.querySelector('[data-facts="farmers"]'), seeds=root.querySelector('[data-facts="seedlings"]');
    if(main.dataset.ready)return;
    main.dataset.ready='1';
    const en=window.PECI_LANG==='en', t=(id,eng)=>en?eng:id;
    const make=(parent,tag,text,cls)=>{
      const node=document.createElement(tag);node.className=cls||'';if(text!=null)node.textContent=text;parent.append(node);return node;
    };
    const format=n=>n===null?'N/A':n.toLocaleString(en?'en-US':'id-ID',{maximumFractionDigits:4});
    const dataset=PECI_CMS.read('dataset-v1')?.items?.farmer||PeciStats.seed();
    const data=dataset.active;
    main.className=seeds.className='farm-panel';
    if(!data?.rows?.length){main.textContent=seeds.textContent=t('Data belum tersedia.','Data unavailable.');return;}
    if(dataset.sample)make(main,'p',t('Contoh sebagian lahan peserta. Cakupannya berbeda dari realisasi program.','Sample participant plots. Coverage differs from program totals.'));
    make(main,'p',data.period+' · '+data.source,'farm-source');
    const names=en?['Planting zone','Tenure basis','Land condition','Land inventory','Ownership']:['Zona tanam','Dasar penguasaan','Kondisi lahan','Inventarisasi','Kepemilikan'];
    const filters=make(main,'div',null,'farm-filters');
    const picks=[new Set(),new Set()];
    [2,6].forEach((col,i)=>{
      const group=make(filters,'fieldset');
      make(group,'legend',names[col-2]);
      for(const label of new Set(data.rows.map(r=>r[col]))){
        const button=make(group,'button',label||'N/A','chip');
        button.type='button';button.setAttribute('aria-pressed','false');
        button.onclick=()=>{
          const sel=picks[i];if(sel.has(label))sel.delete(label);else sel.add(label);
          button.setAttribute('aria-pressed',String(sel.has(label)));paint();
        };
      }
    });
    const reset=make(filters,'button',t('Hapus filter','Clear filters'),'farm-reset');
    reset.type='button';reset.onclick=()=>{picks.forEach(p=>p.clear());filters.querySelectorAll('.chip').forEach(n=>n.setAttribute('aria-pressed','false'));paint()};
    const result=make(main,'div');result.setAttribute('aria-live','polite');
    function chart(parent,name,pairs){
      const box=make(parent,'div',null,'farm-block');
      make(box,'h3',name);
      if(!pairs.length){make(box,'p','N/A');return;}
      const table=make(box,'table');table.setAttribute('aria-label',name);
      const max=pairs.reduce((n,r)=>Math.max(n,r[1]),1);
      for(const [label,value] of pairs){
        const row=make(table,'tr');
        make(row,'th',label).scope='row';
        const bar=make(make(row,'td'),'div',null,'farm-bar');
        bar.style.width=value/max*100+'%';
        make(row,'td',format(value));
      }
    }
    function paint(){
      const stats=PeciStats.farms(data.rows,...picks.map(set=>[...set]));
      result.replaceChildren();seeds.replaceChildren();reset.hidden=!picks.some(p=>p.size);
      if(!stats.count){result.textContent=seeds.textContent=t('Tidak ada lahan yang cocok.','No matching plots.');return;}
      const summary=make(result,'div',null,'farm-summary');
      for(const [label,value] of [[t('Lahan','Plots'),stats.count],[t('Total luas (ha)','Area (ha)'),stats.total],[t('Rata-rata (ha)','Average (ha)'),stats.average],[t('Bibit tersedia','Available seedlings'),stats.available]]){
        const cell=make(summary,'div');make(cell,'span',label);make(cell,'strong',format(value));
      }
      const blocks=make(result,'div',null,'farm-groups');
      stats.groups.forEach((pairs,i)=>chart(blocks,names[i]+t(' · lahan',' · plots'),pairs));
      chart(seeds,t('Jumlah bibit per jenis','Seedlings by type'),stats.seeds);
    }
    paint();
  }
  PECI.topic.init({
    renderers:{overview:function(){ renderFacts(document.getElementById('overview')); },
               petani:renderFarms},
    redraw:['overview']
  });
})();
