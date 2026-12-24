/* PECI CMS bridge: the website reads what the Admin Dashboard publishes.
   PROTOTYPE: the dashboard (admin/) saves to localStorage on the same origin, so this script reads those keys.
   In production these become API calls; the mapping below stays the same.
   Rules:
   - Only status "published" is shown. A published item with unpublished edits (pending) shows its live copy (item.pub, see admin/live.js).
   - The website is Indonesian only for now, so the ID text is used.
   - No dashboard data yet (dashboard never opened) = the page keeps its built-in sample content.
   Loaded at the end of <body>, before site.js and the page scripts: data globals (NEWS, GALLERY, ...) are pinned with a getter, so
   the sample data files that load later cannot overwrite them, and DOM patches run at once, before the page scripts bind. */
window.PECI_CMS = (function(){
  'use strict';
  function read(k){ try { return JSON.parse(localStorage.getItem('peci-admin-' + k)); } catch (e){ return null; } }
  function live(it){ if (!it || it.status !== 'published') return null; return it.pending && it.pub ? it.pub : it; }
  var EN = window.PECI_LANG === 'en';   /* set by i18n.js from the IND / ENG menu */
  function L(o){ return o == null ? '' : typeof o === 'string' ? o : ((EN && o.en) || o.id || ''); }
  function asset(p){ return typeof p === 'string' ? p.replace(/^\.\.\//, '') : p; }
  function pos(p){ return p && p !== '50% 50%' ? p : ''; }
  function ready(fn){ if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }
  function pin(name, val){ Object.defineProperty(window, name, {configurable:true, get:function(){ return val; }, set:function(){}}); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]; }); }
  /* facts.js hook: data modules adjust a card list before it is drawn (before), Topik patches texts after (after, page) */
  var hooks = {before:[], after:[], page:[]}, P = window.PECI = window.PECI || {}, facts;
  Object.defineProperty(P, 'facts', {configurable:true, get:function(){ return facts; }, set:function(f){
    var r = f.render, pg = f.page;
    f.render = function(grid, list){
      if (Array.isArray(list)) hooks.before.forEach(function(fn){ try { fn(list, grid); } catch (e){} });
      var out = r.apply(this, arguments);
      if (grid) hooks.after.forEach(function(fn){ try { fn(grid); } catch (e){} });
      return out; };
    f.page = function(){ var out = pg.apply(this, arguments); hooks.page.forEach(function(fn){ try { fn(); } catch (e){} }); return out; };
    facts = f; }});
  var api = {adminPreview:/[?&]preview=admin/.test(location.search), facts:hooks, pin:pin, read:read, live:live, L:L, asset:asset, ready:ready, esc:esc};

  /* ---------- taxonomy: topics + labels (Master data / Berita categories) ---------- */
  var tax = read('taxonomy-v1');
  if (tax && tax.cats){
    pin('NEWS_TOPICS', tax.cats.map(function(c){ return {id:c.id, name:L(c.name)}; }));
    var lab = {}; tax.cats.forEach(function(c){ lab[c.id] = (c.labels || []).map(function(l){ return {id:l.id, name:L(l.name)}; }); }); pin('NEWS_LABELS', lab);
  }

  /* ---------- Berita & Artikel ---------- */
  var news = read('berita-v1');
  if (news && news.items){
    pin('NEWS', news.items.map(live).filter(Boolean).map(function(d){
      return {slug:d.slug || d.id, kind:d.kind, topic:d.cat, label:d.label || '', date:d.date,
        img:asset(d.cover && d.cover.src), pos:pos(d.cover && d.cover.pos), credit:d.cover && d.cover.credit,
        alt:L(d.alt), title:L(d.title), excerpt:L(d.excerpt), body:L(d.body)};
    }));
  }

  /* ---------- Gallery ---------- */
  var gal = read('gallery-v2');
  if (gal && gal.albums){
    pin('GALLERY', gal.albums.map(live).filter(Boolean).map(function(a){
      return {id:a.id, title:L(a.title), topic:a.cat, label:a.label || '', date:a.date, desc:L(a.desc), home:!!a.home,
        cover:a.cover ? asset(a.cover) : undefined,
        items:(a.items || []).map(function(x){
          return x.type === 'video' ? {type:'video', youtube:x.youtube || '', poster:asset(x.poster), duration:x.duration || '', caption:L(x.caption)}
            : {type:'foto', src:asset(x.src), caption:L(x.caption), credit:x.credit || '', pos:pos(x.pos)};
        })};
    }).filter(function(a){ return a.items.length; }));
  }

  /* ---------- Knowledge ---------- */
  var kn = read('knowledge-v1');
  if (kn && kn.docs){
    if (kn.types) pin('DOC_TYPES', kn.types.map(function(t){ return {id:t.id, name:L(t.name)}; }));
    pin('DOCS', kn.docs.map(live).filter(Boolean).map(function(d){
      var f = d.file || {};
      return {id:d.id, title:L(d.title), author:d.author || '', topic:d.cat, type:d.type, format:f.format || 'pdf', size:f.size || 0,
        date:d.date, sensitive:d.access === 'donor', pages:f.pages || null, files:f.files || undefined, summary:L(d.summary), url:f.url || f.data || ''};
    }));
  }

  /* ---------- E-Learning: course cards + hero ---------- */
  var el = read('elearning-v2');
  if (el && el.courses){
    pin('COURSES', el.courses.map(live).filter(Boolean).map(function(c){ return {title:L(c.title), topic:c.cat, desc:L(c.desc), image:asset(c.img), pos:pos(c.pos)}; }));
  }

  return api;
})();

