/* Livelihood: panel agregat dan statistik program. */
(function(){
  var TOPIC = getComputedStyle(document.body).getPropertyValue('--topic').trim() || '#812990';
  var SRC = 'Tim PECI, WWF-Indonesia';

  const en=window.PECI_LANG==='en', t=(id,eng)=>en?eng:id;
  var FACTS = {
    agro: [
      {type:'progress', size:12, label:'Luas agroforestri', source:SRC, year:'2026',
       context:'Lahan bertambah setiap musim tanam, mengikuti kesiapan bibit dan petani.',
       data:{unit:'ha', value:400, year:2026, target:{value:6000, label:'target agroforestri'}}}
    ],
    // Commodity areas can overlap. The official agroforestry total stays independent.
    crops: [
      {type:'donut', size:12, label:'Luas per komoditas', source:SRC, year:'2026',
       context:'Kopi dan kakao memberi hasil, sementara pohon seperti durian dan kemiri menjaga tutupan lahan.',
       data:{unit:'ha', wholeWord:'lahan', share:true, countLabel:'komoditas', items:[
         {label:'Kopi', value:320, icon:'kopi'}, {label:'Kakao', value:240, icon:'kakao'}, {label:'Durian', value:150, icon:'durian'},
         {label:'Kemiri', value:110, icon:'kemiri'}, {label:'Pinang', value:80, icon:'pinang'}]}}
    ],
  };

  PECI.facts.page({   /* CMS: section questions + story card */
    sections:{'h-agro':'Seberapa jauh agroforestri berjalan?', 'h-tanam':'Apa yang ditanam warga?',
              'h-petani':t('Siapa yang menanam?','Who is planting?'), 'h-bibit':t('Bibit apa yang paling banyak?','Which seedlings are most common?')},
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
    const make=(parent,tag,text,cls)=>{
      const node=document.createElement(tag);node.className=cls||'';if(text!=null)node.textContent=text;parent.append(node);return node;
    };
    const format=n=>n==null?'N/A':n.toLocaleString(en?'en-US':'id-ID',{maximumFractionDigits:4});
    const dataset=PECI_CMS.read('dataset-v1')?.items?.farmer||PeciStats.seed();
    const data=dataset.active;
    if(!data?.rows?.length){main.textContent=seeds.textContent=t('Data belum tersedia.','Data unavailable.');return;}
    // Angka Kunci covers the whole program and does not change with plot filters.
    const group=PECI_CMS.read('angka-v1')?.items?.find(item=>item.key==='farmer');
    const labels=new Map(data.rows.filter(r=>r[7]).map(r=>{
      const label=String(r[7]).trim();
      return [label.toLowerCase(),label];
    }));
    const details=make(main.parentNode,'details',null,'farm-details');
    make(details,'summary',t('Filter dan rincian lahan','Filters and plot details'));
    const status=make(main.parentNode,'p',null,'farm-results');
    status.setAttribute('role','status');
    const meta={source:data.source,year:data.period};
    if(dataset.sample)meta.source=SRC+t(', data baseline agroforestri (contoh)',', agroforestry baseline (sample)');
    const names=en?['Planting zone','Tenure basis','Land condition','Land inventory','Ownership']:['Zona tanam','Dasar penguasaan','Kondisi lahan','Inventarisasi','Kepemilikan'];
    const filters=make(details,'div',null,'farm-filters');
    const picks=[new Set(),new Set()];
    [2,6].forEach((col,i)=>{
      const field=make(filters,'fieldset');
      make(field,'legend',names[col-2]);
      for(const label of new Set(data.rows.map(r=>r[col]))){
        const button=make(field,'button',label||'N/A','chip');
        button.type='button';button.setAttribute('aria-pressed','false');
        button.onclick=()=>{
          const sel=picks[i];if(sel.has(label))sel.delete(label);else sel.add(label);
          button.setAttribute('aria-pressed',String(sel.has(label)));paint();
        };
      }
    });
    const reset=make(filters,'button',t('Hapus filter','Clear filters'),'farm-reset');
    reset.type='button';reset.onclick=()=>{picks.forEach(p=>p.clear());filters.querySelectorAll('.chip').forEach(n=>n.setAttribute('aria-pressed','false'));paint()};
    const result=make(details,'div');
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
      result.replaceChildren();
      seeds.replaceChildren();
      main.replaceChildren();
      reset.hidden=!picks.some(p=>p.size);
      status.textContent=reset.hidden?'':picks.flatMap(set=>[...set]).join(' · ');
      if(!stats.count){
        const message=t('Tidak ada lahan yang cocok.','No matching plots.');
        status.textContent=seeds.textContent=message;
        return;
      }
      const items=[
        {label:t('Lahan tercatat','Recorded plots'),value:stats.count,context:t('Rata-rata luas','Average area')+' '+format(stats.average)+(stats.average==null?'':' ha')},
        {label:'Kelompok tani',value:group ? (group.value===''||group.value==null?null:group.value) : 35,unit:'kelompok',
         context:group ? [group.source,group.period].filter(Boolean).join(', ') : 'Wadah pelatihan dan pembagian bibit.'},
        {label:'Total luas lahan',value:stats.total,unit:'ha',context:t('Luas lahan tanpa hitung ganda.','Each plot is counted once.')},
        {label:t('Bibit tersedia','Available seedlings'),value:stats.available,unit:'bibit',
         context:t('Jumlah seluruh jenis bibit.','Total across seedling types.')}
      ];
      PECI.facts.render(main,[{...meta,type:'statrow',headline:false,data:{items}}],{color:TOPIC});
      const blocks=make(result,'div',null,'farm-groups');
      stats.groups.forEach((pairs,i)=>chart(blocks,names[i]+t(' · lahan',' · plots'),pairs));
      const types=stats.seeds.map(([key,value])=>({label:labels.get(key),value}));
      if(stats.available>0){
        PECI.facts.render(seeds,[{...meta,type:'columns',label:'Jenis bibit',
          context:dataset.sample?'Campuran tanaman buah dan kayu: memberi hasil untuk petani, dan tidak disukai gajah.':'',
          data:{unit:'bibit',items:types}}],{color:TOPIC});
        const columns=seeds.querySelector('.v-cols');
        if(columns){
          columns.tabIndex=0;
          columns.setAttribute('aria-labelledby','h-bibit');
        }
      }else{
        seeds.textContent=stats.available===0?t('Tidak ada bibit tersedia.','No seedlings available.'):t('Data belum tersedia.','Data unavailable.');
      }
      chart(blocks,t('Jumlah bibit per jenis','Seedlings by type'),types.map(item=>[item.label,item.value]));
    }
    paint();
  }
  PECI.topic.init({
    renderers:{overview:function(){ renderFacts(document.getElementById('overview')); },
               petani:renderFarms},
    redraw:['overview']
  });
})();
