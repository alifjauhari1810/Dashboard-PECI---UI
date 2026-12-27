/* Prototype only. Source geometries stay local. Use PostGIS for production measurements. */
window.PeciGIS=(()=>{
  const sensitive=k=>/^(lat(itude)?|lon(gitude)?|lng|x|y|gps|centroid|koordinat|nik|email|phone|telepon)(_|$)|_(lat|lon|lng)$/i.test(k);
  const topics={wildlife:'Wildlife',habitat:'Habitat',community:'Community',livelihood:'Livelihood'};
  const topic=id=>({desa:'community',zona:'wildlife',core:'wildlife',tefg:'livelihood',agro:'livelihood'}[id]||'habitat');
  function area(data){
    if(!data?.features.length||!data.features.every(f=>/Polygon$/.test(f.geometry.type)))return null;
    // Spherical excess approximation. Subtract holes regardless of ring winding.
    const rad=Math.PI/180;
    function ring(r){
      let sum=0;
      for(let i=1;i<r.length;i++){
        let d=r[i][0]-r[i-1][0];
        if(Math.abs(d)>180)d-=Math.sign(d)*360;
        sum+=d*rad*(Math.sin(r[i][1]*rad)+Math.sin(r[i-1][1]*rad));
      }
      return Math.abs(sum)*6371008.8**2/20000;
    }
    let total=0,fromFile=0;
    for(const {geometry:g,properties:p} of data.features){
      const v=p?.luas_ha??p?.area_ha;
      fromFile+=v==null||String(v).trim()===''||+v<0?NaN:+v;
      for(const poly of g.type==='Polygon'?[g.coordinates]:g.coordinates){
        const ha=poly.reduce((n,r,i)=>n+(i?-1:1)*ring(r),0);
        if(!(ha>0))throw Error('Luas poligon tidak valid.');
        total+=ha;
      }
    }
    return {calculated:total,file:Number.isFinite(fromFile)?fromFile:null,official:'',source:'',period:'',reason:''};
  }
  function display(a){
    const value=a?.official!==''&&a?.official!=null?Number(a.official):a?.calculated;
    return Number.isFinite(value)?value.toLocaleString(window.PECI_LANG==='en'?'en-US':'id-ID',{maximumFractionDigits:4})+' ha':'N/A';
  }
  function read(map){
    const C=window.PECI_CMS;
    const records=C.read('layer-v2')?.items||window.seedLayers?.().items||[];
    return records.map(C.live).filter(x=>x?.access==='public'&&x.place[map].on&&x.file).map(x=>{
      const src=x.file.src;
      const geo=src==='desa'?window.DESA_GEOJSON:src==='hutan'?window.HUTAN_GEOJSON:C.read('geo-'+src);
      if(!geo)return null;
      const attrs=x.attrs.filter(a=>a.show&&!sensitive(a.k)).map(a=>({k:a.k,label:C.L(a.label)||a.k}));
      const titleAttr=sensitive(x.titleAttr)?'':x.titleAttr;
      const keys=new Set([...attrs.map(a=>a.k),titleAttr].filter(Boolean));
      const style={...x.style};
      if(style.mode==='cat'&&!keys.has(style.attr))style.mode='single';
      const data={type:'FeatureCollection',features:geo.features.map(f=>({type:'Feature',geometry:f.geometry,
        properties:Object.fromEntries(Object.entries(f.properties||{}).filter(([key])=>keys.has(key)))}))};
      return {id:x.id,topic:x.topic||topic(x.id),order:x.order??10,name:(x.file.simulated?'[Demo ZIP] ':'')+C.L(x.name),visible:x.place[map].visible!==false,source:x.source,attrs,titleAttr,style,data,
        point:/Point$/.test(data.features[0].geometry.type),area:display(x.area||area(geo)),
        cats:(style.cats||[]).map(c=>({v:c.v,label:C.L(c.label)||c.v,color:c.color}))};
    }).filter(Boolean).sort((a,b)=>a.order-b.order);
  }
  return {area,display,read,topics,topic,sensitive};
})();