/* ---------- shared: page hero (title, subtitle, lead, slides, button url) ---------- */
PECI_CMS.hero = function(sel, h, o){
  var C = PECI_CMS; o = o || {};
  C.ready(function(){
    var root = document.querySelector(sel); if (!root || !h) return;
    var t = root.querySelector('h1'); if (t && C.L(h.title)) t.textContent = C.L(h.title);
    var txt = root.querySelector('.t-hero-text') || root, sub = root.querySelector('.sub');
    if (h.sub !== undefined){ if (C.L(h.sub)){ if (!sub){ sub = document.createElement('p'); sub.className = 'sub'; t.after(sub); } sub.textContent = C.L(h.sub); } else if (sub) sub.remove(); }
    var lead = root.querySelector('.lead'); if (lead && C.L(h.intro)) lead.textContent = C.L(h.intro);
    if (o.button && h.url){ var b = root.querySelector(o.button); if (b) b.setAttribute('href', h.url); }
    var slides = (h.slides || []).filter(Boolean);
    if (slides.length){
      var imgs = root.querySelectorAll('img.slide');
      slides.forEach(function(s, i){
        var im = imgs[i];
        if (!im){ im = document.createElement('img'); im.className = 'slide'; im.loading = 'lazy'; (imgs[imgs.length - 1] || root.firstChild).after(im); }
        im.src = C.asset(s.img); im.alt = C.L(s.alt); im.style.objectPosition = s.pos || '';
      });
      for (var j = slides.length; j < imgs.length; j++) imgs[j].remove();
      var dashes = root.querySelectorAll('.slide-ctrl .dash');
      if (dashes.length){
        var ctrl = root.querySelector('.slide-ctrl'); ctrl.hidden = slides.length < 2;
        for (var k = slides.length; k < dashes.length; k++) dashes[k].remove();
        for (var m = dashes.length; m < slides.length; m++){ var dd = dashes[0].cloneNode(true); dd.setAttribute('aria-current', 'false'); dd.setAttribute('aria-label', 'Foto ' + (m + 1) + ' dari ' + slides.length); ctrl.querySelector('.pause').before(dd); }
        ctrl.querySelectorAll('.dash').forEach(function(d, i){ d.setAttribute('aria-label', 'Foto ' + (i + 1) + ' dari ' + slides.length); });
      }
    }
  });
};

/* ---------- page heroes edited in the dashboard (template H1) ---------- */
(function(){
  var C = PECI_CMS, el = C.read('elearning-v2'), bh = C.read('berita-hero-v1');
  if (el && el.hero) C.hero('.el-hero', el.hero, {button:'.el-cta .btn'});
  if (bh) C.hero('.t-hero[aria-label="Berita dan Artikel"]', bh);
})();

