/* Shared behaviour for every topic page: tabs, hero slideshow, chart redraw on resize.
   A page calls PECI.topic.init({renderers:{tabId:fn}, redraw:[tabId], onShow, afterTabClick}). */
(function(){
  function init(opt){
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.t-tab'));
    var renderers = opt.renderers || {};
    var first = tabs[0].getAttribute('aria-controls');
    var rendered = {};

    function show(hash, focus){
      var parts = String(hash || '').split('/'), id = parts[0];
      if (!renderers[id]) id = first;
      tabs.forEach(function(t){
        var on = t.getAttribute('aria-controls') === id;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        if (on && focus) t.focus();
      });
      if (!rendered[id]){ renderers[id](); rendered[id] = true; }
      if (opt.onShow) opt.onShow(id, parts);
    }
    function activeId(){
      var a = tabs.filter(function(t){ return t.getAttribute('aria-selected') === 'true'; })[0];
      return a.getAttribute('aria-controls');
    }

    tabs.forEach(function(t, i){
      t.addEventListener('click', function(ev){
        ev.preventDefault();
        var id = t.getAttribute('aria-controls');
        history.replaceState(null, '', '#' + id);
        show(id);
        var bar = document.querySelector('.t-tabs');
        var top = document.getElementById(id).getBoundingClientRect().top + window.scrollY - 74 - bar.offsetHeight;
        if (window.scrollY > top) window.scrollTo({top:top});
        if (opt.afterTabClick) opt.afterTabClick(id);
      });
      t.addEventListener('keydown', function(ev){
        var n = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        ev.preventDefault();
        var next = tabs[(i + n + tabs.length) % tabs.length];
        history.replaceState(null, '', next.getAttribute('href'));
        show(next.getAttribute('aria-controls'), true);
      });
    });

    /* Links inside the page that open another tab, the same way the tab bar does */
    document.querySelectorAll('[data-go-tab]').forEach(function(a){
      a.addEventListener('click', function(ev){
        var t = tabs.filter(function(x){ return x.getAttribute('aria-controls') === a.dataset.goTab; })[0];
        if (!t) return;
        ev.preventDefault(); t.click(); t.focus({preventScroll:true});
      });
    });

    window.addEventListener('hashchange', function(){ show(location.hash.slice(1)); });
    show(location.hash.slice(1));

    /* Line charts are drawn to their box width: redraw when the width changes */
    var rt;
    window.addEventListener('resize', function(){
      clearTimeout(rt);
      rt = setTimeout(function(){
        var id = activeId();
        if ((opt.redraw || []).indexOf(id) > -1) renderers[id]();
      }, 150);
    });

    initHero();
    return {show:show, tabs:tabs, activeId:activeId};
  }

  function initHero(){
    var hero = document.querySelector('.t-hero');
    var slides = document.querySelectorAll('.t-hero .slide');
    var dashes = document.querySelectorAll('.slide-ctrl .dash');
    var pauseBtn = document.querySelector('.slide-ctrl .pause');
    if (!hero || !pauseBtn || slides.length < 2) return;
    var cur = 0;
    function go(n){
      cur = (n + slides.length) % slides.length;
      slides.forEach(function(s, i){ s.classList.toggle('on', i === cur); });
      dashes.forEach(function(d, i){ d.setAttribute('aria-current', String(i === cur)); });
    }
    function setPaused(p){
      hero.classList.toggle('paused', p);
      pauseBtn.setAttribute('aria-pressed', String(p));
      pauseBtn.setAttribute('aria-label', p ? 'Putar pergantian foto' : 'Jeda pergantian foto');
      pauseBtn.querySelector('.i-pause').style.display = p ? 'none' : '';
      pauseBtn.querySelector('.i-play').style.display = p ? '' : 'none';
    }
    dashes.forEach(function(d, i){
      d.addEventListener('click', function(){ go(i); });
      var fill = d.querySelector('i');
      if (fill) fill.addEventListener('animationend', function(){ if (i === cur) go(cur + 1); });
    });
    pauseBtn.addEventListener('click', function(){ setPaused(!hero.classList.contains('paused')); });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
  }

  window.PECI = window.PECI || {};
  /* hero is exported on its own for pages that have the topic hero but no topic tabs (Berita & Artikel) */
  window.PECI.topic = {init:init, hero:initHero};
})();
