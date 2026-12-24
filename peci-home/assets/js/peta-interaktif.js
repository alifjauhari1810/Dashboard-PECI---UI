/* Peta Interaktif (layout A, Mapbox GL JS v3): tabs for the four pillars above one map; the side panel lists the layers of the active topic.
   Which layers show: Admin PECI, Layer Peta. A layer appears when it is Published, Public, and placed on "Peta Interaktif" (PECI_CMS.layerPi).
   Colours, opacity, outline, popup attributes, and source come from the same dashboard record.
   Topic of each layer: TOPIC below (perlu konfirmasi; the dashboard has no topic field yet).
   Only layers whose file is on the website draw (desa-data.js, hutan-data.js); other layers wait for their file. */
(function(){
  'use strict';
  var box = document.getElementById('pi-map'), side = document.getElementById('pi-side'), stateEl = document.getElementById('pi-state');
  if (!box || !side) return;
  var C = window.PECI_CMS, EN = window.PECI_LANG === 'en';
  var TOKEN = 'pk.eyJ1IjoiZGF5c3R1ZmZjb21wYW55IiwiYSI6ImNteHVuODdiMzAzdzEyeG9rZmw4NTV1a3UifQ.LYfC_RM5PkIPPYnQZF4j8w';   /* same public token as the Home map */
  var TOPICS = [
    {k:'wildlife', name:'Wildlife', sub:'Perlindungan dan Pengelolaan Satwa Liar', page:'wildlife.html'},
    {k:'habitat', name:'Habitat', sub:'Perlindungan dan Pengelolaan Habitat', page:'habitat.html'},
    {k:'community', name:'Community', sub:'Penguatan Kesejahteraan dan Ketahanan Masyarakat', page:'community.html'},
    {k:'livelihood', name:'Livelihood', sub:'Pengembangan Mata Pencaharian Ramah Satwa Liar', page:'livelihood.html'}];
  /* layer id (Layer Peta) -> topic. Perlu konfirmasi dengan tim GIS PECI. */
  var TOPIC = {core:'wildlife', zona:'wildlife', aoi:'habitat', tutupan:'habitat', hutan:'habitat', desa:'community', agro:'livelihood', tefg:'livelihood'};
  var DATA = {desa:window.DESA_GEOJSON, hutan:window.HUTAN_GEOJSON};
  var layers = (C && C.layerPi ? C.layerPi() : []).filter(function(l){ return TOPIC[l.id] && DATA[l.id]; });
  var on = {}; layers.forEach(function(l){ on[l.id] = l.visible; });
  var cur = '', map = null, ready = false, pop = null;

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function fmt(v){ var n = typeof v === 'number' ? v : (v !== '' && v != null && !isNaN(+v) ? +v : null);
    return n == null ? esc(v == null || v === '' ? '-' : v) : n.toLocaleString(EN ? 'en-US' : 'id-ID', {maximumFractionDigits:1}); }
  function source(s){ return String(s || '').replace(/_/g, ' ').replace(/^Data BIG /, 'Data BIG, ').trim(); }
  function of(t){ return layers.filter(function(l){ return TOPIC[l.id] === t; }); }
  function topic(k){ return TOPICS.filter(function(t){ return t.k === k; })[0]; }

  /* ---------- side panel ---------- */
  function swatch(l){ var s = l.style || {}; return s.mode === 'cat' && l.cats.length ? l.cats[0].color : (s.fill || '#3E9B4F'); }
  function panel(){
    var t = topic(cur), ls = of(cur), h = '<h2>' + esc(t.name) + '</h2><p class="pi-sub">' + esc(t.sub) + '</p><p class="pi-label">Layer peta</p>';
    if (!ls.length) h += '<p class="pi-empty">Layer untuk topik ini sedang disiapkan.</p>';
    else h += '<ul class="pi-layers">' + ls.map(function(l){
      var s = l.style || {}, cats = s.mode === 'cat' ? l.cats : [];
      return '<li class="pi-layer' + (on[l.id] ? '' : ' off') + '"><label><input type="checkbox" data-layer="' + esc(l.id) + '"' + (on[l.id] ? ' checked' : '') + '>' + esc(l.name) + '</label>' +
        '<ul class="pi-cats">' + (cats.length ? cats.map(function(c){ return '<li><i style="background:' + esc(c.color) + '"></i>' + esc(c.label) + '</li>'; }).join('')
          : '<li><i style="background:' + esc(swatch(l)) + '"></i>' + esc(l.name) + '</li>') + '</ul>' +
        (l.source ? '<p class="pi-src">Sumber: ' + esc(source(l.source)) + '</p>' : '') + '</li>';
    }).join('') + '</ul>';
    h += '<p class="pi-more"><a href="' + t.page + '">Ke halaman ' + esc(t.name) + ' →</a></p>';
    side.innerHTML = h;
    side.setAttribute('aria-labelledby', 'pi-t-' + cur);
  }
  side.addEventListener('change', function(e){
    var id = e.target.getAttribute('data-layer'); if (!id) return;
    on[id] = e.target.checked; e.target.closest('.pi-layer').classList.toggle('off', !on[id]);
    paint();
  });

  /* ---------- tabs ---------- */
  var tabs = [].slice.call(document.querySelectorAll('.pi-tabs [role="tab"]'));
  function pick(k, focus){
    if (!topic(k)) return; cur = k;
    tabs.forEach(function(b){ var sel = b.getAttribute('data-topic') === k; b.setAttribute('aria-selected', sel ? 'true' : 'false'); b.tabIndex = sel ? 0 : -1; if (sel && focus) b.focus(); });
    if (history.replaceState) history.replaceState(null, '', '#' + k);
    if (pop){ pop.remove(); pop = null; }
    panel(); paint();
  }
  tabs.forEach(function(b, i){
    b.addEventListener('click', function(){ pick(b.getAttribute('data-topic')); });
    b.addEventListener('keydown', function(e){
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (j == null) return; e.preventDefault(); j = (j + tabs.length) % tabs.length; pick(tabs[j].getAttribute('data-topic'), true);
    });
  });
  window.addEventListener('hashchange', function(){ var k = location.hash.slice(1); if (k !== cur) pick(k); });
  /* first tab: the one in the link (#habitat), else the first topic that has a layer */
  var first = location.hash.slice(1);
  if (!topic(first)){ first = TOPICS.filter(function(t){ return of(t.k).length; })[0]; first = first ? first.k : 'wildlife'; }
  pick(first);

  /* ---------- map ---------- */
  function fail(){
    stateEl.className = 'pi-state err';
    stateEl.innerHTML = '<strong>Peta belum bisa dimuat.</strong><span>Periksa koneksi internet, lalu muat ulang halaman.</span><button type="button" class="btn btn-dark">MUAT ULANG</button>';
    stateEl.querySelector('button').addEventListener('click', function(){ location.reload(); });
  }
  if (window.PI_NO_MAPBOX || !window.mapboxgl){ fail(); return; }

  function bbox(){
    var b = [180, 90, -180, -90], src = DATA.desa || DATA.hutan;
    function walk(c){ if (typeof c[0] === 'number'){ b = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[0]), Math.max(b[3], c[1])]; } else c.forEach(walk); }
    if (src) src.features.forEach(function(f){ if (f.geometry) walk(f.geometry.coordinates); });
    return b[0] > b[2] ? [[96.3, 4.6], [97.2, 5.3]] : [[b[0], b[1]], [b[2], b[3]]];
  }
  function fillExpr(l){
    var s = l.style || {};
    if (s.mode === 'cat' && s.attr && l.cats.length){ var e = ['match', ['to-string', ['get', s.attr]]]; l.cats.forEach(function(c){ e.push(String(c.v), c.color); }); e.push(s.fill || '#999'); return e; }
    return s.fill || '#3E9B4F';
  }
  function paint(){
    if (!ready) return;
    layers.forEach(function(l){ var v = TOPIC[l.id] === cur && on[l.id] ? 'visible' : 'none';
      ['f-', 'l-'].forEach(function(p){ if (map.getLayer(p + l.id)) map.setLayoutProperty(p + l.id, 'visibility', v); }); });
  }

  var tries = 0;
  try {
    mapboxgl.accessToken = TOKEN;
    map = new mapboxgl.Map({container:box, style:'mapbox://styles/mapbox/light-v11', projection:'mercator', bounds:bbox(), fitBoundsOptions:{padding:48},
      dragRotate:false, pitchWithRotate:false, touchPitch:false, cooperativeGestures:true});
  } catch (err){ fail(); return; }
  map.addControl(new mapboxgl.NavigationControl({showCompass:false}), 'top-right');
  map.addControl(new mapboxgl.ScaleControl({unit:'metric'}), 'bottom-left');
  map.on('error', function(e){ if (!ready && ++tries > 3) fail(); });
  map.on('load', function(){
    /* draw order: big areas first (forest), villages on top */
    layers.slice().sort(function(a, b){ return a.id === 'desa' ? 1 : b.id === 'desa' ? -1 : 0; }).forEach(function(l){
      var s = l.style || {};
      map.addSource(l.id, {type:'geojson', data:DATA[l.id]});
      map.addLayer({id:'f-' + l.id, type:'fill', source:l.id, layout:{visibility:'none'}, paint:{'fill-color':fillExpr(l), 'fill-opacity':s.opacity != null ? s.opacity : .45}});
      map.addLayer({id:'l-' + l.id, type:'line', source:l.id, layout:{visibility:'none'}, paint:{'line-color':s.line || '#1A1A1A', 'line-width':s.width != null ? s.width : 1}});
      map.on('mouseenter', 'f-' + l.id, function(){ map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'f-' + l.id, function(){ map.getCanvas().style.cursor = ''; });
    });
    ready = true; paint();
    stateEl.classList.add('hide');
  });
  /* one popup for the top-most visible feature under the click */
  map.on('click', function(e){
    var ids = layers.filter(function(l){ return TOPIC[l.id] === cur && on[l.id]; }).map(function(l){ return 'f-' + l.id; });
    if (!ids.length) return;
    var f = map.queryRenderedFeatures(e.point, {layers:ids})[0]; if (!f) return;
    var l = layers.filter(function(x){ return 'f-' + x.id === f.layer.id; })[0], p = f.properties, s = l.style || {};
    var cat = s.mode === 'cat' ? l.cats.filter(function(c){ return String(c.v) === String(p[s.attr]); })[0] : null;
    var title = (l.titleAttr && p[l.titleAttr]) || (cat && cat.label) || l.name;
    if (pop) pop.remove();
    pop = new mapboxgl.Popup({className:'pi-pop', maxWidth:'260px', offset:8}).setLngLat(e.lngLat).setHTML(
      '<p class="pp-layer"><i style="background:' + esc(cat ? cat.color : swatch(l)) + '"></i>' + esc(l.name) + '</p>' +
      '<p class="pp-name">' + esc(title) + '</p>' +
      (l.attrs.length ? '<dl>' + l.attrs.filter(function(a){ return a.k !== l.titleAttr; }).map(function(a){ return '<dt>' + esc(a.label) + '</dt><dd>' + fmt(p[a.k]) + '</dd>'; }).join('') + '</dl>' : '') +
      (l.source ? '<p class="pp-src">Sumber: ' + esc(source(l.source)) + '</p>' : '')).addTo(map);
  });
})();