/* ---------- About: FAQ, Contact Us, Profil Program ---------- */
(function(){
  var C = PECI_CMS, L = C.L, esc = C.esc;
  function paras(t){ return String(t || '').split(/\n\s*\n/).map(function(p){ return '<p>' + esc(p.trim()).replace(/\n/g, '<br>') + '</p>'; }).join(''); }
  var faq = C.read('faq-v1'), ct = C.read('contact-v1'), pr = C.read('profil-v1');
  C.ready(function(){
    /* FAQ: published questions in dashboard order (an edit not yet republished keeps its live text) */
    var list = document.querySelector('.fq-list');
    if (list && faq && faq.items){
      if (L(faq.intro)){ var fl = document.querySelector('.fq-lead'); if (fl) fl.textContent = L(faq.intro); }
      list.innerHTML = faq.items.map(C.live).filter(Boolean).map(function(it, i){
        var n = i + 1, nn = (n < 10 ? '0' : '') + n;
        return '<li class="fq-item"><h2 class="fq-q"><button type="button" id="fq-b' + n + '" aria-expanded="false" aria-controls="fq-a' + n + '"><span class="fq-n">' + nn + '</span><span class="fq-t">' + esc(L(it.q)) +
          '</span><span class="fq-icon" aria-hidden="true"><i></i><i></i></span></button></h2><div class="fq-a" id="fq-a' + n + '" role="region" aria-labelledby="fq-b' + n + '"><div class="fq-a-in">' + paras(L(it.a)) + '</div></div></li>';
      }).join('');
    }

    /* Contact Us: page text, address, shortcuts, form topics. The email is the single source for every mailto on the site. */
    if (ct){
      if (ct.email) document.querySelectorAll('a[href^="mailto:"]').forEach(function(a){ a.href = 'mailto:' + ct.email; a.textContent = ct.email; });
      var box = /contact\.html$/.test(location.pathname) ? document.querySelector('.ct-info') : null;   /* volunteer.html shares the ct- classes */
      if (box){
        var set = function(sel, v){ var e = document.querySelector(sel); if (e && v) e.textContent = v; };
        set('#ct-title', L(ct.title)); set('.ct-lead', L(ct.intro)); set('#ct-form-title', L(ct.formTitle));
        var dts = box.querySelectorAll('.ct-list dt'), dds = box.querySelectorAll('.ct-list dd');
        if (dts[1] && L(ct.office)) dts[1].textContent = L(ct.office);
        if (dds[1] && ct.address) dds[1].textContent = ct.address;
        box.querySelectorAll('.ct-links li').forEach(function(li, i){ var l = (ct.links || [])[i]; if (!l) return; var sp = li.querySelector('span'); sp.innerHTML = '<b>' + esc(L(l.t)) + '</b>' + esc(L(l.d)); });
        var chips = document.querySelector('.ct-chips');
        if (chips && ct.topics && ct.topics.length) chips.innerHTML = ct.topics.map(function(t, i){ return '<label><input type="radio" name="topic" value="' + esc(L(t)) + '"' + (i ? '' : ' checked') + '><span>' + esc(L(t)) + '</span></label>'; }).join('');
        var note = document.querySelector('.ct-note'); if (note && L(ct.privacy)){ var a = note.querySelector('a'); note.textContent = L(ct.privacy) + ' '; if (a){ note.append('Baca ', a, '.'); } }
      }
      if (ct.address) document.querySelectorAll('.footer-info h5').forEach(function(h){ if (/ALAMAT/i.test(h.textContent)) h.nextElementSibling.textContent = ct.address; });
    }

    /* Profil Program: article page, shown once published from the dashboard */
    var p = C.live(pr);
    if (p && document.querySelector('main #story') && /profil/.test(location.pathname)){
      var $ = function(id){ return document.getElementById(id); };
      if (L(p.title)){ $('a-title').textContent = L(p.title); document.title = L(p.title) + ' | PECI'; }
      var lead = document.querySelector('.a-lead'); if (lead && L(p.excerpt)) lead.textContent = L(p.excerpt);
      var full = document.querySelector('.a-full'); if (full && L(p.body)) full.innerHTML = L(p.body);
      var img = document.querySelector('.a-cover img'), cap = document.querySelector('.a-cover figcaption');
      if (img && p.cover && p.cover.src){ img.src = C.asset(p.cover.src); img.alt = L(p.alt); img.style.objectPosition = p.cover.pos || ''; }
      if (cap) cap.innerHTML = esc(L(p.alt)) + '. <span>© ' + esc((p.cover && p.cover.credit) || 'Tim PECI / WWF-Indonesia') + '</span>';
      if (p.updatedAt){ var d = new Date(p.updatedAt), t = document.querySelector('.a-dateline time'), M = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
        if (t){ t.dateTime = d.toISOString().slice(0, 10); t.textContent = d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear(); } }
    }
  });
})();

