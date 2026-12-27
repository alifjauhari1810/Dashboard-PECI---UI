/* PECI shared behaviour: header dropdowns and mobile menu */
(function(){
  var header = document.querySelector('.site-header');
  var items = document.querySelectorAll('.nav-item');
  var mobile = window.matchMedia('(max-width:1100px)');

  function closeAll(except){
    items.forEach(function(it){
      if(it === except) return;
      it.classList.remove('open');
      var b = it.querySelector('button.nav-link'); if(b) b.setAttribute('aria-expanded','false');
    });
  }
  items.forEach(function(it){
    var btn = it.querySelector('button.nav-link');
    if(!btn) return;
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var open = !it.classList.contains('open') || (Date.now() - (it.openedAt || 0) < 600);
      clearTimeout(tOpen); clearTimeout(tClose);
      closeAll(it);
      it.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    /* Hover intent: a menu opens only when the pointer rests on it (150ms), not when it just passes over on the way
       to another link; it stays open for 300ms after the pointer leaves, so a slightly off diagonal move to the
       dropdown does not close it. Moving to a neighbour menu while one is open switches at once. */
    var tOpen, tClose;
    function show(){ closeAll(it); it.classList.add('open'); btn.setAttribute('aria-expanded','true'); it.openedAt = Date.now(); }
    it.addEventListener('mouseenter', function(){
      if(mobile.matches) return;
      clearTimeout(tClose);
      var other = document.querySelector('.nav-item.open');
      if (other && other !== it) show(); else tOpen = setTimeout(show, 150);
    });
    it.addEventListener('mouseleave', function(){
      if(mobile.matches) return;
      clearTimeout(tOpen);
      tClose = setTimeout(function(){ it.classList.remove('open'); btn.setAttribute('aria-expanded','false'); }, 300);
    });
  });
  document.addEventListener('click', function(){ if(!mobile.matches) closeAll(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeAll(); });

  var toggle = document.querySelector('.menu-toggle');
  toggle.addEventListener('click', function(){
    var open = !header.classList.contains('menu-open');
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  document.querySelectorAll('.main-nav a').forEach(function(a){
    a.addEventListener('click', function(){
      header.classList.remove('menu-open'); toggle.setAttribute('aria-expanded','false'); document.body.style.overflow=''; closeAll();
    });
  });


  /* The header logo hangs below the black bar. When the footer (with its own logo) scrolls up under it,
     hide the header logo so the two don't stack. */
  var footer = document.querySelector('footer');
  var logo = header && header.querySelector('.logo-box');
  if (footer && logo){
    var ticking = false;
    function check(){
      ticking = false;
      var under = footer.getBoundingClientRect().top < logo.getBoundingClientRect().bottom + 24;
      header.classList.toggle('logo-off', under);
    }
    window.addEventListener('scroll', function(){ if (!ticking){ ticking = true; requestAnimationFrame(check); } }, {passive:true});
    window.addEventListener('resize', check);
    check();
  }

  /* Footer wordmark: each letter rises out of its line, left to right, when the footer comes into view.
     It plays again each time the reader comes back down. Still for reduced motion. */
  var mark = document.querySelector('.brand-wordmark');
  if (mark && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var n = 0;
    mark.innerHTML = mark.innerHTML.split(/<br\s*\/?>/i).map(function(line, li){
      return '<span class="wm-line">' + line.trim().split(' ').map(function(word){
        return '<span class="wm-word">' + word.split('').map(function(ch){
          return '<span class="wm-ch" style="--d:' + (li * 120 + (n++) * 16) + 'ms">' + ch + '</span>';
        }).join('') + '</span>';
      }).join(' ') + '</span>';
    }).join('');
    mark.classList.add('wm-ready');
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting && e.intersectionRatio >= .35) mark.classList.add('wm-in');
        else if (!e.isIntersecting) mark.classList.remove('wm-in');
      });
    }, {threshold:[0, .35]}).observe(mark);
  }

  /* Language dropdown (IND / ENG). The choice is saved and the page reloads: i18n.js translates the fixed copy, cms.js uses the dashboard English text. */
  var LANG_KEY = 'peci-lang';
  var langItem = document.querySelector('.lang-item');
  if (langItem){
    var langBtn = langItem.querySelector('.lang-switch');
    var NAMES = {id:'Bahasa Indonesia', en:'English'}, CODES = {id:'IND', en:'ENG'};
    function setLang(l, announce){
      try { localStorage.setItem(LANG_KEY, l); } catch (e){}
      langBtn.querySelector('.lang-code').textContent = CODES[l];
      langBtn.setAttribute('aria-label', (l==='en' ? 'Select language, current language ' : 'Pilih bahasa, sekarang ') + NAMES[l]);
      langItem.querySelectorAll('[data-lang]').forEach(function(a){
        var on = a.dataset.lang === l;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (announce && l !== (window.PECI_LANG || 'id')) location.reload();   /* i18n.js and cms.js pick the language at load */
    }
    langItem.querySelectorAll('[data-lang]').forEach(function(a){
      a.addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        if(a.dataset.lang!==(window.PECI_LANG||'id'))window.PECI.track?.('language_change');
        setLang(a.dataset.lang, true);
        closeAll(); langBtn.focus();
      });
    });
    var saved = 'id';
    try { saved = localStorage.getItem(LANG_KEY) || 'id'; } catch (e){}
    if (saved === 'en' && new URLSearchParams(location.search).get('preview') !== 'admin') setLang(saved, false);
  }
  function toast(text){
    var t = document.querySelector('.site-toast');
    if (!t){ t = document.createElement('div'); t.className = 'site-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = text;
    t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('on'); }, 4000);
  }
  window.PECI = window.PECI || {};
  window.PECI.toast = toast;   /* used by auth.js for the sign-in confirmation */
})();

/* Tautan kebijakan yang belum memiliki tujuan resmi. */
document.addEventListener('click', function(event){
  const link = event.target.closest('.footer-legal a[href="#"]:not(.back-to-top), .ck-bar-text a[href="#"], .ct-note a[href="#"]');
  if (!link) return;
  event.preventDefault();
  const key = link.closest('.ck-bar-text') ? 'cookies' : link.closest('.ct-note') ? 'privacy' : null;
  const target = key && window.PECI_CMS?.read('nav-v1')?.footer?.legal?.find(item=>item.key===key)?.url;
  if (target && /^(https:\/\/\S+|[a-z0-9-]+\.html(#[\w-]+)?)$/.test(target)){
    location.assign(target);
    return;
  }
  const en = window.PECI_LANG === 'en';
  const box = document.createElement('dialog');
  box.style.cssText='border:0;border-radius:12px;padding:28px;max-width:min(410px,90vw);margin:auto';
  const title = document.createElement('h2'), body = document.createElement('p'), close = document.createElement('button');
  title.textContent = link.textContent.trim();
  box.setAttribute('aria-label',title.textContent);
  body.style.margin = '16px 0';
  body.textContent = en ? 'This content will be available once provided by WWF.' : 'Konten ini akan tersedia setelah disediakan WWF.';
  close.className = 'btn btn-primary';
  close.textContent = en ? 'Close' : 'Tutup';
  close.onclick = ()=>box.close();
  box.onclose = ()=>box.remove();
  box.append(title,body,close);
  document.body.append(box);
  box.showModal();
});
