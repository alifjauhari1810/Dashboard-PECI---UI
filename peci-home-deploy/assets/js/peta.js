/* Peta desa dampingan di Home (Mapbox GL JS v3). Data: desa-data.js.
   Pewarnaan per kabupaten pakai warna topik; legenda bisa diklik untuk menyembunyikan kabupaten.
   Gulir halaman tidak memperbesar peta (perbesar lewat tombol +/− atau Ctrl/Cmd + gulir).
   Kalau Mapbox gagal dimuat (offline, token salah), gambar peta statis tetap tampil. */
(function(){
  var box = document.getElementById('peta-map'), data = window.DESA_GEOJSON;
  if (!box || !data || !window.mapboxgl) return;
  var TOKEN = 'pk.eyJ1IjoiZGF5c3R1ZmZjb21wYW55IiwiYSI6ImNteHVuODdiMzAzdzEyeG9rZmw4NTV1a3UifQ.LYfC_RM5PkIPPYnQZF4j8w';   /* public token (pk.), dibatasi ke domain situs di akun Mapbox */
  var COLORS = ['#007932', '#9A681C', '#00728F', '#812990', '#C9A400', '#444'];
  var legendEl = document.getElementById('peta-legend'), map, view = '';
  /* kawasan hutan (optional layer): greens by protection level, APL (not forest) grey. Off by default so the villages stay readable */
  /* Layer Peta (dashboard): colours, opacity, outline, and whether a layer is placed on Peta Wilayah Kerja */
  var LD = window.PECI_CMS && PECI_CMS.layer ? PECI_CMS.layer('desa') : null, LH = window.PECI_CMS && PECI_CMS.layer ? PECI_CMS.layer('hutan') : null;
  if (LD && !LD.on) return;   /* village layer not published here: the static map image stays */
  var hutan = LH && !LH.on ? null : window.HUTAN_GEOJSON, hutanOn = !!(LH && LH.on && LH.visible), pop = null;   /* hutanOn = the forest lens */
  var HUTAN = [{k:'HL', name:'Hutan lindung', short:'Lindung', color:'#0B5A2E'}, {k:'HPT', name:'Hutan produksi terbatas', short:'Produksi terbatas', color:'#3E9B4F'},
               {k:'HP', name:'Hutan produksi tetap', short:'Produksi tetap', color:'#9CCB5B'}, {k:'APL', name:'Areal penggunaan lain', short:'Bukan hutan', color:'#C9C6BC'}];
  if (LH) LH.cats.forEach(function(c){ var h = HUTAN.filter(function(x){ return x.k === c.v; })[0]; if (h){ h.color = c.color; if (c.label) h.short = c.label; } });
  if (hutan) HUTAN.forEach(function(h){ var f = hutan.features.filter(function(x){ return x.properties.singkatan === h.k; })[0]; h.ha = f ? f.properties.luas_ha : 0; });
  var fmt = function(n){ return typeof n === 'number' ? n.toLocaleString((window.PECI_LANG === 'en' ? 'en-US' : 'id-ID'), {maximumFractionDigits:1}) : (n == null ? '-' : n); };
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  /* raw source names like "Data_BIG_Hasil Delineasi Batas Desa 2019" -> "Data BIG, Hasil Delineasi Batas Desa 2019" */
  function source(s){ return String(s || '').replace(/_/g, ' ').replace(/^Data BIG /, 'Data BIG, ').trim(); }

  var count = {}, area = {};
  data.features.forEach(function(f){ var k = String(f.properties.Kabupaten || 'Lainnya'); count[k] = (count[k] || 0) + 1; area[k] = (area[k] || 0) + (+f.properties.luas_ha || 0); });
  var DC = {}; if (LD) LD.cats.forEach(function(c){ DC[c.v] = c.color; });
  var cats = Object.keys(count).map(function(k, i){ return {k:k, n:count[k], ha:area[k], color:DC[k] || COLORS[i % COLORS.length]}; });
  var total = data.features.reduce(function(s, f){ return s + (+f.properties.luas_ha || 0); }, 0);

  function bbox(k){
    var b = [180, 90, -180, -90];
    function walk(c){ if (typeof c[0] === 'number'){ b = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[0]), Math.max(b[3], c[1])]; } else c.forEach(walk); }
    data.features.forEach(function(f){ if (f.geometry && (!k || String(f.properties.Kabupaten) === k)) walk(f.geometry.coordinates); });
    return [[b[0], b[1]], [b[2], b[3]]];
  }
  var PAD = window.innerWidth < 700 ? {top:28, bottom:28, left:20, right:48} : {top:56, bottom:56, left:300, right:72};   /* desktop: left clears the legend; phone: legend sits below the map */
  function colorExpr(){ var e = ['match', ['to-string', ['get', 'Kabupaten']]]; cats.forEach(function(c){ e.push(c.k, c.color); }); e.push('#999'); return e; }

  /* legend = area switch: Semua area / one kabupaten. Picking one zooms there and fades the rest. */
  function legend(){
    /* order: title, summary, lens (what colour means), area, colour key, source */
    var sw = function(bg){ return hutanOn ? '' : '<i style="background:' + bg + '"></i>'; };
    legendEl.innerHTML = '<p class="peta-legend-title">Desa dampingan PECI</p><p class="peta-legend-sub">' + data.features.length + ' desa · ' + fmt(total) + ' ha</p>' +
      (hutan ? '<div class="peta-lens" role="group" aria-label="Warna peta">' +
        '<button type="button" data-lens="desa" aria-pressed="' + !hutanOn + '">Desa</button>' +
        '<button type="button" data-lens="hutan" aria-pressed="' + hutanOn + '">Kawasan hutan</button></div>' : '') +
      '<div class="peta-views" role="group" aria-label="Tampilkan area">' +
      '<button type="button" class="peta-row' + (view ? '' : ' on') + '" data-k="" aria-pressed="' + !view + '">' + (hutanOn ? '' : '<i class="all"></i>') + 'Semua area<em>' + data.features.length + ' desa</em></button>' +
      cats.map(function(c){ var on = view === c.k;
        return '<button type="button" class="peta-row' + (on ? ' on' : '') + '" data-k="' + esc(c.k) + '" aria-pressed="' + on + '">' + sw(c.color) + esc(c.k) + '<em>' + c.n + ' desa</em></button>';
      }).join('') + '</div>' +
      (hutanOn ? '<ul class="peta-hutan">' + HUTAN.map(function(h){ return '<li title="' + h.name + ' (' + h.k + ')"><i style="background:' + h.color + '"></i>' + h.short + '</li>'; }).join('') + '</ul>' : '');
  }
  function setHutan(on){
    hutanOn = on; legend();
    if (!map || !map.getLayer('hutan')) return;
    map.setLayoutProperty('hutan', 'visibility', on ? 'visible' : 'none');
    map.setLayoutProperty('mask', 'visibility', on ? 'visible' : 'none');
    show(view, true);
  }
  function show(k, keep){
    view = k; legend();
    if (pop){ pop.remove(); pop = null; }
    if (!map) return;
    /* forest lens: villages outside the picked area get a veil, so forest outside it fades too */
    if (map.getLayer('mask')) map.setFilter('mask', k ? ['!=', ['to-string', ['get', 'Kabupaten']], k] : ['boolean', false]);
    map.setPaintProperty('line', 'line-width', hutanOn ? .8 : 1.2);
    map.setPaintProperty('line', 'line-color', hutanOn ? '#3a3a3a' : '#1a1a1a');
    map.setLayoutProperty('label', 'text-size', hutanOn ? 11 : 12);
    /* with the forest layer on, villages become outlines so the forest colours read */
    var dim = hutanOn ? 0 : k ? ['case', ['==', ['to-string', ['get', 'Kabupaten']], k], .45, .08] : .35;
    map.setPaintProperty('fill', 'fill-opacity', dim);
    map.setPaintProperty('line', 'line-opacity', k ? ['case', ['==', ['to-string', ['get', 'Kabupaten']], k], 1, .25] : 1);
    map.setPaintProperty('label', 'text-opacity', k ? ['case', ['==', ['to-string', ['get', 'Kabupaten']], k], 1, 0] : 1);
    if (!keep) map.fitBounds(bbox(k), {padding:PAD, duration:900});
  }
  legendEl.addEventListener('click', function(e){
    var l = e.target.closest('[data-lens]'); if (l){ setHutan(l.dataset.lens === 'hutan'); return; }
    var r = e.target.closest('.peta-row'); if (r) show(r.dataset.k);
  });
  var focusBtn = document.getElementById('peta-focus');

  mapboxgl.accessToken = TOKEN;
  try {
    map = new mapboxgl.Map({container:box, style:'mapbox://styles/mapbox/light-v11', projection:'mercator', bounds:bbox(),
      fitBoundsOptions:{padding:PAD}, dragRotate:false, pitchWithRotate:false, touchPitch:false, cooperativeGestures:true});
  } catch (err){ return; }
  map.addControl(new mapboxgl.NavigationControl({showCompass:false}), 'top-right');
  /* focus: back to the area picked (or the whole landscape) after panning/zooming away */
  if (focusBtn) focusBtn.addEventListener('click', function(){ map.fitBounds(bbox(view), {padding:PAD, duration:900}); });
  map.on('load', function(){
    box.closest('.peta-frame').classList.add('live');
    legend();
    if (hutan){
      var hc = ['match', ['get', 'singkatan']]; HUTAN.forEach(function(h){ hc.push(h.k, h.color); }); hc.push('#ccc');
      map.addSource('hutan', {type:'geojson', data:hutan});
      map.addLayer({id:'hutan', type:'fill', source:'hutan', layout:{visibility:'none'}, paint:{'fill-color':hc, 'fill-opacity':LH && LH.style.opacity != null ? LH.style.opacity : .6}});
      map.on('click', 'hutan', function(e){
        if (!hutanOn) return;   /* the lens decides what a click explains */
        var p = e.features[0].properties, h = HUTAN.filter(function(x){ return x.k === p.singkatan; })[0] || {};
        var v = map.queryRenderedFeatures(e.point, {layers:['fill']})[0], vp = v ? v.properties : null;
        if (pop) pop.remove();
        pop = new mapboxgl.Popup({className:'peta-pop', maxWidth:'240px', offset:8}).setLngLat(e.lngLat).setHTML(
          '<p class="pp-area"><i style="background:' + (h.color || '#999') + '"></i>Kawasan hutan</p>' +
          '<p class="pp-name">' + esc(h.name || p.nama) + ' (' + esc(p.singkatan) + ')</p>' +
          (vp ? '<p class="pp-sub">di Desa ' + esc(vp.Desa || '') + ', ' + esc(vp.Kabupaten || '') + '</p>' : '') +
          '<p class="pp-ha"><b>' + fmt(Math.round(p.luas_ha)) + '</b> ha di wilayah PECI</p>' +
          '<p class="pp-src">Sumber: Kawasan Hutan 250K, SIGAP Kemenhut, Juni 2026</p>').addTo(map);window.PECI.track?.('map_info');
      });
    }
    map.addSource('d', {type:'geojson', data:data});
    map.addLayer({id:'fill', type:'fill', source:'d', paint:{'fill-color':colorExpr(), 'fill-opacity':LD && LD.style.opacity != null ? LD.style.opacity : .35}});
    map.addLayer({id:'mask', type:'fill', source:'d', layout:{visibility:'none'}, filter:['boolean', false], paint:{'fill-color':'#F2F1EC', 'fill-opacity':.85}});
    map.addLayer({id:'line', type:'line', source:'d', paint:{'line-color':(LD && LD.style.line) || '#1a1a1a', 'line-width':LD && LD.style.width != null ? LD.style.width : 1.2}});
    map.addLayer({id:'label', type:'symbol', source:'d', layout:{'text-field':['get', 'Desa'], 'text-size':12, 'text-font':['DIN Pro Medium', 'Arial Unicode MS Regular']},
      paint:{'text-color':'#111', 'text-halo-color':'#fff', 'text-halo-width':1.5}});
    if (hutanOn) setHutan(true);   /* dashboard: forest layer shown at first */
    map.on('mouseenter', 'fill', function(){ map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'fill', function(){ map.getCanvas().style.cursor = ''; });
    map.on('click', 'fill', function(e){
      if (hutanOn) return;
      if (pop) pop.remove();
      var p = e.features[0].properties, c = cats.filter(function(x){ return x.k === String(p.Kabupaten); })[0];
      pop = new mapboxgl.Popup({className:'peta-pop', maxWidth:'240px', offset:8}).setLngLat(e.lngLat).setHTML(
        '<p class="pp-area"><i style="background:' + (c ? c.color : '#999') + '"></i>' + esc(p.Kabupaten || '') + '</p>' +
        '<p class="pp-name">' + esc(p.Desa || '') + '</p>' +
        '<p class="pp-sub">Kec. ' + esc(p.Kecamatan || '-') + '</p>' +
        '<p class="pp-ha"><b>' + fmt(p.luas_ha) + '</b> ha</p>' +
        '<p class="pp-src">Sumber: ' + esc(source(p.sumber_dat)) + '</p>').addTo(map);window.PECI.track?.('map_info');
    });
  });
})();
