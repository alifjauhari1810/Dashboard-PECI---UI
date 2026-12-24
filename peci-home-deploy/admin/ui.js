/* PECI Admin: shared UI pieces for every content module (brief 3.3 sets the pattern).
   status/access badges, category tag, confirm modal, side panel, row "..." menu, language tabs, relative time. */
window.PECI_UI = (function(){
  'use strict';
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  /* small monochrome icons (16-20px), stroke = currentColor */
  var IC = {
    plus:'<path d="M12 5v14M5 12h14"/>', search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    tag:'<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.3"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    download:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
    external:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    db:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    shield:'<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/>',
    heart:'<path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z"/>',
    users:'<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 7.8M18 14.3c1.8.8 3 2.6 3 4.7"/>',
    archive:'<rect x="3.5" y="4.5" width="17" height="4" rx="1"/><path d="M5 8.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8.5M10 12.5h4"/>',
    restore:'<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>', trash:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
    save:'<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>', send:'<path d="M4 12l16-8-6 16-2.5-6.5z"/>',
    undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', redo:'<path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',
    para:'<path d="M13 4v16M17 4v16M19 4H10a4 4 0 0 0 0 8h3"/>', heading:'<path d="M5 5v14M14 5v14M5 12h9M18 19v-7l-2 1.5"/>',
    bold:'<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>', italic:'<path d="M10 5h8M6 19h8M14 5l-4 14"/>',
    ul:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />', ol:'<path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1V9M3.8 14.5c.4-.7 2.2-.8 2.2.4 0 1-2.2 1.6-2.2 3.1H6"/>',
    quote:'<path d="M5 11h4v6H5zM5 11c0-3 1.5-4.5 4-5M14 11h4v6h-4zM14 11c0-3 1.5-4.5 4-5"/>', link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    image:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 2.5-2.5L20 19"/>',
    back:'<path d="M15 6l-6 6 6 6"/>', globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>', cal:'<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', doc:'<path d="M6 3.5h8l4 4V20.5H6zM14 3.5v4h4M9 12h6M9 16h6"/>', folder:'<path d="M3.5 6.5a1 1 0 0 1 1-1h5l2 2h8a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/>', clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', home:'<path d="M4 11l8-6.5 8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>', download:'<path d="M12 4.5V15M7.5 10.5L12 15l4.5-4.5M5 17v2.5h14V17"/>', settings:'<path d="M10.3 3.5h3.4l.5 2.4 1.7 1 2.3-.8 1.7 2.9-1.8 1.6v2l1.8 1.6-1.7 2.9-2.3-.8-1.7 1-.5 2.4h-3.4l-.5-2.4-1.7-1-2.3.8-1.7-2.9 1.8-1.6v-2L3.9 9l1.7-2.9 2.3.8 1.7-1z"/><circle cx="12" cy="12" r="2.6"/>', grip:'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.6"/>', pause:'<path d="M9 6v12M15 6v12"/>', play:'<path d="M8 5.5v13l11-6.5z"/>', chevu:'<path d="M7 14l5-5 5 5"/>', chevr:'<path d="M10 7l5 5-5 5"/>', upload:'<path d="M12 15V4.5M7.5 9L12 4.5 16.5 9M5 15v3.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V15"/>', chev:'<path d="M7 10l5 5 5-5"/>', x:'<path d="M7 7l10 10M17 7L7 17"/>', more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', compare:'<rect x="3.5" y="4.5" width="7" height="15" rx="1"/><rect x="13.5" y="4.5" width="7" height="15" rx="1"/>'
  };
  var IC2 = {
    sprout:'<path d="M12 20v-8M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
    leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',
    tool:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17v3h3l5.2-5.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
    chart:'<path d="M4 4v16h16M7 15l4-4 3 3 5-6"/>',
    book:'<path d="M3 6c3-1 6-1 9 1v12c-3-2-6-2-9-1zM21 6c-3-1-6-1-9 1v12c3-2 6-2 9-1z"/>',
    hash:'<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
    table:'<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M4 10h16M4 15h16M10 5v14"/>',
    layers:'<path d="M12 4l9 5-9 5-9-5zM3 14l9 5 9-5"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    tree:'<path d="M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4"/>',
    pin:'<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    drop:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    calendar:'<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    camera:'<path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    building:'<path d="M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18"/>'
  };
  Object.keys(IC2).forEach(function(k){ if (!IC[k]) IC[k] = IC2[k]; });
  function icon(n, cls){
    if (n === 'elephant') return '<span class="ic ic-mask ' + (cls || 'ic-sm') + '" style="--m:url(../assets/ic-elephant-wwf.svg)" aria-hidden="true"></span>';
    return '<svg class="ic ' + (cls || 'ic-sm') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
  /* icons an admin may pick for user-defined things (Master Data types) */
  var PICK = ['tag', 'folder', 'doc', 'book', 'image', 'camera', 'users', 'home', 'building', 'elephant', 'leaf', 'sprout', 'tree', 'drop', 'sun', 'map', 'pin', 'layers', 'globe', 'flag', 'chart', 'table', 'hash', 'calendar', 'clock', 'tool', 'shield', 'heart', 'info', 'link'];

  var STATUS = {draft:'Draft', published:'Published', archived:'Archived'};
  var ACCESS = {public:'Public', donor:'Donor-only', internal:'Internal'};
  function statusBadge(s){ return '<span class="badge st-' + s + '">' + STATUS[s] + '</span>'; }
  function accessBadge(a){ return '<span class="badge ac-' + a + '">' + ACCESS[a] + '</span>'; }
  /* topic colors from CLAUDE.md; categories added later stay neutral (warna kategori baru: perlu konfirmasi) */
  var TOPIC_COLOR = {wildlife:'#9A681C', habitat:'#007932', community:'#00728F', livelihood:'#812990'};
  function catTag(id, name){
    var c = TOPIC_COLOR[id];
    return '<span class="cat-tag"' + (c ? ' style="--c:' + c + '"' : '') + '>' + esc(name) + '</span>';
  }

  /* time: real for changes made in this session, "waktu contoh" for sample rows */
  function when(ts){
    if (!ts) return '<span class="rk-ex">waktu contoh</span>';
    var d = (Date.now() - ts) / 1000;
    if (d < 60) return 'baru saja';
    if (d < 3600) return Math.floor(d / 60) + ' menit lalu';
    if (d < 86400) return Math.floor(d / 3600) + ' jam lalu';
    if (d < 172800) return 'kemarin';
    if (d < 604800) return Math.floor(d / 86400) + ' hari lalu';
    return new Date(ts).toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'});
  }

  /* ---------- modal (shadow allowed) ---------- */
  var lastFocus = null;
  function modal(opts){
    /* opts: title, body (html), actions: [{label, kind:'primary'|'danger'|'secondary', onClick}] ; first secondary = cancel */
    close();
    lastFocus = document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'overlay'; wrap.id = 'ui-modal';
    wrap.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="ui-modal-h">' +
      '<h2 id="ui-modal-h">' + esc(opts.title) + '</h2><div class="modal-body">' + (opts.body || '') + '</div>' +
      '<div class="modal-actions"></div></div>';
    var bar = wrap.querySelector('.modal-actions');
    (opts.actions || []).forEach(function(a){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn' + (a.kind === 'primary' ? ' btn-primary' : a.kind === 'danger' ? ' btn-danger' : '');
      b.textContent = a.label;
      b.addEventListener('click', function(){ var keep = a.onClick && a.onClick(wrap); if (keep !== true) close(); });
      bar.appendChild(b);
    });
    wrap.addEventListener('mousedown', function(e){ if (e.target === wrap) close(); });
    wrap.addEventListener('keydown', function(e){
      if (e.key === 'Escape'){ e.preventDefault(); close(); }
      if (e.key === 'Tab') trap(e, wrap.querySelector('.modal'));
    });
    document.body.appendChild(wrap);
    var first = wrap.querySelector('select, input, .modal-actions .btn');
    (first || wrap.querySelector('.modal')).focus();
    return wrap;
  }
  function close(){
    var m = document.getElementById('ui-modal');
    if (m){ m.remove(); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); }
  }
  function trap(e, box){
    var f = box.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
  }

  /* ---------- side panel 480px from the right ---------- */
  var panelFocus = null;
  function sidePanel(title, html, onClose){
    closePanel();
    panelFocus = document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'overlay overlay-panel'; wrap.id = 'ui-panel';
    wrap.innerHTML = '<aside class="side-panel" role="dialog" aria-modal="true" aria-labelledby="ui-panel-h">' +
      '<header class="sp-head"><h2 id="ui-panel-h">' + esc(title) + '</h2>' +
      '<button type="button" class="icon-close" aria-label="Tutup panel"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>' +
      '<div class="sp-body">' + html + '</div></aside>';
    wrap._onClose = onClose;
    wrap.querySelector('.icon-close').addEventListener('click', closePanel);
    wrap.addEventListener('mousedown', function(e){ if (e.target === wrap) closePanel(); });
    wrap.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && !document.getElementById('ui-modal')){ e.preventDefault(); closePanel(); }
      if (e.key === 'Tab' && !document.getElementById('ui-modal')) trap(e, wrap.querySelector('.side-panel'));
    });
    document.body.appendChild(wrap);
    wrap.querySelector('.icon-close').focus();
    return wrap.querySelector('.sp-body');
  }
  function closePanel(){
    var p = document.getElementById('ui-panel');
    if (!p) return;
    if (p._beforeClose && !p._force && p._beforeClose() === false) return;
    var cb = p._onClose; p.remove();
    if (panelFocus && document.contains(panelFocus)) panelFocus.focus();
    if (cb) cb();
  }

  /* ---------- row "..." menu ---------- */
  function rowMenu(btn, items){
    closeRowMenu();
    var m = document.createElement('div');
    m.className = 'menu row-menu'; m.id = 'ui-rowmenu'; m.setAttribute('role', 'menu');
    items.forEach(function(it){
      if (it.sep){ var s = document.createElement('div'); s.className = 'menu-sep'; m.appendChild(s); return; }
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'menu-item'; b.setAttribute('role', 'menuitem');
      b.innerHTML = (it.icon ? icon(it.icon) : '') + '<span>' + esc(it.label) + '</span>' + (it.kbd ? '<kbd>' + esc(it.kbd) + '</kbd>' : '');
      b.addEventListener('click', function(e){ e.stopPropagation(); closeRowMenu(); it.onClick(); });
      m.appendChild(b);
    });
    document.body.appendChild(m);
    var r = btn.getBoundingClientRect();
    m.style.position = 'fixed';
    m.style.top = Math.min(r.bottom + 4, window.innerHeight - m.offsetHeight - 8) + 'px';
    m.style.left = (r.right - m.offsetWidth) + 'px';
    m._btn = btn; btn.setAttribute('aria-expanded', 'true');
    var list = m.querySelectorAll('.menu-item'); list[0].focus();
    m.addEventListener('keydown', function(e){
      var arr = Array.prototype.slice.call(list), i = arr.indexOf(document.activeElement);
      if (e.key === 'ArrowDown'){ e.preventDefault(); arr[(i + 1) % arr.length].focus(); }
      else if (e.key === 'ArrowUp'){ e.preventDefault(); arr[(i - 1 + arr.length) % arr.length].focus(); }
      else if (e.key === 'Escape' || e.key === 'Tab'){ e.preventDefault(); closeRowMenu(true); }
    });
  }
  function closeRowMenu(refocus){
    var m = document.getElementById('ui-rowmenu');
    if (!m) return;
    m._btn.setAttribute('aria-expanded', 'false');
    if (refocus) m._btn.focus();
    m.remove();
  }
  document.addEventListener('mousedown', function(e){ if (!e.target.closest('#ui-rowmenu')) closeRowMenu(); });
  window.addEventListener('scroll', function(){ closeRowMenu(); }, true);

  /* Access tag: ikon + teks, berbeda dari status (titik + teks) */
  var ACC_IC = {public:'globe', donor:'heart', internal:'lock'};
  function accTag(a, name){ return '<span class="acc-tag acc-' + a + '">' + icon(ACC_IC[a] || 'globe') + esc(name || ACCESS[a] || a) + '</span>'; }

  /* Enhancer list bersama: tabel dalam .lp bergulir di dalam panel + pagination */
  var PGS = {};
  function fmtN(n){ return n.toLocaleString('id-ID'); }
  function enhanceList(sec){
    var table = sec.querySelector(':scope > table.table:not(.ak-table)');
    if (!table || sec.querySelector('.pager')) return;
    sec.classList.add('lp-cattag');
    var wrap = document.createElement('div'); wrap.className = 'lp-scroll'; wrap.tabIndex = 0; wrap.setAttribute('aria-label', 'Tabel, bisa digulir');
    table.parentNode.insertBefore(wrap, table); wrap.appendChild(table);
    var rows = [].slice.call(table.tBodies[0] ? table.tBodies[0].rows : []);
    var key = location.hash.split('?')[0], st = PGS[key] || (PGS[key] = {page:1, size:10, total:-1});
    if (st.total !== rows.length){ st.page = 1; st.total = rows.length; }
    var nav = document.createElement('nav'); nav.className = 'pager'; nav.setAttribute('aria-label', 'Navigasi halaman');
    wrap.after(nav);
    function draw(){
      var total = rows.length, pages = Math.max(1, Math.ceil(total / st.size));
      if (st.page > pages) st.page = pages;
      var from = (st.page - 1) * st.size, cur = st.page;
      rows.forEach(function(r, i){ r.hidden = i < from || i >= from + st.size; });
      var nums = [];
      [1, cur - 1, cur, cur + 1, pages].forEach(function(n){ if (n >= 1 && n <= pages && nums.indexOf(n) < 0) nums.push(n); });
      nums.sort(function(a, b){ return a - b; });
      var btns = '', prev = 0;
      nums.forEach(function(n){
        if (n - prev > 1) btns += '<span class="pg-gap" aria-hidden="true">\u2026</span>';
        btns += '<button type="button" class="pg-n" data-pg="' + n + '"' + (n === cur ? ' aria-current="page"' : '') + ' aria-label="Halaman ' + n + '">' + n + '</button>';
        prev = n;
      });
      nav.innerHTML = '<span class="pg-info">Menampilkan <b>' + fmtN(total ? from + 1 : 0) + '\u2013' + fmtN(Math.min(total, from + st.size)) + '</b> dari <b>' + fmtN(total) + '</b></span>' +
        (total > 10 ? '<label class="pg-size">Baris per halaman <select>' + [10, 25, 50, 100].map(function(n){ return '<option value="' + n + '"' + (n === st.size ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' : '') +
        (pages > 1 ? '<div class="pg-btns"><button type="button" class="pg-step" data-pg="' + (cur - 1) + '"' + (cur === 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya">' + icon('chev', 'ic pg-prev') + '</button>' + btns +
          '<button type="button" class="pg-step" data-pg="' + (cur + 1) + '"' + (cur === pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya">' + icon('chev', 'ic pg-next') + '</button></div>' : '');
    }
    nav.addEventListener('click', function(e){ var b = e.target.closest('[data-pg]'); if (!b || b.disabled) return; st.page = +b.dataset.pg; draw(); wrap.scrollTop = 0; var c = nav.querySelector('[aria-current]'); if (c) c.focus(); });
    nav.addEventListener('change', function(e){ st.size = +e.target.value; st.page = 1; draw(); nav.querySelector('select').focus(); });
    draw();
  }
  /* sample avatars (Contoh): same person always gets the same picture, picked from 6 by a hash of the name */
  var AVS = ['koordinator', 'donor', 'admin', 'komunitas', 'peneliti', 'lapangan'];
  function avName(el){
    var w = el.closest('.who, .us-who, .tb-user, button, td, li') || el.parentNode, n = w && w.getAttribute('data-tt');
    if (!n && w){ var st = w.querySelector('strong'), t = st || [].filter.call(w.children, function(x){ return x !== el; })[0] || w; n = (t.innerText || t.textContent || '').split('\n')[0]; }
    return (n || 'x').replace(/\s*Anda$/, '').trim();
  }
  function avatars(){
    document.querySelectorAll('.av:not([data-avi]), .avatar:not([data-avi])').forEach(function(el){
      var n = avName(el), h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
      el.setAttribute('data-avi', AVS[h % AVS.length]);
      el.innerHTML = '<img src="../assets/avatar/' + AVS[h % AVS.length] + '.svg" alt="" width="64" height="64">';
    });
  }
  function scanLists(){ avatars(); document.querySelectorAll('main section.lp').forEach(enhanceList); }
  function watchLists(){
    var main = document.body;
    new MutationObserver(function(){ scanLists(); }).observe(main, {childList:true, subtree:true});
    scanLists();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchLists); else watchLists();

  /* sample editors: a fixed but varied name per sample item (Contoh), so lists do not all say "Superadmin" */
  var EDITORS = ['Admin 1', 'Admin 2', 'Superadmin 2', 'Admin 3', 'Superadmin'];
  function editor(key){ var s = String(key || ""), h = 2166136261; for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return EDITORS[h % EDITORS.length]; }
  function byOf(it, key){ return it && it.sample ? editor(key != null ? key : it.id) : ((it && (it.by || it.updatedBy)) || 'Superadmin'); }
  return {editor:editor, byOf:byOf, PICK:PICK, accTag:accTag, TOPIC_COLOR:TOPIC_COLOR, icon:icon, esc:esc, statusBadge:statusBadge, accessBadge:accessBadge, catTag:catTag, when:when,
          modal:modal, closeModal:close, sidePanel:sidePanel, closePanel:closePanel, rowMenu:rowMenu, STATUS:STATUS};
})();
