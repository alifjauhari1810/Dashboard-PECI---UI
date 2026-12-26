/* About > Profil Program: one bilingual page, edited with the Berita & Artikel form pattern
   (content left, status panel right, Preview, Publish). No list: the page is a single document.
   PROTOTYPE: localStorage. The website has no Profil Program page yet (menu links to Home #tentang), so the seed is a
   draft started from the Home "Tentang PECI" text, labelled Contoh. */
window.PECI_PROFIL = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-profil-v1', FEAT = 'profil', MOD = 'Profil Program';
  var A, db, W = null, dirty = false, lang = 'id', pvLang = 'id', tried = false, demoFailSave = false, demoFailUpload = false;
  var FIELDS = [['title', 'Judul'], ['excerpt', 'Ringkasan'], ['alt', 'Teks alt foto sampul'], ['body', 'Isi']];

  function seed(){
    return {status:'draft', pending:false, sample:true, updatedAt:new Date('2026-12-10T09:00:00').getTime(), by:'Admin 1',
      cover:{src:'../assets/profil-elephant.png', credit:'Tim PECI / WWF-Indonesia'},
      title:{id:'Profil Program PECI', en:'PECI Programme Profile'},
      excerpt:{id:'Inisiatif kolaboratif WWF-Indonesia untuk pelestarian gajah sumatra dan mitigasi konflik manusia\u2013satwa liar di lanskap Koridor Peusangan, Aceh.',
        en:'A collaborative WWF-Indonesia initiative for Sumatran elephant conservation and human-wildlife conflict mitigation in the Peusangan Corridor landscape, Aceh.'},
      alt:{id:'Induk gajah sumatra bersama anaknya di hutan', en:'A Sumatran elephant mother with her calf in the forest'},
      body:{id:'<p>Peusangan Elephant Conservation Initiative (PECI) adalah inisiatif kolaboratif WWF-Indonesia yang berfokus pada pelestarian gajah sumatra dan mitigasi konflik manusia\u2013satwa liar di lanskap Koridor Peusangan, Provinsi Aceh.</p><p>PECI mendorong koeksistensi manusia dan gajah serta pengurangan risiko bencana. Melalui tata kelola yang inklusif, PECI menghubungkan pemerintah, sektor swasta, masyarakat sipil, dan masyarakat lokal untuk manfaat yang berkelanjutan, berkeadilan, dan tangguh bencana.</p>',
        en:'<p>The Peusangan Elephant Conservation Initiative (PECI) is a collaborative WWF-Indonesia initiative focused on conserving Sumatran elephants and mitigating human-wildlife conflict in the Peusangan Corridor landscape, Aceh Province.</p><p>PECI promotes human-elephant coexistence and disaster risk reduction. Through inclusive governance, PECI connects government, the private sector, civil society, and local communities for benefits that are sustainable, fair, and disaster-resilient.</p>'}};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.title){ db = seed(); save(); } }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ return false; } }
  function canPub(){ return !A || !A.level || A.level(FEAT) === 'publish' || A.level('about') === 'publish'; }
  function plain(html){ var t = document.createElement('template'); t.innerHTML = html || ''; return (t.content.textContent || '').trim(); }
  function src(p){ return /^(blob:|data:|https?:|\.\.\/)/.test(p) ? p : '../' + p; }
  function missing(l){ return FIELDS.filter(function(f){ var v = W[f[0]][l]; return f[0] === 'body' ? !plain(v) : !(v || '').trim(); }); }
  function fieldErr(k){ return '<p class="field-err" id="err-' + k + '" hidden></p>'; }

  var TB = [[['undo', 'undo', 'Urungkan', 'Ctrl+Z'], ['redo', 'redo', 'Ulangi', 'Ctrl+Y']], [['p', 'para', 'Paragraf'], ['h2', 'heading', 'Subjudul']],
    [['bold', 'bold', 'Tebal', 'Ctrl+B'], ['italic', 'italic', 'Miring', 'Ctrl+I']], [['ul', 'ul', 'Daftar berpoin'], ['ol', 'ol', 'Daftar bernomor'], ['blockquote', 'quote', 'Kutipan']], [['link', 'link', 'Tautan', 'Ctrl+K']]];
  var TOOLBAR = TB.map(function(g){ return '<span class="eb-group">' + g.map(function(t){ var tip = t[2] + (t[3] ? ' (' + t[3] + ')' : '');
    return '<button type="button" class="eb" data-cmd="' + t[0] + '" data-tt="' + tip + '" aria-label="' + tip + '"' + (/^(bold|italic|ul|ol)$/.test(t[0]) ? ' aria-pressed="false"' : '') + '>' + I(t[1], 'ic') + '</button>'; }).join('') + '</span>'; }).join('');

  /* ---------- form ---------- */
  function langPane(l){
    var N = l === 'id' ? 'Indonesia' : 'English';
    return '<div class="lang-pane" id="pane-' + l + '" role="tabpanel" aria-labelledby="tab-' + l + '"' + (lang === l ? '' : ' hidden') + '>' +
      '<div class="field"><label for="f-title-' + l + '">Judul <span class="req">(' + N + ')</span></label><input id="f-title-' + l + '" class="input input-lg" data-k="title" data-l="' + l + '" value="' + esc(W.title[l]) + '">' + fieldErr('title-' + l) + '</div>' +
      '<div class="field"><label for="f-excerpt-' + l + '">Ringkasan</label><p class="hint">Tampil di bawah judul halaman. Maksimal 200 karakter.</p><textarea id="f-excerpt-' + l + '" class="input" rows="3" maxlength="200" data-k="excerpt" data-l="' + l + '">' + esc(W.excerpt[l]) + '</textarea>' +
      '<p class="counter" id="c-ex-' + l + '">' + (W.excerpt[l] || '').length + ' / 200</p>' + fieldErr('excerpt-' + l) + '</div>' +
      '<div class="field"><label for="f-alt-' + l + '">Teks alt foto sampul</label><input id="f-alt-' + l + '" class="input" data-k="alt" data-l="' + l + '" value="' + esc(W.alt[l]) + '">' + fieldErr('alt-' + l) + '</div>' +
      '<div class="field"><span class="label" id="lbl-body-' + l + '">Isi</span><div class="editor-bar" role="toolbar" aria-label="Format isi ' + N + '" data-l="' + l + '">' + TOOLBAR + '</div>' +
      '<div class="editor" id="f-body-' + l + '" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="lbl-body-' + l + '" data-k="body" data-l="' + l + '">' + (W.body[l] || '') + '</div>' + fieldErr('body-' + l) + '</div></div>';
  }
  function renderForm(){
    var live = W.status === 'published';
    function prop(ic, label, ctl){ return '<div class="pr"><span class="pr-k">' + I(ic) + label + '</span><div class="pr-v">' + ctl + '</div></div>'; }
    var h = '<div class="page page-wide"><div class="form-grid"><div class="form-main">' +
      '<h1 class="page-title" tabindex="-1">Profil Program</h1><p class="page-desc">Halaman About > Profil Program di website. Berbeda dengan section Tentang PECI di Home.</p>' +
      '<fieldset class="form-body">' +
      '<div class="field"><span class="label" id="lbl-cover">Foto sampul</span><div class="cover' + (W.cover.src ? ' has' : '') + '">' +
      (W.cover.src ? '<img src="' + esc(src(W.cover.src)) + '" alt="">' : '<p>JPG, PNG, WebP, atau AVIF, maksimal 15 MB. Rasio 2:1 paling pas.</p>') +
      '<div class="cover-actions"><label class="btn btn-sm" for="f-cover">' + (W.cover.src ? 'Ganti foto' : 'Pilih foto') + '</label><input id="f-cover" class="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-labelledby="lbl-cover"></div></div>' + fieldErr('cover') +
      '<label class="sub-label" for="f-credit">Kredit foto</label><input id="f-credit" class="input" data-k="credit" placeholder="Tim PECI / WWF-Indonesia" value="' + esc(W.cover.credit) + '"></div>' +
      '<div class="lang-tabs"><div role="tablist" aria-label="Bahasa konten">' + ['id', 'en'].map(function(l){ var n = missing(l).length;
        return '<button type="button" role="tab" id="tab-' + l + '" aria-controls="pane-' + l + '" aria-selected="' + (lang === l) + '" tabindex="' + (lang === l ? 0 : -1) + '" class="ltab">' + (l === 'id' ? 'Indonesia' : 'English') + '<span class="ltab-n' + (n ? ' has' : '') + '">' + (n ? n + ' field kosong' : 'Lengkap') + '</span></button>'; }).join('') +
      '</div><button type="button" class="btn btn-sm" id="f-compare">' + I('compare') + 'Bandingkan</button></div>' + langPane('id') + langPane('en') + '</fieldset>' +
      (W.sample ? '<p class="table-note"><span class="tag-demo">Contoh</span> Isi awal diambil dari section Tentang PECI di Home. Halaman ini belum ada di website.</p>' : '') + '</div>';
    h += '<aside class="status-panel" aria-label="Status dan pengaturan"><div class="sp-sec sp-head2">' + UI.statusBadge(W.status) +
      '<p class="sp-v">' + (live ? 'Tayang di About > Profil Program.' : 'Belum tayang. Menu Profil Program di website masih menuju Home.') + '</p>' +
      (W.pending || (live && dirty) ? '<p class="sp-note">Perubahan belum tayang. Klik Publish ulang untuk menayangkannya.</p>' : '') +
      '<div class="sp-actions">' + (canPub() ? '<button type="button" class="btn btn-primary" id="a-publish">' + I('send') + (live ? 'Publish ulang' : 'Publish') + '</button>' : '<p class="sp-note nopub">' + I('lock') + '<span>Role Anda hanya bisa menyimpan draft.</span></p>') +
      '<button type="button" class="btn" id="a-save" data-tt="Ctrl+S">' + I('save') + (live ? 'Simpan' : 'Simpan draft') + '</button><button type="button" class="btn" id="a-preview">' + I('eye') + 'Preview</button></div>' +
      '<div class="sp-msg" id="sp-msg" role="alert" hidden></div></div>' +
      '<div class="sp-sec sp-props">' + prop('link', 'Alamat', '<span class="pr-txt">profil.html</span>') + prop('globe', 'Akses', '<span class="pr-txt" data-tt="Selalu untuk semua pengunjung">Public</span>') +
      prop('clock', 'Diubah', '<span class="pr-txt">' + esc(db.by) + ' \u00b7 ' + UI.when(db.updatedAt) + '</span>') + '</div>' +
      '<div class="rk-demo sp-demo"><span class="tag-demo">Demo</span><label><input type="checkbox" id="d-save"' + (demoFailSave ? ' checked' : '') + '> Gagal simpan</label><label><input type="checkbox" id="d-upload"' + (demoFailUpload ? ' checked' : '') + '> Gagal upload</label></div></aside></div></div>';
    A.main.innerHTML = h; bindForm(); if (tried) validate();
  }
  function markDirty(){ if (dirty) return; dirty = true; if (W.status === 'published'){ var s = A.main.querySelector('.status-panel .sp-sec'); if (s && !s.querySelector('.sp-note')) s.insertAdjacentHTML('beforeend', '<p class="sp-note">Perubahan belum tayang. Klik Publish ulang untuk menayangkannya.</p>'); } }
  function refreshTabs(){ ['id', 'en'].forEach(function(l){ var n = missing(l).length, el = A.main.querySelector('#tab-' + l + ' .ltab-n'); if (el){ el.textContent = n ? n + ' field kosong' : 'Lengkap'; el.classList.toggle('has', !!n); } }); }
  function switchLang(l){ lang = l; ['id', 'en'].forEach(function(x){ var t = A.main.querySelector('#tab-' + x); t.setAttribute('aria-selected', String(x === l)); t.tabIndex = x === l ? 0 : -1; A.main.querySelector('#pane-' + x).hidden = x !== l; }); }
  function bindForm(){
    var m = A.main; function $(s){ return m.querySelector(s); }
    m.querySelectorAll('[data-k]').forEach(function(el){ el.addEventListener('input', function(){ var k = el.dataset.k, l = el.dataset.l;
      if (k === 'credit') W.cover.credit = el.value; else if (k === 'body') W.body[l] = el.innerHTML; else W[k][l] = el.value;
      if (k === 'excerpt') $('#c-ex-' + l).textContent = el.value.length + ' / 200';
      markDirty(); refreshTabs(); if (tried) validate(); }); });
    var tabs = [$('#tab-id'), $('#tab-en')];
    tabs.forEach(function(t, i){ t.addEventListener('click', function(){ switchLang(i ? 'en' : 'id'); });
      t.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); tabs[1 - i].focus(); switchLang(i ? 'id' : 'en'); } }); });
    $('#f-compare').addEventListener('click', compare);
    m.querySelectorAll('.editor-bar').forEach(function(bar){ var ed = $('#f-body-' + bar.dataset.l);
      bar.addEventListener('mousedown', function(e){ if (e.target.closest('.eb')) e.preventDefault(); });
      bar.addEventListener('click', function(e){ var b = e.target.closest('.eb'); if (!b) return; var cmd = b.dataset.cmd;
        if (document.activeElement !== ed){ ed.focus(); }
        if (cmd === 'link') return insertLink(ed);
        var map = {bold:'bold', italic:'italic', ul:'insertUnorderedList', ol:'insertOrderedList', undo:'undo', redo:'redo'};
        if (map[cmd]) document.execCommand(map[cmd], false, null); else document.execCommand('formatBlock', false, cmd);
        ed.dispatchEvent(new Event('input')); });
      ed.addEventListener('keydown', function(e){ if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); insertLink(ed); } }); });
    $('#f-cover').addEventListener('change', function(e){ var f = e.target.files[0], err = $('#err-cover'); if (!f) return;
      function show(t){ err.textContent = t; err.hidden = false; }
      if (demoFailUpload) return show('Foto belum terunggah karena koneksi terputus. Pilih foto lagi.');
      if (f.size > 15 * 1048576) return show('Foto ' + (f.size / 1048576).toFixed(1) + ' MB, lebih dari batas 15 MB. Perkecil ukurannya lalu pilih lagi.');
      if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) return show('Format belum didukung. Gunakan JPG, PNG, WebP, atau AVIF.');
      W.cover.src = URL.createObjectURL(f); markDirty(); renderForm(); A.toast('Foto sampul diunggah.'); });
    $('#a-save').addEventListener('click', saveDraft);
    $('#a-preview').addEventListener('click', function(){ location.hash = '#/profil/preview'; });
    var p = $('#a-publish'); if (p) p.addEventListener('click', publish);
    $('#d-save').addEventListener('change', function(e){ demoFailSave = e.target.checked; });
    $('#d-upload').addEventListener('change', function(e){ demoFailUpload = e.target.checked; });
    m.addEventListener('keydown', function(e){ if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ e.preventDefault(); saveDraft(); } });
  }
  function insertLink(ed){
    var sel = window.getSelection(), range = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null, text = range ? range.toString() : '';
    UI.modal({title:'Sisipkan tautan', body:'<div class="field"><label for="m-url">Alamat tautan</label><input id="m-url" class="input" type="url" placeholder="https://wwf.id"><p class="field-err" id="m-url-err" hidden></p></div>' + (text ? '' : '<div class="field"><label for="m-txt">Teks tautan</label><input id="m-txt" class="input"></div>'),
      actions:[{label:'Batal'}, {label:'Sisipkan tautan', kind:'primary', onClick:function(w){ var u = w.querySelector('#m-url').value.trim(), t = text || (w.querySelector('#m-txt') || {}).value || u;
        if (!/^(https?:\/\/|mailto:)/.test(u)){ var e = w.querySelector('#m-url-err'); e.textContent = 'Awali alamat dengan https://'; e.hidden = false; return true; }
        ed.focus(); if (range){ sel.removeAllRanges(); sel.addRange(range); }
        if (text) document.execCommand('createLink', false, u); else document.execCommand('insertHTML', false, '<a href="' + esc(u) + '">' + esc(t) + '</a>');
        ed.dispatchEvent(new Event('input')); }}]});
  }
  function compare(){
    function col(l){ var e = function(v){ return v && String(v).trim() ? v : '<span class="cmp-empty">Belum diisi</span>'; };
      return '<div class="cmp-col"><h3>' + (l === 'id' ? 'Indonesia' : 'English') + '</h3><p class="cmp-k">Judul</p><p class="cmp-title">' + e(esc(W.title[l])) + '</p><p class="cmp-k">Ringkasan</p><p>' + e(esc(W.excerpt[l])) + '</p>' +
        '<p class="cmp-k">Teks alt foto sampul</p><p>' + e(esc(W.alt[l])) + '</p><p class="cmp-k">Isi</p><div class="cmp-body">' + (plain(W.body[l]) ? W.body[l] : e('')) + '</div></div>'; }
    var w = UI.modal({title:'Bandingkan Indonesia dan English', body:'<div class="cmp">' + col('id') + col('en') + '</div>', actions:[{label:'Tutup'}]}); w.querySelector('.modal').classList.add('modal-wide');
  }
  function validate(){
    var errs = [], m = A.main;
    function flag(k, msg, l){ var el = m.querySelector('#err-' + k); if (!el) return; el.textContent = msg; el.hidden = !msg; if (msg) errs.push({key:k, msg:msg, lang:l}); }
    flag('cover', W.cover.src ? '' : 'Pilih foto sampul.');
    ['id', 'en'].forEach(function(l){ var miss = missing(l).map(function(f){ return f[0]; }); FIELDS.forEach(function(f){ flag(f[0] + '-' + l, miss.indexOf(f[0]) > -1 ? f[1] + ' ' + (l === 'id' ? 'Indonesia' : 'English') + ' belum diisi.' : '', l); }); });
    return errs;
  }
  function panelMsg(html){ var b = A.main.querySelector('#sp-msg'); b.className = 'sp-msg err'; b.innerHTML = html; b.hidden = !html; }
  function commit(status){
    var before = JSON.stringify(db); db = JSON.parse(JSON.stringify(W)); db.status = status; db.sample = false; db.updatedAt = Date.now(); db.by = 'Superadmin';
    if (!save()){ db = JSON.parse(before); return false; } W = JSON.parse(JSON.stringify(db)); dirty = false;
    if (window.PECI_LOG) PECI_LOG.add({action:status === 'published' && !W.pending ? 'Mempublikasikan' : 'Mengubah', module:MOD, target:W.title.id, changes:[], result:'Berhasil'});
    return true;
  }
  function saveDraft(){
    if (demoFailSave){ panelMsg('<p>' + (W.status === 'published' ? 'Perubahan' : 'Draft') + ' belum tersimpan karena koneksi terputus. Isian Anda masih ada di layar. Coba simpan lagi.</p>'); return; }
    var live = W.status === 'published'; if (live) W.pending = true;
    commit(live ? 'published' : 'draft'); A.toast(live ? 'Perubahan disimpan. Belum tayang sampai Publish ulang.' : 'Draft disimpan.'); renderForm();
  }
  function publish(){
    tried = true; var errs = validate();
    if (errs.length){
      var idE = errs.filter(function(e){ return e.lang !== 'en'; }), enE = errs.filter(function(e){ return e.lang === 'en'; });
      var html = '<p><strong>Belum bisa dipublikasi.</strong></p><ul>' + (idE.length ? '<li>' + idE.map(function(e){ return e.msg.replace(/\.$/, ''); }).join(', ') + '.</li>' : '') +
        (enE.length ? '<li>English belum lengkap: ' + enE.map(function(e){ return FIELDS.filter(function(f){ return e.key.indexOf(f[0]) === 0; })[0][1]; }).join(', ') + '. <button type="button" class="link-btn" id="go-en">Buka tab English</button></li>' : '') + '</ul>';
      panelMsg(html); var g = A.main.querySelector('#go-en'); if (g) g.addEventListener('click', function(){ switchLang('en'); });
      var first = idE[0] || enE[0]; if (first.lang) switchLang(first.lang); return;
    }
    var live = W.status === 'published';
    UI.modal({title:(live ? 'Publish ulang' : 'Publish') + ' Profil Program?', body:'<p>' + (live ? 'Perubahan akan menggantikan halaman Profil Program yang sedang tayang' : 'Halaman Profil Program akan tayang di menu About') + ' untuk semua pengunjung, dalam bahasa Indonesia dan English.</p>',
      actions:[{label:'Batal'}, {label:live ? 'Publish ulang' : 'Publish', kind:'primary', onClick:function(){
        if (demoFailSave){ setTimeout(function(){ panelMsg('<p>Profil Program belum terpublikasi karena koneksi terputus. Isian Anda masih ada di layar. Coba lagi.</p>'); }, 0); return; }
        W.pending = false; commit('published'); tried = false; A.toast(live ? 'Profil Program dipublikasi ulang.' : 'Profil Program dipublikasi.'); renderForm(); }}]});
  }

  /* ---------- preview ---------- */
  function preview(){
    var it = W || db, l = pvLang, en = l === 'en';
    A.setCrumbs(['Halaman website', 'About', 'Profil Program', 'Preview']); document.title = 'Preview \u00b7 Profil Program \u00b7 PECI Admin';
    var h = '<div class="pv"><div class="pv-bar" role="region" aria-label="Kontrol preview"><strong>Preview, belum tayang</strong><span class="pv-sub">' + (it.status === 'published' && !dirty && !it.pending ? 'Sama dengan versi yang tayang.' : 'Menampilkan isian terakhir di form.') + '</span>' +
      '<div class="pv-seg" role="group" aria-label="Bahasa preview">' + ['id', 'en'].map(function(x){ return '<button type="button" data-pl="' + x + '" aria-pressed="' + (l === x) + '">' + (x === 'id' ? 'Indonesia' : 'English') + '</button>'; }).join('') + '</div>' +
      '<a class="btn btn-sm" href="#/profil">' + I('back') + 'Kembali ke form</a></div><article class="pv-page" lang="' + l + '">';
    if (!it.title[l] && !plain(it.body[l])) h += '<div class="empty"><h2>' + (en ? 'Versi English belum diisi' : 'Versi Indonesia belum diisi') + '</h2><p>Isi judul dan isi di tab ' + (en ? 'English' : 'Indonesia') + ' untuk melihat preview-nya.</p><a class="btn" href="#/profil">Kembali ke form</a></div>';
    else h += '<p class="pv-crumbs">' + (en ? 'Home / About / Programme Profile' : 'Beranda / About / Profil Program') + '</p><h1 class="pv-title">' + esc(it.title[l] || it.title.id) + '</h1>' +
      (it.cover.src ? '<figure class="pv-cover"><img src="' + esc(src(it.cover.src)) + '" alt="' + esc(it.alt[l]) + '"><figcaption>' + (it.cover.credit ? '\u00a9 ' + esc(it.cover.credit) : '') + '</figcaption></figure>' : '') +
      '<div class="pv-body">' + (it.excerpt[l] ? '<p class="pv-lead">' + esc(it.excerpt[l]) + '</p>' : '') + (it.body[l] || '') + '</div>';
    A.main.innerHTML = h + '</article></div>';
    A.main.querySelectorAll('[data-pl]').forEach(function(b){ b.addEventListener('click', function(){ pvLang = b.dataset.pl; preview(); A.main.querySelector('[data-pl="' + pvLang + '"]').focus(); }); });
  }

  function render(sub, helpers){
    A = helpers; load();
    if (sub === 'preview') return preview();
    var back = W && dirty; if (!back){ W = JSON.parse(JSON.stringify(db)); dirty = false; tried = false; }
    A.setCrumbs(['Halaman website', 'About', 'Profil Program']); document.title = 'Profil Program \u00b7 PECI Admin';
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:240px;height:32px"></div><div class="skel" style="height:420px;margin-top:32px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) renderForm(); }, 150);
  }
  return {render:render, guard:{dirty:function(){ return dirty; }, allows:function(h){ return h === '#/profil/preview' || h === '#/profil'; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan Profil Program belum disimpan.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ dirty = false; W = null; proceed(); }}]}); }}};
})();