/* ---------- Navigasi: header menu, Donasi, footer links, social, legal, partners ---------- */
(function(){
  var C = PECI_CMS, L = C.L, esc = C.esc, nav = C.read('nav-v1');
  if (!nav) return;
  var here = location.pathname.split('/').pop() || 'index.html';
  function fix(u){ return u === 'index.html#tentang' ? 'profil.html' : u === 'index.html#capaian' ? 'peta-interaktif.html' : u; }   /* old links from before profil.html and peta-interaktif.html existed */
  function isHere(u){ return u && u.split('#')[0] === here && u.indexOf('#') < 0; }
  function ext(u){ return /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''; }
  C.ready(function(){
    var mn = document.querySelector('.main-nav');
    if (mn && nav.header){
      mn.innerHTML = nav.header.filter(function(h){ return h.show !== false; }).map(function(h){
        var kids = (h.children || []).filter(function(c){ return c.show !== false; });
        if (!kids.length){ var u = fix(h.url || '#'), on = isHere(u);
          return '<div class="nav-item"><a class="nav-link' + (on ? ' active" aria-current="page' : '') + '" href="' + esc(u) + '"' + ext(u) + '>' + esc(L(h.label)) + '</a></div>'; }
        var act = kids.some(function(c){ return isHere(fix(c.url)); });
        return '<div class="nav-item"><button class="nav-link' + (act ? ' active' : '') + '" aria-expanded="false" aria-haspopup="true">' + esc(L(h.label)) +
          ' <img src="assets/ic-chevron' + (act ? '-white' : '') + '.svg" alt=""></button><div class="dropdown">' +
          kids.map(function(c){ var u = fix(c.url || '#'), on = isHere(u); return '<a href="' + esc(u) + '"' + ext(u) + (on ? ' class="active" aria-current="page"' : '') + '>' + esc(L(c.label)) + '</a>'; }).join('') + '</div></div>';
      }).join('');
    }
    var donate = nav.donate || {};
    document.querySelectorAll('.site-header .right .btn-primary').forEach(function(b){ if (donate.url) b.href = donate.url; if (L(donate.label)) b.textContent = L(donate.label); });
    var f = nav.footer || {};
    var fn = document.querySelector('.footer-nav');
    if (fn && f.links) fn.innerHTML = f.links.filter(function(l){ return l.show !== false; }).map(function(l){
      var u = l.url === 'donate' ? (donate.url || '#') : fix(l.url || '#'); return '<a href="' + esc(u) + '"' + ext(u) + '>' + esc(L(l.label)) + '</a>'; }).join('');
    var fs = document.querySelector('.footer-social');
    if (fs && f.social){
      var shown = f.social.filter(function(s){ return s.url; });
      fs.innerHTML = shown.map(function(s){ return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" aria-label="' + esc(s.name) + '"><img src="assets/ic-' + s.key + '.svg" alt=""></a>'; }).join('');
      fs.hidden = !shown.length;
    }
    var lg = document.querySelector('.footer-legal .right');
    if (lg && f.legal){ lg.querySelectorAll('a:not(.back-to-top)').forEach(function(a){ a.remove(); });
      var top = lg.querySelector('.back-to-top');
      f.legal.forEach(function(l){ var a = document.createElement('a'); a.href = l.url || '#'; a.textContent = L(l.label); lg.insertBefore(a, top); }); }
    var cp = document.querySelector('.footer-legal .copy'); if (cp && L(f.copy)) cp.textContent = L(f.copy);
    if (f.address) document.querySelectorAll('.footer-info h5').forEach(function(h){ if (/ALAMAT/i.test(h.textContent) && !C.read('contact-v1')) h.nextElementSibling.textContent = f.address; });
    var fp = document.querySelector('.footer-partners');
    if (fp && nav.partners){
      var ps = nav.partners.filter(function(p){ return p.show !== false; });
      fp.hidden = !ps.length;
      var old = {}; fp.querySelectorAll('.logos img').forEach(function(im){ old[im.getAttribute('src')] = im.getAttribute('style') || ''; });
      fp.querySelector('.logos').innerHTML = ps.map(function(p){ var src = C.asset(p.img), st = old[src] || 'height:37.6px';
        var im = '<img src="' + esc(src) + '" alt="' + esc(p.name) + '" style="' + esc(st) + '">';
        return p.url ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + im + '</a>' : im; }).join('');
    }
  });
})();

/* ---------- Home: hero slides, Kabar terbaru picks, Tentang PECI, Topik cards, section texts ---------- */
(function(){
  var C = PECI_CMS, L = C.L, esc = C.esc, h = C.read('home-v2');
  if (!h || !h.hero || C.adminPreview) return;   /* the Home editor patches its own preview from unsaved edits */
  function up(s){ return String(s || '').toUpperCase(); }
  function fix(u){ return u === 'about.html' ? 'profil.html' : u; }
  /* the 4 stories shown on Home: picked ones first, then (when auto) the newest published */
  C.homeNews = function(){
    var all = (window.NEWS || []).slice().sort(function(a, b){ return a.date < b.date ? 1 : -1; }), map = {};
    all.forEach(function(n){ map[n.slug] = n; });
    var ids = (h.news && h.news.ids) || [], out = ids.map(function(id){ return map[id]; }).filter(Boolean);
    if (!h.news || h.news.auto !== false) all.forEach(function(n){ if (out.length < 4 && out.indexOf(n) < 0) out.push(n); });
    return out.slice(0, 4);
  };
  var HSEL = {label:'.section-label span:last-child', title:'.section-title', cap:'.peta-caption', mitra:'.mitra .label'};
  var HBTN = {kabar:'#hl-list .btn', profil:'.profil .btn-ghost', capaian:'.peta-open', topik:'.topic-card .panel .btn'};
  var SEC = {kabar:'.highlight', profil:'.profil', capaian:'.fakta', topik:'.topik'};
  C.ready(function(){
    var hero = document.querySelector('.hero'); if (!hero || !document.getElementById('hl-featured')) return;
    function txt(el, v){ if (el && v) el.textContent = v; }
    /* hero: dashboard order, hidden slides removed */
    var shown = h.hero.filter(function(x){ return x.on !== false; });
    if (shown.length){
      var steps = hero.querySelector('.hero-step') && hero.querySelector('.hero-step').parentNode, stepTpl = hero.querySelector('.hero-step').cloneNode(true);
      var first = hero.querySelector('.hero-slide'), anchor = first.previousElementSibling;
      h.hero.forEach(function(x){ var el = document.getElementById('hero-' + x.id); if (el && x.on === false) el.remove(); });
      hero.querySelectorAll('.hero-step').forEach(function(s){ s.remove(); });
      var n = shown.length, prev = anchor;
      shown.forEach(function(x, i){
        var el = document.getElementById('hero-' + x.id); if (!el) return;
        prev.after(el); prev = el;
        el.classList.toggle('on', i === 0); el.toggleAttribute('inert', i !== 0); el.setAttribute('aria-label', (i + 1) + ' dari ' + n);
        var img = el.querySelector('.hero-bg');
        if (img){ if (x.img) img.src = C.asset(x.img); img.alt = L(x.alt); img.style.objectPosition = 'center ' + (x.fy == null ? 50 : x.fy) + '%';
          if (i === 0){ img.removeAttribute('loading'); img.setAttribute('fetchpriority', 'high'); } else { img.loading = 'lazy'; img.removeAttribute('fetchpriority'); } }
        txt(el.querySelector('.hero-title'), L(x.title)); txt(el.querySelector('.lead'), L(x.lead));
        txt(el.querySelector('.btn-primary'), up(L(x.donate))); txt(el.querySelector('.btn-ghost'), up(L(x.more)));
        if (x.url) el.querySelector('.btn-ghost').href = x.url;
        var st = stepTpl.cloneNode(true); st.setAttribute('aria-controls', 'hero-' + x.id); st.setAttribute('aria-current', String(i === 0)); st.setAttribute('aria-label', 'Slide ' + (i + 1) + ' dari ' + n);
        steps.insertBefore(st, steps.querySelector('.hero-pause'));
      });
      steps.hidden = n < 2;
    }
    /* section texts */
    var hd = h.heads || {};
    Object.keys(SEC).forEach(function(k){ var root = document.querySelector(SEC[k]), o = hd[k]; if (!root || !o) return;
      Object.keys(o).forEach(function(f){ var v = f === 'cap' ? L(o[f]) : up(L(o[f])); if (!v) return;
        if (f === 'btn') root.querySelectorAll(HBTN[k]).forEach(function(b){ b.textContent = v; });
        else if (f === 'donate') txt(root.querySelector('.cta-row .btn-primary'), v);
        else txt(root.querySelector(HSEL[f]), v); }); });
    /* Tentang PECI */
    var p = h.profil, pr = document.querySelector('.profil');
    if (p && pr){
      var pi = pr.querySelector('.profil-photo'); if (pi && p.img){ pi.src = C.asset(p.img); pi.alt = L(p.alt); }
      txt(pr.querySelector('h2'), up(L(p.title))); txt(pr.querySelector('.profil-body .lead'), L(p.p1));
      var sb = pr.querySelector('.profil-body .sub'); if (sb){ if (L(p.p2)) sb.textContent = L(p.p2); else sb.remove(); }
      var more = pr.querySelector('.btn-ghost'); if (more && p.url) more.href = fix(p.url);
    }
    /* Topik cards */
    (h.topik || []).forEach(function(c){ var el = document.querySelector('.topic-card[data-topic="' + c.key + '"]'); if (!el) return;
      var im = el.querySelector('img'); if (im && c.img) im.src = C.asset(c.img); txt(el.querySelector('.panel p'), L(c.desc)); });
  });
})();

/* ---------- Topik (Wildlife, Habitat, Community, Livelihood): saved in the dashboard = live ----------
   Hero (subtitle, lead, photos), "Kabar dari lapangan" card, section questions, card context lines, narrative items,
   IUCN link and the closing call-to-action boxes. Numbers are never stored here: they come from their own modules.
   Fact cards are drawn by facts.js, sometimes later (per tab), so its render() is wrapped and each grid is patched as it is drawn. */
(function(){
  var C = PECI_CMS, L = C.L, esc = C.esc, all = C.read('topik-v1');
  var topic = (location.pathname.split('/').pop() || '').replace('.html', ''), m = all && all[topic];
  if (!m || C.adminPreview) return;   /* the Topik editor patches its own preview */
  function put(el, o){ var v = L(o).trim(); if (el && v) el.textContent = v; }
  function rootOf(id){ var h = document.getElementById(id); return h && (h.closest('section') || h.closest('.t-panel')); }
  function patchGrid(grid){
    (m.secs || []).forEach(function(s){
      var r = rootOf(s.id); if (!r || r.querySelector('.fact-grid') !== grid) return;
      [].forEach.call(grid.querySelectorAll(':scope > .f-card'), function(c, i){ var k = s.cards && s.cards[i]; if (!k) return;
        if (k.ctx) put(c.querySelector('.f-context'), k.ctx);
        if (k.url){ var lk = c.querySelector('a.f-link'); if (lk) lk.setAttribute('href', k.url); }
        if (k.items) [].forEach.call(c.querySelectorAll('.v-list > li, .v-cards > li'), function(li, j){ var it = k.items[j]; if (!it) return; put(li.querySelector('h4'), it.t); put(li.querySelector('p'), it.d); });
      });
    });
  }
  function titles(){
    (m.secs || []).forEach(function(s){ put(document.getElementById(s.id), s.title); });
    var sto = document.querySelector('.t-stories');
    if (sto && m.story){ put(sto.querySelector('.t-stories-title'), m.story.title); put(sto.querySelector('.t-stories-text'), m.story.text);
      var si = sto.querySelector('img'); if (si && m.story.img) si.src = C.asset(m.story.img); }
  }
  C.facts.after.push(patchGrid); C.facts.page.push(titles);
  C.hero('.t-hero', {sub:m.hero && m.hero.sub, intro:m.hero && m.hero.lead,
    slides:((m.hero && m.hero.photos) || []).map(function(p){ return {img:p.src, alt:p.alt, pos:'center ' + (p.fy == null ? 50 : p.fy) + '%'}; })});
  C.ready(function(){
    titles();
    document.querySelectorAll('.t-next').forEach(function(nx, i){ var n = (m.nexts || [])[i]; if (!n) return;
      put(nx.querySelector('.t-next-title'), n.title);
      var v = L(n.text).trim(), pe = nx.querySelector('p'), cnt = nx.querySelector('.js-cat-count');
      if (pe && v) pe.innerHTML = esc(v).replace('{jumlah}', '<span class="js-cat-count">' + (cnt ? esc(cnt.textContent) : '') + '</span>');
      var b = nx.querySelector('.btn'), bv = L(n.btn).trim(); if (b && bv) b.textContent = bv.toUpperCase(); });
  });
})();

/* ---------- Data & peta: Angka Kunci, Dataset Statistik (CSV), Data Petani, Katalog Gajah, Katalog Pakan, Teknologi, Layer Peta ----------
   Each fact card on the topic pages is matched by its label to one source, the same mapping the dashboard shows on Topik (SRC).
   Card texts (question, context) stay as the page has them; only numbers, lists, source and period change. */
(function(){
  var C = PECI_CMS, L = C.L;
  var ak = C.read('angka-v1'), ds = C.read('dataset-v1'), kat = C.read('katalog-v1'), pk = C.read('pakan-v1'), tk = C.read('tekno-v1'), nav = C.read('nav-v1');
  var A = {}; ((ak && ak.items) || []).forEach(function(i){ A[i.key] = i; });
  function num(k){ var i = A[k]; return i && i.value != null && i.value !== '' ? Number(i.value) : null; }
  function period(p){ return String(p || '').replace(/\s*[\u2013-]\s*/, ' sampai '); }
  function akMeta(f, k){ var i = A[k]; if (!i) return; if (i.source) f.source = i.source; var y = i.period || (i.start ? (i.start === i.end || !i.end ? i.start : i.start + ' sampai ' + i.end) : ''); if (y) f.year = period(y); }
  function D(k){ var d = ds && ds.items && ds.items[k]; return d && d.active && d.active.rows && d.active.rows.length ? d.active : null; }
  function dsMeta(f, d){ if (d.source) f.source = d.source; if (d.period) f.year = period(d.period); }
  function trend(k, col){ var d = D(k); return d ? {d:d, points:d.rows.slice().sort(function(a, b){ return a[0] - b[0]; }).map(function(r){ return [r[0], Number(r[col])]; })} : null; }
  function cat(k){ var d = D(k); if (!d) return null; var m = {}; d.rows.forEach(function(r){ m[r[0]] = Number(r[1]); }); return {d:d, m:m}; }

  /* Katalog Gajah: published individuals; composition is counted from them (never the official population, BR-01) */
  var YEAR = 365.25 * 864e5;
  var elephants = kat && kat.items ? kat.items.filter(function(e){ return e.status === 'published'; }) : null;
  function ageNow(e){ if (e.age == null || e.age === '' || !e.ref) return e.age == null || e.age === '' ? null : Number(e.age); return Number(e.age) + Math.max(0, (Date.now() - new Date(e.ref).getTime()) / YEAR); }
  function band(e){ var a = ageNow(e), b = kat.bands || []; if (a == null || !b.length) return null; var r = b[0]; b.forEach(function(x){ if (a >= x[2]) r = x; }); return r[0]; }
  if (elephants){
    C.catalog = elephants.map(function(e){ return {slug:String(e.code || e.id || e.name).toLowerCase(), name:e.name, sex:e.sex === 'female' ? 'F' : e.sex === 'male' ? 'M' : null,
      age:ageNow(e) == null ? null : Math.floor(ageNow(e)), group:band(e), photo:{src:C.asset(e.photo), pos:e.pos || ''},
      gallery:(e.details || []).map(function(x){ return {photo:{src:C.asset(x.src), pos:x.pos || ''}, caption:L(x.cap)}; })}; })
      .sort(function(a, b){ return a.name.localeCompare(b.name, 'id'); });
    C.bands = kat.bands;
  }
  var tech = tk && tk.items ? tk.items.filter(function(t){ return t.status === 'published'; }) : null;
  var forage = pk && pk.items ? pk.items.filter(function(t){ return t.status === 'published'; }) : null;

  var BY = {
    'Populasi saat ini':function(f){ var v = num('ind'); if (v != null) f.data.value = v; var g = num('grp'); if (g != null && f.data.line) f.data.line.value = g; akMeta(f, 'ind'); },
    'Jumlah gajah':function(f){ var t = trend('pop', 1); if (t){ f.data.points = t.points; dsMeta(f, t.d); } },
    'Jumlah kelompok':function(f){ var t = trend('pop', 2); if (t){ f.data.points = t.points; dsMeta(f, t.d); } },
    'Konflik manusia dan gajah':function(f){ var t = trend('conflict', 1); if (t){ f.data.points = t.points; dsMeta(f, t.d); } },
    'Tutupan hutan':function(f){ var t = trend('forest', 1); if (t){ f.data.points = t.points; dsMeta(f, t.d); } },
    'Jenis kelamin':function(f){ if (!elephants) return; var F = 0, M = 0; elephants.forEach(function(e){ if (e.sex === 'female') F++; else if (e.sex === 'male') M++; });
      f.data.items = [{label:'Betina', value:F, tone:'female'}, {label:'Jantan', value:M, tone:'male'}]; },
    'Struktur umur':function(f){ if (!elephants || !kat.bands) return; var n = {}; elephants.forEach(function(e){ var b = band(e); if (b) n[b] = (n[b] || 0) + 1; });
      f.data.items = kat.bands.slice().reverse().map(function(b){ return {label:b[1], value:n[b[0]] || 0}; }); },
    'Teknologi konservasi':function(f){ if (tech) f.data.items = tech.map(function(t){ return {icon:t.icon, photo:C.asset(t.photo), name:L(t.name), text:L(t.desc)}; }); },
    'Katalog pakan':function(f){ if (forage) f.data.items = forage.map(function(t){ return {photo:C.asset(t.photo), name:t.name, latin:t.latin || '', text:L(t.desc)}; }); },
    'Luas kawasan':function(f){ var K = {'Lanskap Peusangan':'aoi', 'Kawasan habitat gajah':'cov', 'Area pengelolaan habitat':'area'};
      f.data.items.forEach(function(it){ var v = num(K[it.label]); if (v != null) it.value = v; }); },
    'Kelompok warga didampingi':function(f){ var i = A.com; if (!i) return;
      (i.parts || []).forEach(function(p, j){ if (f.data.parts && f.data.parts[j]){ f.data.parts[j].value = Number(p.value) || 0; f.data.parts[j].label = p.name.replace(' dan ', ' & '); } });
      f.data.value = i.official != null && i.official !== '' ? Number(i.official) : (i.parts || []).reduce(function(s, p){ return s + (Number(p.value) || 0); }, 0); akMeta(f, 'com'); },
    'Penerima manfaat':function(f){ var c = cat('gender'); if (!c) return; var it = [];
      if (c.m.male != null) it.push({label:'Laki-laki', value:c.m.male, tone:'male'}); if (c.m.female != null) it.push({label:'Perempuan', value:c.m.female, tone:'female'}); f.data.items = it; dsMeta(f, c.d); },
    'Progres desa ramah gajah':function(f){ var c = cat('village'); if (!c) return;
      f.data.items = [['planned', 'Direncanakan'], ['prepared', 'Dipersiapkan'], ['running', 'Berjalan']].filter(function(x){ return c.m[x[0]] != null; }).map(function(x){ return {label:x[1], value:c.m[x[0]]}; }); dsMeta(f, c.d); },
    'Luas agroforestri':function(f){ var v = num('agr'), t = num('agt'); if (v != null) f.data.value = v; if (t != null && f.data.target) f.data.target.value = t; akMeta(f, 'agr'); },
    'Luas per komoditas':function(f){ var d = D('commodity'); if (!d) return;
      f.data.items = d.rows.map(function(r){ return {label:String(r[0]), value:Number(r[1]), icon:String(r[0]).trim().toLowerCase()}; }); dsMeta(f, d); }
  };
  /* Data Petani (CSV, no names or coordinates): summary row + planted seedlings per type. Column order = dashboard spec DS-AGR-001. */
  var PLANTED = ['Kopi Robusta', 'Kopi Arabica', 'Kakao', 'Durian', 'Alpokat', 'Kemiri', 'Jeruk Sayur', 'Jeruk Nipis', 'Petai Papan', 'Lamtaro'];
  function farmer(){ var d = D('farmer'); if (!d) return null; var ha = 0, pt = {}, has = false;
    d.rows.forEach(function(r){ ha += Number(r[1]) || 0; PLANTED.forEach(function(lb, i){ var v = r[10 + i]; if (v !== '' && v != null){ has = true; pt[lb] = (pt[lb] || 0) + Number(v); } }); });
    return {d:d, n:d.rows.length, ha:Math.round(ha * 10) / 10, pt:pt, has:has, tot:Object.keys(pt).reduce(function(s, k){ return s + pt[k]; }, 0)}; }
  BY['Jenis bibit'] = function(f){ var x = farmer(); if (!x || !x.has) return;
    f.data.items = Object.keys(x.pt).sort(function(a, b){ return x.pt[b] - x.pt[a]; }).map(function(k){ return {label:k, value:x.pt[k]}; }); dsMeta(f, x.d); f.source = (x.d.source || f.source); };
  function statrow(f){ var x = farmer(); if (!x) return; f.data.items.forEach(function(it){
    if (it.label === 'Penerima manfaat'){ it.label = 'Unit lahan tercatat'; it.value = x.n; it.unit = 'lahan'; it.context = ''; }
    else if (it.label === 'Kelompok tani'){ var v = num('farmer'); if (v != null) it.value = v; }
    else if (it.label === 'Total luas lahan') it.value = x.ha;
    else if (it.label === 'Bibit tertanam' && x.has) it.value = x.tot; });
    if (x.d.period) f.year = period(x.d.period); }

  C.facts.before.push(function(list){
    list.forEach(function(f){ if (!f || !f.data) return;
      if (BY[f.label]) BY[f.label](f);
      else if (f.type === 'statrow' && f.data.items && f.data.items.some(function(i){ return i.label === 'Kelompok tani'; })) statrow(f); });
  });

  /* Home > Capaian: landscape area (Angka Kunci) and partner count/logos (Navigasi > Mitra) */
  C.ready(function(){
    var cap = document.querySelector('.capaian'); if (!cap) return;
    var cols = cap.querySelectorAll('.capaian-col'), aoi = num('aoi');
    if (aoi != null && cols[0]) cols[0].querySelector('.capaian-num').innerHTML = aoi.toLocaleString((window.PECI_LANG === 'en' ? 'en-US' : 'id-ID')) + '<small>' + C.esc(A.aoi.unit || 'ha') + '</small>';
    if (nav && nav.partners){
      var ps = nav.partners.filter(function(p){ return p.show !== false; }), base = function(s){ return String(s).split('/').pop(); };
      if (cols[3]) cols[3].querySelector('.capaian-num').innerHTML = ps.length + '<small>mitra</small>';
      var row = document.querySelector('.fakta .mitra');
      if (row){ var old = {}; row.querySelectorAll('img').forEach(function(im){ old[base(im.getAttribute('src'))] = im; });
        row.querySelectorAll('img, a').forEach(function(x){ x.remove(); });
        ps.forEach(function(p){ var im = old[base(p.img)] ? old[base(p.img)].cloneNode() : document.createElement('img');
          if (!old[base(p.img)]){ im.src = C.asset(p.img); im.style.height = '37px'; im.loading = 'lazy'; } im.alt = p.name;
          if (p.url){ var a = document.createElement('a'); a.href = p.url; a.target = '_blank'; a.rel = 'noopener'; a.append(im); row.append(a); } else row.append(im); });
        row.hidden = !ps.length; }
    }
  });

  /* Layer Peta: style + placement for Peta Wilayah Kerja (peta.js reads C.layer) */
  var lay = C.read('layer-v2');
  C.layer = function(id){ var x = lay && lay.items && lay.items.filter(function(i){ return i.id === id; })[0]; if (!x) return null;
    var on = x.status === 'published' && x.access === 'public' && x.place && x.place.wk && x.place.wk.on;
    return {on:!!on, visible:!!(x.place && x.place.wk && x.place.wk.visible), style:x.style || {}, cats:((x.style && x.style.cats) || []).map(function(c){ return {v:c.v, color:c.color, label:L(c.label)}; })}; };
  /* Peta Interaktif: every layer that is published, Public, and placed on it (Donor-only layers never show on the website map) */
  C.layerPi = function(){ return ((lay && lay.items) || []).filter(function(x){ return x.status === 'published' && x.access === 'public' && x.place && x.place.pi && x.place.pi.on; }).map(function(x){
    return {id:x.id, name:L(x.name), source:x.source || '', titleAttr:x.titleAttr || '', visible:x.place.pi.visible !== false, style:x.style || {},
      attrs:(x.attrs || []).filter(function(a){ return a.show; }).map(function(a){ return {k:a.k, label:L(a.label) || a.k}; }),
      cats:((x.style && x.style.cats) || []).map(function(c){ return {v:c.v, color:c.color, label:L(c.label) || c.v}; })}; }); };
})();