(function(){
  function attrs(keys, show, labels){ return keys.map(function(k){ return {k:k, show:show.indexOf(k) > -1, label:{id:(labels[k] || [k])[0], en:(labels[k] || [k, ''])[1] || ''}}; }); }
  window.seedLayers=function(){
    var t = new Date('2026-12-10T09:00:00').getTime();
    function empty(id, gis, n, en, acc, note){ return {id:id, gis:gis, name:{id:n, en:en}, file:null, source:'', attrs:[], titleAttr:'', style:{mode:'single', fill:'#3E9B4F', opacity:.45, line:'#1A1A1A', width:1, attr:'', cats:[]},
      place:{wk:{on:false, visible:true}, pi:{on:false, visible:true}}, access:acc, status:'draft', note:note || '', sample:true, by:'Admin 3', at:t - 864e5 * 3}; }
    return {items:[
      {id:'desa', gis:'GIS-002', name:{id:'Desa dampingan', en:'Assisted villages'}, file:{name:'desa_dampingan.geojson', src:'desa', size:146700, features:13, geom:'Polygon', crs:'WGS 84', at:t, by:'Admin 3'},
        source:'Data BIG, Hasil Delineasi Batas Desa 2019',
        attrs:attrs(['Desa', 'Kecamatan', 'Kabupaten', 'luas_ha', 'sumber_dat', 'no'], ['Kecamatan', 'Kabupaten', 'luas_ha'], {Desa:['Desa', 'Village'], Kecamatan:['Kecamatan', 'District'], Kabupaten:['Kabupaten', 'Regency'], luas_ha:['Luas (ha)', 'Area (ha)'], sumber_dat:['Sumber', 'Source'], no:['No', 'No']}),
        titleAttr:'Desa', style:{mode:'cat', fill:'#007932', opacity:.35, line:'#1A1A1A', width:1.2, attr:'Kabupaten', cats:[
          {v:'Bener Meriah', color:'#007932', label:{id:'Bener Meriah', en:'Bener Meriah'}}, {v:'Aceh Tengah', color:'#9A681C', label:{id:'Aceh Tengah', en:'Central Aceh'}}, {v:'Bireuen', color:'#00728F', label:{id:'Bireuen', en:'Bireuen'}}]},
        place:{wk:{on:true, visible:true}, pi:{on:true, visible:true}}, access:'public', status:'published', sample:true, by:'Admin 3', at:t},
      {id:'hutan', gis:'GIS-004', name:{id:'Kawasan hutan', en:'Forest area'}, file:{name:'KAWASAN_HUTAN.geojson', src:'hutan', size:299100, features:4, geom:'MultiPolygon', crs:'WGS 84', at:t - 36e5, by:'Admin 3'},
        source:'Kawasan Hutan 250K Juni 2026, SIGAP Kemenhut',
        attrs:attrs(['nama', 'kelas', 'kode_fungsi', 'singkatan', 'warna_sk399', 'luas_ha', 'keterangan'], ['singkatan','luas_ha'], {nama:['Fungsi kawasan', 'Forest function'], singkatan:['Singkatan', 'Code'], luas_ha:['Luas (ha)', 'Area (ha)'], keterangan:['Keterangan', 'Notes']}),
        titleAttr:'nama', style:{mode:'cat', fill:'#3E9B4F', opacity:.6, line:'#1A1A1A', width:.6, attr:'singkatan', cats:[
          {v:'HL', color:'#0B5A2E', label:{id:'Hutan lindung', en:'Protection forest'}}, {v:'HPT', color:'#3E9B4F', label:{id:'Hutan produksi terbatas', en:'Limited production forest'}},
          {v:'HP', color:'#9CCB5B', label:{id:'Hutan produksi tetap', en:'Permanent production forest'}}, {v:'APL', color:'#C9C6BC', label:{id:'Bukan hutan', en:'Non-forest'}}]},
        place:{wk:{on:true, visible:false}, pi:{on:true, visible:true}}, access:'public', status:'published', sample:true, by:'Admin 3', at:t - 36e5},
      empty('aoi', 'GIS-001', 'Batas lanskap Peusangan', 'Peusangan landscape boundary', 'internal', 'Internal sampai pemilik data menyetujui tampilan publik.'),
      empty('tutupan', 'GIS-003', 'Tutupan hutan', 'Forest cover', 'public'),
      empty('core', 'GIS-005', 'Core habitat', 'Core habitat', 'internal', 'Batas sensitif. Tetap draft sampai pemilik data menyetujui.'),
      empty('zona', 'GIS-006', 'Zona konservasi gajah', 'Elephant conservation zones', 'internal', 'File sumber punya 1 geometri invalid. Perbaiki di QGIS sebelum diunggah.'),
      empty('tefg', 'GIS-007', 'Wilayah TEFG', 'TEFG area', 'internal'),
      empty('agro', 'GIS-008', 'Zonasi agroforestri', 'Agroforestry zoning', 'internal', 'File sumber punya 15 geometri invalid. Perbaiki di QGIS sebelum diunggah.')
    ]};
  }
})();
