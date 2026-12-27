/* Galeri: a list of albums; an album opens in a pop-up on this page.
   An album holds 1..n items, photos (uploaded) and YouTube videos (embedded) mixed. The pop-up adapts:
     1 item  -> straight to the viewer, no grid, no strip
     n items -> grid of everything; a click opens the viewer (prev/next, strip, keyboard arrows)
   Videos load only on click (youtube-nocookie), and stop when the viewer moves on or closes.
   Deep link: galeri.html#album=<id>. Data from gallery-data.js. */
(function(){
  window.addEventListener('storage',e=>{
    if(!e.key||e.key==='peci-admin-gallery-v2'||e.key==='peci-admin-master-v1')location.reload();
  });
  var ALBUMS = (window.GALLERY || []).slice().sort(function(a, b){ return a.date < b.date ? 1 : -1; });
  const en=window.PECI_LANG==='en';
  const allAlbums=ALBUMS;
  const visible=a=>PECI.media.visible(a.access||'public','gallery');
  const consent=()=>!!PECI.consent?.get()?.media;
  var TOPICS = [{id:'wildlife', name:'Wildlife'}, {id:'habitat', name:'Habitat'}, {id:'community', name:'Community'}, {id:'livelihood', name:'Livelihood'}];
  const categories=PECI_CMS.read('master-v1')?.types.find(t=>t.key==='galeri');
  if(categories)TOPICS=categories.values.map(x=>({id:x.code,name:PECI_CMS.L(x)}));
  var TOPIC_NAME = {}; TOPICS.forEach(function(t){ TOPIC_NAME[t.id] = t.name; });
  var MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var CREDIT = '© Tim PECI / WWF-Indonesia';
  /* card sizes repeat in this rhythm so the grid reads as a mosaic, not a spreadsheet */
  var RHYTHM = ['big', '', '', '', '', 'wide', '', '', '', '', '', ''];
  var $ = function(id){ return document.getElementById(id); };
  var state = {topic:[], q:''};

  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function date(iso){ var p = iso.split('-'); return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
  function ytId(v){
    if (!v) return '';
    var m = String(v).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(v) ? v : '');
  }
  function thumb(it){
    if (it.type === 'foto') return it.src;
    var id = ytId(it.youtube);
    return id && consent() ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : (it.poster || '');
  }
  function cover(a){ return a.cover || thumb(a.items[0]); }
  function tally(a){
    var f = 0, v = 0;
    a.items.forEach(function(it){ it.type === 'video' ? v++ : f++; });
    return [f ? f + ' foto' : '', v ? v + ' video' : ''].filter(Boolean).join(' · ');
  }

  var ICON = {
    play:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z"/></svg>',
    photo:'<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="3" width="13" height="10" rx="1.5"/><circle cx="5.5" cy="6.5" r="1.2"/><path d="m2 12 4-4 3 3 2-2 3.5 3.5"/></svg>'
  };

  /* ---------- list ---------- */
  function renderChips(){
    $('gl-topics').innerHTML = [{id:'', name:'Semua'}].concat(TOPICS).map(function(t){
      var n = ALBUMS.filter(function(a){ return !t.id || a.topic === t.id; }).length;
      return '<button type="button" class="gl-chip" data-id="' + t.id + '" aria-pressed="' + (t.id?state.topic.includes(t.id):!state.topic.length) + '"' + (n ? '' : ' disabled') + '>' +
        esc(t.name) + '<span>' + n + '</span></button>';
    }).join('');
  }
  function render(){
    ALBUMS=allAlbums.filter(visible);renderChips();
    /* DR-007: search matches the album title, its description and its captions */
    var q = state.q.toLowerCase();
    var list = ALBUMS.filter(function(a){
      if (state.topic.length && !state.topic.includes(a.topic)) return false;
      if (!q) return true;
      return [a.title, a.desc].concat(a.items.map(function(x){ return x.caption; })).join(' ').toLowerCase().indexOf(q) > -1;
    });
    $('gl-count').textContent = list.length + ' album';
    $('gl-empty').hidden = list.length > 0;
    $('gl-grid').innerHTML = list.map(function(a, i){
      var one = a.items.length === 1, vid = one && a.items[0].type === 'video';
      return '<button type="button" class="gl-card ' + (RHYTHM[i % RHYTHM.length] || '') + '" data-album="' + a.id + '">' +
        '<img src="' + esc(cover(a)) + '" alt="" loading="lazy">' +
        (vid ? '<span class="gl-play">' + ICON.play + '</span>' : '') +
        '<span class="gl-tally">' + (vid ? (a.items[0].duration || 'Video') : (a.items.some(function(x){ return x.type === 'video'; }) ? ICON.play : ICON.photo) + tally(a)) + '</span>' +
        '<span class="gl-info"><span class="gl-meta">' + esc(TOPIC_NAME[a.topic]||'') + ' · ' + date(a.date) + '</span>' +
        '<span class="gl-title">' + esc(a.title) + '</span></span></button>';
    }).join('');
  }
  $('gl-q').addEventListener('input', function(){ state.q = this.value.trim(); render(); });
  $('gl-reset').addEventListener('click', function(){ state.topic=[];state.q = ''; $('gl-q').value = ''; render(); $('gl-q').focus(); });
  $('gl-topics').addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    const id=b.dataset.id; state.topic=!id?[]:state.topic.includes(id)?state.topic.filter(x=>x!==id):state.topic.concat(id); render();
  });

  /* ---------- album pop-up ---------- */
  var dlg = $('gl-album'), gv = $('gv'), album = null, idx = 0, opener = null;

  function openAlbum(id, from){
    album = ALBUMS.filter(function(a){ return a.id === id; })[0];
    if (!album || !visible(album)) return;
    opener = from || null;
    $('ga-meta').textContent = TOPIC_NAME[album.topic] + ' · ' + date(album.date) + ' · ' + tally(album);
    $('ga-title').textContent = album.title;
    $('ga-desc').textContent = album.desc || '';
    var single = album.items.length === 1;
    dlg.classList.toggle('single', single);
    $('ga-grid').innerHTML = single ? '' : album.items.map(function(it, i){
      return '<button type="button" class="ga-item" data-i="' + i + '" aria-label="' + (it.type === 'video' ? 'Putar video: ' : 'Lihat foto: ') + esc(it.caption) + '">' +
        '<img src="' + esc(thumb(it)) + '" alt="" loading="lazy"' + (it.pos ? ' style="object-position:' + it.pos + '"' : '') + '>' +
        (it.type === 'video' ? '<span class="gl-play">' + ICON.play + '</span>' + (it.duration ? '<span class="ga-dur">' + it.duration + '</span>' : '') : '') + '</button>';
    }).join('');
    $('gv-strip').innerHTML = single ? '' : album.items.map(function(it, i){
      return '<button type="button" class="gv-thumb' + (it.type === 'video' ? ' is-video' : '') + '" data-i="' + i + '" aria-label="Media ' + (i + 1) + '"><img src="' + esc(thumb(it)) + '" alt="" loading="lazy"></button>';
    }).join('');
    gv.hidden = true; dlg.classList.remove('viewing');
    if (!dlg.open) dlg.showModal();
    if (single) view(0);
    else { $('ga-body').scrollTop = 0; $('ga-close').focus(); }
    history.replaceState(null, '', '#album=' + album.id);
  }

  function media(it){
    if (it.type === 'foto'){
      return '<img src="' + esc(it.src) + '" alt="' + esc(it.caption) + '"' + (it.pos ? ' style="object-position:' + it.pos + '"' : '') + '>';
    }
    var id = ytId(it.youtube);
    if (!id){
      return '<div class="gv-video"><img src="' + esc(it.poster || '') + '" alt=""><div class="gv-novideo">' + ICON.play +
        '<p>Video contoh</p><span>Tautan YouTube belum diisi di CMS.</span></div></div>';
    }
    if(!consent())return '<button class="btn btn-primary" id="allow-media">'+(en?'Manage media cookies':'Atur cookie media untuk memutar video')+'</button>';
    return '<div class="gv-video"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="">' +
      '<button type="button" class="gv-playbtn" data-yt="' + id + '" aria-label="Putar video: ' + esc(it.caption) + '">' + ICON.play + '</button></div>';
  }
  function view(i){
    if(!album||!visible(album))return dlg.close();
    var n = album.items.length;
    idx = (i + n) % n;
    var it = album.items[idx];
    gv.hidden = false; dlg.classList.add('viewing');
    $('gv-media').innerHTML = media(it);   /* replacing the node also stops a playing video */
    $('gv-caption').innerHTML = esc(it.caption) + (it.type === 'video' && it.duration ? ' <span>' + it.duration + '</span>' : '') +
      (it.type === 'foto' ? ' <span>' + esc(it.credit || CREDIT) + '</span>' : '');
    const detail=$('gv-media').querySelector('img');
    if(it.type==='foto'&&detail)detail.onload=()=>{
      if(detail.isConnected&&dlg.open&&!gv.hidden)window.PECI.track?.('photo_view');
    };
    if(it.type==='foto'&&PECI.role.isDonor()){
      const a=document.createElement('a');
      a.href=it.src;a.download=album.id+'-'+(idx+1);
      a.className='btn btn-primary';a.textContent=en?'Download photo':'Unduh foto';
      a.onclick=e=>{if(!PECI.role.isDonor()||!visible(album)||!detail?.naturalWidth)e.preventDefault();
        else window.PECI.track?.('photo_download')};
      $('gv-caption').append(' ',a);
    }
    $('gv-count').textContent = n > 1 ? (idx + 1) + ' / ' + n : '';
    $('gv-prev').hidden = $('gv-next').hidden = n < 2;
    $('gv-back').hidden = n < 2;
    [].forEach.call($('gv-strip').children, function(b, j){
      b.setAttribute('aria-current', String(j === idx));
      if (j === idx) b.scrollIntoView({block:'nearest', inline:'nearest'});
    });
  }
  function backToGrid(){
    var from = idx;
    gv.hidden = true; dlg.classList.remove('viewing');
    $('gv-media').innerHTML = '';
    var t = $('ga-grid').querySelector('[data-i="' + from + '"]');
    if (t){ t.focus(); t.scrollIntoView({block:'nearest'}); }
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function(e){
    var c = e.target.closest('[data-album]'); if (c){ openAlbum(c.dataset.album, c); return; }
  });
  $('ga-grid').addEventListener('click', function(e){ var b = e.target.closest('[data-i]'); if (b) view(+b.dataset.i); });
  $('gv-strip').addEventListener('click', function(e){ var b = e.target.closest('[data-i]'); if (b) view(+b.dataset.i); });
  $('gv-prev').addEventListener('click', function(){ view(idx - 1); });
  $('gv-next').addEventListener('click', function(){ view(idx + 1); });
  $('gv-back').addEventListener('click', backToGrid);
  $('ga-close').addEventListener('click', function(){ dlg.close(); });
  $('gv-close').addEventListener('click', function(){ dlg.close(); });
  $('gv-media').addEventListener('click', function(e){
    if(e.target.closest('#allow-media')){dlg.close();PECI.consent.open();return}
    if(!consent())return;
    var b = e.target.closest('[data-yt]'); if (!b) return;
    b.parentNode.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0" title="' + esc(album.items[idx].caption) +
      '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  });
  dlg.addEventListener('keydown', function(e){
    if (gv.hidden) return;
    if (e.key === 'ArrowRight'){ e.preventDefault(); view(idx + 1); }
    if (e.key === 'ArrowLeft'){ e.preventDefault(); view(idx - 1); }
  });
  /* Esc inside the viewer steps back to the grid first; a second Esc closes the album */
  dlg.addEventListener('cancel', function(e){
    if (!gv.hidden && album && album.items.length > 1){ e.preventDefault(); backToGrid(); }
  });
  dlg.addEventListener('click', function(e){ if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function(){
    if (dlg.open) return;   /* the close event arrives late: another album may already be open */
    $('gv-media').innerHTML = '';
    history.replaceState(null, '', location.pathname + location.search);
    if (opener && document.contains(opener)) opener.focus();
  });

  for(const event of ['peci:role','peci:consent'])document.addEventListener(event,()=>{
    if(dlg.open)dlg.close();
    render();
  });
  render();
  var m = location.hash.match(/^#album=([\w-]+)/);
  if (m) openAlbum(m[1], document.querySelector('[data-album="' + m[1] + '"]'));
})();
