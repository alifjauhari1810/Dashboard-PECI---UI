/* PECI fact cards: one renderer for every topic page.
   A CMS entry is plain data. The type picks the visual, the topic picks the color,
   and the headline is written by a formula from the data (admins never type it).

   Fact = {
     type:    charts: 'stat' | 'composition' | 'trend' | 'donut' | 'status' | 'scale'   (pick by the rule in docs/spec-topik.md)
              content: 'list' | 'cards' | 'forage'
     label:   field name from the client spec; also the subject/noun the formula uses
     context: one sentence: why this number matters
     source, year
     size:    4 | 5 | 6 | 7 | 8 | 12  (columns out of 12)
     headline: false to leave out the formula sentence (stat never has one: the big number says it)
     access:  'public' | 'donor'
     data:    depends on type (see each renderer)
   } */
(function(){
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- helpers ---------- */
  function h(tag, attrs, parent){
    var svg = ['svg','g','path','rect','circle','line','text','use','ellipse'].indexOf(tag) > -1;
    var n = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (var k in (attrs || {})){
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(n);
    return n;
  }
  var fmt = function(n){ if(n==null)return "N/A";return Number(n).toLocaleString((window.PECI_LANG === 'en' ? 'en-US' : 'id-ID')); };

  /* Color: one topic hue, shades derived automatically */
  function hex2rgb(x){ x = x.replace('#', ''); return [0, 2, 4].map(function(i){ return parseInt(x.substr(i, 2), 16); }); }
  function rgb2hex(c){ return '#' + c.map(function(v){ return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t){ var A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map(function(v, i){ return v + (B[i] - v) * t; })); }
  /* n shades, light to dark, ending slightly darker than the topic color */
  function ramp(base, n){
    if (n === 1) return [base];
    var out = [];
    for (var i = 0; i < n; i++){
      var t = i / (n - 1);                 // 0 light .. 1 dark
      out.push(t < .75 ? mix(base, '#ffffff', .62 * (1 - t / .75)) : mix(base, '#000000', .3 * (t - .75) / .25));
    }
    return out;
  }
  function textOn(bg){ var c = hex2rgb(bg); var L = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; return L > .6 ? '#000' : '#fff'; }

  /* Percentages that always add up to 100 (largest remainder) */
  function shares(values){
    var total = values.reduce(function(a, b){ return a + b; }, 0) || 1;
    var raw = values.map(function(v){ return v / total * 100; });
    var floor = raw.map(Math.floor), left = 100 - floor.reduce(function(a, b){ return a + b; }, 0);
    raw.map(function(r, i){ return {i:i, r:r - floor[i]}; }).sort(function(a, b){ return b.r - a.r; })
       .slice(0, left).forEach(function(o){ floor[o.i]++; });
    return floor;
  }
  /* 0.59 -> "3 dari 5" */
  function ratio(p){
    var best = null;
    for (var d = 2; d <= 5; d++){
      var n = Math.round(p * d); if (n < 1 || n >= d) continue;
      var err = Math.abs(n / d - p);
      if (!best || err < best.err - 1e-9) best = {n:n, d:d, err:err};
    }
    return best ? best.n + ' dari ' + best.d : Math.round(p * 100) + '%';
  }
  /* 0.47 -> "hampir separuh", 0.59 -> "3 dari 5" */
  var FRACTIONS = [[1/4, 'seperempat'], [1/3, 'sepertiga'], [1/2, 'separuh'], [2/3, 'dua pertiga'], [3/4, 'tiga perempat']];
  function approx(p){
    for (var i = 0; i < FRACTIONS.length; i++){
      var f = FRACTIONS[i][0], w = FRACTIONS[i][1];
      if (Math.abs(p - f) <= .015) return w;
      if (p < f && f - p <= .05) return 'hampir ' + w;
      if (p > f && p - f <= .05) return 'lebih dari ' + w;
    }
    return ratio(p);
  }
  var WORDS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
  function word(n){ return WORDS[n] || fmt(n); }
  function lower(x){ return String(x || '').toLowerCase(); }

  /* ---------- icons (filled, one family) ---------- */
  var ICONS = {
    /* DR-002: WWF Global elephant icon (Elephant_General), mirrored to face right; fill comes from CSS */
    elephant: '<path transform="matrix(-1 0 0 1 623 0)" d="M593,318c0-1,1-3,1-4c0,1-1,3-1,4Zm0,0c0,8,1,12,3,19c6,0,6-5,7-10c0-5-1-9-1-13c0-14,2-30,4-44c2-10,5-19,7-28c4-16,6-38,8-55c4-42,0-94-26-129c-5-6-14-13-21-18c-10-9-22-18-36-22c-13-4-28-3-41-6c-13-2-26-10-39-12c-15-2-31,1-47,1c-17,0-35-2-52-1c-30,1-60,6-89,10c-14,2-28,1-42,3c-13,2-26,7-39,9C163,24,104-3,85,10C63,25,62,46,49,66c-5,9-16,19-19,28c-3,10-1,21-4,31C15,158,0,185,0,222c0,24,1,47,5,70c5,27,14,57,13,83c0,11-4,22-6,33c-1,6,0,12-1,17c-1,6-8,13-5,19c3-1,6-2,8-5c3,1,5,5,8,5c9,2,5-23,6-29c4-20,16-37,18-58c3-36-13-123,13-149c-2,13-5,24,0,37c9-3,15-18,23-25c13-10,28-8,44-13c8-2,16-8,23-13c2-1,3-1,5,0c1,7-1,13,0,19c1,3,3,6,3,9c-3,14-11,29-14,44c-5,23-6,47-8,71c-1,11-5,23-6,34c-1,7-2,16-1,23c1,6,7,14,5,21c-4,12-25,15-19,33c15,2,62,13,73-3c1-2-9-43-9-52c-1-18,13-70,24-84c6-7,14-7,20-14c3,5,3,16,4,22c2,12,6,23,8,34c2,11,2,22,5,32c2,8,6,19,11,26c2,3,7,5,9,7c1,2,1,4,1,5c-1,12-27,14-21,32c7,1,17,3,24,3c6,0,13-1,19,0c23,5,38-3,25-27c-2-4-7-8-7-13c-1-6,1-14,0-20c-2-15-17-88-7-96c1-1,5-1,6-1c26-8,40,5,66,11c31,6,67,0,99,0c6,30,9,81-9,108c-3,6-8,8-12,13c-2,2-7,14-5,17c1,1,7,3,9,4c18,7,43,12,61,2c0,5-1,8,0,13c13,2,27,2,40,3c8,0,35,3,41-3c7-7-9-103-7-122c1-4,8-23,11-27ZM512,448c0-7-2-14-1-21c1-6,4-12,4-18c0-17-1-33,0-49c1-11,5-25,5-35c22,7,16,89,9,107c-4,8-10,11-17,16Z"/>',
    fence: '<path d="M4 6l2.5-3L9 6v18H4zM12.75 6l2.5-3 2.5 3v18h-5zM21.5 6l2.5-3 2.5 3v18h-5z"/><rect x="1" y="9" width="28" height="3" rx="1"/><rect x="1" y="17" width="28" height="3" rx="1"/>',
    patrol: '<circle cx="8.5" cy="17" r="6.5"/><circle cx="21.5" cy="17" r="6.5"/><rect x="6" y="5" width="5" height="9" rx="2"/><rect x="19" y="5" width="5" height="9" rx="2"/><rect x="11" y="8" width="8" height="5" rx="1.5"/>',
    sound: '<path d="M5 9h4l6-5v18l-6-5H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z"/><path d="M19 8.5a6 6 0 0 1 0 9l-1.4-1.4a4 4 0 0 0 0-6.2zM22.6 5a11 11 0 0 1 0 16l-1.4-1.4a9 9 0 0 0 0-13.2z"/>',
    gps: '<path d="M15 1a9 9 0 0 0-9 9c0 6.6 9 15 9 15s9-8.4 9-15a9 9 0 0 0-9-9zm0 12.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/>',
    drone: '<rect x="11" y="9" width="8" height="6" rx="2"/><path d="M12 12H5v-2h7zM18 10h7v2h-7z"/><rect x="1" y="6" width="9" height="2.4" rx="1.2"/><rect x="20" y="6" width="9" height="2.4" rx="1.2"/><rect x="4.4" y="7" width="2" height="4"/><rect x="23.6" y="7" width="2" height="4"/><circle cx="15" cy="18.5" r="2.5"/>',
    thermal: '<rect x="2" y="5" width="26" height="17" rx="3"/><circle cx="15" cy="13.5" r="5" fill="#fff"/><circle cx="15" cy="13.5" r="2.6"/><rect x="5" y="2" width="7" height="4" rx="1"/>',
    efence: '<path d="M3 4h3v20H3zM24 4h3v20h-3z"/><rect x="1" y="8" width="28" height="2" rx="1"/><rect x="1" y="14" width="28" height="2" rx="1"/><rect x="1" y="20" width="28" height="2" rx="1"/><path d="M16.5 3l-5 10h3.5l-2 9 6-11h-3.6z" fill="#F5D200" stroke="#000" stroke-width=".8" stroke-linejoin="round"/>',
    tree: '<path d="M15 1 6 13h4l-5 7h8.5v5h3v-5H25l-5-7h4z"/>',
    tower: '<path d="M8 2h14l-1.4 4H9.4z"/><path d="M10.4 7h9.2l3.6 18h-3.1l-.7-3.6h-8.8l-.7 3.6H6.8zm1.4 11.6h6.4l-.6-3.2h-5.2zm1-5.6h4.4l-.5-3h-3.4z"/>',
    biochar: '<path d="M15 1c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 1.5-5 3-6 0 2 1 3.5 2.5 3.5C13.5 8.5 13 5 15 1z"/><rect x="4" y="23" width="22" height="2.6" rx="1.2"/>',
    corridor: '<circle cx="5.5" cy="13" r="4.5"/><circle cx="24.5" cy="13" r="4.5"/><rect x="11" y="11.6" width="3" height="2.8" rx="1"/><rect x="16" y="11.6" width="3" height="2.8" rx="1"/>',
    saltlick: '<path d="M2 24l5-10h6l4 10z"/><path d="M13 24l5.5-14h5L28 24z"/><circle cx="9" cy="8" r="2"/><circle cx="21" cy="5" r="1.6"/>',
    shield: '<path d="M15 1 3 5.5v7.2C3 19.6 8.2 24 15 26c6.8-2 12-6.4 12-13.3V5.5z"/>',
    shop: '<path d="M3 3h24l2 7a4 4 0 0 1-7 2.6A4 4 0 0 1 15 12.6a4 4 0 0 1-7 0A4 4 0 0 1 1 10z"/><path d="M4 14.6c1 .5 2.1.7 3.2.6V24h5.6v-6h4.4v6h5.6v-8.8c1.1.1 2.2-.1 3.2-.6V26H4z"/>',
    leaf: '<path d="M27 2C14 2 4 8.5 4 19c0 2 .4 3.6 1 5 2-6 7-10.5 13.5-12.5C13 14.6 9 18.6 7 24.6 17 25.6 27 18.5 27 2z"/>',
    community: '<circle cx="15" cy="7" r="4.2"/><path d="M7.5 24c0-5 3.3-8.6 7.5-8.6s7.5 3.6 7.5 8.6z"/><circle cx="5.6" cy="10.4" r="3.2"/><path d="M0 24c0-4 2.4-7 5.6-7 1.3 0 2.4.4 3.3 1.2-1.4 1.7-2.3 3.7-2.6 5.8z"/><circle cx="24.4" cy="10.4" r="3.2"/><path d="M30 24c0-4-2.4-7-5.6-7-1.3 0-2.4.4-3.3 1.2 1.4 1.7 2.3 3.7 2.6 5.8z"/>'
  };
  function icon(name, cls, parent){
    var s = h('svg', {viewBox: name === 'elephant' ? '0 0 623 470' : '0 0 30 26', class:'f-icon ' + (cls || ''), 'aria-hidden':'true', focusable:'false'}, parent);
    s.innerHTML = ICONS[name] || '';
    return s;
  }

  /* ---------- tooltip ---------- */
  function tip(card){
    var t = card.querySelector('.f-tip') || h('div', {class:'f-tip', role:'status'}, card);
    return {
      show: function(html, x, y){
        var r = card.getBoundingClientRect(); t.innerHTML = html; t.classList.add('on');
        t.style.left = Math.min(Math.max(x - r.left - t.offsetWidth / 2, 8), r.width - t.offsetWidth - 8) + 'px';
        t.style.top = (y - r.top - t.offsetHeight - 12) + 'px';
      },
      hide: function(){ t.classList.remove('on'); }
    };
  }
  function hover(el, card, html){
    var tp = tip(card);
    el.addEventListener('mousemove', function(e){ tp.show(html, e.clientX, e.clientY); });
    el.addEventListener('mouseleave', tp.hide);
    el.addEventListener('focus', function(){ var b = el.getBoundingClientRect(); tp.show(html, b.left + b.width / 2, b.top); });
    el.addEventListener('blur', tp.hide);
  }

  /* ---------- visuals ---------- */
  var V = {};

  /* status: {steps:[{code,name}], active, marker}
     Colored the IUCN Red List way (DR-001), not in topic shades: NE and DD gray, LC to EW white between two rules,
     EX black, and the species' own category a large red shape. Name in the box, code under it, as on iucnredlist.org. */
  V.status = function(box, d, ctx){
    var idx = d.steps.map(function(s){ return s.code; }).indexOf(d.active);
    if (idx < 0) throw new Error('status tidak ditemukan');
    var ol = h('ol', {class:'v-status', 'aria-label': d.label || 'Skala status', style:'--n:' + d.steps.length}, box);
    d.steps.forEach(function(s, i){
      var on = i === idx;
      if (on){   /* a plain step under the red tag, so the slot is never empty while the tag slides in */
        var gh = h('li', {class:'v-status-step v-status-ghost iucn-' + s.code.toLowerCase(), 'aria-hidden':'true', style:'grid-column:' + (i + 1) + ';grid-row:1'}, ol);
        h('span', {class:'v-status-bar', text:s.name}, gh); h('span', {class:'v-status-code', text:s.code}, gh);
      }
      var li = h('li', {class:'v-status-step iucn-' + s.code.toLowerCase() + (on ? ' on' : ''), style:'grid-column:' + (i + 1) + ';grid-row:1'}, ol);
      if (on){ li.setAttribute('aria-current', 'step'); h('span', {class:'v-status-marker', text:d.marker || 'Di sini'}, li); }
      var bar = h('span', {class:'v-status-bar', text:s.name}, li);
      if (on) h('img', {class:'v-status-logo', src:'assets/iucn-redlist.svg', alt:'IUCN Red List', width:40, height:37}, bar);
      h('span', {class:'v-status-code', text:s.code}, li);
    });
    var wild = d.steps.map(function(s){ return s.code; }).indexOf(d.wild || 'EW');
    return {idx:idx, wild:wild, name:d.steps[idx].name};
  };

  /* stat: {value, unit, line, parts} -> one big number, then either
     line:  {before, value, unit}  one short sentence that ties a second number to it ("hidup dalam 6 kelompok"), or
     parts: [{icon, label, value}]  tiles with what it is made of (use for 3 or more parts) */
  V.stat = function(box, d){
    if (d.value == null) throw {empty:true};
    /* with parts: total on the left, the parts as proportional rows on the right (largest in yellow) */
    if (d.parts && d.parts.length){
      var split = h('div', {class:'v-split'}, box), left = h('div', {class:'v-split-total'}, split);
      var b2 = h('p', {class:'v-big', text:fmt(d.value)}, left);
      if (d.unit) h('span', {text:d.unit}, b2);
      h('p', {class:'v-split-note', text:'dalam ' + d.parts.length + ' jenis kelompok'}, left);
      var mx = Math.max.apply(null, d.parts.map(function(p){ return p.value || 0; }));
      var rows = h('ul', {class:'v-split-rows'}, split);
      d.parts.forEach(function(p){
        var li = h('li', {}, rows);
        if (p.icon) icon(p.icon, 'v-split-icon', li);
        h('span', {class:'v-split-name', text:p.label}, li);
        var tr = h('span', {class:'v-split-track'}, li);
        var fl = h('i', {class:(p.value === mx ? 'hl' : '')}, tr); fl.style.width = (p.value / mx * 100) + '%';
        h('b', {text:fmt(p.value)}, li);
      });
      return {value:d.value, unit:d.unit, parts:d.parts};
    }
    var big = h('p', {class:'v-big', text:fmt(d.value)}, box);
    if (d.unit) h('span', {text:d.unit}, big);
    if (d.line && d.line.value != null){
      var ln = h('p', {class:'v-big-line'}, box);
      if (d.line.before) ln.appendChild(document.createTextNode(d.line.before + ' '));
      h('b', {text:fmt(d.line.value)}, ln);
      if (d.line.unit) ln.appendChild(document.createTextNode(' ' + d.line.unit));
    }
    /* iso: one icon per individual (small counts only), same icon as the composition cards */
    if (d.iso && d.value <= 80){
      var iso = h('div', {class:'v-stat-iso', 'aria-hidden':'true'}, box);
      for (var n = 0; n < d.value; n++) icon(d.iso, 'v-iso-icon', iso);
    }
    if (d.parts && d.parts.length){
      var ul = h('ul', {class:'v-tiles n' + d.parts.length}, box);
      d.parts.forEach(function(p){
        var li = h('li', {}, ul);
        if (p.icon) icon(p.icon, 'v-tiles-icon', li);
        h('b', {text:fmt(p.value)}, li);
        h('span', {text:p.label}, li);
      });
    }
    return {value:d.value, unit:d.unit, parts:d.parts || []};
  };

  /* composition: {unit, items:[{label,value,tone}]}  tone = female | male | muted | (topic shade) */
  /* progress: {unit, value, target:{value,label}, year} -> one long bar from 0 to the target, the done part filled.
     A variant of composition-with-whole for a single "x of target" number (Livelihood agroforestry). */
  V.progress = function(box, d){
    if (d.value == null || !d.target || !d.target.value) throw {empty:true};
    var pct = Math.min(d.value / d.target.value * 100, 100);
    var top = h('div', {class:'v-prog-top'}, box);
    var big = h('p', {class:'v-big', text:fmt(d.value)}, top);
    if (d.unit) h('span', {text:d.unit}, big);
    h('p', {class:'v-prog-of', html:'dari <b>' + fmt(d.target.value) + ' ' + (d.unit || '') + '</b> ' + (d.target.label || '')}, top);
    var right = h('div', {class:'v-prog-right'}, box);
    var bar = h('div', {class:'v-prog', role:'img', 'aria-label':fmt(d.value) + ' dari ' + fmt(d.target.value) + ' ' + (d.unit || '') + ', ' + Math.round(pct) + ' persen'}, right);
    var fill = h('span', {class:'v-prog-fill', style:'width:' + Math.max(pct, 1.5) + '%'}, bar);
    h('b', {class:'v-prog-pct', text:Math.round(pct) + '%'}, fill);
    var ax = h('div', {class:'v-prog-axis', 'aria-hidden':'true'}, right);
    h('span', {text:'0'}, ax);
    h('span', {text:(d.year ? 'Target ' : '') + fmt(d.target.value) + ' ' + (d.unit || '')}, ax);
    return {value:d.value, target:d.target.value, pct:pct, unit:d.unit};
  };

  /* statrow: several totals from one source in one panel, columns split by thin rules (Livelihood Data Petani) */
  V.cropbars=function(box,d){
    const peak=d.items.reduce((n,i)=>Math.max(n,i.value),1);
    for(const item of d.items){
      const row=h('div',{},box);
      row.style.marginBottom='14px';
      h('span',{text:item.label+' · '+fmt(item.value)+' ha'},row);
      const bar=h('div',{},row);bar.style.cssText='height:10px;margin-top:5px;background:#e8ede9;border-radius:5px';
      h('div',{style:'height:100%;border-radius:5px;background:#247650;width:'+100*item.value/peak+'%'},bar);
    }
  };
  V.statrow = function(box, d){
    if (!d.items || !d.items.length) throw {empty:true};
    var row = h('div', {class:'v-statrow'}, box);
    d.items.forEach(function(it){
      var c = h('div', {class:'v-statrow-col'}, row);
      h('p', {class:'f-label', text:it.label}, c);
      var big = h('p', {class:'v-big', text:fmt(it.value)}, c);
      if (it.unit && it.value!=null) h('span', {text:it.unit}, big);
      if (it.context) h('p', {class:'v-statrow-ctx', text:it.context}, c);
    });
    return {};
  };

  /* columns: a ranking as vertical bars side by side, so 10 items fit one short row; the largest is yellow */
  V.columns = function(box, d, ctx){
    var vals = d.items.map(function(i){ return i.value || 0; });
    var total = vals.reduce(function(a, b){ return a + b; }, 0), max = Math.max.apply(null, vals);
    if (!total) throw {empty:true};
    /* more than max+1 items: show the top `max` (default 7), fold the rest into one grey "Lainnya" bar,
       and list every item under "Lihat semua" so nothing is dropped */
    var lim = d.max || 7, all = d.items, shown = all;
    if (all.length > lim + 1){
      var rest = all.slice(lim);
      shown = all.slice(0, lim).concat([{label:'Lainnya · ' + rest.length + ' jenis', value:rest.reduce(function(a, i){ return a + (i.value || 0); }, 0), other:true}]);
      vals = shown.map(function(i){ return i.value || 0; });
      max = Math.max.apply(null, vals);
    }
    var ul = h('ul', {class:'v-cols', role:'list'}, box);
    ul.style.gridTemplateColumns = 'repeat(' + shown.length + ',1fr)';
    shown.forEach(function(it, k){
      var li = h('li', {}, ul);
      li.setAttribute('aria-label', it.label + ': ' + fmt(vals[k]) + ' ' + (d.unit || ''));
      var plot = h('div', {class:'v-cols-plot'}, li), top = vals[k] === max && !it.other;
      var bar = h('span', {class:'v-cols-bar' + (top ? ' hl' : '') + (it.other ? ' other' : '')}, plot);
      bar.style.height = Math.max(vals[k] / max * 100, 2) + '%';
      /* value inside the bar, top right (WWF chart style); the highlighted bar shows its share at the bottom */
      h('b', {class:'v-cols-val', text:fmt(vals[k])}, bar);
      if (top) h('b', {class:'v-cols-pct', html:Math.round(vals[k] / total * 100) + '<small>%</small>'}, bar);
      h('p', {class:'v-cols-name', text:it.label}, li);
    });
    if (shown !== all){
      var det = h('details', {class:'v-cols-all'}, box);
      h('summary', {text:'Lihat semua ' + all.length + ' jenis'}, det);
      var ol = h('ol', {}, det);
      all.forEach(function(it){ var r = h('li', {}, ol); h('span', {text:it.label}, r); h('b', {text:fmt(it.value || 0)}, r); });
    }
    if (d.unit) h('p', {class:'v-cols-unit', text:'Jumlah dalam ' + d.unit}, box.parentNode);
    return {items:d.items, total:total, unit:d.unit};
  };

  V.composition = function(box, d, ctx){
    var vals = d.items.map(function(i){ return i.value || 0; });
    var total = vals.reduce(function(a, b){ return a + b; }, 0);
    if (!total) throw {empty:true};
    /* whole: the parts are shares of something bigger (habitat in a landscape), not of their own sum */
    var whole = d.whole && d.whole.value;
    var pcts = whole ? vals.map(function(v){ return Math.round(v / whole * 100); }) : shares(vals);
    var shades = ramp(ctx.color, d.items.length);
    var colors = d.items.map(function(i, k){ return ctx.tones[i.tone] || shades[shades.length - 1 - k]; });
    /* highlight: the largest item gets the WWF yellow bar (one value per chart, see the highlight-color rule) */
    if (d.highlight){ var mx = Math.max.apply(null, vals); colors[vals.indexOf(mx)] = 'var(--highlight)'; }
    /* big numbers need contrast: a tone if given, otherwise the topic color (light shades are for fills only) */
    var inks = d.items.map(function(i){ return ctx.tones[i.tone] || ctx.color; });
    if (d.showTotal){
      var big = h('p', {class:'v-big', text:fmt(total)}, box);
      if (d.unit) h('span', {text:d.unit}, big);
    }
    /* stack: one column of icons per group, stacked bottom-up (WWF rhino chart), share + name under it */
    if (d.stack){
      var st = h('ul', {class:'v-istack', role:'list'}, box);
      st.style.gridTemplateColumns = 'repeat(' + d.items.length + ',1fr)';
      d.items.forEach(function(it, k){
        var li = h('li', {}, st);
        li.setAttribute('aria-label', it.label + ': ' + fmt(it.value || 0) + ' ' + (d.unit || '') + ', ' + pcts[k] + '%');
        var pile = h('div', {class:'v-istack-pile', 'aria-hidden':'true'}, li);
        for (var n = 0; n < (it.value || 0); n++){ icon('elephant', 'v-iso-icon', pile).style.fill = colors[k]; }
        var val = h('p', {class:'v-comp-value', html:pcts[k] + '<small>%</small>'}, li); val.style.color = inks[k];
        h('p', {class:'v-comp-name', text:it.label}, li);
        h('p', {class:'v-comp-pct', text:fmt(it.value || 0) + (d.unit ? ' ' + d.unit : '')}, li);
      });
      return {items:d.items, total:total, unit:d.unit, whole:d.whole};
    }
    if (whole) h('p', {class:'v-comp-whole', html:'Dari <b>' + fmt(whole) + ' ' + (d.unit || '') + '</b> ' + d.whole.label}, box);
    /* One row per group: the group's numbers on the left, its own icons on the right,
       so each number sits next to what it counts. Hierarchy: share (big, group color) > name > count. */
    var wrap = h('ul', {class:'v-comp', role:'list'}, box);
    d.items.forEach(function(it, k){
      var li = h('li', {class:'v-comp-row'}, wrap);
      var key = h('div', {class:'v-comp-key'}, li);
      var val = h('p', {class:'v-comp-value', html:pcts[k] + '<small>%</small>'}, key); val.style.color = inks[k];
      h('p', {class:'v-comp-name', text:it.label}, key);
      h('p', {class:'v-comp-pct', text:fmt(it.value || 0) + (d.unit ? ' ' + d.unit : '')}, key);
      if (total <= 60 && !whole){
        /* one icon = one animal */
        var iso = h('div', {class:'v-iso', role:'img', 'aria-label': fmt(it.value || 0) + ' ' + lower(it.label)}, li);
        for (var n = 0; n < (it.value || 0); n++){ icon('elephant', 'v-iso-icon', iso).style.fill = colors[k]; }
      } else {
        /* too many to draw one by one: a bar of its share */
        var track = h('div', {class:'v-comp-track'}, li);
        h('span', {style:'width:' + pcts[k] + '%;background:' + colors[k]}, track);
      }
    });
    return {items:d.items, total:total, unit:d.unit, whole:d.whole};
  };

  /* donut: {unit, items:[{label,value}], goal} -> slices + total in the middle + legend.
     goal: true when the items are stages and the last one is the aim; it gets the highlight, and a 0 stays in the legend. */
  /* donut share (d.share): parts of one whole with the % written inside each slice (Livelihood commodities).
     Largest first; the largest is the one highlight (yellow). Center = total + unit + count. Slices draw in on first view,
     and a slice and its legend row light up together on hover. Slices under 10% keep their % in the legend only. */
  function donutShare(box, d, ctx){
    /* goal:true = stages in order (keep the given order), the last stage is the goal and gets the yellow */
    var items = d.goal ? d.items.slice() : d.items.slice().sort(function(a, b){ return (b.value || 0) - (a.value || 0); });
    var hl = d.goal ? items.length - 1 : 0;
    var vals = items.map(function(i){ return i.value || 0; });
    var total = vals.reduce(function(a, b){ return a + b; }, 0);
    if (!total) throw {empty:true};
    var pcts = shares(vals), shades = ramp(ctx.color, items.length + 1).slice(1).reverse();
    var colors = items.map(function(i, k){ return k === hl ? 'var(--highlight)' : shades[d.goal ? k + 1 : k]; });
    var wrap = h('div', {class:'v-donut v-share'}, box);
    var fig = h('div', {class:'v-donut-fig', role:'img', 'aria-label': fmt(total) + ' ' + (d.unit || '') + ': ' +
      items.map(function(i, k){ return lower(i.label) + ' ' + pcts[k] + '%'; }).join(', ')}, wrap);
    var R = 74, SW = 46, C = 2 * Math.PI * R, off = 0, gap = 2;   /* R + SW/2 = 97: the ring stays inside the 200 box */
    var svg = h('svg', {viewBox:'0 0 200 200', 'aria-hidden':'true'}, fig);
    var g = h('g', {transform:'rotate(-90 100 100)'}, svg), arcs = [], labels = h('g', {}, svg);
    items.forEach(function(it, k){
      var len = vals[k] / total * C, a0 = off / C * 2 * Math.PI;
      var c = h('circle', {r:R, cx:100, cy:100, 'stroke-dasharray':'0 ' + C, 'stroke-dashoffset':-off, 'data-k':k}, g);
      c.style.stroke = colors[k]; c.style.strokeWidth = SW;
      c.dataset.len = Math.max(len - gap, 0);
      arcs.push(c);
      if (pcts[k] >= 10){
        var mid = a0 + len / C * Math.PI;                       /* angle of the slice centre, from 12 o'clock */
        var t = h('text', {x:100 + R * Math.sin(mid), y:100 - R * Math.cos(mid) + 6, 'text-anchor':'middle', class:'v-share-pct' + (k === hl ? ' on-hl' : ''), 'data-k':k, text:pcts[k] + '%'}, labels);
      }
      off += len;
    });
    var midTxt = h('p', {class:'v-donut-mid'}, fig);
    h('b', {text:fmt(total)}, midTxt);
    midTxt.appendChild(document.createTextNode((d.unit || '') + (d.goal ? '' : ' · ' + items.length + ' ' + (d.countLabel || 'jenis'))));
    var ul = h('ul', {class:'v-donut-legend v-share-legend'}, wrap);
    var rows = items.map(function(it, k){
      var li = h('li', {'data-k':k, class:k === hl ? 'top' : null}, ul);
      var ic = it.icon && window.COMMODITY_ICONS && COMMODITY_ICONS[it.icon];
      if (ic) h('i', {class:'v-share-ico', style:'background:' + colors[k] + ';color:' + colors[k],
        html:'<svg viewBox="' + ic.vb + '" aria-hidden="true">' + ic.svg + '</svg>'}, li);
      else h('i', {style:'background:' + colors[k]}, li);
      h('span', {text:it.label}, li);
      h('em', {text:fmt(it.value || 0) + ' ' + (d.unit || '')}, li);
      h('b', {html:pcts[k] + '<small>%</small>'}, li);
      return li;
    });
    /* hover: light one slice + its row, dim the rest */
    function light(k){
      wrap.classList.toggle('hovering', k != null);
      arcs.forEach(function(a, i){ a.classList.toggle('lit', i === k); });
      rows.forEach(function(r, i){ r.classList.toggle('lit', i === k); });
    }
    arcs.forEach(function(el){   /* hover only on the donut, not the legend text */
      el.addEventListener('mouseenter', function(){ light(+el.dataset.k); });
      el.addEventListener('mouseleave', function(){ light(null); });
    });
    /* tooltip on a slice: name, area and share, follows the pointer inside the figure */
    var tip = h('div', {class:'v-share-tip', 'aria-hidden':'true'}, fig);
    arcs.forEach(function(a, k){
      a.addEventListener('mouseenter', function(){
        tip.innerHTML = '<i style="background:' + colors[k] + '"></i><b>' + items[k].label + '</b><span>' + fmt(vals[k]) + ' ' + (d.unit || '') + ' · ' + pcts[k] + '%</span>';
        tip.classList.add('on');
      });
      a.addEventListener('mousemove', function(e){
        var r = fig.getBoundingClientRect();
        tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px';
      });
      a.addEventListener('mouseleave', function(){ tip.classList.remove('on'); });
    });
    /* draw in once, clockwise, when the card is seen */
    function draw(){ arcs.forEach(function(a, i){ a.style.transitionDelay = (i * 0.12) + 's'; a.setAttribute('stroke-dasharray', a.dataset.len + ' ' + C); }); wrap.classList.add('drawn'); }
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
    else { var io = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ io.disconnect(); requestAnimationFrame(draw); } }, {threshold:.4}); /* same trigger as reveal(): when it crosses 85% of the viewport */
    io.observe(wrap); }
    return {items:items, total:total, unit:d.unit, top:items[0], pct:pcts[0], goal:d.goal};
  }

  V.donut = function(box, d, ctx){
    if (d.share) return donutShare(box, d, ctx);
    var vals = d.items.map(function(i){ return i.value || 0; });
    var total = vals.reduce(function(a, b){ return a + b; }, 0);
    if (!total) throw {empty:true};
    var n = d.items.length, last = n - 1;
    var shades = ramp(ctx.color, d.goal ? Math.max(n - 1, 1) : n);
    var colors = d.items.map(function(i, k){ return d.goal && k === last ? 'var(--highlight)' : (ctx.tones[i.tone] || shades[k]); });
    var wrap = h('div', {class:'v-donut'}, box);
    var fig = h('div', {class:'v-donut-fig', role:'img', 'aria-label': fmt(total) + ' ' + (d.unit || '') + ': ' +
      d.items.map(function(i){ return fmt(i.value || 0) + ' ' + lower(i.label); }).join(', ')}, wrap);
    var R = 80, C = 2 * Math.PI * R, off = 0, gap = vals.filter(Boolean).length > 1 ? 3 : 0;
    var svg = h('svg', {viewBox:'0 0 200 200', 'aria-hidden':'true'}, fig);
    h('circle', {class:'v-donut-track', r:R, cx:100, cy:100}, svg);
    var g = h('g', {transform:'rotate(-90 100 100)'}, svg);
    d.items.forEach(function(it, k){
      if (!vals[k]) return;
      var len = vals[k] / total * C;
      var c = h('circle', {r:R, cx:100, cy:100, 'stroke-dasharray':Math.max(len - gap, 0) + ' ' + C, 'stroke-dashoffset':-off}, g);
      c.style.stroke = colors[k];
      off += len;
    });
    var mid = h('p', {class:'v-donut-mid'}, fig);
    h('b', {text:fmt(total)}, mid); mid.appendChild(document.createTextNode(d.unit || ''));
    var ul = h('ul', {class:'v-donut-legend'}, wrap);
    d.items.forEach(function(it, k){
      var li = h('li', {class: d.goal && k === last ? 'goal' : null}, ul);
      h('i', {style:'background:' + colors[k]}, li);
      h('span', {text:it.label}, li);
      h('b', {text:fmt(it.value || 0)}, li);
    });
    return {items:d.items, total:total, unit:d.unit, goal:d.goal};
  };

  /* trend: {unit, points:[[year, value]]} -> line + light area; dots go from light (old) to dark (latest) */
  function niceStep(max, ticks){
    var raw = max / ticks, mag = Math.pow(10, Math.floor(Math.log10(raw))), steps = [1, 2, 5, 10];
    for (var i = 0; i < steps.length; i++){ if (steps[i] * mag >= raw) return steps[i] * mag; }
    return 10 * mag;
  }
  V.trend = function(box, d, ctx){
    var pts = (d.points || []).filter(function(p){ return p[1] != null; });
    if (pts.length < 2) throw {empty:true};
    var card = box.closest('.f-card');
    var W = Math.max(box.clientWidth, 280), H = 240,   /* one height for every trend (chart system): same card size as before */ m = {t:56, r:32, b:30, l:40};   /* top room for the big last value */
    var vals = pts.map(function(p){ return p[1]; });
    var maxV = Math.max.apply(null, vals), minV = Math.min.apply(null, vals);
    /* A small change on a big number (100 -> 91) is invisible from zero: then the axis starts near the data
       and the area fill is dropped, so the chart never implies a zero baseline it does not have. */
    var zoom = maxV > 0 && (maxV - minV) / maxV < .2;
    var step = zoom ? niceStep(Math.max(maxV - minV, 1), 3) : niceStep(maxV, 4);
    /* the axis hugs the data (top gridline at or just above the max): no empty band above the line. The big last value sits in the top margin m.t */
    var yMin = zoom ? Math.max(0, Math.floor(minV / step) * step) : 0;
    var yMax = Math.ceil(maxV / step) * step;
    if (yMin === yMax) yMax += step;
    var x = function(i){ return m.l + i * (W - m.l - m.r) / (pts.length - 1); };
    var y = function(v){ return m.t + (1 - (v - yMin) / (yMax - yMin)) * (H - m.t - m.b); };
    var shades = ramp(ctx.color, pts.length), dark = shades[shades.length - 1];   /* line = darkest shade, points light to dark over time */
    var svg = h('svg', {viewBox:'0 0 ' + W + ' ' + H, width:W, height:H, class:'v-line', role:'img',
      'aria-label': pts.map(function(p){ return p[0] + ': ' + p[1]; }).join(', ')}, box);
    for (var v = yMin; v <= yMax; v += step){
      h('line', {x1:m.l, x2:W - m.r, y1:y(v), y2:y(v), class:'v-grid'}, svg);
      h('text', {x:m.l - 10, y:y(v) + 4, 'text-anchor':'end', class:'v-tick', text:fmt(v)}, svg);
    }
    pts.forEach(function(p, i){ h('text', {x:x(i), y:H - 8, 'text-anchor':'middle', class:'v-tick', text:p[0]}, svg); });
    var dLine = pts.map(function(p, i){ return (i ? 'L' : 'M') + x(i) + ' ' + y(p[1]); }).join(' ');
    if (!zoom) h('path', {class:'v-line-area', d:dLine + ' L' + x(pts.length - 1) + ' ' + y(0) + ' L' + x(0) + ' ' + y(0) + ' Z', fill:ctx.color, 'fill-opacity':.1}, svg);
    h('path', {class:'v-line-path', pathLength:1, d:dLine, fill:'none', stroke:dark, 'stroke-width':2.5, 'stroke-linejoin':'round', 'stroke-linecap':'round'}, svg);
    pts.forEach(function(p, i){
      var last = i === pts.length - 1;
      /* the latest point is the one the headline measures to: highlight fill with a dark ring so it holds on white */
      if (last) h('circle', {class:'v-pt last', 'data-f':(i / (pts.length - 1)).toFixed(3), cx:x(i), cy:y(p[1]), r:7.5, style:'fill:var(--highlight);stroke:' + dark + ';stroke-width:2.5'}, svg);
      else h('circle', {class:'v-pt', 'data-f':(i / (pts.length - 1)).toFixed(3), cx:x(i), cy:y(p[1]), r:4.5, fill:shades[i], stroke:'#fff', 'stroke-width':2}, svg);
    });
    var a = pts[0], b = pts[pts.length - 1];
    h('text', {x:x(0), y:y(a[1]) - 16, 'text-anchor':'middle', class:'v-line-label first', text:fmt(a[1])}, svg);
    h('text', {x:x(pts.length - 1), y:y(b[1]) - 18, 'text-anchor':'middle', class:'v-line-label last', text:fmt(b[1])}, svg);   /* highlighted value above its point */
    /* hover: crosshair + tooltip */
    var tp = tip(card);
    var cross = h('line', {y1:m.t - 10, y2:H - m.b, class:'v-cross'}, svg);
    var dot = h('circle', {r:6, fill:dark, stroke:'#fff', 'stroke-width':2, class:'v-hover-dot'}, svg);
    var hit = h('rect', {x:m.l - 16, y:0, width:W - m.l - m.r + 32, height:H, fill:'transparent'}, svg);
    hit.addEventListener('mousemove', function(e){
      var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
      var i = Math.max(0, Math.min(pts.length - 1, Math.round((px - m.l) / ((W - m.l - m.r) / (pts.length - 1)))));
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.classList.add('on');
      dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(pts[i][1])); dot.classList.add('on');
      tp.show('<b>' + pts[i][0] + '</b>' + fmt(pts[i][1]) + ' ' + (d.unit || ''), r.left + x(i) * r.width / W, r.top + y(pts[i][1]) * r.height / H);
    });
    hit.addEventListener('mouseleave', function(){ cross.classList.remove('on'); dot.classList.remove('on'); tp.hide(); });
    var pct = a[1] ? Math.round((b[1] - a[1]) / a[1] * 100) : 0;
    return {first:a[1], last:b[1], from:a[0], to:b[0], diff:b[1] - a[1], pct:pct, span:b[0] - a[0], unit:d.unit};
  };

  /* list: {items:[{icon,title,text}]} */
  /* scale: {items:[whole, part, part...]} each {label, value, unit:'ha'|'%'}.
     The first item is the whole; '%' items are a share of it, 'ha' items are compared to it.
     Rows are bars on one shared scale, so "how much of the landscape" reads at a glance. */
  V.scale = function(box, d){
    var it = (d.items || []).filter(function(i){ return i.value != null; });
    if (!it.length) throw {empty:true};
    var whole = it[0];
    var shares = it.map(function(i, n){ return n === 0 ? 1 : i.unit === '%' ? i.value / 100 : i.value / whole.value; });
    var val = function(i){ return fmt(i.value) + (i.unit === '%' ? '%' : ' ' + (i.unit || '')); };
    /* one bar = the whole landscape; each part is a layer laid over it from the left, nested */
    var bar = h('div', {class:'v-scale-bar', role:'img',
      'aria-label': it.map(function(i){ return i.label + ' ' + val(i); }).join(', ')}, box);
    it.forEach(function(i, n){
      h('span', {class:'lv' + n, style:'width:' + Math.max(shares[n] * 100, .8).toFixed(1) + '%'}, bar);
    });
    /* one row per level, all bars on the same scale (the landscape = full track),
       so "how much of the whole" is read straight from bar length. The nested bar stays hidden. */
    bar.style.display = 'none';
    var ha = function(i, n){ return i.unit === '%' ? '± ' + fmt(Math.round(whole.value * shares[n] * 100) / 100) + ' ha' : val(i); };
    var rows = h('ul', {class:'v-scale-rows'}, box);
    it.forEach(function(i, n){
      var li = h('li', {class:'lvr' + n}, rows);
      /* number in the display font, unit in the body font: same pattern as every big number (400 ha) */
      var txt = ha(i, n), m2 = txt.match(/^(.*?)\s*(ha|%)$/), nb = h('b', {text:m2 ? m2[1] : txt}, li);
      if (m2) h('small', {text:m2[2]}, nb);
      h('span', {class:'v-scale-rname', text:i.label}, li);
      var tr = h('span', {class:'v-scale-track'}, li);
      h('i', {style:'width:' + Math.max(shares[n] * 100, 1.5).toFixed(1) + '%'}, tr);
      h('em', {text:Math.round(shares[n] * 100) + '%'}, li);
    });
    return {whole:whole, items:it, shares:shares};
  };

  /* forage: {items:[{photo, name, latin, text}]} -> plant list; a search appears once the list is long */
  V.forage = function(box, d){
    if (!d.items || !d.items.length) throw {empty:true};
    var items = d.items, ul;
    if (items.length > 8){
      var f = h('div', {class:'v-forage-search field-search'}, box);
      var id = 'forage-q-' + Math.random().toString(36).slice(2, 7);
      h('label', {for:id, class:'visually-hidden', text:'Cari tumbuhan pakan'}, f);
      f.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5.2"/><path d="M11 11l3.6 3.6"/></svg>');
      var q = h('input', {id:id, type:'search', placeholder:'Cari nama lokal atau latin', autocomplete:'off'}, f);
      q.addEventListener('input', function(){ draw(q.value.trim().toLowerCase()); });
    }
    var empty = h('p', {class:'v-note', hidden:'hidden', text:'Tidak ada tumbuhan yang cocok.'}, box);
    ul = h('ul', {class:'v-forage'}, box);
    function draw(term){
      ul.innerHTML = '';
      var shown = items.filter(function(it){ return !term || (lower(it.name) + ' ' + lower(it.latin)).indexOf(term) > -1; });
      empty.hidden = shown.length > 0;
      shown.forEach(function(it){
        var li = h('li', {}, ul);
        var ph = h('div', {class:'v-forage-photo'}, li);
        if (it.photo) h('img', {src:it.photo, alt:it.name, loading:'lazy', width:96, height:96}, ph);
        else icon('leaf', '', ph);
        var tx = h('div', {}, li);
        h('h4', {text:it.name}, tx);
        if (it.latin) h('p', {class:'v-forage-latin', text:it.latin}, tx);
        if (it.text) h('p', {text:it.text}, tx);
      });
    }
    draw('');
    return {total:items.length};
  };

  V.list = function(box, d){
    if (!d.items || !d.items.length) throw {empty:true};
    var ul = h('ul', {class:'v-list'}, box);
    d.items.forEach(function(it){
      var li = h('li', {}, ul);
      var ic = h('span', {class:'v-list-icon'}, li);
      if (ICONS[it.icon]) icon(it.icon, '', ic);
      var tx = h('div', {}, li);
      h('h4', {text:it.title}, tx);
      if (it.text) h('p', {text:it.text}, tx);
      /* DR-004: each point can lead to the article that explains it */
      if (it.href) h('a', {class:'v-list-more', href:it.href, html:(it.more || 'Baca artikel') + ' <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg><span class="visually-hidden">: ' + it.title + '</span>'}, tx);
    });
    return {total:d.items.length};
  };

  /* cards: {items:[{photo, icon, name, text}]} -> photo cards; no photo = icon placeholder */
  V.cards = function(box, d){
    if (!d.items || !d.items.length) throw {empty:true};
    var ul = h('ul', {class:'v-cards n' + d.items.length}, box);
    d.items.forEach(function(it){
      var li = h('li', {}, ul);
      var ph = h('div', {class:'v-cards-photo'}, li);
      if (it.photo) h('img', {src:it.photo, alt:it.alt || it.name, loading:'lazy', width:400, height:300}, ph);
      else { if (ICONS[it.icon]) icon(it.icon, '', ph); h('span', {class:'v-cards-ph', text:'Foto belum tersedia'}, ph); }
      var tx = h('div', {class:'v-cards-body'}, li);
      h('h4', {text:it.name}, tx);
      if (it.text) h('p', {text:it.text}, tx);
    });
    return {total:d.items.length};
  };

  /* ---------- headline formulas: written from the data, never typed by an admin ---------- */
  var HEADLINE = {
    status: function(t){
      var n = t.wild - t.idx;
      if (t.wild < 0) return 'Status: ' + lower(t.name);
      if (n <= 0) return 'Sudah ' + lower(t.name);
      return word(n) + ' langkah lagi, punah di alam liar';
    },
    stat: function(t){ return fmt(t.value) + ' ' + (t.unit || ''); },
    progress: function(t){   /* name the target, so "7%" has something to stand on */
      var s = Math.round(t.pct) + '% dari target ' + fmt(t.target) + ' ' + (t.unit || '') + ' tercapai';
      return t.pct >= 100 ? 'Target ' + fmt(t.target) + ' ' + (t.unit || '') + ' tercapai' : t.pct < 50 ? 'Baru ' + s : s; },
    cropbars: function(){return "";}, statrow: function(){ return ''; },
    columns: function(t){   /* same number as the % on the yellow bar, so headline and chart agree */
      var top = t.items.slice().sort(function(a, b){ return b.value - a.value; })[0];
      return top.label + ' terbanyak: ' + Math.round(top.value / t.total * 100) + '% dari semua ' + (t.unit || '');
    },
    composition: function(t, f){
      /* gender split: lead with the women's share (the number a reader looks for) */
      /* CMS field focus: the item the headline is about. wholeWord: what the total is called (default: the unit) */
      var d0 = f.data || {}, fo = d0.focus && t.items.filter(function(i){ return i.label === d0.focus; })[0];
      if (fo) return Math.round(fo.value / t.total * 100) + '% ' + (d0.wholeWord || t.unit || '') + ' adalah ' + lower(fo.label);
      var top = t.items.slice().sort(function(a, b){ return b.value - a.value; })[0];
      var p = top.value / t.total;
      if (t.whole) return approx(top.value / t.whole.value) + ' ' + t.whole.label + ' adalah ' + lower(top.label);
      if (Math.abs(p - 1 / t.items.length) < .02) return 'Jumlahnya hampir seimbang';
      return approx(p) + ' ' + (t.unit || '') + ' adalah ' + lower(top.label);
    },
    trend: function(t, f){
      /* "bertambah", not "baru": the chart shows a net change, not births */
      if (t.diff > 0) return 'Bertambah ' + fmt(t.diff) + ' ' + (t.unit || '') + ' dalam ' + t.span + ' tahun';
      /* "Tren perubahan tutupan lahan" -> subject "tutupan lahan" */
      var subj = String(f.label).replace(/^tren\s+(perubahan\s+)?/i, '');
      if (t.diff < 0) return subj + ' berkurang ' + Math.abs(t.pct) + '% dalam ' + t.span + ' tahun';
      return 'Stabil di ' + fmt(t.last) + ' ' + (t.unit || '') + ' sejak ' + t.from;
    },
    donut: function(t, f){
      if (f.data && f.data.share && !f.data.goal) return t.top.label + ' menempati ' + t.pct + '% ' + (f.data.wholeWord || t.unit || '');
      var it = t.items;
      if (t.goal){
        var last = it[it.length - 1], prev = it[it.length - 2];
        if ((last.value || 0) > 0) return fmt(last.value) + ' dari ' + fmt(t.total) + ' ' + (t.unit || '') + ' sudah ' + lower(last.label);
        var s = 'Belum ada ' + (t.unit || '') + ' yang ' + lower(last.label);
        return prev && prev.value ? s + ', ' + fmt(prev.value) + ' ' + (t.unit || '') + ' sedang ' + lower(prev.label) : s;
      }
      var top = it.slice().sort(function(a, b){ return b.value - a.value; })[0];
      return approx(top.value / t.total) + ' ' + (t.unit || '') + ' ' + lower(top.label);
    },
    scale: function(t){
      /* share of the whole in tenths: 0.85 -> "hampir 9 dari 10 hektar ..." */
      if (t.items.length < 2) return fmt(t.whole.value) + ' ' + (t.whole.unit || '') + ' ' + t.whole.label;
      var p = t.shares[1], n = Math.round(p * 10), q = n / 10;
      var pre = p < q - .005 ? 'hampir ' : p > q + .005 ? 'lebih dari ' : '';
      var unit = t.whole.unit === 'ha' ? 'hektar' : 'bagian';
      return pre + n + ' dari 10 ' + unit + ' ' + t.whole.label + ' adalah ' + lower(t.items[1].label);
    },
    forage: function(t){ return t.total + ' jenis tumbuhan pakan gajah'; },
    list: function(t, f){ return t.total + ' ' + lower(f.label); },
    cards: function(t, f){ return t.total + ' ' + lower(f.label); }
  };

  /* ---------- title slots: an editor's own sentence, numbers still read from the data ----------
     {nilai} {satuan} {persen} {target} {total} {label} {selisih} {tahun} {dari} {sampai} {keseluruhan} */
  function slots(t, f){
    var d = f.data || {}, s = {satuan:t.unit || d.unit || ''};
    if (t.total != null) s.total = fmt(t.total);
    if (t.value != null) s.nilai = fmt(t.value);
    if (t.target != null) s.target = fmt(t.target);
    if (t.pct != null) s.persen = Math.round(Math.abs(t.pct));
    if (t.last != null){ s.nilai = fmt(t.last); s.selisih = fmt(Math.abs(t.diff)); s.tahun = t.span; s.dari = t.from; s.sampai = t.to; }
    if (t.items && t.items.length){
      var top = t.top || t.items.slice().sort(function(a, b){ return b.value - a.value; })[0];
      if (d.focus) top = t.items.filter(function(i){ return i.label === d.focus; })[0] || top;
      s.label = lower(top.label);
      if (!t.shares && t.total && t.pct == null) s.persen = Math.round(top.value / t.total * 100);
      if (s.nilai == null) s.nilai = fmt(top.value);
    }
    if (t.shares){ var n = t.shares.length - 1; s.persen = Math.round(t.shares[n] * 100); s.total = fmt(t.whole.value); s.satuan = t.whole.unit || ''; s.label = lower(t.items[n].label); }
    s.keseluruhan = d.wholeWord || s.satuan;
    return s;
  }
  function fill(tpl, s){
    var miss = false;
    var out = tpl.replace(/\{(\w+)\}/g, function(m, k){ if (s[k] == null || s[k] === '') { miss = true; return m; } return s[k]; });
    return miss ? null : out;   /* an unknown slot falls back to the formula instead of showing braces */
  }

  /* ---------- motion, direction B (docs/prinsip-desain-data.md): tiered by meaning ----------
     P1 status (fill to CR, then CR breathes 3x), trend (the line draws, points pop as it passes, value last),
     progress/scale/columns grow in order, P3 composition/split grow together. Stats, lists: still.
     Trigger: the chart (not the card) crosses 85% of the viewport. Cards entering together queue left to right, 200 ms apart. */
  var GROW = '.v-comp-track span,.v-prog-fill,.v-split-track i,.v-scale-track i,.v-cols-bar';
  var STILL = {statrow:1, list:1, cards:1, forage:1, donut:1};   /* donut keeps its own draw */
  var queueAt = 0;
  function reveal(art, type){
    if (STILL[type] || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var vis = art.querySelector('.f-visual') || art;
    art.classList.add('f-anim', 'm-' + type);
    var io = new IntersectionObserver(function(es){
      es = es.filter(function(e){ return e.isIntersecting; });
      if (!es.length) return;
      io.disconnect();
      var now = performance.now(), start = Math.max(now, queueAt);
      queueAt = start + 200;                          /* the next card that enters with this one waits 200 ms */
      setTimeout(function(){ play(art, type); }, start - now);
    }, {rootMargin:'0px 0px -15% 0px'});
    io.observe(vis);
  }
  function play(art, type){
    var together = type === 'composition' || type === 'stat';             /* P3: quiet, no stagger */
    art.querySelectorAll(GROW).forEach(function(el, i){ el.style.transitionDelay = (together ? 0 : Math.min(i, 10) * 90) + 'ms'; });
    if (type === 'trend'){
      var DUR = 1800;
      art.querySelectorAll('.v-pt').forEach(function(c){ c.style.transitionDelay = Math.round(c.dataset.f * DUR) + 'ms'; });
    }
    if (type === 'status'){
      /* all steps show first, then the red tag slides in from the first step and stops at the species' category */
      /* steps appear one by one (the plain CR included), then the red tag slides in from the first step */
      var plain = art.querySelectorAll('.v-status-step:not(.on)'), first = plain[0], cur = art.querySelector('.v-status-step.on');
      plain.forEach(function(li, i){ li.style.transitionDelay = i * 90 + 'ms'; });
      var slide = plain.length * 90 + 250;
      art.style.setProperty('--breathe', (slide + 3300) + 'ms');
      if (first && cur){
        /* jump to the start without a transition (else it eases there and straight back), then let it slide */
        cur.style.transition = 'none';
        cur.style.setProperty('--from', (first.getBoundingClientRect().left - cur.getBoundingClientRect().left) + 'px');
        void getComputedStyle(cur).transform;
        cur.style.transition = '';
        cur.style.transitionDelay = slide + 'ms, ' + slide + 'ms';
      }
    }
    requestAnimationFrame(function(){ art.classList.add('f-in'); });
  }

  /* ---------- card ---------- */
  function card(fact, ctx){
    /* flat: no white panel, for lists and photo cards that sit straight on the page */
    var art = h('article', {class:'f-card f-' + fact.type + ' size-' + (fact.size || 12) + (fact.flat ? ' f-flat' : ''), style:'grid-column:span ' + (fact.size || 12)});
    var head = h('header', {class:'f-head'}, art);
    if (fact.label) h('p', {class:'f-label', text:fact.label}, head);
    var hl = h('h3', {class:'f-headline'}, head);
    var vis = h('div', {class:'f-visual'}, art);
    var ctxEl = fact.context ? h('p', {class:'f-context', text:fact.context}, art) : null;
    if (fact.link && fact.link.href){
      h('a', {class:'text-link f-link', href:fact.link.href, target:'_blank', rel:'noopener',
        html: fact.link.text + ' <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2h6v6M10 2 2 10"/></svg><span class="visually-hidden">(membuka tab baru)</span>'}, art);
    }
    if (fact.source || fact.year){
      h('p', {class:'f-source', text:'Sumber: ' + [fact.source, fact.year].filter(Boolean).join(', ')}, art);
    }
    ctx.mount(art);
    reveal(art, fact.type);
    if (fact.access === 'donor' && !ctx.donor){
      hl.textContent = fact.label || '';
      vis.innerHTML = '<div class="f-state f-locked"><span class="lock-badge">' + LOCK + 'Khusus donatur</span><p>Data ini hanya dibuka untuk donatur.</p></div>';
      return art;
    }
    try {
      var info = V[fact.type](vis, fact.data || {}, ctx) || {};
      var text = String(HEADLINE[fact.type](info, fact) || '').replace(/\s+/g, ' ').trim();
      hl.textContent = text.charAt(0).toUpperCase() + text.slice(1);
      /* CMS title wins over the formula (DR-003). With {slots} the numbers stay live; without, it is fixed text */
      if (fact.title){ var own = /\{\w+\}/.test(fact.title) ? fill(fact.title, slots(info, fact)) : fact.title;
        if (own) hl.textContent = own.charAt(0).toUpperCase() + own.slice(1); }
      /* a stat's big number is its headline; other cards can opt out with headline:false */
      if (fact.headline === false || fact.type === 'stat') hl.remove();
      if (!head.children.length) head.remove();   /* no label and no headline: drop the empty header and its gap */
    } catch (e){
      vis.innerHTML = '';
      hl.textContent = fact.label || '';
      var lab = head.querySelector('.f-label'); if (lab) lab.remove();
      if (ctxEl) ctxEl.remove();
      var empty = e && e.empty;
      vis.innerHTML = '<div class="f-state' + (empty ? '' : ' f-error') + '"><p class="f-state-title">' +
        (empty ? 'Data belum tersedia' : 'Data tidak bisa ditampilkan') + '</p><p>' +
        (empty ? (fact.emptyText || 'Data ini belum diisi.') : 'Periksa isian data ini di CMS.') + '</p></div>';
      if (!empty && window.console) console.warn('Fakta gagal dirender:', fact, e);
    }
    return art;
  }
  var LOCK = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 0a3.5 3.5 0 0 0-3.5 3.5V6H1.5A1.5 1.5 0 0 0 0 7.5v5A1.5 1.5 0 0 0 1.5 14h9a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 10.5 6H9.5V3.5A3.5 3.5 0 0 0 6 0zm-2 3.5a2 2 0 1 1 4 0V6H4z"/></svg>';

  /* Render a list of facts into a grid. Options: {color, tones, donor} */
  function render(grid, facts, opt){
    grid.innerHTML = '';
    if (!facts || !facts.length){
      grid.innerHTML = '<div class="f-state" style="grid-column:span 12"><p class="f-state-title">Belum ada data</p><p>Bagian ini belum diisi.</p></div>';
      return;
    }
    var ctx = {color:opt.color, tones:opt.tones || {}, donor:!!opt.donor, mount:function(el){ grid.appendChild(el); }};
    facts.forEach(function(f){ card(f, ctx); });
  }
  function loading(grid){ grid.innerHTML = '<div class="f-state f-loading" style="grid-column:span 12" aria-busy="true"><p class="f-state-title">Memuat data…</p></div>'; }

  /* page copy from the CMS: section questions (by heading id) and the story card. Empty = keep the HTML fallback. */
  function page(cfg){
    cfg = cfg || {};
    Object.keys(cfg.sections || {}).forEach(function(id){ var el = document.getElementById(id); if (el && cfg.sections[id]) el.textContent = cfg.sections[id]; });
    var st = cfg.story || {}, card = document.querySelector('.t-stories');
    if (card){
      if (st.title) card.querySelector('.t-stories-title').textContent = st.title;
      if (st.text) card.querySelector('.t-stories-text').textContent = st.text;
      if (st.href) card.setAttribute('href', st.href);
    }
  }
  window.PECI = window.PECI || {};
  window.PECI.facts = {render:render, loading:loading, ramp:ramp, page:page};
})();
