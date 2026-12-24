/* PECI Admin shell (brief 3.1). PROTOTYPE: no server. SSO Microsoft and roles are simulated.
   Routing: hash (#/katalog-gajah). Items without permission are not rendered (F-RBAC-03);
   opening their URL directly shows "Akses ditolak". Unknown URLs show the admin 404. */
(function(){
  'use strict';

  var SESSION_KEY = 'peci-admin-session';
  var COLLAPSE_KEY = 'peci-admin-collapsed';

  /* ---------- Roles (demo): SRS 4.2-4.3 ---------- */
  var ROLES = {
    super:  {label:'Super Admin',  perms:['all','konten','data','super']},
    konten: {label:'Admin Konten', perms:['all','konten']},
    data:   {label:'Admin Data',   perms:['all','data']}
  };
  var ROLE_HINT = {super:'Semua menu', konten:'Halaman website, Publikasi', data:'Data & peta'};

  /* ---------- Icons: small, monochrome, used mostly for the collapsed sidebar ---------- */
  var IC = {
    inbox:'<path d="M4 13h4l1.5 2.5h5L16 13h4M4 13l2.5-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>',
    home:'<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    layers:'<path d="M12 4l9 5-9 5-9-5zM3 14l9 5 9-5"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4M12 17h.01"/>',
    footer:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 15h16M8 18h3M14 18h2"/>',
    news:'<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M8 9h8M8 13h8M8 16h5"/>',
    image:'<rect x="4" y="5" width="16" height="14" rx="1"/><circle cx="9" cy="10" r="1.5"/><path d="M4 17l5-5 4 4 2-2 5 5"/>',
    file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    book:'<path d="M3 6c3-1 6-1 9 1v12c-3-2-6-2-9-1zM21 6c-3-1-6-1-9 1v12c3-2 6-2 9-1z"/>',
    hash:'<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
    table:'<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M4 10h16M4 15h16M10 5v14"/>',
    sprout:'<path d="M12 20v-8M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
    leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',
    tool:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17v3h3l5.2-5.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
    db:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    chart:'<path d="M4 4v16h16M7 15l4-4 3 3 5-6"/>',
    users:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3 2.8 3 6"/>',
    shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    menu:'<path d="M4 6h16M4 12h11M4 18h7"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2"/>',
    chev:'<path d="M6 9l6 6 6-6"/>',
    check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  function icon(name, cls){
    if (name === 'elephant') return '<span class="ic ic-mask" style="--m:url(../assets/ic-elephant-wwf.svg)" aria-hidden="true"></span>';
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[name] + '</svg>';
  }

  /* ---------- Navigation (CLAUDE.md "Navigasi") ---------- */
  var NAV = [
    {perm:'all', items:[
      {id:'ringkasan', label:'Ringkasan', icon:'inbox', desc:'Hal yang perlu dikerjakan dan aktivitas terbaru di website PECI.'}
    ]},
    {group:'Halaman website', perm:'konten', items:[
      {id:'home', label:'Home', icon:'home', desc:'Konten halaman Home: hero, highlight, profil PECI, fakta program, pilar program, dan dokumentasi.'},
      {id:'about', label:'About', icon:'info', children:[
        {id:'profil', label:'Profil Program', desc:'Halaman Profil Program di menu About.'},
        {id:'faq', label:'FAQ', desc:'Pertanyaan dan jawaban yang tampil di website.'},
        {id:'contact', label:'Contact Us', desc:'Alamat, email, dan teks halaman Contact Us. Pesan dari form dikirim ke email WWF dan tidak disimpan.'}
      ]},
      {id:'topik', label:'Topik', icon:'layers', children:[
        {id:'topik/wildlife', label:'Wildlife', desc:'Konten halaman topik Wildlife.'},
        {id:'topik/habitat', label:'Habitat', desc:'Konten halaman topik Habitat.'},
        {id:'topik/community', label:'Community', desc:'Konten halaman topik Community.'},
        {id:'topik/livelihood', label:'Livelihood', desc:'Konten halaman topik Livelihood.'}
      ]},
    ]},
    {group:'Publikasi', perm:'konten', items:[
      {id:'berita', label:'Berita & Artikel', icon:'news', desc:'Berita dan artikel bilingual untuk halaman News & Article.'},
      {id:'gallery', label:'Gallery', icon:'image', desc:'Foto dan tautan video YouTube untuk halaman Gallery.'},
      {id:'knowledge', label:'Knowledge', icon:'file', desc:'Dokumen PDF beserta metadata dan hak aksesnya.'},
      {id:'e-learning', label:'E-Learning', icon:'book', desc:'Kartu materi E-Learning dan tautan hero ke LMS.'}
    ]},
    {group:'Data & peta', perm:'data', items:[
      {id:'angka-kunci', label:'Angka Kunci', icon:'hash', desc:'Satu sumber angka utama untuk semua halaman, lengkap dengan satuan, periode, dan sumber.'},
      {id:'dataset', label:'Dataset Statistik', icon:'table', desc:'Dataset CSV untuk grafik tren, seperti populasi, konflik, dan tutupan lahan.'},
      {id:'data-petani', label:'Data Petani', icon:'sprout', desc:'Data petani dari CSV, tanpa identitas dan koordinat personal.'},
      {id:'katalog-gajah', label:'Katalog Gajah', icon:'elephant', desc:'Data per individu gajah. Komposisi gender dan usia dihitung otomatis.'},
      {id:'katalog-pakan', label:'Katalog Pakan', icon:'leaf', desc:'Jenis tumbuhan pakan gajah yang tampil di website.'},
      {id:'teknologi', label:'Teknologi Konservasi', icon:'tool', desc:'Teknologi konservasi yang tampil di website.'},
      {id:'layer-peta', label:'Layer Peta', icon:'map', desc:'Layer GeoJSON atau SHP ZIP untuk Peta Wilayah Kerja dan Peta Interaktif.'},
      {id:'master-data', label:'Master Data', icon:'db', desc:'Daftar acuan yang dipakai modul lain.'}
    ]},
    {group:'Analytics', perm:'super', items:[
      {id:'analytics', label:'Analytics', icon:'chart', desc:'Statistik pengunjung dari GA4, diambil otomatis dan hanya bisa dibaca.'}
    ]},
    {group:'Akses & sistem', perm:'super', items:[
      {id:'pengguna', label:'Pengguna', icon:'users', desc:'Akun yang boleh masuk ke Admin PECI lewat SSO Microsoft.'},
      {id:'role', label:'Role & Permission', icon:'shield', desc:'Role dan fitur yang boleh diakses setiap role.'},
      {id:'navigasi', label:'Navigasi', icon:'menu', desc:'Susunan menu navigasi website.'},
      {id:'activity-log', label:'Activity Log', icon:'history', desc:'Catatan siapa mengubah apa, dan kapan.'}
    ]}
  ];

  /* flat index: id -> {item, group, perm, parent} */
  var INDEX = {};
  NAV.forEach(function(g){
    g.items.forEach(function(it){
      if (it.children){ INDEX[it.id] = {item:it, group:g, isParent:true}; it.children.forEach(function(c){ INDEX[c.id] = {item:c, group:g, parent:it}; }); }
      else INDEX[it.id] = {item:it, group:g};
    });
  });

  /* ---------- State ---------- */
  function load(k){ try { return JSON.parse(localStorage.getItem(k)); } catch (e){ return null; } }
  function save(k, v){ try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
  var session = load(SESSION_KEY);
  syncRoles();
  if (session && !ROLES[session.role]) session = null;
  /* 'konten' / 'data' also hold for any role with at least one feature of that kind (Role & Permission), e.g. Admin Konten */
  var KIND = {konten:['home','about','topik','faq','berita','gallery','knowledge','e-learning'], data:['angka-kunci','dataset','data-petani','katalog-gajah','katalog-pakan','teknologi','layer-peta','master-data']};
  function can(perm){
    if (!session || !ROLES[session.role]) return false;
    var r = ROLES[session.role]; if (r.perms.indexOf(perm) > -1) return true;
    return !!KIND[perm] && KIND[perm].some(function(f){ return r.feat && r.feat[f] && r.feat[f] !== 'none'; });
  }
  /* Feature permissions from Role & Permission (role.js): an item renders only if its feature is not 'none'.
     Ringkasan: every admin. Akses & sistem: Super Admin only (brief 3.9). Topik/* share one feature 'topik'. */
  function syncRoles(){
    if (!window.PECI_ROLE) return;
    var list = PECI_ROLE.list().filter(function(r){ return r.locked !== 'donor'; }), next = {};
    list.forEach(function(r){ next[r.id] = {label:r.name, feat:r.perms || {}, perms:['all'].concat(r.locked === 'super' ? ['konten','data','super'] : [])}; });
    ROLES = next;
    if (session && !ROLES[session.role]){ session.role = 'super'; save(SESSION_KEY, session); }
  }
  function level(feature){ if (!session || !ROLES[session.role]) return 'none'; var r = ROLES[session.role]; feature = {profil:'about', contact:'about'}[feature] || feature; return r.perms.indexOf('super') > -1 ? 'publish' : (r.feat[feature] || 'none'); }
  function canItem(id, g){
    if (!session || !ROLES[session.role]) return false;
    if (g.perm === 'all') return true;
    if (g.group === 'Akses & sistem') return can('super');
    return level(id.split('/')[0]) !== 'none';
  }

  var $ = function(s, r){ return (r || document).querySelector(s); };
  var app = $('#app'), loginEl = $('#login'), main = $('#main');

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg, action){
    /* action (optional): {label, onClick}, e.g. Urungkan. Stays longer so it can be reached. */
    var t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    if (action){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'toast-act'; b.textContent = action.label;
      b.addEventListener('click', function(){ t.classList.remove('show'); action.onClick(); });
      t.appendChild(b);
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove('show'); }, action ? 6000 : 3200);
  }

  /* ---------- Sidebar ---------- */
  var openParents = {}, navShut = {};
  try { navShut = JSON.parse(localStorage.getItem('peci-admin-navgroups')) || {}; } catch (e){ navShut = {}; }
  function renderNav(current){
    var html = '';
    NAV.forEach(function(g){
      var vis = g.items.filter(function(it){ return canItem(it.id, g); });
      if (!vis.length) return;                  /* no permission: not rendered, group label included */
      var gs = g.group ? slug(g.group) : '', hasCur = vis.some(function(it){ return it.id === current || (it.children || []).some(function(c){ return c.id === current; }); });
      var shut = gs && navShut[gs] && !hasCur;
      if (g.group) html += '<button type="button" class="nav-group-label nav-group-btn" id="g-' + gs + '" data-group="' + gs + '" aria-expanded="' + !shut + '" aria-controls="gl-' + gs + '">' +
        '<span>' + g.group + '</span>' + icon('chev', 'ic-sm chev') + '</button>';
      html += '<ul' + (g.group ? ' id="gl-' + gs + '" aria-labelledby="g-' + gs + '"' + (shut ? ' class="is-shut"' : '') : (html ? ' class="nav-solo"' : '')) + '>';
      vis.forEach(function(it){
        if (it.children){
          var childActive = it.children.some(function(c){ return c.id === current; });
          if (childActive) openParents[it.id] = true;
          var open = !!openParents[it.id];
          html += '<li><button type="button" class="nav-link nav-parent' + (childActive ? ' has-active' : '') + '" data-parent="' + it.id + '" data-tip="' + it.label + '" aria-expanded="' + open + '" aria-controls="sub-' + it.id + '">' +
            icon(it.icon) + '<span class="nav-label">' + it.label + '</span>' + icon('chev', 'ic-sm chev') + '</button>' +
            '<ul class="nav-sub" id="sub-' + it.id + '"' + (open ? '' : ' hidden') + '>';
          it.children.forEach(function(c){
            html += '<li><a class="nav-link" href="#/' + c.id + '"' + (c.id === current ? ' aria-current="page"' : '') + ' title="' + c.label + '"><span class="nav-label">' + c.label + '</span></a></li>';
          });
          html += '</ul></li>';
        } else {
          html += '<li><a class="nav-link" href="#/' + it.id + '" data-tip="' + it.label + '"' + (it.id === current ? ' aria-current="page"' : '') + '>' +
            icon(it.icon) + '<span class="nav-label">' + it.label + '</span></a></li>';
        }
      });
      html += '</ul>';
    });
    $('#nav').innerHTML = html;
    syncCollapsedActive();
  }
  function slug(s){ return s.toLowerCase().replace(/[^a-z]+/g, '-'); }

  /* collapsed: sub-items are hidden, so the parent carries the active line */
  function syncCollapsedActive(){
    var collapsed = app.classList.contains('collapsed');
    document.querySelectorAll('.nav-parent').forEach(function(b){
      b.classList.toggle('has-active-collapsed', collapsed && b.classList.contains('has-active'));
    });
  }

  $('#nav').addEventListener('click', function(e){
    var gb = e.target.closest('.nav-group-btn');
    if (gb){ var k = gb.dataset.group, open = gb.getAttribute('aria-expanded') === 'true', ul = document.getElementById('gl-' + k);
      if (open && ul.querySelector('[aria-current="page"]')){ toast('Bagian ini berisi halaman yang sedang dibuka.'); return; }
      gb.setAttribute('aria-expanded', String(!open)); ul.classList.toggle('is-shut', open); navShut[k] = open;
      try { localStorage.setItem('peci-admin-navgroups', JSON.stringify(navShut)); } catch (x){} return; }
    var b = e.target.closest('.nav-parent');
    if (!b) return;
    var id = b.dataset.parent;
    if (app.classList.contains('collapsed')){ setCollapsed(false); openParents[id] = true; }
    else openParents[id] = !openParents[id];
    b.setAttribute('aria-expanded', String(!!openParents[id]));
    $('#sub-' + id).hidden = !openParents[id];
  });

  function setCollapsed(on){
    app.classList.toggle('collapsed', on);
    var btn = $('#collapse-btn');
    btn.setAttribute('aria-expanded', String(!on));
    btn.querySelector('.nav-label').textContent = on ? 'Lebarkan sidebar' : 'Ciutkan sidebar';
    btn.setAttribute('aria-label', on ? 'Lebarkan sidebar' : 'Ciutkan sidebar');
    save(COLLAPSE_KEY, on);
    hideTip();
    syncCollapsedActive();
  }
  $('#collapse-btn').addEventListener('click', function(){ setCollapsed(!app.classList.contains('collapsed')); });

  /* tooltip in collapsed mode (fixed, so the scrolling nav does not clip it) */
  var tip = $('#tip');
  function showTip(el){
    if (!app.classList.contains('collapsed') || !el.dataset.tip) return;
    var r = el.getBoundingClientRect();
    tip.textContent = el.id === 'collapse-btn' ? 'Lebarkan sidebar' : el.dataset.tip;
    tip.hidden = false;
    tip.style.left = (r.right + 8) + 'px';
    tip.style.top = (r.top + r.height / 2 - tip.offsetHeight / 2) + 'px';
  }
  function hideTip(){ tip.hidden = true; }
  var sidebar = $('.sidebar');
  ['mouseover', 'focusin'].forEach(function(ev){
    sidebar.addEventListener(ev, function(e){ var el = e.target.closest('[data-tip]'); if (el) showTip(el); });
  });
  ['mouseout', 'focusout'].forEach(function(ev){ sidebar.addEventListener(ev, hideTip); });
  $('#nav').addEventListener('scroll', hideTip);

  /* ---------- Account menu + role demo ---------- */
  var acctBtn = $('#acct-btn'), menu = $('#acct-menu');
  function renderRoleItems(){
    var html = '';
    Object.keys(ROLES).forEach(function(k){
      html += '<button type="button" class="menu-item" role="menuitemradio" data-role="' + k + '" aria-checked="' + (session && session.role === k) + '">' +
        icon('check', 'check') + '<span>' + ROLES[k].label + '</span></button>';
    });
    $('#role-items').innerHTML = html;
    $('#acct-role').textContent = session ? ROLES[session.role].label : '';
    if (session && session.name) document.querySelectorAll('.acct-name').forEach(function(n){ n.textContent = session.name; });
  }
  function menuItems(){ return Array.prototype.slice.call(menu.querySelectorAll('.menu-item')); }
  function openMenu(focusFirst){
    menu.hidden = false; acctBtn.setAttribute('aria-expanded', 'true');
    var items = menuItems(), checked = menu.querySelector('[aria-checked="true"]');
    if (focusFirst) (checked || items[0]).focus();
  }
  function closeMenu(returnFocus){
    if (menu.hidden) return;
    menu.hidden = true; acctBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) acctBtn.focus();
  }
  acctBtn.addEventListener('click', function(){ menu.hidden ? openMenu(false) : closeMenu(false); });
  acctBtn.addEventListener('keydown', function(e){
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openMenu(true); }
  });
  menu.addEventListener('keydown', function(e){
    var items = menuItems(), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown'){ e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp'){ e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Home'){ e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End'){ e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === 'Escape'){ e.preventDefault(); closeMenu(true); }
    else if (e.key === 'Tab'){ closeMenu(false); }
  });
  menu.addEventListener('click', function(e){
    var b = e.target.closest('[data-role]');
    if (!b) return;
    if (b.dataset.role !== session.role){
      session.role = b.dataset.role; save(SESSION_KEY, session);
      renderRoleItems(); route();
      toast('Role diganti ke ' + ROLES[session.role].label + '.');
    }
    closeMenu(true);
  });
  document.addEventListener('click', function(e){ if (!e.target.closest('.acct')) closeMenu(false); });

  /* ---------- Logout ---------- */
  var justLoggedOut = false;
  document.addEventListener('click', function(e){
    if (!e.target.closest('.js-logout')) return;
    closeMenu(false);
    session = null; save(SESSION_KEY, null);
    location.href = '../index.html';   /* logout returns to the public landing page */
  });

  /* ---------- Pages ---------- */
  var renderToken = 0;
  function setCrumbs(parts){
    $('#crumbs').innerHTML = parts.map(function(p, i){
      var last = i === parts.length - 1;
      return '<li' + (last ? ' aria-current="page"' : '') + ' title="' + p + '">' + p + '</li>';
    }).join('');
  }
  function skeleton(){
    return '<div class="page" aria-busy="true" aria-label="Memuat halaman">' +
      '<div class="skel" style="width:240px;height:32px"></div>' +
      '<div class="skel" style="width:420px;max-width:100%;height:14px;margin-top:14px"></div>' +
      '<div class="skel" style="width:640px;max-width:100%;height:150px;margin-top:40px;border-radius:8px"></div></div>';
  }
  function page(title, desc, body){
    return '<div class="page"><h1 class="page-title" tabindex="-1">' + title + '</h1>' +
      (desc ? '<p class="page-desc">' + desc + '</p>' : '') + body + '</div>';
  }
  function show(html, title, crumbs, focus){
    var token = ++renderToken;
    setCrumbs(crumbs);
    document.title = title + ' · PECI Admin';
    main.innerHTML = skeleton();
    main.scrollTop = 0;
    setTimeout(function(){
      if (token !== renderToken) return;
      main.innerHTML = html;
      if (focus){ var h = main.querySelector('.page-title'); if (h) h.focus({preventScroll:true}); }
    }, 350);
  }

  var rkState = 'contoh';
  function ringkasan(focus){
    var token = ++renderToken;
    setCrumbs(['Ringkasan']);
    document.title = 'Ringkasan · PECI Admin';
    main.innerHTML = PECI_RINGKASAN.skeleton();
    setTimeout(function(){
      if (token !== renderToken) return;
      main.innerHTML = PECI_RINGKASAN.render(can, rkState);
      var sel = main.querySelector('#rk-state');
      sel.addEventListener('change', function(){ rkState = sel.value; ringkasan(false); setTimeout(function(){ var s = main.querySelector('#rk-state'); if (s) s.focus(); }, 520); });
      if (focus){ var h = main.querySelector('.page-title'); if (h) h.focus({preventScroll:true}); }
    }, 500);
  }

  function placeholder(entry, focus){
    if (entry.item.id === 'ringkasan') return ringkasan(focus);
    var it = entry.item, crumbs = [];
    if (entry.group.group) crumbs.push(entry.group.group);
    if (entry.parent) crumbs.push(entry.parent.label);
    crumbs.push(it.label);
    var back = it.id === 'ringkasan' ? '' : '<a class="btn" href="#/ringkasan">Kembali ke Ringkasan</a>';
    var body = '<section class="empty" aria-labelledby="empty-h">' +
      '<h2 id="empty-h">Modul ini sedang disiapkan</h2>' +
      '<p>Belum ada data yang bisa dilihat atau diubah dari halaman ini. Website publik tidak terpengaruh.</p>' + back + '</section>';
    show(page(it.label, it.desc, body), it.label, crumbs, focus);
  }

  function denied(entry, focus){
    var need = entry.group.group === 'Akses & sistem' ? 'Akses & sistem (hanya Super Admin)' : (entry.parent ? entry.parent.label : entry.item.label) + ' (atur di Role & Permission)';
    var body = '<section class="empty" aria-labelledby="empty-h">' +
      '<h2 id="empty-h">Role Anda tidak punya izin untuk ' + entry.item.label + '</h2>' +
      '<p>Halaman ini hanya untuk role dengan izin ' + need + '. Role Anda saat ini: ' + ROLES[session.role].label + '. Bila Anda memerlukan akses, hubungi Super Admin.</p>' +
      '<dl class="contact"><dt>Super Admin</dt><dd><span class="tag-confirm">Nama perlu konfirmasi</span></dd>' +
      '<dt>Kontak</dt><dd><span class="tag-confirm">Email perlu konfirmasi</span></dd></dl>' +
      '<a class="btn" href="#/ringkasan">Ke Ringkasan</a></section>';
    show(page('Akses ditolak', 'Anda masuk sebagai ' + ROLES[session.role].label + '.', body), 'Akses ditolak', ['Akses ditolak'], focus);
  }

  function notFound(focus){
    var body = '<section class="empty" aria-labelledby="empty-h">' +
      '<h2 id="empty-h">Alamat ini tidak ada di Admin PECI</h2>' +
      '<p>Mungkin tautannya salah ketik atau halamannya sudah dipindah. Pilih menu di sidebar, atau mulai dari Ringkasan.</p>' +
      '<a class="btn btn-primary" href="#/ringkasan">Ke Ringkasan</a></section>';
    show(page('Halaman tidak ditemukan', '', body), 'Halaman tidak ditemukan', ['Halaman tidak ditemukan'], focus);
  }

  /* ---------- Login ---------- */
  var msBtn = $('#ms-btn'), loginMsg = $('#login-msg');
  function loginMessage(kind, html){
    loginMsg.className = 'login-msg ' + kind;
    loginMsg.innerHTML = html;
    loginMsg.hidden = !html;
  }
  function setBusy(on){
    msBtn.setAttribute('aria-busy', String(on));
    msBtn.disabled = on;
    msBtn.querySelector('.ms-label').textContent = on ? 'Menghubungkan ke Microsoft…' : 'Masuk dengan Microsoft';
    var logo = msBtn.querySelector('.ms-logo'), sp = msBtn.querySelector('.spinner');
    logo.style.display = on ? 'none' : '';   /* SVG has no .hidden property */
    if (on && !sp){ sp = document.createElement('span'); sp.className = 'spinner'; sp.setAttribute('aria-hidden', 'true'); msBtn.insertBefore(sp, logo); }
    if (!on && sp) sp.remove();
  }
  msBtn.addEventListener('click', function(){
    loginMessage('', '');
    setBusy(true);
    var result = $('#demo-result').value;
    setTimeout(function(){
      setBusy(false);
      if (result === 'fail'){
        loginMessage('err', '<p>Login tidak berhasil. Coba lagi dalam beberapa saat.</p><p>Bila masih gagal, hubungi Super Admin.</p>');
        msBtn.focus();
        if (window.PECI_LOG) PECI_LOG.add({actor:'Superadmin', action:'login_fail', module:'Login', result:'fail', note:'Microsoft tidak berhasil memverifikasi'});
      } else if (result === 'notlisted'){
        if (window.PECI_LOG) PECI_LOG.add({actor:'akun.lain@wwf.id', action:'login_fail', module:'Login', result:'fail', note:'Akun tidak terdaftar sebagai admin PECI'});
        loginMessage('err', '<p>Akun Microsoft Anda belum terdaftar sebagai admin PECI.</p><p>Minta Super Admin menambahkan akun Anda, atau masuk dengan akun lain.</p>' +
          '<button type="button" class="link-btn" id="other-acct">Masuk dengan akun lain</button>');
        $('#other-acct').focus();
      } else {
        session = {role:result}; save(SESSION_KEY, session);
        if (window.PECI_LOG) PECI_LOG.add({actor:'Superadmin', action:'login', module:'Login'});
        location.hash = '#/ringkasan';
        toast('Masuk sebagai ' + ROLES[result].label + '.');
      }
    }, 1200);
  });
  loginMsg.addEventListener('click', function(e){
    if (e.target.id === 'other-acct'){ loginMessage('', ''); msBtn.focus(); }
  });

  function showLogin(){
    app.hidden = true; loginEl.hidden = false;
    document.title = 'Masuk · PECI Admin';
    setBusy(false);
    if (justLoggedOut){ loginMessage('info', '<p>Anda sudah keluar dari Admin PECI.</p>'); justLoggedOut = false; }
  }

  /* ---------- Module helpers (shared with berita.js and later modules) ---------- */
  var helpers = {
    main: main, setCrumbs: setCrumbs, toast: toast, can: can, level: level,
    token: function(){ return ++renderToken; }, current: function(){ return renderToken; },
    syncHash: function(){ lastHash = location.hash; }
  };
  var MODULES = {berita: window.PECI_BERITA, gallery: window.PECI_GALLERY, knowledge: window.PECI_KNOWLEDGE, 'e-learning': window.PECI_ELEARNING, pengguna: window.PECI_PENGGUNA, role: window.PECI_ROLE, navigasi: window.PECI_NAV, 'activity-log': window.PECI_LOG, 'angka-kunci': window.PECI_ANGKA, dataset: window.PECI_DATASET, 'data-petani': window.PECI_DATASET.petani, 'katalog-gajah': window.PECI_KATALOG, 'katalog-pakan': window.PECI_PAKAN, teknologi: window.PECI_TEKNO, 'layer-peta': window.PECI_LAYER, 'master-data': window.PECI_MASTER, home: window.PECI_HOME, profil: window.PECI_PROFIL, faq: window.PECI_FAQ, contact: window.PECI_CONTACT, topik: window.PECI_TOPIK};

  /* ---------- Router ---------- */
  var firstRender = true;
  function route(){
    var path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
    if (path === 'login'){
      if (session){ location.replace('#/ringkasan'); return; }
      showLogin(); return;
    }
    if (!session){ location.replace('#/login'); return; }
    if (!path){ location.replace('#/ringkasan'); return; }

    loginEl.hidden = true; app.hidden = false;
    if (window.PECI_UI && PECI_UI.closePanel) PECI_UI.closePanel();   /* a side panel never outlives its page */
    var focus = !firstRender; firstRender = false;
    /* signed in from the website (auth.js): confirm once who is signed in */
    try { if (sessionStorage.getItem('peci-admin-welcome')){ sessionStorage.removeItem('peci-admin-welcome');
      setTimeout(function(){ toast('Masuk sebagai ' + (session.name || 'Superadmin') + ' (' + ROLES[session.role].label + ').'); }, 400); } } catch (e){}
    var base = path.split('/')[0], sub = path.slice(base.length + 1);
    var mod = MODULES[base] && INDEX[base] ? MODULES[base] : null;
    var entry = mod ? INDEX[base] : INDEX[path];
    syncRoles(); renderRoleItems();
    var ok = entry && canItem(mod ? base : path, entry.group);
    renderNav(ok ? (mod && !INDEX[path] ? base : path) : null);
    if (mod && ok){ mod.render(sub, helpers); if (focus) setTimeout(function(){ var h = main.querySelector('.page-title'); if (h) h.focus({preventScroll:true}); }, 400); }
    else if (!entry) notFound(focus);
    else if (!ok) denied(entry, focus);
    else placeholder(entry, focus);
  }

  setCollapsed(load(COLLAPSE_KEY) === true || (load(COLLAPSE_KEY) === null && window.innerWidth < 1024));
  /* unsaved-changes guard: a module may block leaving (berita form) */
  var lastHash = location.hash, allowNext = false;
  window.addEventListener('hashchange', function(){
    var target = location.hash;
    var g = null;
    Object.keys(MODULES).forEach(function(k){ if (MODULES[k] && MODULES[k].guard && MODULES[k].guard.dirty()) g = MODULES[k].guard; });
    if (g && !allowNext && !g.allows(target)){
      history.replaceState(null, '', lastHash);
      g.ask(function(){ allowNext = true; location.hash = target; });
      return;
    }
    allowNext = false; lastHash = target;
    route();
  });
  route();
})();
