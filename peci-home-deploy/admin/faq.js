/* About > FAQ: ordered list of bilingual Q&A. List + side panel (entity kecil). Urutan di tabel = urutan di website.
   PROTOTYPE: localStorage. Seed = 5 pertanyaan dari faq.html (EN diterjemahkan, berlabel Contoh). */
window.PECI_FAQ = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-faq-v1', MOD = 'FAQ', MAXQ = 140, MAXA = 800;
  var A, db, F = {status:'all', q:''}, listState = 'normal', demoFail = false, P = null, pDirty = false, pLang = 'id';
  var SEED = [
    ['Apa itu PECI?', 'What is PECI?', 'Peusangan Elephant Conservation Initiative (PECI) adalah inisiatif kolaboratif WWF-Indonesia yang berfokus pada pelestarian gajah sumatra dan mitigasi konflik manusia dan satwa liar.', 'The Peusangan Elephant Conservation Initiative (PECI) is a collaborative WWF-Indonesia initiative focused on Sumatran elephant conservation and human-wildlife conflict mitigation.'],
    ['Di mana PECI bekerja?', 'Where does PECI work?', 'PECI bekerja di lanskap Koridor Peusangan, Provinsi Aceh.', 'PECI works in the Peusangan Corridor landscape, Aceh Province.'],
    ['Apa tujuan PECI?', 'What is PECI\u2019s goal?', 'PECI bertujuan mewujudkan koeksistensi manusia dan gajah serta pengurangan risiko bencana, sehingga konservasi gajah dan pembangunan ekonomi lokal dapat berjalan beriringan.', 'PECI aims to achieve human-elephant coexistence and disaster risk reduction, so that elephant conservation and local economic development can go hand in hand.'],
    ['Siapa saja yang terlibat dalam PECI?', 'Who is involved in PECI?', 'PECI dijalankan melalui tata kelola yang inklusif dan kolaborasi antara pemerintah, sektor swasta, organisasi masyarakat sipil, dan masyarakat lokal.', 'PECI runs through inclusive governance and collaboration between government, the private sector, civil society organisations, and local communities.'],
    ['Bagaimana cara mendukung atau menghubungi PECI?', 'How can I support or contact PECI?', 'Dukungan dapat diberikan melalui tombol Donasi. Untuk pertanyaan lain, hubungi PECI melalui email atau lewat halaman Hubungi Kami.', 'You can support PECI through the Donate button. For other questions, contact PECI by email or through the Contact Us page.']];
  function seed(){
    var t = new Date('2026-12-10T09:00:00').getTime();
    return {intro:{id:'Pertanyaan yang sering diajukan tentang PECI.', en:'Frequently asked questions about PECI.'},
      items:SEED.map(function(s, i){ return {id:'f' + (i + 1), q:{id:s[0], en:s[1]}, a:{id:s[2], en:s[3]}, status:'published', pending:false, sample:true, by:PECI_UI.editor('f' + (i + 1)), updatedAt:t}; })};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.items){ db = seed(); save(); } }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ return false; } }
  function canPub(){ return !A || !A.level || A.level('faq') === 'publish'; }
  function find(id){ return db.items.filter(function(x){ return x.id === id; })[0]; }
  function qOf(it){ return (it.q.id || '').trim() || '(Tanpa pertanyaan)'; }
  function named(it){ var t = qOf(it); return '\u201c' + (t.length > 40 ? t.slice(0, 39) + '\u2026' : t) + '\u201d'; }
  function miss(it, l){ var m = []; if (!(it.q[l] || '').trim()) m.push('Pertanyaan'); if (!(it.a[l] || '').trim()) m.push('Jawaban'); return m; }
  function log(action, it){ if (window.PECI_LOG) PECI_LOG.add({action:action, module:MOD, target:qOf(it), changes:[], result:'Berhasil'}); }
  function touch(it){ it.updatedAt = Date.now(); it.sample = false; it.by = 'Superadmin'; }
  function liveNo(it){ var n = 0; for (var i = 0; i < db.items.length; i++){ if (db.items[i].status === 'published') n++; if (db.items[i] === it) return it.status === 'published' ? n : 0; } return 0; }

  /* ---------- list ---------- */
  function render(sub, helpers){
    A = helpers; load();
    A.setCrumbs(['Halaman website', 'About', 'FAQ']); document.title = 'FAQ \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:120px;height:32px"></div><div class="skel" style="height:360px;margin-top:32px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) renderList(); }, 150);
  }
  function demoBar(){
    return '<div class="rk-demo"><span class="tag-demo">Demo</span><label for="fq-demo" class="sr-only">Kondisi daftar</label><select id="fq-demo">' +
      [['normal', 'Normal'], ['kosong', 'Kosong'], ['gagal', 'Gagal dimuat']].map(function(o){ return '<option value="' + o[0] + '"' + (listState === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select><label><input type="checkbox" id="fq-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label></div>';
  }
  function renderList(focusSel){
    var all = listState === 'kosong' ? [] : db.items, q = F.q.trim().toLowerCase();
    var counts = {all:all.length, draft:0, published:0, archived:0}; all.forEach(function(it){ counts[it.status]++; });
    var rows = all.filter(function(it){ return (F.status === 'all' || it.status === F.status) && (!q || (it.q.id + ' ' + it.q.en + ' ' + it.a.id).toLowerCase().indexOf(q) > -1); });
    var canSort = !q && F.status === 'all';
    var h = '<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">FAQ</h1>' +
      '<p class="page-desc">Pertanyaan dan jawaban di halaman About > FAQ. Urutan di tabel sama dengan urutan di website. Semua tayang untuk publik.</p></div>' +
      '<button type="button" class="btn btn-primary" id="fq-new" data-tt="Tambah pertanyaan (N)">' + I('plus') + 'Tambah pertanyaan</button></div>';
    if (listState === 'gagal'){
      A.main.innerHTML = h + '<section class="empty" role="alert"><h2>Daftar FAQ belum bisa dimuat</h2><p>Koneksi ke server terputus. FAQ di website tetap tayang seperti biasa. Coba muat ulang.</p><button type="button" class="btn" id="fq-retry">Muat ulang</button></section>' + demoBar() + '</div>';
      return bindList();
    }
    if (!all.length){
      A.main.innerHTML = h + '<section class="empty"><h2>Belum ada pertanyaan</h2><p>Pertanyaan yang Anda tambahkan tampil di halaman FAQ setelah dipublikasi.</p><button type="button" class="btn btn-primary" id="fq-new2">Tambah pertanyaan</button></section>' + demoBar() + '</div>';
      return bindList();
    }
    h += '<section class="lp" aria-label="Daftar FAQ"><div class="lp-bar"><div class="seg-tabs" role="group" aria-label="Saring status">' +
      [['all', 'Semua'], ['draft', 'Draft'], ['published', 'Published'], ['archived', 'Archived']].map(function(t){
        return '<button type="button" class="tab" data-st="' + t[0] + '" aria-pressed="' + (F.status === t[0]) + '">' + t[1] + ' <span class="tab-n">' + counts[t[0]] + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters"><label class="sr-only" for="fq-q">Cari pertanyaan</label><span class="search">' + I('search') + '<input id="fq-q" class="input input-search" type="search" placeholder="Cari pertanyaan" value="' + esc(F.q) + '"><kbd aria-hidden="true">/</kbd></span>' +
      (q ? '<button type="button" class="link-btn" id="fq-reset">Reset</button>' : '') +
      '<button type="button" class="icon-btn icon-btn-line" id="fq-intro" data-tt="Teks pembuka halaman" aria-label="Teks pembuka halaman">' + I('edit') + '</button></div></div>';
    if (!rows.length){
      h += '<div class="lp-empty"><h2>Tidak ada pertanyaan yang cocok</h2><p>Coba kata kunci lain atau pilih tab Semua.</p><button type="button" class="btn btn-sm" id="fq-reset2">Reset filter</button></div></section>';
    } else {
      h += '<div class="lp-scroll" tabindex="0"><table class="table fq-table"><caption class="sr-only">Daftar FAQ</caption><thead><tr><th scope="col" class="fq-no"><span data-tt="Urutan tayang di website">No.</span></th><th scope="col">Pertanyaan</th><th scope="col" class="c-status">Status</th><th scope="col" class="c-when">Diubah</th><th scope="col" class="col-menu"><span class="sr-only">Aksi</span></th></tr></thead><tbody>';
      rows.forEach(function(it){
        var n = liveNo(it), notes = [];
        if (miss(it, 'en').length) notes.push('English belum lengkap'); if (it.pending) notes.push('Perubahan belum tayang');
        h += '<tr data-id="' + it.id + '"' + (canSort ? ' draggable="true"' : '') + '>' +
          '<td class="fq-no">' + (canSort ? '<span class="fq-grip" data-tt="Seret untuk mengurutkan, atau Alt + panah" aria-hidden="true">' + I('grip') + '</span>' : '') + '<span class="num">' + (n ? String(n).padStart(2, '0') : '<span class="nil">\u2013</span>') + '</span></td>' +
          '<td class="col-title"><a class="row-link" href="#/faq" data-open="' + it.id + '">' + esc(qOf(it)) + '</a><span class="row-meta">' + esc((it.a.id || '').slice(0, 90)) + ((it.a.id || '').length > 90 ? '\u2026' : '') + (notes.length ? ' \u00b7 ' + notes.join(' \u00b7 ') : '') + '</span></td>' +
          '<td>' + UI.statusBadge(it.status) + '</td>' +
          '<td class="col-when"><span class="who"><span class="av" aria-hidden="true">' + (it.by === 'Superadmin' ? 'AD' : 'CA') + '</span><span>' + esc(it.by) + '<span class="row-meta">' + UI.when(it.updatedAt) + '</span></span></span></td>' +
          '<td class="col-menu"><div class="row-actions"><button type="button" class="icon-btn row-quick" data-open="' + it.id + '" data-tt="Sunting" aria-label="Sunting ' + esc(qOf(it)) + '">' + I('edit') + '</button>' +
          '<button type="button" class="icon-btn row-more" data-more="' + it.id + '" data-tt="Aksi lain" aria-haspopup="menu" aria-label="Aksi lain untuk ' + esc(qOf(it)) + '">' + I('more', 'ic') + '</button></div></td></tr>';
      });
      h += '</tbody></table></div></section>';
      if (!canSort) h += '<p class="table-note">Urutan hanya bisa diubah di tab Semua tanpa pencarian.</p>';
      if (db.items.some(function(i){ return i.sample; })) h += '<p class="table-note"><span class="tag-demo">Contoh</span> 5 pertanyaan dari halaman FAQ website. Teks English diterjemahkan dari teks Indonesia.</p>';
    }
    A.main.innerHTML = h + demoBar() + '</div>';
    bindList();
    if (focusSel){ var el = A.main.querySelector(focusSel); if (el) el.focus(); }
  }
  function bindList(){
    var m = A.main; function $(s){ return m.querySelector(s); }
    [$('#fq-new'), $('#fq-new2')].forEach(function(b){ if (b) b.addEventListener('click', function(){ openPanel(null); }); });
    $('#fq-demo').addEventListener('change', function(e){ listState = e.target.value; renderList(); });
    $('#fq-fail').addEventListener('change', function(e){ demoFail = e.target.checked; });
    if ($('#fq-retry')) $('#fq-retry').addEventListener('click', function(){ listState = 'normal'; renderList(); });
    m.querySelectorAll('[data-st]').forEach(function(b){ b.addEventListener('click', function(){ F.status = b.dataset.st; renderList('[data-st="' + F.status + '"]'); }); });
    var qi = $('#fq-q'); if (qi) qi.addEventListener('input', function(){ F.q = qi.value; renderList('#fq-q'); var x = $('#fq-q'); x.setSelectionRange(x.value.length, x.value.length); });
    ['#fq-reset', '#fq-reset2'].forEach(function(s){ if ($(s)) $(s).addEventListener('click', function(){ F.q = ''; F.status = 'all'; renderList('#fq-q'); }); });
    if ($('#fq-intro')) $('#fq-intro').addEventListener('click', openIntro);
    m.querySelectorAll('[data-open]').forEach(function(b){ b.addEventListener('click', function(e){ e.preventDefault(); openPanel(find(b.dataset.open)); }); });
    m.querySelectorAll('tbody tr').forEach(function(tr){
      tr.addEventListener('click', function(e){ if (!e.target.closest('button,a')) openPanel(find(tr.dataset.id)); });
      tr.addEventListener('keydown', function(e){ if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && tr.draggable){ e.preventDefault(); move(tr.dataset.id, e.key === 'ArrowUp' ? -1 : 1); } });
      tr.addEventListener('dragstart', function(e){ e.dataTransfer.setData('text/plain', tr.dataset.id); tr.classList.add('dragging'); });
      tr.addEventListener('dragend', function(){ tr.classList.remove('dragging'); });
      tr.addEventListener('dragover', function(e){ if (tr.draggable){ e.preventDefault(); tr.classList.add('drop-on'); } });
      tr.addEventListener('dragleave', function(){ tr.classList.remove('drop-on'); });
      tr.addEventListener('drop', function(e){ e.preventDefault(); var id = e.dataTransfer.getData('text/plain'); if (id && id !== tr.dataset.id) moveTo(id, tr.dataset.id); });
    });
    m.querySelectorAll('[data-more]').forEach(function(b){ b.addEventListener('click', function(){ rowActions(b, find(b.dataset.more)); }); });
    m.onkeydown = function(e){ if (e.target.closest('input,textarea,select,[contenteditable]')) return;
      if (e.key === '/' && $('#fq-q')){ e.preventDefault(); $('#fq-q').focus(); } else if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey){ e.preventDefault(); openPanel(null); } };
  }
  function reordered(it){ save(); log('Mengubah urutan', it); A.toast('Urutan FAQ diubah. Langsung tayang.'); }
  function move(id, d){ var i = db.items.indexOf(find(id)), j = i + d; if (j < 0 || j >= db.items.length) return; var it = db.items.splice(i, 1)[0]; db.items.splice(j, 0, it); reordered(it); renderList('tr[data-id="' + id + '"] .row-quick'); }
  function moveTo(id, beforeId){ var it = find(id); db.items.splice(db.items.indexOf(it), 1); db.items.splice(db.items.indexOf(find(beforeId)), 0, it); reordered(it); renderList(); }
  function rowActions(btn, it){
    var items = [{label:'Sunting', icon:'edit', onClick:function(){ openPanel(it); }}, {label:'Duplikat', icon:'copy', onClick:function(){
      var c = JSON.parse(JSON.stringify(it)); c.id = 'f' + Date.now(); c.status = 'draft'; c.pending = false; c.q.id = 'Salinan: ' + c.q.id; touch(c);
      db.items.splice(db.items.indexOf(it) + 1, 0, c); save(); A.toast('Pertanyaan diduplikat sebagai Draft.'); renderList(); }}, {sep:true}];
    if (it.status === 'archived') items.push({label:'Pulihkan ke Draft', icon:'restore', onClick:function(){ it.status = 'draft'; touch(it); save(); log('Memulihkan', it); A.toast('Pertanyaan dipulihkan ke Draft.'); renderList(); }});
    else if (canPub()) items.push({label:'Arsipkan', icon:'archive', onClick:function(){ archive(it, renderList); }});
    if (canPub() || it.status !== 'published') items.push({label:'Hapus', icon:'trash', onClick:function(){ remove(it, renderList); }});
    UI.rowMenu(btn, items);
  }
  function archive(it, after){
    var live = it.status === 'published';
    UI.modal({title:'Arsipkan ' + named(it) + '?', body:'<p>' + (live ? 'Pertanyaan ini sedang tayang sebagai nomor ' + liveNo(it) + ' di halaman FAQ dan akan hilang dari website. Nomor pertanyaan sesudahnya ikut bergeser.' : 'Draft ini dipindah ke tab Archived.') + '</p><p>Anda bisa memulihkannya kapan saja dari tab Archived.</p>',
      actions:[{label:'Batal'}, {label:'Arsipkan', kind:'primary', onClick:function(){ it.status = 'archived'; it.pending = false; touch(it); save(); log('Mengarsipkan', it); A.toast('Pertanyaan diarsipkan.'); after && after(); }}]});
  }
  function remove(it, after){
    UI.modal({title:'Hapus ' + named(it) + '?', body:'<p>Hapus permanen tidak bisa dibatalkan. Pertanyaan dan jawaban ID serta EN ikut terhapus.' + (it.status === 'published' ? ' Pertanyaan ini sedang tayang dan akan hilang dari halaman FAQ.' : '') + '</p>' + (it.status !== 'archived' ? '<p>Kalau hanya ingin menurunkannya dari website, arsipkan saja.</p>' : ''),
      actions:[{label:'Batal'}].concat(it.status !== 'archived' ? [{label:'Arsipkan saja', onClick:function(){ setTimeout(function(){ archive(it, after); }, 0); }}] : [])
        .concat([{label:'Hapus ' + named(it), kind:'danger', onClick:function(){ db.items = db.items.filter(function(x){ return x !== it; }); save(); log('Menghapus', it); A.toast('Pertanyaan dihapus.'); after && after(); }}])});
  }

  /* ---------- side panel: one Q&A ---------- */
  function counter(v, max){ return '<span class="fq-cnt' + (v.length > max ? ' over' : '') + '">' + v.length + ' / ' + max + '</span>'; }
  function langTabs(n){
    return '<div class="lang-tabs"><div role="tablist" aria-label="Bahasa">' + ['id', 'en'].map(function(l){ var c = n(l);
      return '<button type="button" role="tab" id="pt-' + l + '" aria-selected="' + (pLang === l) + '" tabindex="' + (pLang === l ? 0 : -1) + '" class="ltab">' + (l === 'id' ? 'Indonesia' : 'English') + '<span class="ltab-n' + (c ? ' has' : '') + '">' + (c ? c + ' field kosong' : 'Lengkap') + '</span></button>'; }).join('') + '</div></div>';
  }
  function openPanel(it){
    P = it ? JSON.parse(JSON.stringify(it)) : {id:'f' + Date.now(), q:{id:'', en:''}, a:{id:'', en:''}, status:'draft', pending:false, isNew:true};
    pDirty = false; pLang = 'id'; drawPanel();
  }
  function drawPanel(err){
    var live = P.status === 'published', arch = P.status === 'archived', l = pLang, it = find(P.id);
    var html = '<div class="fq-panel">' + (arch ? '<p class="note-arch">Pertanyaan ini diarsipkan. Pulihkan ke Draft dari menu "..." untuk menyuntingnya.</p>' : '') +
      langTabs(function(x){ return miss(P, x).length; }) +
      '<fieldset class="form-body"' + (arch ? ' disabled' : '') + '><div class="field"><div class="fq-lab"><label for="fp-q">Pertanyaan</label>' + counter(P.q[l], MAXQ) + '</div><input id="fp-q" class="input" value="' + esc(P.q[l]) + '"></div>' +
      '<div class="field"><div class="fq-lab"><label for="fp-a">Jawaban</label>' + counter(P.a[l], MAXA) + '</div><textarea id="fp-a" class="input" rows="8">' + esc(P.a[l]) + '</textarea>' +
      (l === 'en' && P.a.id ? '<p class="hint fq-ref"><strong>Indonesia:</strong> ' + esc(P.q.id) + '</p>' : '') + '</div></fieldset>' +
      '<div class="sp-msg err" id="fp-msg" role="alert"' + (err ? '' : ' hidden') + '>' + (err || '') + '</div>' +
      '<div class="fq-status">' + UI.statusBadge(P.status) + '<span class="sp-v">' + (live ? 'Tayang sebagai nomor ' + liveNo(it || P) + ' di halaman FAQ.' : arch ? 'Tidak tayang.' : P.isNew ? 'Ditambahkan di urutan paling bawah.' : 'Belum tayang.') + '</span></div>' +
      (arch ? '' : '<div class="fq-actions">' + (canPub() ? '<button type="button" class="btn btn-primary" id="fp-pub">' + I('send') + (live ? 'Publish ulang' : 'Publish') + '</button>' : '') +
        '<button type="button" class="btn" id="fp-save">' + I('save') + (live ? 'Simpan' : 'Simpan draft') + '</button></div>') +
      (!canPub() ? '<p class="sp-note nopub">' + I('lock') + '<span>Role Anda hanya bisa menyimpan draft.</span></p>' : '') + '</div>';
    var keep = P; /* sidePanel closes the previous panel first, which runs its onClose */
    UI.sidePanel(P.isNew ? 'Pertanyaan baru' : 'Sunting pertanyaan', html, function(){ P = null; });
    P = keep;
    var w = document.getElementById('ui-panel');
    function $(s){ return w.querySelector(s); }
    ['id', 'en'].forEach(function(x){ $('#pt-' + x).addEventListener('click', function(){ pLang = x; drawPanel(); $p('#pt-' + x).focus(); }); });
    function $p(s){ return document.querySelector('#ui-panel ' + s); }
    if ($('#fp-q')){
      $('#fp-q').addEventListener('input', function(e){ P.q[pLang] = e.target.value; pDirty = true; e.target.parentNode.querySelector('.fq-cnt').outerHTML = counter(e.target.value, MAXQ); refreshTabs(w); });
      $('#fp-a').addEventListener('input', function(e){ P.a[pLang] = e.target.value; pDirty = true; e.target.parentNode.querySelector('.fq-cnt').outerHTML = counter(e.target.value, MAXA); refreshTabs(w); });
      $('#fp-q').focus();
    }
    if ($('#fp-save')) $('#fp-save').addEventListener('click', function(){ commit(false); });
    if ($('#fp-pub')) $('#fp-pub').addEventListener('click', function(){ commit(true); });
    w.addEventListener('keydown', function(e){ if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ e.preventDefault(); commit(false); } });
  }
  function refreshTabs(w){ ['id', 'en'].forEach(function(l){ var n = miss(P, l).length, el = w.querySelector('#pt-' + l + ' .ltab-n'); el.textContent = n ? n + ' field kosong' : 'Lengkap'; el.classList.toggle('has', !!n); }); }
  function commit(pub){
    var live = P.status === 'published', errs = [];
    if (!(P.q.id || '').trim()) errs.push('pertanyaan Indonesia');
    if (P.q.id.length > MAXQ || P.q.en.length > MAXQ) errs.push('pertanyaan melebihi ' + MAXQ + ' karakter');
    if (P.a.id.length > MAXA || P.a.en.length > MAXA) errs.push('jawaban melebihi ' + MAXA + ' karakter');
    if (pub){ ['id', 'en'].forEach(function(l){ miss(P, l).forEach(function(f){ var s = f.toLowerCase() + ' ' + (l === 'id' ? 'Indonesia' : 'English'); if (errs.indexOf(s) < 0) errs.push(s); }); }); }
    if (errs.length){ var en = errs.some(function(e){ return /English/.test(e); }); if (en && !errs.some(function(e){ return /Indonesia/.test(e); })) pLang = 'en'; return drawPanel('<p><strong>' + (pub ? 'Belum bisa dipublikasi.' : 'Belum bisa disimpan.') + '</strong> Lengkapi ' + errs.join(', ') + '.</p>'); }
    if (demoFail) return drawPanel('<p>' + (pub ? 'Pertanyaan belum terpublikasi' : 'Perubahan belum tersimpan') + ' karena koneksi terputus. Isian Anda masih ada di panel. Coba lagi.</p>');
    function done(){
      var wasNew = P.isNew, c = JSON.parse(JSON.stringify(P)); delete c.isNew; touch(c);
      if (pub){ c.status = 'published'; c.pending = false; } else if (live){ c.pending = true; } else c.status = 'draft';
      var old = find(c.id); if (old) db.items[db.items.indexOf(old)] = c; else db.items.push(c);
      save(); log(pub ? 'Mempublikasikan' : wasNew ? 'Menambah' : 'Mengubah', c); pDirty = false; UI.closePanel();
      A.toast(pub ? (live ? 'Pertanyaan dipublikasi ulang.' : 'Pertanyaan dipublikasi.') : live ? 'Perubahan disimpan. Belum tayang sampai Publish ulang.' : 'Draft disimpan.');
      renderList('tr[data-id="' + c.id + '"] .row-quick');
    }
    if (!pub) return done();
    var no = live ? liveNo(find(P.id)) : db.items.filter(function(x){ return x.status === 'published' && db.items.indexOf(x) < (find(P.id) ? db.items.indexOf(find(P.id)) : 1e9); }).length + 1;
    UI.modal({title:(live ? 'Publish ulang ' : 'Publish ') + named(P) + '?', body:'<p>' + (live ? 'Perubahan menggantikan versi yang tayang' : 'Pertanyaan ini akan tayang sebagai nomor ' + no) + ' di halaman FAQ untuk semua pengunjung, dalam bahasa Indonesia dan English.</p>',
      actions:[{label:'Batal'}, {label:live ? 'Publish ulang' : 'Publish', kind:'primary', onClick:function(){ setTimeout(done, 0); }}]});
  }
  function openIntro(){
    var t = JSON.parse(JSON.stringify(db.introDraft || db.intro));
    UI.sidePanel('Teks pembuka halaman FAQ', '<p class="hint">Kalimat di bawah judul FAQ. Email kontak di halaman ini diambil dari Contact Us.</p>' +
      '<div class="field"><label for="fi-id">Indonesia</label><textarea id="fi-id" class="input" rows="3" maxlength="200">' + esc(t.id) + '</textarea></div>' +
      '<div class="field"><label for="fi-en">English</label><textarea id="fi-en" class="input" rows="3" maxlength="200">' + esc(t.en) + '</textarea></div>' +
      '<p class="sp-msg err" id="fi-msg" hidden></p><div class="fq-actions"><button type="button" class="btn" id="fi-draft">Simpan Draf</button><button type="button" class="btn btn-primary" id="fi-save">' + I('send') + 'Simpan dan tayangkan</button></div>');
    var w = document.getElementById('ui-panel');
    w.querySelector('#fi-draft').onclick=function(){
      db.introDraft={id:w.querySelector('#fi-id').value,en:w.querySelector('#fi-en').value};
      if(demoFail||!save()){A.toast('Draf gagal disimpan.');return;}
      UI.closePanel();A.toast('Draf pembuka FAQ tersimpan.');
    };
    w.querySelector('#fi-save').addEventListener('click', function(){
      var id = w.querySelector('#fi-id').value.trim(), en = w.querySelector('#fi-en').value.trim(), msg = w.querySelector('#fi-msg');
      if (!id || !en){ msg.textContent = 'Isi teks Indonesia dan English.'; msg.hidden = false; return; }
      if (demoFail){ msg.textContent = 'Teks pembuka belum tersimpan karena koneksi terputus. Coba lagi.'; msg.hidden = false; return; }
      const prev=db.intro, draft=db.introDraft; db.intro = {id:id, en:en}; delete db.introDraft; if(!save()){db.intro=prev;db.introDraft=draft;A.toast('Publikasi gagal.');return;} log('Mengubah', {q:{id:'Teks pembuka FAQ'}}); UI.closePanel(); A.toast('Teks pembuka disimpan dan tayang.');
    });
  }
  return {render:render, guard:{dirty:function(){ return !!P && pDirty; }, allows:function(){ return false; },
    ask:function(go){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan pertanyaan di panel belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ pDirty = false; P = null; UI.closePanel(); go(); }}]}); }}};
})();
