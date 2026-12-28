/* Site Configuration (brief 3.10, layout N1): live preview on top, editable list below; tabs Menu header / Footer / Mitra / Tombol Donasi.
   DRD DS-CMS-007 (fixed supported menu structure: label ID/EN, order, visible), DS-CMS-006 (partners & logos), DS-CMS-008 (footer & site settings).
   Decisions 23 Des 2026: only existing menu items (no add), no moving between groups, Donasi + footer + partner logos live here
   (sidebar "Mitra & Footer" removed), changes go live on save. Changes are written to Activity Log.
   EN labels for items the website shows only in Indonesian are draft translations: perlu konfirmasi. */
window.PECI_NAV = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-nav-v1', MAXLOGO = 15 * 1024 * 1024, MAXFOOT = 6; /* MAXFOOT: usulan, perlu konfirmasi */
  var PAGES = [['index.html', 'Home'], ['profil.html', 'Profil Program'], ['faq.html', 'FAQ'], ['contact.html', 'Contact Us'], ['peta-interaktif.html', 'Peta Interaktif'],
    ['wildlife.html', 'Wildlife'], ['habitat.html', 'Habitat'], ['community.html', 'Community'], ['livelihood.html', 'Livelihood'], ['knowledge.html', 'Knowledge'],
    ['elearning.html', 'E-Learning'], ['berita.html', 'Berita & Artikel'], ['galeri.html', 'Galeri'], ['volunteer.html', 'Volunteer']];
  function pageName(u){ if (u === 'donate') return 'Sama dengan tombol Donasi'; var p = PAGES.filter(function(x){ return x[0] === u; })[0]; return p ? p[1] : u; }
  function isPage(u){ return PAGES.some(function(p){ return p[0] === u; }); }
  function extOk(u){ return /^https:\/\/\S+\.\S+/.test(u); }
  var A, saved, D, tab = 'footer', lang = 'id', state = 'normal', demoFail = false;

  function L(id, en){ return {id:id, en:en}; }
  function seed(){
    return {
      header:[
        {key:'about', label:L('ABOUT', 'ABOUT'), show:true, children:[
          {key:'profil', label:L('PROFIL PROGRAM', 'PROGRAM PROFILE'), url:'profil.html', show:true},
          {key:'faq', label:L('FAQ', 'FAQ'), url:'faq.html', show:true},
          {key:'contact', label:L('CONTACT US', 'CONTACT US'), url:'contact.html', show:true}]},
        {key:'topic', label:L('TOPIC', 'TOPIC'), show:true, children:[
          {key:'peta', label:L('PETA INTERAKTIF', 'INTERACTIVE MAP'), url:'peta-interaktif.html', show:true},
          {key:'wildlife', label:L('WILDLIFE', 'WILDLIFE'), url:'wildlife.html', show:true},
          {key:'habitat', label:L('HABITAT', 'HABITAT'), url:'habitat.html', show:true},
          {key:'community', label:L('COMMUNITY', 'COMMUNITY'), url:'community.html', show:true},
          {key:'livelihood', label:L('LIVELIHOOD', 'LIVELIHOOD'), url:'livelihood.html', show:true}]},
        {key:'knowledge', label:L('KNOWLEDGE','KNOWLEDGE'), url:'knowledge.html', show:true},
        {key:'elearning', label:L('E-LEARNING','E-LEARNING'), url:'elearning.html', show:true},
        {key:'berita', label:L('BERITA & ARTIKEL', 'NEWS & ARTICLES'), url:'berita.html', show:true},
        {key:'galeri', label:L('GALERI', 'GALLERY'), url:'galeri.html', show:true},
        {key:'volunteer', label:L('VOLUNTEER', 'VOLUNTEER'), url:'volunteer.html', show:true}],
      donate:{label:L('DONASI', 'DONATE'), url:'https://membership.wwf.id/en/berbagiruang/aceh'},
      footer:{
        address:'Jl. Kuala Raja, Dusun Arun, Desa Ujong Blang,\nKec. Kuala, Kab. Bireuen, Aceh', email:'peusanganinitiative@wwf.id',
        links:[{key:'f-donasi', label:L('DONASI', 'DONATE'), url:'donate', show:true}, {key:'f-volunteer', label:L('VOLUNTEER', 'VOLUNTEER'), url:'volunteer.html', show:true},
          {key:'f-contact', label:L('HUBUNGI KAMI', 'CONTACT US'), url:'contact.html', show:true}, {key:'f-faq', label:L('FAQ', 'FAQ'), url:'faq.html', show:true}],
        social:[{key:'facebook', name:'Facebook', url:'https://www.facebook.com/WWFIndonesia'}, {key:'instagram', name:'Instagram', url:'https://www.instagram.com/wwf_id/'}, {key:'youtube', name:'YouTube', url:'https://www.youtube.com/@WWFIndonesia'}, {key:'linkedin', name:'LinkedIn', url:'https://www.linkedin.com/company/wwf-indonesia/'}],
        legal:[{key:'privacy', label:L('Kebijakan Privasi', 'Privacy Policy'), url:''}, {key:'terms', label:L('Syarat Penggunaan', 'Terms of Use'), url:''}],
        copy:L('\u00a9 2026 WWF Indonesia. Hak cipta dilindungi.', '\u00a9 2026 WWF Indonesia. All rights reserved.')},
      partners:[
        {id:'p1', name:'Pemerintah Aceh', img:'../assets/footer/partner1.svg', url:'', show:true},
        {id:'p2', name:'Mitra', img:'../assets/footer/partner2.svg', url:'', show:true},
        {id:'p3', name:'HSBC', img:'../assets/footer/partner3-hsbc.svg', url:'', show:true},
        {id:'p4', name:'UK International Development', img:'../assets/footer/partner4.svg', url:'', show:true},
        {id:'p5', name:'Mitra', img:'../assets/footer/partner5.svg', url:'', show:true}],
      updatedAt:Date.now() - 20 * 864e5, updatedBy:'Superadmin 2'
    };
  }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function load(){ try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e){ saved = null; } if (!saved || !saved.header){ saved = seed(); persist(); }
    if (window.PECI_CONTACT && PECI_CONTACT.email) saved.footer.email = PECI_CONTACT.email(); }   /* email footer = email Contact Us (satu sumber) */
  function persist(){ try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch (e){ return false; } }

  /* flat field list for diff + Activity Log */
  function flat(d){
    var o = [];
    function lab(path, name, l){ o.push([path + '.id', name + ' (ID)', l.id]); o.push([path + '.en', name + ' (EN)', l.en]); }
    d.header.forEach(function(g, i){
      var gn = g.label.id; lab('h.' + g.key, 'Header ' + gn, g.label); o.push(['h.' + g.key + '.show', 'Header ' + gn + ': tampil', g.show ? 'Tampil' : 'Tersembunyi']);
      (g.children || []).forEach(function(c, j){ var cn = gn + ' \u203a ' + c.label.id; lab('h.' + c.key, 'Header ' + cn, c.label); o.push(['h.' + c.key + '.show', 'Header ' + cn + ': tampil', c.show ? 'Tampil' : 'Tersembunyi']); });
    });
    function ord(key, name, list, lbl){ o.push(['o.' + key, name, list.map(lbl).join(', ')]); }
    ord('h', 'Urutan menu header', d.header, function(x){ return x.label.id; });
    d.header.forEach(function(g){ if (g.children) ord('h.' + g.key, 'Urutan submenu ' + g.label.id, g.children, function(x){ return x.label.id; }); });
    lab('donate', 'Tombol Donasi', d.donate.label); o.push(['donate.url', 'Tombol Donasi: URL', d.donate.url]);
    for(const key of ['cs','copies'])o.push(['f.'+key,key==='cs'?'Bantuan akun':'Permintaan PDF',d.footer[key]||'']);
    o.push(['f.address', 'Footer: alamat', d.footer.address]); o.push(['f.email', 'Footer: email kontak', d.footer.email]);
    d.footer.links.forEach(function(l, i){ o.push(['f.' + l.key + '.ex', 'Menu footer ' + l.label.id, 'ada']); if (l.custom) o.push(['f.' + l.key + '.url', 'Footer ' + l.label.id + ': tujuan', l.url]); lab('f.' + l.key, 'Footer ' + l.label.id, l.label); o.push(['f.' + l.key + '.show', 'Footer ' + l.label.id + ': tampil', l.show ? 'Tampil' : 'Tersembunyi']); });
    d.footer.social.forEach(function(s){ o.push(['f.s.' + s.key, 'Footer: ' + s.name, s.url]); });
    d.footer.legal.forEach(function(s){ lab('f.l.' + s.key, 'Footer ' + s.label.id, s.label); o.push(['f.l.' + s.key + '.url', 'Footer ' + s.label.id + ': URL', s.url]); });
    lab('f.copy', 'Footer: hak cipta', d.footer.copy);
    ord('f', 'Urutan menu footer', d.footer.links, function(x){ return x.label.id; });
    ord('p', 'Urutan logo mitra', d.partners, function(x){ return x.name; });
    var ids = {}; d.partners.forEach(function(p, i){ ids[p.id] = 1; o.push(['p.' + p.id, 'Mitra ' + p.name, 'ada']); o.push(['p.' + p.id + '.name', 'Mitra ' + p.name + ': nama', p.name]); o.push(['p.' + p.id + '.url', 'Mitra ' + p.name + ': URL', p.url]); o.push(['p.' + p.id + '.show', 'Mitra ' + p.name + ': tampil', p.show ? 'Tampil' : 'Tersembunyi']); o.push(['p.' + p.id + '.img', 'Mitra ' + p.name + ': logo', p.img.slice(0, 40)]); });
    return o;
  }
  function diff(){
    var a = {}, b = {}, out = [];
    flat(saved).forEach(function(x){ a[x[0]] = x; }); flat(D).forEach(function(x){ b[x[0]] = x; });
    Object.keys(b).forEach(function(k){
      var isNewP = /^p\.[^.]+/.test(k) && !a[k.split('.').slice(0, 2).join('.')];
      if (isNewP){ if (/^p\.[^.]+$/.test(k)) out.push(['Mitra ' + b[k + '.name'][2], '', 'ditambahkan']); return; }
      if (!a[k] && /^f\.[^.]+\.ex$/.test(k)){ out.push([b[k][1], '', 'ditambahkan']); return; }
      if (!a[k] || a[k][2] === b[k][2]) return;
      out.push(/\.img$/.test(k) ? [b[k][1], 'logo lama', 'logo baru'] : [b[k][1], a[k][2], b[k][2]]);
    });
    Object.keys(a).forEach(function(k){ if (/^f\.[^.]+\.ex$/.test(k) && !b[k]) out.push([a[k][1], 'ada', 'dihapus']); });
    Object.keys(a).forEach(function(k){ if (/^p\.[^.]+$/.test(k) && !b[k]) out.push(['Mitra ' + a[k + '.name'][2], 'ada', 'dihapus']); });
    return out;
  }
  function dirty(){ return !!D && diff().length > 0; }

  /* ---------- page ---------- */
  function render(sub, helpers){
    A = helpers; load(); saved.header=seed().header;
    if(!saved.footer.legal.some(l=>l.key==='cookies'))saved.footer.legal.push({key:'cookies',label:{id:'Kebijakan Cookie',en:'Cookie Policy'},url:''});
    if (sub){ A.main.innerHTML = '<div class="page"><section class="empty"><h1 class="page-title" tabindex="-1">Halaman tidak ditemukan</h1><a class="btn" href="#/site">Kembali ke Site Configuration</a></section></div>'; return; }
    A.setCrumbs(['Akses & sistem', 'Site Configuration']); document.title = 'Site Configuration \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:200px;height:32px"></div><div class="skel" style="height:120px;margin-top:36px;border-radius:8px"></div><div class="skel" style="height:320px;margin-top:16px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()){ if (!D) D = clone(saved); draw(); } }, 350);
  }
  function L2(l){ return l[lang] || l.id; }
  function urlFor(u){ return u === 'donate' ? D.donate.url : u; }

  /* Preview = real website markup + assets/css/base.css inside an iframe, scaled from 1440px to fit. */
  var ROOT = new URL('../', location.href).href;
  function siteHTML(){
    var chev = '<img src="assets/ic-chevron-white.svg" alt="">';
    if (tab === 'header' || tab === 'donate'){
      return '<header class="site-header"><div class="left"><a class="logo-box"><img src="assets/wwf-logo.svg" alt="WWF" width="64" height="72"></a><nav class="main-nav">' +
        D.header.filter(function(g){ return g.show; }).map(function(g){
          var kids = (g.children || []).filter(function(c){ return c.show; });
          if (!g.children) return '<div class="nav-item"><a class="nav-link">' + esc(L2(g.label)) + '</a></div>';
          return '<div class="nav-item"><button class="nav-link">' + esc(L2(g.label)) + ' ' + chev + '</button><div class="dropdown">' + kids.map(function(c){ return '<a>' + esc(L2(c.label)) + '</a>'; }).join('') + '</div></div>';
        }).join('') + '</nav></div><div class="right"><div class="nav-item lang-item"><button class="nav-link lang-switch"><span class="lang-code">' + (lang === 'id' ? 'IND' : 'ENG') + '</span> ' + chev + '</button></div>' +
        '<a class="btn btn-primary">' + esc(L2(D.donate.label)) + '</a><a class="account-action">' + (lang === 'id' ? 'MASUK' : 'LOGIN') + '</a></div></header>' +
        (tab === 'header' ? '<div class="pv-space"></div>' : '');
    }
    var vis = D.partners.filter(function(p){ return p.show; }), SOC = {facebook:1, instagram:1, youtube:1, linkedin:1};
    return '<footer><div class="footer-inner"><div class="footer-top"><div class="footer-left"><div class="footer-info"><div class="logo-box"><img src="assets/wwf-logo.svg" alt="WWF" width="64" height="72"></div>' +
      '<div><h5>' + (lang === 'id' ? 'ALAMAT' : 'ADDRESS') + '</h5><p>' + esc(D.footer.address).replace(/\n/g, '<br>') + '</p></div>' +
      '<div><h5>' + (lang === 'id' ? 'KONTAK' : 'CONTACT') + '</h5><p><a>' + esc(D.footer.email) + '</a></p></div></div>' +
      '<nav class="footer-nav">' + D.footer.links.filter(function(l){ return l.show; }).map(function(l){ return '<a>' + esc(L2(l.label)) + '</a>'; }).join('') + '</nav>' +
      '<div class="footer-social">' + D.footer.social.filter(function(s){ return s.url && SOC[s.key]; }).map(function(s){ return '<a><img src="assets/ic-' + s.key + '.svg" alt=""></a>'; }).join('') + '</div></div>' +
      '<div class="footer-partners"><h5>' + (lang === 'id' ? 'DIDUKUNG OLEH' : 'SUPPORTED BY') + '</h5><div class="logos">' + vis.map(function(p){ return '<img src="' + esc(p.img.replace(/^\.\.\//, '')) + '" alt="' + esc(p.name) + '" style="height:37.6px">'; }).join('') + '</div></div></div>' +
      '<div class="brand-wordmark">PEUSANGAN ELEPHANT<br>CONSERVATION INITIATIVE</div><div class="footer-legal"><p class="copy">' + esc(L2(D.footer.copy)) + '</p><div class="right">' +
      D.footer.legal.filter(function(s){ return s.url; }).map(function(s){ return '<a>' + esc(L2(s.label)) + '</a>'; }).join('') + '<a class="back-to-top"><img src="assets/ic-backtotop.svg" alt="" width="48" height="48"></a></div></div></div></footer>';
  }
  function preview(){
    var css = ROOT + 'assets/css/base.css?v=20261223zzq';
    var doc = '<!DOCTYPE html><html><head><base href="' + ROOT + '"><link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="' + css + '">' +
      '<style>html,body{margin:0;overflow:hidden;background:transparent}.site-header{position:relative}.pv-space{height:0}body.dd .pv-space{height:300px}a,button{cursor:default}</style></head><body>' +
      '<script>document.addEventListener("mouseleave",function(){document.querySelectorAll(".nav-item.open").forEach(function(n){n.classList.remove("open")});document.body.classList.remove("dd");parent.postMessage("nv-fit","*")});document.addEventListener("mouseover",function(e){document.querySelectorAll(".nav-item.open").forEach(function(n){if(!n.contains(e.target))n.classList.remove("open")});var n=e.target.closest(".nav-item");if(n&&n.querySelector(".dropdown"))n.classList.add("open");var o=!!document.querySelector(".nav-item.open");if(o!==document.body.classList.contains("dd")){document.body.classList.toggle("dd",o);parent.postMessage("nv-fit","*")}});document.addEventListener("click",function(e){e.preventDefault()});<\/script></body></html>';
    return '<div class="nv-frame"><iframe style="width:1440px;height:0;border:0;display:block;transform-origin:0 0" title="Preview ' + (tab === 'header' || tab === 'donate' ? 'header' : 'footer') + ' website" srcdoc="' + esc(doc) + '"></iframe></div>' +
      '';
  }
  var pvFit = null;
  window.addEventListener('message', function(e){ if (e.data === 'nv-fit' && pvFit) pvFit(); });
  function pvUpdate(){
    var fr = A.main.querySelector('.nv-frame iframe'); if (!fr) return;
    var dc = fr.contentDocument; fr.onload = pvUpdate; if (!dc || !dc.body || dc.location.href !== 'about:srcdoc' || dc.readyState !== 'complete') return;
    var sc = dc.body.querySelector('script'); dc.body.innerHTML = siteHTML(); if (sc) dc.body.appendChild(sc);
    var w = fr.parentNode.clientWidth, k = w / 1440;
    function fit(){ var dd = dc.body.classList.contains('dd'), h = dc.documentElement.scrollHeight; fr.style.height = h + 'px';
      fr.parentNode.classList.toggle('is-dd', dd); if (!dd) fr.parentNode.style.height = Math.ceil(h * k) + 'px'; }
    pvFit = fit; fr.style.transform = 'scale(' + k + ')'; fit(); setTimeout(fit, 300);
  }
  function tgl(id, on, label){ return '<label class="nv-sw" data-tt="' + (on ? 'Tampil di website' : 'Tersembunyi') + '"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + ' aria-label="Tampilkan ' + esc(label) + '"><span aria-hidden="true"></span></label>'; }
  function labIn(id, l, name){
    return '<label class="sr-only" for="' + id + '-id">Label ' + esc(name) + ' (Indonesia)</label><input class="nv-in' + (l.id.trim() ? '' : ' is-err') + '" id="' + id + '-id" data-l="' + id + '" data-lang="id" value="' + esc(l.id) + '" maxlength="40" placeholder="Label Indonesia">' +
      '<label class="sr-only" for="' + id + '-en">Label ' + esc(name) + ' (English)</label><input class="nv-in' + (l.en.trim() ? '' : ' is-err') + '" id="' + id + '-en" data-l="' + id + '" data-lang="en" value="' + esc(l.en) + '" maxlength="40" placeholder="English label">';
  }
  function moveBtns(){ return ''; }
  function grip(list, i, name){ return '<button type="button" class="nv-grip" data-grip="' + list + '" data-i="' + i + '" aria-label="Urutkan ' + esc(name) + ' (seret, atau panah atas/bawah)" data-tt="Seret untuk mengurutkan">' + I('grip') + '</button>'; }

  function row(list, i, n, item, opts){
    opts = opts || {};
    return '<div class="nv-row' + (item.show === false ? ' is-off' : '') + (opts.child ? ' is-child' : opts.group ? ' is-group' : '') + (opts.parentOff ? ' is-poff' : '') + '" draggable="true" data-list="' + list + '" data-i="' + i + '">' +
      grip(list, i, item.label.id) +
      '<span class="nv-labs">' + labIn(opts.lid, item.label, item.label.id) + '</span>' +
      (opts.custom ? custCell(item) : '<span class="nv-url" title="' + esc(opts.urlText || '') + '">' + esc(/\.html|^donate$/.test(opts.urlText || '') ? pageName(opts.urlText) : (opts.urlText || '')) + '</span>') +
      tgl(opts.lid + '-show', item.show, item.label.id) + '</div>';
  }
  function custCell(l){
    var ext = !isPage(l.url), id = 'fu-' + l.key, nm = l.label.id || 'menu baru';
    return '<span class="nv-url nv-cust"><label class="sr-only" for="' + id + '">Tujuan ' + esc(nm) + '</label><select id="' + id + '" class="nv-in nv-sel" data-fsel="' + l.key + '">' +
      PAGES.map(function(p){ return '<option value="' + p[0] + '"' + (p[0] === l.url ? ' selected' : '') + '>' + esc(p[1]) + '</option>'; }).join('') +
      '<option value="ext"' + (ext ? ' selected' : '') + '>Link luar\u2026</option></select>' +
      '<button type="button" class="icon-btn nv-del" data-fdel="' + l.key + '" aria-label="Hapus menu ' + esc(nm) + '" data-tt="Hapus menu">' + I('trash') + '</button>' +
      (ext ? '<label class="sr-only" for="fx-' + l.key + '">URL link luar ' + esc(nm) + '</label><input id="fx-' + l.key + '" class="nv-in nv-ext' + (extOk(l.url) ? '' : ' is-err') + '" data-fext="' + l.key + '" value="' + esc(l.url) + '" placeholder="https://" spellcheck="false">' : '') + '</span>';
  }
  function body(){
    var h = '';
    if (tab === 'donate'){
      h += '<div class="nv-form">' +
        '<div class="pr"><span class="pr-k">Label</span><div class="pr-v nv-labs">' + labIn('donate', D.donate.label, 'Donasi') + '</div></div>' +
        '<div class="pr"><label class="pr-k" for="dn-url">URL tujuan</label><div class="pr-v"><input id="dn-url" class="nv-in nv-wide' + (/^https:\/\/\S+\.\S+/.test(D.donate.url) ? '' : ' is-err') + '" value="' + esc(D.donate.url) + '" spellcheck="false" placeholder="https://"></div></div>' +
        '<p class="hint">Dipakai di header dan footer. Dibuka di tab baru; website tidak memproses pembayaran.</p></div>';
    } else if (tab === 'footer'){
      var f = D.footer;
      h += '<div class="nv-form"><h3 class="nv-h3">Informasi</h3>' +
        '<div class="pr pr-top"><label class="pr-k" for="ft-addr">Alamat</label><div class="pr-v"><textarea id="ft-addr" class="nv-in nv-wide" rows="2" maxlength="200">' + esc(f.address) + '</textarea></div></div>' +
        '<div class="pr"><span class="pr-k">Email kontak</span><div class="pr-v nv-ro"><span>' + esc(f.email) + '</span><a href="#/contact" title="Email yang sama dipakai di Contact Us, FAQ, dan footer">Ubah di Contact Us</a></div></div>' +
        ['cs','copies'].map(key=>'<div class="pr"><label class="pr-k" for="mail-'+key+'">'+(key==='cs'?'Bantuan akun (CS)':'Permintaan salinan PDF')+'</label><div class="pr-v"><input type="email" id="mail-'+key+'" class="nv-in nv-wide" placeholder="Belum ditentukan" value="'+esc(f[key]||'')+'"></div></div>').join('')+
        '<p class="hint">Alamat ini terpisah dari penerima formulir Volunteer dan Contact Us yang diatur ICT.</p>'+
        '<h3 class="nv-h3">Menu footer</h3><div class="nv-cols" aria-hidden="true"><span></span><span>Label Indonesia</span><span>English</span><span>Tujuan</span><span>Tampil</span></div>';
      f.links.forEach(function(l, i){ h += row('f', i, f.links.length, l, {lid:'f-' + l.key, custom:l.custom, urlText:l.url === 'donate' ? 'Sama dengan tombol Donasi' : l.url}); });
      var full = f.links.length >= MAXFOOT;
      h += '<div class="nv-addrow"><button type="button" class="btn btn-sm" id="nv-fadd"' + (full ? ' disabled' : '') + '>' + I('plus') + 'Tambah menu footer</button><span class="nv-help">' +
        (full ? 'Maksimal ' + MAXFOOT + ' menu. Hapus menu tambahan dulu.' : f.links.length + '/' + MAXFOOT) + '</span></div>';
      h += '<h3 class="nv-h3">Media sosial</h3>' + f.social.map(function(s){
        var bad = s.url && !/^https:\/\/\S+\.\S+/.test(s.url);
        return '<div class="pr"><label class="pr-k" for="so-' + s.key + '">' + esc(s.name) + '</label><div class="pr-v"><input id="so-' + s.key + '" data-so="' + s.key + '" class="nv-in nv-wide' + (bad ? ' is-err' : '') + '" value="' + esc(s.url) + '" spellcheck="false" placeholder="https://  (kosong = ikon tidak tampil)"></div></div>'; }).join('') +
        '<h3 class="nv-h3">Baris bawah</h3>' + f.legal.map(function(s){
          var bad = s.url && !/^(https:\/\/\S+\.\S+|[a-z0-9-]+\.html(#[\w-]+)?)$/.test(s.url);
          return '<div class="pr pr-top"><span class="pr-k">' + esc(s.label.id) + '</span><div class="pr-v nv-stack"><span class="nv-labs">' + labIn('lg-' + s.key, s.label, s.label.id) + '</span>' +
            '<label class="sr-only" for="lu-' + s.key + '">URL ' + esc(s.label.id) + '</label><input id="lu-' + s.key + '" data-lu="' + s.key + '" class="nv-in nv-wide' + (bad ? ' is-err' : '') + '" value="' + esc(s.url) + '" spellcheck="false" placeholder="https://  (kosong = ikon tidak tampil)"></div></div>'; }).join('') +
        '<div class="pr pr-top"><span class="pr-k">Hak cipta</span><div class="pr-v nv-labs">' + labIn('copy', f.copy, 'hak cipta').replace(/maxlength="40"/g, 'maxlength="120"') + '</div></div>' +
        '<p class="hint">URL resmi media sosial dan halaman legal perlu konfirmasi WWF.</p></div>';
    } else if (tab === 'partners'){
      h += '' +
        '<div class="nv-cols nv-cols-p" aria-hidden="true"><span></span><span>Logo</span><span>Nama (teks alt)</span><span>Link (opsional)</span><span>Tampil</span><span></span></div>';
      D.partners.forEach(function(p, i){
        var badU = p.url && !/^https:\/\/\S+\.\S+/.test(p.url);
        h += '<div class="nv-row nv-prow' + (p.show ? '' : ' is-off') + '" draggable="true" data-list="p" data-i="' + i + '">' + grip('p', i, p.name) +
          '<span class="nv-logo-c"><img src="' + esc(p.img) + '" alt=""></span>' +
          '<label class="sr-only" for="pn-' + p.id + '">Nama mitra</label><input id="pn-' + p.id + '" data-pn="' + p.id + '" class="nv-in' + (p.name.trim() ? '' : ' is-err') + '" value="' + esc(p.name) + '" maxlength="80">' +
          '<label class="sr-only" for="pu-' + p.id + '">Link mitra</label><input id="pu-' + p.id + '" data-pu="' + p.id + '" class="nv-in' + (badU ? ' is-err' : '') + '" value="' + esc(p.url) + '" spellcheck="false" placeholder="https://">' +
          tgl('ps-' + p.id, p.show, p.name) +
          '<button type="button" class="icon-btn" data-pmenu="' + p.id + '" aria-haspopup="menu" data-tt="Aksi lain" aria-label="Aksi lain untuk ' + esc(p.name) + '">' + I('more', 'ic') + '</button></div>';
      });
      h += '<div class="nv-add"><input type="file" id="pt-file" accept="image/jpeg,image/png,image/webp,image/avif" hidden><button type="button" class="btn btn-sm" id="pt-add">' + I('plus') + 'Tambah logo mitra</button><span class="nv-help">JPEG, PNG, WebP, atau AVIF, maks 15 MB</span><p class="field-err" id="pt-err" hidden></p></div>';
      if (D.partners.length && D.partners.every(function(p){ return !p.show; })) h += '<p class="sp-note">Semua logo disembunyikan. Bagian "Didukung oleh" tidak tampil di website.</p>';
    }
    return h;
  }
  function errors(){
    var e = [];
    for(const key of ['cs','copies'])if(D.footer[key]&&!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]+$/i.test(D.footer[key]))e.push('Periksa email '+(key==='cs'?'CS':'permintaan PDF')+' pada Footer.');
    function chkL(l, n){ if (!l.id.trim() || !l.en.trim()) e.push('Label ' + n + ' wajib diisi dalam Indonesia dan English.'); }
    D.header.forEach(function(g){ chkL(g.label, g.label.id || 'menu header'); (g.children || []).forEach(function(c){ chkL(c.label, c.label.id || 'submenu'); }); });
    if (!D.header.some(function(g){ return g.show; })) e.push('Tampilkan setidaknya satu menu header.');
    chkL(D.donate.label, 'Donasi'); if (!/^https:\/\/\S+\.\S+/.test(D.donate.url)) e.push('URL Donasi harus diawali https://.');
    if (!D.footer.address.trim()) e.push('Alamat footer wajib diisi.');
    D.footer.links.forEach(function(l){ chkL(l.label, 'footer ' + (l.label.id || '')); if (l.custom && !isPage(l.url) && !extOk(l.url)) e.push('Tujuan menu footer ' + (l.label.id || 'baru') + ' harus diawali https://.'); });
    D.footer.social.forEach(function(s){ if (s.url && !/^https:\/\/\S+\.\S+/.test(s.url)) e.push('URL ' + s.name + ' harus diawali https://.'); });
    D.footer.legal.forEach(function(s){ chkL(s.label, s.label.id || 'baris bawah'); if (s.url && !/^(https:\/\/\S+\.\S+|[a-z0-9-]+\.html(#[\w-]+)?)$/.test(s.url)) e.push('URL ' + (s.label.id || '') + ' harus https:// atau halaman website (misal privasi.html).'); });
    chkL(D.footer.copy, 'hak cipta');
    D.partners.forEach(function(p){ if (!p.name.trim()) e.push('Nama mitra wajib diisi (dipakai sebagai teks alt logo).'); if (p.url && !/^https:\/\/\S+\.\S+/.test(p.url)) e.push('Link mitra ' + p.name + ' harus diawali https://.'); });
    return e.filter(function(x, i, a){ return a.indexOf(x) === i; });
  }
  function tabErr(t){
    var tmp = tab; tab = t; var e = errors(); tab = tmp;
    var m = {header:/menu header|Label (?!Donasi|footer|hak|Kebijakan|Syarat)/, donate:/Donasi/, footer:/footer|Alamat|Email|URL (Facebook|Instagram|YouTube|LinkedIn|Kebijakan|Syarat)|hak cipta|baris bawah/, partners:/mitra/i};
    return e.filter(function(x){ return m[t].test(x); }).length;
  }
  function draw(focusSel){
    if (state === 'gagal'){
      A.main.innerHTML = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Site Configuration</h1></div></div><section class="empty" role="alert"><h2>Pengaturan navigasi belum bisa dimuat</h2><p>Koneksi ke server terputus. Menu di website tetap seperti terakhir disimpan. Coba muat ulang.</p><button type="button" class="btn" id="nv-retry">Muat ulang</button></section>' + demoBar() + '</div>';
      return bind();
    }
    var ch = diff(), d = ch.length > 0;
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Site Configuration</h1>' +
      '<p class="page-desc">Kelola footer, mitra dan tujuan donasi. Urutan menu utama tetap.</p></div>' +
      '</div>' +
      '<section class="lp nv"><div class="lp-bar"><div class="seg-tabs" role="tablist" aria-label="Bagian navigasi">' +
      [['footer', 'Footer'], ['partners', 'Mitra'], ['donate', 'Tombol Donasi']].map(function(t){
        var n = tabErr(t[0]);
        return '<button type="button" class="tab" role="tab" data-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + (n ? ' <span class="tab-n nv-tab-err">' + n + '</span>' : t[0] === 'partners' ? ' <span class="tab-n">' + D.partners.length + '</span>' : '') + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="nv-pv"><div class="nv-pv-top"><p class="nv-pv-k">' + I('eye', 'ic') + 'Preview ' + (d ? '<span class="nv-pv-ch">perubahan belum tayang</span>' : 'seperti di website') + '</p>' + '<span class="pv-seg nv-lang" role="group" aria-label="Bahasa preview"><button type="button" data-lang-pv="id" aria-pressed="' + (lang === 'id') + '">ID</button><button type="button" data-lang-pv="en" aria-pressed="' + (lang === 'en') + '">EN</button></span>' + '</div><div class="nv-pv-c">' + preview() + '</div></div>' +
      '<div class="nv-body" role="tabpanel">' + body() + '</div>' +
      '<div class="rl-bar nv-bar' + (d ? ' is-dirty' : '') + '" role="status"><p>' + (d ? '<strong>' + ch.length + ' perubahan</strong> belum tayang. Langsung tampil di website setelah disimpan.' :
        'Terakhir diubah ' + esc(saved.updatedBy) + ', ' + UI.when(saved.updatedAt) + '.') + '</p>' +
      '<button type="button" class="btn btn-sm rl-cancel" id="nv-cancel"' + (d ? '' : ' disabled') + '>Batal</button><button type="button" class="btn btn-primary btn-sm" id="nv-save"' + (d ? '' : ' disabled') + '>' + I('send') + 'Simpan dan tayangkan</button></div></section>' +
      demoBar() + '</div>';
    A.main.innerHTML = h; bind(); pvUpdate();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el){ el.focus(); if (el.setSelectionRange && el.value != null && el.type !== 'checkbox' && el.type !== 'file') try { el.setSelectionRange(el.value.length, el.value.length); } catch (x){} } }
  }
  function demoBar(){
    return '<div class="rk-demo demo-wide"><label for="nv-state"><span class="tag-demo">Demo</span> State</label><select id="nv-state">' +
      [['normal','Normal'], ['gagal','Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === state ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="nv-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label><button type="button" class="link-btn" id="nv-seed">Kembalikan data contoh</button></div>';
  }
  function listOf(key){
    if (key === 'h') return D.header; if (key === 'f') return D.footer.links; if (key === 'p') return D.partners;
    if (key.indexOf('c-') === 0) return D.header[+key.slice(2)].children; return null;
  }
  function findLabel(id){
    if (id === 'donate') return D.donate.label; if (id === 'copy') return D.footer.copy;
    if (id.indexOf('lg-') === 0){ var k = id.slice(3); return D.footer.legal.filter(function(s){ return s.key === k; })[0].label; }
    var key = id.slice(2), r = null;
    if (id.indexOf('f-') === 0) D.footer.links.forEach(function(l){ if (l.key === key) r = l; });
    else D.header.forEach(function(g){ if (g.key === key) r = g; (g.children || []).forEach(function(c){ if (c.key === key) r = c; }); });
    return r ? r.label : null;
  }
  function findItem(id){ var key = id.slice(2), r = null;
    if (id.indexOf('f-') === 0) D.footer.links.forEach(function(l){ if (l.key === key) r = l; });
    else D.header.forEach(function(g){ if (g.key === key) r = g; (g.children || []).forEach(function(c){ if (c.key === key) r = c; }); });
    return r; }
  function partner(id){ return D.partners.filter(function(p){ return p.id === id; })[0]; }
  function softRefresh(){ /* typing: keep focus, update preview, bar, tab errors */
    var pv = A.main.querySelector('.nv-pv'); if (!pv) return;
    var ch = diff(), d = ch.length > 0;
    pv.querySelector('.nv-pv-k').innerHTML = I('eye', 'ic') + 'Preview ' + (d ? '<span class="nv-pv-ch">perubahan belum tayang</span>' : 'seperti di website'); pvUpdate();
    var bar = A.main.querySelector('.nv-bar'); bar.classList.toggle('is-dirty', d);
    bar.querySelector('p').innerHTML = d ? '<strong>' + ch.length + ' perubahan</strong> belum tayang. Langsung tampil di website setelah disimpan.' : 'Terakhir diubah ' + esc(saved.updatedBy) + ', ' + UI.when(saved.updatedAt) + '.';
    A.main.querySelector('#nv-save').disabled = !d; A.main.querySelector('#nv-cancel').disabled = !d;
    A.main.querySelectorAll('.tab').forEach(function(t){ var n = tabErr(t.dataset.tab), s = t.querySelector('.nv-tab-err');
      if (n && !s) t.insertAdjacentHTML('beforeend', ' <span class="tab-n nv-tab-err">' + n + '</span>'); else if (s && !n) s.remove(); else if (s) s.textContent = n; });
  }
  function bind(){
    var m = A.main; function $(s){ return m.querySelector(s); } function on(s, ev, fn){ var el = $(s); if (el) el.addEventListener(ev, fn); }
    on('#nv-retry', 'click', function(){ state = 'normal'; render('', A); });
    on('#nv-state', 'change', function(e){ state = e.target.value; draw('#nv-state'); });
    on('#nv-fail', 'change', function(e){ demoFail = e.target.checked; });
    on('#nv-seed', 'click', function(){ UI.modal({title:'Kembalikan data contoh?', body:'<p>Menu, footer, mitra, dan tombol Donasi di demo diganti dengan data contoh.</p>',
      actions:[{label:'Batal'}, {label:'Kembalikan data contoh', kind:'primary', onClick:function(){ saved = seed(); persist(); D = clone(saved); draw(); A.toast('Data contoh dikembalikan.'); }}]}); });
    if (state === 'gagal') return;
    m.querySelectorAll('.tab').forEach(function(b){ b.addEventListener('click', function(){ tab = b.dataset.tab; draw('.tab[data-tab="' + tab + '"]'); }); });
    m.querySelectorAll('[data-lang-pv]').forEach(function(b){ b.addEventListener('click', function(){ lang = b.dataset.langPv; draw('[data-lang-pv="' + lang + '"]'); }); });
    m.querySelectorAll('input[data-l]').forEach(function(i){ i.addEventListener('input', function(){ var l = findLabel(i.dataset.l); l[i.dataset.lang] = i.value; i.classList.toggle('is-err', !i.value.trim()); softRefresh(); }); });
    on('#nv-fadd', 'click', function(){ if (D.footer.links.length >= MAXFOOT) return; var k = 'c' + Date.now().toString(36);
      D.footer.links.push({key:k, label:L('', ''), url:'index.html', show:true, custom:true}); draw('#f-' + k + '-id'); });
    m.querySelectorAll('[data-fsel]').forEach(function(sl){ sl.addEventListener('change', function(){ var l = findItem('f-' + sl.dataset.fsel); l.url = sl.value === 'ext' ? '' : sl.value; draw(sl.value === 'ext' ? '#fx-' + l.key : '#' + sl.id); }); });
    m.querySelectorAll('[data-fext]').forEach(function(x){ x.addEventListener('input', function(){ var l = findItem('f-' + x.dataset.fext); l.url = x.value.trim(); x.classList.toggle('is-err', !extOk(l.url)); softRefresh(); }); });
    m.querySelectorAll('[data-fdel]').forEach(function(b){ b.addEventListener('click', function(){ var l = findItem('f-' + b.dataset.fdel), nm = l.label.id || 'menu baru';
      D.footer.links.splice(D.footer.links.indexOf(l), 1); draw('#nv-fadd'); A.toast('Menu "' + nm + '" dihapus. Belum tayang; pilih Batal untuk mengembalikan.'); }); });
    m.querySelectorAll('.nv-sw input').forEach(function(c){ c.addEventListener('change', function(){
      var id = c.id.replace(/-show$/, ''), it = c.id.indexOf('ps-') === 0 ? partner(c.id.slice(3)) : findItem(id); it.show = c.checked; draw('#' + c.id); }); });
    m.querySelectorAll('[data-grip]').forEach(function(b){ b.addEventListener('keydown', function(e){
      var d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (!d) return; e.preventDefault();
      var l = listOf(b.dataset.grip), i = +b.dataset.i, j = i + d; if (j < 0 || j >= l.length) return;
      l.splice(j, 0, l.splice(i, 1)[0]); draw('[data-grip="' + b.dataset.grip + '"][data-i="' + j + '"]'); }); });
    var dragFrom = null;
    m.querySelectorAll('.nv-row[draggable]').forEach(function(r){
      r.addEventListener('dragstart', function(e){ if (/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName) && e.target !== r && !e.target.closest('.nv-grip')){ e.preventDefault(); return; } dragFrom = {list:r.dataset.list, i:+r.dataset.i}; r.classList.add('is-drag'); e.dataTransfer.effectAllowed = 'move'; });
      r.addEventListener('dragend', function(){ r.classList.remove('is-drag'); m.querySelectorAll('.is-over').forEach(function(x){ x.classList.remove('is-over'); }); });
      r.addEventListener('dragover', function(e){ if (dragFrom && dragFrom.list === r.dataset.list){ e.preventDefault(); r.classList.add('is-over'); } });
      r.addEventListener('dragleave', function(){ r.classList.remove('is-over'); });
      r.addEventListener('drop', function(e){ e.preventDefault(); if (!dragFrom || dragFrom.list !== r.dataset.list) return; var l = listOf(r.dataset.list), x = l.splice(dragFrom.i, 1)[0]; l.splice(+r.dataset.i, 0, x); dragFrom = null; draw(); });
    });
    on('#dn-url', 'input', function(e){ D.donate.url = e.target.value.trim(); e.target.classList.toggle('is-err', !/^https:\/\/\S+\.\S+/.test(D.donate.url)); softRefresh(); });
    for(const key of ['cs','copies'])on('#mail-'+key,'input',e=>{D.footer[key]=e.target.value.trim();softRefresh()});
    on('#ft-addr', 'input', function(e){ D.footer.address = e.target.value; softRefresh(); });
    m.querySelectorAll('[data-so]').forEach(function(i){ i.addEventListener('input', function(){ var s = D.footer.social.filter(function(x){ return x.key === i.dataset.so; })[0]; s.url = i.value.trim(); i.classList.toggle('is-err', !!s.url && !/^https:\/\/\S+\.\S+/.test(s.url)); softRefresh(); }); });
    m.querySelectorAll('[data-lu]').forEach(function(i){ i.addEventListener('input', function(){ var s = D.footer.legal.filter(function(x){ return x.key === i.dataset.lu; })[0]; s.url = i.value.trim(); i.classList.toggle('is-err', !!s.url && !/^(https:\/\/\S+\.\S+|[a-z0-9-]+\.html(#[\w-]+)?)$/.test(s.url)); softRefresh(); }); });
    m.querySelectorAll('[data-pn]').forEach(function(i){ i.addEventListener('input', function(){ partner(i.dataset.pn).name = i.value; i.classList.toggle('is-err', !i.value.trim()); softRefresh(); }); });
    m.querySelectorAll('[data-pu]').forEach(function(i){ i.addEventListener('input', function(){ var p = partner(i.dataset.pu); p.url = i.value.trim(); i.classList.toggle('is-err', !!p.url && !/^https:\/\/\S+\.\S+/.test(p.url)); softRefresh(); }); });
    m.querySelectorAll('[data-pmenu]').forEach(function(b){ b.addEventListener('click', function(e){ e.stopPropagation(); var p = partner(b.dataset.pmenu);
      UI.rowMenu(b, [{label:'Ganti logo', icon:'image', onClick:function(){ pick(p); }}, {label:p.show ? 'Sembunyikan' : 'Tampilkan', icon:p.show ? 'eye' : 'eye', onClick:function(){ p.show = !p.show; draw(); }}, {sep:true}, {label:'Hapus', icon:'trash', onClick:function(){ delPartner(p); }}]); }); });
    on('#pt-add', 'click', function(){ pick(null); });
    on('#nv-cancel', 'click', function(){ UI.modal({title:'Batalkan ' + diff().length + ' perubahan?', body:'<p>Semua perubahan yang belum disimpan dikembalikan seperti di website saat ini.</p>',
      actions:[{label:'Tetap edit'}, {label:'Batalkan perubahan', kind:'primary', onClick:function(){ D = clone(saved); draw(); A.toast('Perubahan dibatalkan.'); }}]}); });
    on('#nv-save', 'click', save);
  }
  function pick(p){
    var f = A.main.querySelector('#pt-file'), err = A.main.querySelector('#pt-err');
    f.value = ''; f.onchange = function(){
      var file = f.files[0]; if (!file) return;
      if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)||!/\.(jpe?g|png|webp|avif)$/i.test(file.name)){ err.textContent = file.name + ' bukan JPEG, PNG, WebP, atau AVIF. Pilih file logo lain.'; err.hidden = false; return; }
      if (file.size > MAXLOGO){ err.textContent = file.name + ' berukuran ' + (file.size / 1048576).toFixed(1).replace('.', ',') + ' MB. Maksimal 15 MB.'; err.hidden = false; return; }
      var r = new FileReader(); r.onload = function(){
        if (p){ p.img = r.result; draw(); A.toast('Logo ' + p.name + ' diganti. Belum tayang sampai disimpan.'); }
        else { var n = {id:'p' + Date.now().toString(36), name:file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), img:r.result, url:'', show:true}; D.partners.push(n); draw('#pn-' + n.id); A.toast('Logo ditambahkan. Periksa namanya, lalu simpan.'); }
      }; r.readAsDataURL(file);
    }; f.click();
  }
  function delPartner(p){
    UI.modal({title:'Hapus logo ' + esc(p.name) + '?', body:'<p>Logo hilang dari bagian "Didukung oleh" di footer semua halaman setelah Anda klik Simpan dan tayangkan.</p><p>Kalau kerja samanya hanya jeda, pilih Sembunyikan supaya logo mudah ditampilkan lagi.</p>',
      actions:[{label:'Batal'}, p.show ? {label:'Sembunyikan saja', onClick:function(){ p.show = false; draw(); }} : null, {label:'Hapus ' + esc(p.name), kind:'danger', onClick:function(){ D.partners = D.partners.filter(function(x){ return x !== p; }); draw(); A.toast('Logo ' + p.name + ' dihapus dari draft. Simpan untuk menayangkan.'); }}].filter(Boolean)});
  }
  function save(){
    var e = errors();
    if (e.length){ UI.modal({title:'Belum bisa ditayangkan', body:'<p>Perbaiki dulu:</p><ul class="nv-errs">' + e.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>', actions:[{label:'Perbaiki', kind:'primary'}]}); return; }
    var ch = diff();
    UI.modal({title:'Tayangkan ' + ch.length + ' perubahan konfigurasi situs?', body:'<ul class="rl-chg">' + ch.slice(0, 8).map(function(c){ return '<li><span>' + esc(c[0]) + '</span><span>' + (c[1] === '' ? '<span class="nil">kosong</span>' : esc(c[1])) + ' \u2192 <strong>' + (c[2] === '' ? 'kosong' : esc(c[2])) + '</strong></span></li>'; }).join('') + '</ul>' +
      (ch.length > 8 ? '<p class="row-meta">dan ' + (ch.length - 8) + ' perubahan lain</p>' : '') + '<p>Langsung tampil di header dan footer semua halaman website.</p>',
      actions:[{label:'Batal'}, {label:'Simpan dan tayangkan', kind:'primary', onClick:function(){
        if (demoFail){ A.toast('Belum tersimpan karena koneksi terputus. Website tetap memakai menu lama. Coba lagi.'); return; }
        D.updatedAt = Date.now(); D.updatedBy = document.querySelector('.acct-name')?.textContent.trim() || 'Admin'; saved = clone(D);
        if (!persist()){ A.toast('Belum tersimpan: penyimpanan browser penuh. Coba logo yang lebih kecil.'); return; }
        if (window.PECI_LOG) PECI_LOG.add({action:'update', module:'Site Configuration', target:'Site Configuration website', changes:ch});
        draw(); A.toast('Site Configuration disimpan dan tayang di website.');
      }}]});
  }
  function leave(go){
    if (!dirty()) return go();
    UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>' + diff().length + ' perubahan konfigurasi situs belum tayang dan akan hilang.</p>',
      actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tinggalkan', onClick:function(){ D = clone(saved); go(); }}]});
  }
  document.addEventListener('keydown', function(e){ if ((e.metaKey || e.ctrlKey) && e.key === 's' && location.hash === '#/site' && !document.getElementById('ui-modal')){ e.preventDefault(); if (dirty()) save(); } });
  return {render:render, guard:{dirty:function(){ return dirty(); }, allows:function(t){ return t === '#/site'; }, ask:function(p){ leave(p); }}};
})();
