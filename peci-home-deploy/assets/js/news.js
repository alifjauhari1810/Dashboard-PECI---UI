/* PECI Berita & Artikel: hero slideshow, tabs (jenis), topic + label + year + search filters, load more.
   All filters live in the URL hash (e.g. berita.html#jenis=berita&topik=community&label=pelatihan)
   so a filtered list can be shared, and a topic page can link straight to its own stories. */
(function(){
  var DATA = (window.NEWS || []).slice().sort(function(a, b){ return a.date < b.date ? 1 : -1; });
  var TOPICS = window.NEWS_TOPICS || [], LABELS = window.NEWS_LABELS || {};
  var PAGE = 9;
  var MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  var KIND_WORD = { '': 'cerita', berita: 'berita', artikel: 'artikel' };

  var state = { kind: '', topic: '', label: '', year: '', q: '' }, shown = PAGE;

  var $ = function(id){ return document.getElementById(id); };
  var tabs = document.querySelectorAll('.t-tab'), panel = $('results');
  var elTopics = $('topics'), elLabels = $('labels'), elLabelsRow = $('labels-row'), elLabelsTitle = $('labels-title');
  var elYear = $('year'), elQ = $('q'), elCount = $('count'), elClear = $('clear');
  var elGrid = $('grid'), elMoreWrap = $('more-wrap'), elMore = $('more'), elMoreText = $('more-text');

  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function topicName(id){ for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i].name; return id; }
  function labelName(t, id){ var l = (LABELS[t] || []).filter(function(x){ return x.id === id; })[0]; return l ? l.name : ''; }
  function fmtDate(iso){ var p = iso.split('-'); return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
  function norm(s){ return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function mark(text){
    var safe = esc(text); if (!state.q) return safe;
    var q = esc(state.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp('(' + q + ')', 'ig'), '<mark>$1</mark>');
  }

  /* match everything in state except the keys named in skip */
  function match(item, skip){
    skip = skip || {};
    if (!skip.kind && state.kind && item.kind !== state.kind) return false;
    if (!skip.topic && state.topic && item.topic !== state.topic) return false;
    if (!skip.label && state.label && item.label !== state.label) return false;
    if (!skip.year && state.year && item.date.slice(0, 4) !== state.year) return false;
    if (state.q){
      var hay = norm(item.title + ' ' + item.excerpt + ' ' + topicName(item.topic) + ' ' + labelName(item.topic, item.label));
      if (hay.indexOf(norm(state.q)) < 0) return false;
    }
    return true;
  }
  function countWhere(skip, extra){ return DATA.filter(function(d){ return match(d, skip) && (!extra || extra(d)); }).length; }
  function filtered(){ return !!(state.topic || state.label || state.year || state.q); }

  /* ---------- URL hash ---------- */
  function readHash(){
    var p = new URLSearchParams(location.hash.slice(1));
    var kind = p.get('jenis') || '', topic = p.get('topik') || '', label = p.get('label') || '', year = p.get('tahun') || '';
    state.kind = (kind === 'berita' || kind === 'artikel') ? kind : '';
    state.topic = LABELS[topic] ? topic : '';
    state.label = state.topic && labelName(state.topic, label) ? label : '';
    state.year = /^\d{4}$/.test(year) ? year : '';
    state.q = p.get('q') || '';
  }
  function writeHash(){
    var p = new URLSearchParams();
    if (state.kind) p.set('jenis', state.kind);
    if (state.topic) p.set('topik', state.topic);
    if (state.label) p.set('label', state.label);
    if (state.year) p.set('tahun', state.year);
    if (state.q) p.set('q', state.q);
    var h = p.toString();
    history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
  }

  /* ---------- Controls ---------- */
  function chip(attrs, cls, inner, pressed, disabled){
    return '<button type="button" class="chip ' + cls + '" ' + attrs + ' aria-pressed="' + pressed + '"' + (disabled ? ' disabled' : '') + '>' + inner + '</button>';
  }
  function renderControls(){
    tabs.forEach(function(t){
      var on = t.dataset.kind === state.kind;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) panel.setAttribute('aria-labelledby', t.id);
      var n = t.querySelector('.n-tab-n');
      if (n) n.textContent = countWhere({ kind: true }, function(d){ return d.kind === t.dataset.kind; });
    });

    var html = chip('data-topic=""', '', 'Semua topik', !state.topic, false);
    TOPICS.forEach(function(t){
      var n = countWhere({ topic: true, label: true }, function(d){ return d.topic === t.id; });
      var on = state.topic === t.id;
      html += chip('data-topic="' + t.id + '"', 't-' + t.id, '<span class="rule"></span>' + esc(t.name) + '<span class="n">' + n + '</span>', on, !n && !on);
    });
    elTopics.innerHTML = html;

    var labels = state.topic ? (LABELS[state.topic] || []) : [];
    elLabelsRow.hidden = !labels.length;
    elLabelsRow.className = 'n-bar-row n-labels t-' + state.topic;
    if (labels.length){
      elLabelsTitle.textContent = 'Label ' + topicName(state.topic);
      var lh = chip('data-label=""', '', 'Semua label', !state.label, false);
      labels.forEach(function(l){
        var n = countWhere({ label: true }, function(d){ return d.label === l.id; });
        var on = state.label === l.id;
        lh += chip('data-label="' + l.id + '"', '', esc(l.name) + '<span class="n">' + n + '</span>', on, !n && !on);
      });
      elLabels.innerHTML = lh;
    }

    elYear.value = state.year;
    if (elQ.value !== state.q) elQ.value = state.q;
    elClear.hidden = !filtered();
  }

  /* ---------- Results ---------- */
  /* inside the Berita or Artikel tab every card is that kind, so the word would only repeat the tab */
  function foot(d){
    return '<div class="n-foot">' + (state.kind ? '' : '<span class="kind">' + (d.kind === 'berita' ? 'Berita' : 'Artikel') + '</span>') +
      '<time datetime="' + d.date + '">' + fmtDate(d.date) + '</time></div>';
  }
  function metaLine(d){
    return '<span class="n-meta-line"><span class="rule"></span><span class="topic">' + esc(topicName(d.topic)) + '</span>' +
      (d.label ? '<span class="label">' + esc(labelName(d.topic, d.label)) + '</span>' : '') + '</span>';
  }
  /* every story opens the one detail page, which reads the story from the same data */
  function href(d){ return 'baca.html?id=' + encodeURIComponent(d.slug); }
  function img(d, eager){
    return '<img src="' + d.img + '" alt="' + esc(d.alt || '') + '"' + (d.pos ? ' style="object-position:' + d.pos + '"' : '') +
      ' width="800" height="600"' + (eager ? '' : ' loading="lazy"') + '>';
  }

  function render(){
    renderControls();
    var list = DATA.filter(function(d){ return match(d); });

    var total = list.length;
    var s = total + ' ' + KIND_WORD[state.kind];
    if (state.topic) s += ' ' + topicName(state.topic);
    if (state.label) s += ' berlabel ' + labelName(state.topic, state.label);
    if (state.year) s += ' tahun ' + state.year;
    if (state.q) s += ' yang memuat \u201C' + state.q + '\u201D';
    elCount.textContent = s;

    if (!list.length){
      var none = !DATA.length;
      elGrid.innerHTML = '<li class="c-empty"><p class="c-empty-title">' + (none ? 'Belum ada cerita' : 'Belum ada cerita yang cocok') + '</p>' +
        '<p class="c-empty-text">' + (none ? 'Berita dan artikel akan tampil di sini setelah diterbitkan.' : 'Coba kata kunci lain, pilih tahun lain, atau hapus filter.') + '</p>' +
        (none ? '' : '<button type="button" class="btn btn-outline" data-clear>HAPUS FILTER</button>') + '</li>';
      elMoreWrap.hidden = true;
      return;
    }

    var page = list.slice(0, shown);
    elGrid.innerHTML = page.map(function(d){
      return '<li><article class="n-card t-' + d.topic + '">' +
        '<a class="photo" href="' + href(d) + '" tabindex="-1" aria-hidden="true">' + img(d) + '</a>' +
        metaLine(d) +
        '<a href="' + href(d) + '"><h3>' + mark(d.title) + '</h3></a>' +
        '<p>' + mark(d.excerpt) + '</p>' + foot(d) +
        '</article></li>';
    }).join('');

    var left = list.length - page.length;
    elMoreWrap.hidden = left <= 0;
    if (left > 0){
      elMoreText.textContent = 'Menampilkan ' + page.length + ' dari ' + total + ' ' + KIND_WORD[state.kind];
      elMore.textContent = 'MUAT ' + Math.min(PAGE, left) + ' ' + KIND_WORD[state.kind].toUpperCase() + ' LAGI';
    }
  }

  /* after a filter change, bring the top of the results back under the sticky bar */
  function toResults(){
    var bar = document.querySelector('.n-bar');
    var y = document.querySelector('.n-meta').getBoundingClientRect().top + window.scrollY
      - bar.getBoundingClientRect().height - document.querySelector('.t-tabs').offsetHeight - parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10);
    if (window.scrollY > y) window.scrollTo({ top: y });
  }
  function update(patch, keepScroll){
    for (var k in patch) state[k] = patch[k];
    shown = PAGE;
    writeHash(); render();
    if (!keepScroll) toResults();
  }

  /* ---------- Events ---------- */
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(e){ e.preventDefault(); update({ kind: t.dataset.kind }); });
    t.addEventListener('keydown', function(e){
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus(); update({ kind: n.dataset.kind });
    });
  });
  elTopics.addEventListener('click', function(e){
    var b = e.target.closest('[data-topic]'); if (!b || b.disabled) return;
    var t = b.dataset.topic;
    update({ topic: t === state.topic ? '' : t, label: '' });
    var again = elTopics.querySelector('[data-topic="' + (state.topic) + '"]'); if (again) again.focus();
  });
  elLabels.addEventListener('click', function(e){
    var b = e.target.closest('[data-label]'); if (!b || b.disabled) return;
    var l = b.dataset.label;
    update({ label: l === state.label ? '' : l });
    var again = elLabels.querySelector('[data-label="' + state.label + '"]'); if (again) again.focus();
  });
  elYear.addEventListener('change', function(){ update({ year: elYear.value }); });
  var timer;
  elQ.addEventListener('input', function(){
    clearTimeout(timer);
    timer = setTimeout(function(){ update({ q: elQ.value.trim() }, true); }, 160);
  });
  function clearAll(){ update({ topic: '', label: '', year: '', q: '' }); }
  elClear.addEventListener('click', clearAll);
  elGrid.addEventListener('click', function(e){
    if (e.target.closest('[data-clear]')) { clearAll(); elQ.focus(); return; }
  });
  elMore.addEventListener('click', function(){
    var before = elGrid.children.length;
    shown += PAGE; render();
    var first = elGrid.children[before]; if (first){ var l = first.querySelector('h3'); if (l) l.parentNode.focus(); }
  });
  if (window.PECI && PECI.topic && PECI.topic.hero) PECI.topic.hero();
  window.addEventListener('hashchange', function(){ readHash(); shown = PAGE; render(); });

  /* ---------- Init ---------- */
  var years = DATA.map(function(d){ return d.date.slice(0, 4); }).filter(function(y, i, a){ return a.indexOf(y) === i; });
  elYear.innerHTML = '<option value="">Semua tahun</option>' + years.map(function(y){ return '<option value="' + y + '">' + y + '</option>'; }).join('');
  readHash(); render();
})();
