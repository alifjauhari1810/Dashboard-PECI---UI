// Shared calculations for the prototype. Dates are calendar dates in Jakarta.
window.PeciStats=(()=>{
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date());
  function age(e,date=today()){
    if(!e.ref||e.ref>date||e.age==null||String(e.age).trim()===''||!Number.isFinite(+e.age)||+e.age<0)return null;
    return +e.age+Number(date.slice(0,4))-Number(e.ref.slice(0,4))-(date.slice(5)<e.ref.slice(5)?1:0);
  }
  function farms(rows,zones=[],owners=[]){
    const selected=rows.filter(r=>(!zones.length||zones.includes(r[2]))&&(!owners.length||owners.includes(r[6])));
    const plots=new Map(),seeds=new Map();
    for(const r of selected){
      const key=String(r[0]).trim().toLowerCase();
      if(!plots.has(key))plots.set(key,r);
      if(r[7]&&r[8]!==''&&r[8]!=null){
        const label=String(r[7]).trim().toLowerCase();
        seeds.set(label,(seeds.get(label)||0)+Number(r[8]));
      }
    }
    const areas=[...plots.values()].map(r=>r[1]).filter(v=>v!==''&&v!=null&&Number.isFinite(+v));
    const total=areas.reduce((s,v)=>s+Number(v),0);
    function distribution(i){
      const counts=new Map();
      for(const row of plots.values()){
        const name=row[i]||'N/A';
        counts.set(name,(counts.get(name)||0)+1);
      }
      return [...counts];
    }
    return {count:plots.size,total:areas.length?total:null,average:areas.length?total/areas.length:null,
      groups:[2,3,4,5,6].map(distribution),seeds:[...seeds].sort((a,b)=>b[1]-a[1]),
      available:seeds.size?[...seeds.values()].reduce((a,b)=>a+b,0):null};
  }
  function landscape(){
    const layer=JSON.parse(localStorage.getItem('peci-admin-layer-v2')||'null')?.items.find(x=>x.id==='aoi');
    const live=layer?.pending?layer.pub:layer;
    if(!layer?.file&&(!layer||layer.sample))return 57172; // demo fallback only
    if(layer?.status!=='published'||live?.access!=='public')return null;
    const a=live.area;
    return a?.official!=null&&a.official!==''?Number(a.official):a?.calculated??null;
  }
  function seed(){
    // DR-013: synthetic plots reproduce the original ten seedling categories.
    const rows=[
      ['L01',70,'Zona A','Kategori A','Baik','Kategori A','Milik sendiri','Kopi Robusta',9800],
      ['L02',60,'Zona B','Kategori B','Baik','Kategori B','Sewa','Kopi Arabica',7600],
      ['L03',50,'Zona A','Kategori A','Sedang','Kategori A','Milik sendiri','Kakao',6200],
      ['L04',45,'Zona B','Kategori A','Baik','Kategori B','Milik sendiri','Durian',5100],
      ['L05',40,'Zona A','Kategori B','Sedang','Kategori A','Sewa','Alpokat',4300],
      ['L06',35,'Zona B','Kategori A','Baik','Kategori A','Milik sendiri','Kemiri',4000],
      ['L07',30,'Zona A','Kategori B','Baik','Kategori B','Sewa','Jeruk Sayur',3500],
      ['L08',25,'Zona B','Kategori A','Baik','Kategori B','Sewa','Jeruk Nipis',3150],
      ['L09',19,'Zona A','Kategori A','Sedang','Kategori A','Milik sendiri','Petai Papan',2600],
      ['L10',12,'Zona B','Kategori B','Baik','Kategori B','Milik sendiri','Lamtaro',2000]
    ];
    return {sample:true,active:{rows,source:'Tim PECI · Data contoh',period:'2026',notes:'',by:'Admin 2',at:1796436000000},history:[]};
  }
  return {today,age,farms,landscape,seed};
})();
