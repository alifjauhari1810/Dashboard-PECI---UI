/* Hero editor template (layout H1, 23 Des 2026): reusable for every page with a hero.
   Left: live preview like the website (photo slides, title, intro, button) with ID/EN toggle and autoplay.
   Below it: 3 photo slots (1 required, 2 optional): click = show in preview, replace, focal point, alt ID/EN, drag to reorder.
   Right: 320px panel with the page's own fields + "Simpan dan tayangkan" (hero changes go live on save).
   Assumption (perlu konfirmasi): the 3 photos rotate behind the same title and intro.
   Usage: PECI_HERO.render(helpers, {crumbs, back, backLabel, hero, button:{label:{id,en}, url:true}|null, onSave(hero)}) */
window.PECI_HERO = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon, MAX = 15 * 1024 * 1024, SLOTS = 3;
  var A, C, H, dirty = false, lang = 'id', cur = 0, timer = null, paused = false, failSave = false, upErr = '';

  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function norm(h){
    h = clone(h); h.slides = (h.slides || []).slice(0, SLOTS);
    while (h.slides.length < SLOTS) h.slides.push(null);
    return h;
  }
  function filled(){ return H.slides.filter(Boolean); }
  function validUrl(u){ return /^https:\/\/[^\s/$.?#][^\s]*\.[^\s]+$/i.test(u || ''); }

  function render(helpers, cfg){
    A = helpers; C = cfg; H = norm(cfg.hero); if (C.sub && !H.sub) H.sub = {id:'', en:''}; dirty = false; lang = 'id'; cur = 0; paused = false; upErr = '';
    A.setCrumbs(cfg.crumbs); document.title = cfg.crumbs[cfg.crumbs.length - 1] + ' \u00b7 PECI Admin';
    draw();
  }
  function draw(focusSel){
    stop();
    var h = '<div class="page page-wide he"><a class="back" href="' + C.back + '" id="he-back">' + I('back') + esc(C.backLabel) + '</a>' +
      '<div class="form-grid"><div class="form-main"><h1 class="page-title" tabindex="-1">Hero halaman</h1>' +
      '<div class="he-bar"><div class="pv-seg" role="group" aria-label="Bahasa preview">' + [['id', 'Indonesia'], ['en', 'English']].map(function(o){
        return '<button type="button" data-pl="' + o[0] + '" aria-pressed="' + (lang === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<span class="he-live">Preview langsung. Berubah saat Anda mengetik.</span>' +
      '<button type="button" class="icon-btn icon-btn-line" id="he-play" data-tt="' + (paused ? 'Putar slide' : 'Jeda slide') + '" aria-label="' + (paused ? 'Putar slide' : 'Jeda slide') + '">' + I(paused ? 'play' : 'pause') + '</button></div>' +
      '<div class="he-pv" id="he-pv" aria-live="off"></div>' +
      '<section class="he-slots" aria-labelledby="he-sh"><div class="gx-head"><h2 id="he-sh">Foto slide <span class="rk-n">' + filled().length + ' / ' + SLOTS + '</span></h2></div>' +
      '<p class="hint">Foto 1 wajib, foto 2 dan 3 opsional. Klik untuk melihat di preview, seret untuk mengurutkan. JPG, PNG, WebP, atau AVIF, maks. 15 MB.</p>' +
      (upErr ? '<p class="field-err" role="alert">' + esc(upErr) + '</p>' : '') +
      '<ol class="he-grid">' + H.slides.map(slot).join('') + '</ol></section>' + slideDetail() + '</div>' + side() + '</div></div>';
    A.main.innerHTML = h;
    drawPreview(); bind(); play();
    if (focusSel){ var f = A.main.querySelector(focusSel); if (f) f.focus(); }
  }
  function slot(s, i){
    var on = i === cur;
    if (!s) return '<li class="he-slot is-empty' + (on ? ' on' : '') + '" data-i="' + i + '"><label class="he-add" for="he-file-' + i + '">' + I('plus', 'ic') + '<span>Foto ' + (i + 1) + (i ? ' (opsional)' : '') + '</span></label>' +
      '<input type="file" id="he-file-' + i + '" class="sr-only" data-file="' + i + '" accept="image/jpeg,image/png,image/webp,image/avif"></li>';
    return '<li class="he-slot' + (on ? ' on' : '') + '" data-i="' + i + '" draggable="true"><button type="button" class="he-pick" data-pick="' + i + '" aria-pressed="' + on + '" aria-label="Foto ' + (i + 1) + (on ? ', tampil di preview' : '') + '">' +
      '<img src="' + esc(s.img) + '" alt="" style="object-position:' + esc(s.pos) + '"><span class="he-n">' + (i + 1) + '</span></button>' +
      (!(s.alt.id || '').trim() || !(s.alt.en || '').trim() ? '<p class="gx-cap warn"><i aria-hidden="true"></i>Teks alt belum lengkap</p>' : '<p class="gx-cap">' + esc(s.alt.id) + '</p>') + '</li>';
  }
  function slideDetail(){
    var s = H.slides[cur]; if (!s) return '';
    return '<section class="he-detail" aria-labelledby="he-dh"><div class="gx-head"><h2 id="he-dh">Foto ' + (cur + 1) + '</h2><div class="gx-tools">' +
      '<label class="btn btn-sm" for="he-rep">' + I('upload') + 'Ganti</label><input type="file" id="he-rep" class="sr-only" data-file="' + cur + '" accept="image/jpeg,image/png,image/webp,image/avif">' +
      (cur > 0 ? '<button type="button" class="btn btn-sm" data-mv="-1">' + I('chevu') + 'Majukan</button>' : '') +
      (cur < filled().length - 1 ? '<button type="button" class="btn btn-sm" data-mv="1">' + I('chev') + 'Mundurkan</button>' : '') +
      '<button type="button" class="btn btn-sm" id="he-del">' + I('trash') + 'Hapus</button></div></div>' +
      '<div class="he-dgrid"><div class="gi-media gi-focus he-focus" id="he-focus"><img src="' + esc(s.img) + '" alt="" style="object-position:' + esc(s.pos) + '"><span class="gi-dot" style="left:' + s.pos.split(' ')[0] + ';top:' + s.pos.split(' ')[1] + '"></span></div>' +
      '<div><p class="hint" style="margin-top:0">Klik foto untuk memilih titik fokus, bagian yang tetap terlihat di layar sempit.</p>' +
      '<div class="field"><label class="sub-label" for="he-alt-id">Teks alt Indonesia</label><input id="he-alt-id" class="input" data-alt="id" maxlength="140" value="' + esc(s.alt.id) + '" placeholder="Gambarkan isi foto untuk pembaca layar"></div>' +
      '<div class="field"><label class="sub-label" for="he-alt-en">Teks alt English</label><input id="he-alt-en" class="input" data-alt="en" maxlength="140" value="' + esc(s.alt.en) + '"></div></div></div></section>';
  }
  function side(){
    var miss = function(l){ var n = 0; if (!(H.title[l] || '').trim()) n++; if (!(H.intro[l] || '').trim()) n++; if (C.sub && !(H.sub[l] || '').trim()) n++; return n; };
    return '<aside class="status-panel" aria-label="Teks hero"><div class="sp-sec"><p class="sp-v">Disimpan langsung tayang di halaman ' + esc(C.page) + '.</p>' +
      '<div class="sp-actions"><button type="button" class="btn btn-primary" id="he-save" data-tt="Ctrl+S">' + I('send') + 'Simpan dan tayangkan</button>' +
      '<a class="btn" href="' + C.back + '" id="he-cancel">Batal</a></div><div class="sp-msg" id="he-msg" role="alert" hidden></div></div>' +
      '<div class="sp-sec"><div class="lang-tabs"><div role="tablist" aria-label="Bahasa">' + ['id', 'en'].map(function(l){
        var n = miss(l);
        return '<button type="button" role="tab" class="ltab" id="tab-' + l + '" aria-selected="' + (lang === l) + '">' + (l === 'id' ? 'Indonesia' : 'English') + ' <span class="ltab-n' + (n ? ' has' : '') + '">' + (n ? n + ' kosong' : 'Lengkap') + '</span></button>'; }).join('') + '</div></div>' +
      ['id', 'en'].map(function(l){
        return '<div class="lang-pane"' + (lang === l ? '' : ' hidden') + '><div class="field"><label class="sub-label" for="he-title-' + l + '">Judul</label><input id="he-title-' + l + '" class="input" data-k="title" data-l="' + l + '" maxlength="40" value="' + esc(H.title[l]) + '"></div>' +
          (C.sub ? '<div class="field"><label class="sub-label" for="he-sub-' + l + '">Subjudul</label><input id="he-sub-' + l + '" class="input" data-k="sub" data-l="' + l + '" maxlength="60" value="' + esc(H.sub[l]) + '"></div>' : '') +
          '<div class="field"><label class="sub-label" for="he-intro-' + l + '">Paragraf pembuka</label><textarea id="he-intro-' + l + '" class="input" rows="4" maxlength="200" data-k="intro" data-l="' + l + '">' + esc(H.intro[l]) + '</textarea>' +
          '<p class="counter"><span data-count="' + l + '">' + (H.intro[l] || '').length + '</span>/200</p></div></div>';
      }).join('') +
      (C.button && C.button.url ? '<div class="field"><label class="sub-label" for="he-url">Tautan tombol \u201c' + esc(C.button.label.id) + '\u201d</label><input id="he-url" class="input" type="url" spellcheck="false" value="' + esc(H.url) + '">' +
        '<p class="field-err" id="he-url-err" hidden></p><p class="hint">Wajib, diawali https://. <a href="' + esc(H.url) + '" target="_blank" rel="noopener" id="he-check">Buka untuk cek</a></p></div>' : '') + '</div>' +
      '<div class="rk-demo sp-demo"><span class="tag-demo">Demo</span><label><input type="checkbox" id="he-fail"' + (failSave ? ' checked' : '') + '> Gagal simpan</label></div></aside>';
  }
  function drawPreview(){
    var pv = A.main.querySelector('#he-pv'); if (!pv) return;
    var l = lang, list = filled(), s = H.slides[cur] || list[0];
    pv.innerHTML = stage(H, C, l, s, list.length, list.indexOf(s)) + '</div>';
  }
  var EXT = ' <svg class="ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 2h5v5M14 2 7 9M12 9.5V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3.5"/></svg>';
  function emp(l, id, en){ return '<span class="he-empty">' + (l === 'en' ? en : id) + '</span>'; }
  function ctrl(n, at){ return n > 1 ? '<div class="he-ctrl" aria-hidden="true">' + Array.apply(null, Array(n)).map(function(_, i){ return '<i' + (i === at ? ' class="on"' : '') + '></i>'; }).join('') + '<b><svg viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12" rx="1"/><rect x="8.5" y="1" width="3.5" height="12" rx="1"/></svg></b></div>' : ''; }
  function stage(h, cfg, l, s, n, at){
    return '<div class="he-stage" lang="' + l + '">' + (s ? '<img src="' + esc(s.img) + '" alt="' + esc((s.alt && s.alt[l]) || '') + '" style="object-position:' + esc(s.pos) + '">' : '<div class="he-noimg">Belum ada foto. Unggah foto 1.</div>') +
      '<div class="he-shade"></div><div class="he-text"><h2>' + (h.title[l] ? esc(h.title[l]) : emp(l, 'Judul belum diisi', 'Judul English belum diisi')) + '</h2>' +
      (cfg.sub ? '<p class="he-sub">' + (h.sub && h.sub[l] ? esc(h.sub[l]) : emp(l, 'Subjudul belum diisi', 'Subjudul English belum diisi')) + '</p>' : '') +
      '<p>' + (h.intro[l] ? esc(h.intro[l]) : emp(l, 'Paragraf belum diisi', 'Paragraf English belum diisi')) + '</p>' +
      (cfg.button ? '<span class="he-btn">' + esc(cfg.button.label[l]) + EXT + '</span>' : '') + ctrl(n || 0, at || 0) + '</div>';
  }
  /* list-page card: read-only preview + ID/EN toggle + "Edit hero" (fields only open in the editor) */
  function card(h, cfg, l, canEdit){
    var sl = (h.slides || []).filter(Boolean), enMiss = !(h.title.en || '').trim() || !(h.intro.en || '').trim() || (cfg.sub && !((h.sub || {}).en || '').trim());
    return '<section class="lp el-hero" aria-labelledby="hc-hh"><div class="el-hero-head"><h2 id="hc-hh">Hero halaman ' + esc(cfg.page) + '</h2><div class="el-hero-act">' +
      '<div class="pv-seg" role="group" aria-label="Bahasa preview">' + [['id', 'Indonesia'], ['en', 'English']].map(function(o){ return '<button type="button" data-hl="' + o[0] + '" aria-pressed="' + (l === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      (canEdit ? '<a class="btn btn-sm" href="' + cfg.edit + '" id="hero-edit">' + I('edit') + 'Edit hero</a>' : '<span class="row-meta" title="Hero langsung tayang saat disimpan, jadi perlu izin Edit + Publish.">' + I('lock', 'ic') + ' Perlu izin Publish</span>') + '</div></div>' +
      '<div class="he-pv el-hero-pv">' + stage(h, cfg, l, sl[0], sl.length, 0) + '</div></div>' +
      '<p class="el-hero-meta row-meta">' + sl.length + ' dari 3 foto slide' + (cfg.button && h.url ? ' \u00b7 Tombol menuju <a href="' + esc(h.url) + '" target="_blank" rel="noopener">' + esc(h.url) + '</a>' : '') +
      ' \u00b7 Diubah ' + esc(h.by || 'Superadmin') + ', ' + UI.when(h.updatedAt) + (enMiss ? ' \u00b7 <span class="tx-warn">English belum lengkap</span>' : '') + '</p></section>';
  }
  function stop(){ if (timer){ clearInterval(timer); timer = null; } }
  function play(){
    stop(); if (paused || filled().length < 2) return;
    timer = setInterval(function(){
      if (!document.body.contains(A.main.querySelector('#he-pv'))){ stop(); return; }
      var n = filled().length; cur = (cur + 1) % n; drawPreview();
      A.main.querySelectorAll('.he-slot').forEach(function(li){ li.classList.toggle('on', +li.dataset.i === cur); });
    }, 4000);
  }
  function compact(){ var f = filled(); while (f.length < SLOTS) f.push(null); H.slides = f; }
  function addFile(i, f){
    if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)){ upErr = '\u201c' + f.name + '\u201d bukan JPG, PNG, WebP, atau AVIF.'; return draw(); }
    if (f.size > MAX){ upErr = '\u201c' + f.name + '\u201d lebih dari 15 MB (' + (f.size / 1048576).toFixed(1) + ' MB). Kecilkan dulu, lalu unggah lagi.'; return draw(); }
    var r = new FileReader();
    r.onload = function(){
      var old = H.slides[i];
      H.slides[i] = {img:r.result, pos:'50% 50%', alt:old ? old.alt : {id:'', en:''}};
      compact(); cur = H.slides.indexOf(H.slides.filter(function(x){ return x && x.img === r.result; })[0]); upErr = ''; dirty = true;
      draw('#he-alt-id'); A.toast(old ? 'Foto diganti.' : 'Foto ditambahkan.');
    };
    r.readAsDataURL(f);
  }
  function refreshTabs(){
    ['id', 'en'].forEach(function(l){ var n = (!(H.title[l] || '').trim() ? 1 : 0) + (!(H.intro[l] || '').trim() ? 1 : 0), el = A.main.querySelector('#tab-' + l + ' .ltab-n');
      if (el){ el.textContent = n ? n + ' kosong' : 'Lengkap'; el.classList.toggle('has', !!n); } });
  }
  function bind(){
    var m = A.main;
    function $(s){ return m.querySelector(s); }
    function on(s, fn){ var el = $(s); if (el) el.addEventListener('click', fn); }
    m.querySelectorAll('[data-pl]').forEach(function(b){ b.addEventListener('click', function(){ lang = b.dataset.pl; draw('[data-pl="' + lang + '"]'); }); });
    m.querySelectorAll('.ltab').forEach(function(b){ b.addEventListener('click', function(){ lang = b.id.slice(4); draw('#tab-' + lang); }); });
    on('#he-play', function(){ paused = !paused; draw('#he-play'); });
    m.querySelectorAll('[data-k]').forEach(function(el){ el.addEventListener('input', function(){
      H[el.dataset.k][el.dataset.l] = el.value; dirty = true; refreshTabs();
      if (el.dataset.k === 'intro') m.querySelector('[data-count="' + el.dataset.l + '"]').textContent = el.value.length;
      if (lang !== el.dataset.l){ lang = el.dataset.l; m.querySelectorAll('[data-pl]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.pl === lang); }); }
      drawPreview();
    }); });
    var u = $('#he-url');
    if (u) u.addEventListener('input', function(){ H.url = u.value.trim(); dirty = true; u.removeAttribute('aria-invalid'); $('#he-url-err').hidden = true; $('#he-check').href = H.url || '#'; });
    m.querySelectorAll('[data-file]').forEach(function(inp){ inp.addEventListener('change', function(){ if (inp.files[0]) addFile(+inp.dataset.file, inp.files[0]); }); });
    m.querySelectorAll('[data-pick]').forEach(function(b){ b.addEventListener('click', function(){ cur = +b.dataset.pick; draw('[data-pick="' + cur + '"]'); }); });
    m.querySelectorAll('[data-alt]').forEach(function(el){ el.addEventListener('input', function(){ H.slides[cur].alt[el.dataset.alt] = el.value; dirty = true; }); el.addEventListener('change', function(){ draw('#' + el.id); }); });
    m.querySelectorAll('[data-mv]').forEach(function(b){ b.addEventListener('click', function(){
      var j = cur + +b.dataset.mv, t = H.slides[cur]; H.slides[cur] = H.slides[j]; H.slides[j] = t; cur = j; dirty = true; draw('#he-dh'); A.toast('Urutan foto diubah.'); }); });
    on('#he-del', function(){
      var i = cur, s = H.slides[i];
      if (filled().length === 1){ upErr = 'Foto 1 wajib ada. Unggah foto lain dulu, lalu hapus foto ini, atau pakai Ganti.'; return draw(); }
      H.slides[i] = null; compact(); cur = 0; dirty = true; draw();
      A.toast('Foto ' + (i + 1) + ' dihapus.', {label:'Urungkan', onClick:function(){ H.slides.splice(i, 0, s); H.slides = H.slides.slice(0, SLOTS); compact(); cur = i; draw(); }});
    });
    var fc = $('#he-focus');
    if (fc) fc.addEventListener('click', function(e){
      var b = fc.getBoundingClientRect(), x = Math.round((e.clientX - b.left) / b.width * 100), y = Math.round((e.clientY - b.top) / b.height * 100);
      H.slides[cur].pos = x + '% ' + y + '%'; dirty = true; fc.querySelector('img').style.objectPosition = H.slides[cur].pos;
      var d = fc.querySelector('.gi-dot'); d.style.left = x + '%'; d.style.top = y + '%';
      var t = m.querySelector('.he-slot[data-i="' + cur + '"] img'); if (t) t.style.objectPosition = H.slides[cur].pos; drawPreview();
    });
    var dragI = null;
    m.querySelectorAll('.he-slot[draggable="true"]').forEach(function(li){
      li.addEventListener('dragstart', function(e){ dragI = +li.dataset.i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragI); });
      li.addEventListener('dragover', function(e){ if (dragI != null && +li.dataset.i !== dragI){ e.preventDefault(); li.classList.add('is-target'); } });
      li.addEventListener('dragleave', function(){ li.classList.remove('is-target'); });
      li.addEventListener('drop', function(e){ e.preventDefault(); var to = +li.dataset.i, s = H.slides.splice(dragI, 1)[0]; H.slides.splice(to, 0, s); cur = to; dragI = null; dirty = true; draw(); A.toast('Urutan foto diubah.'); });
    });
    on('#he-save', save);
    $('#he-fail').addEventListener('change', function(e){ failSave = e.target.checked; });
  }
  function save(){
    var box = A.main.querySelector('#he-msg'), probs = [];
    if (!filled().length) probs.push('Foto 1 belum diunggah.');
    filled().forEach(function(s, i){ if (!(s.alt.id || '').trim() || !(s.alt.en || '').trim()) probs.push('Teks alt foto ' + (i + 1) + ' belum lengkap.'); });
    ['id', 'en'].forEach(function(l){ var n = l === 'id' ? 'Indonesia' : 'English'; if (!(H.title[l] || '').trim()) probs.push('Judul ' + n + ' kosong.'); if (C.sub && !(H.sub[l] || '').trim()) probs.push('Subjudul ' + n + ' kosong.'); if (!(H.intro[l] || '').trim()) probs.push('Paragraf ' + n + ' kosong.'); });
    if (C.button && C.button.url && !validUrl(H.url)){
      probs.push(H.url ? 'Tautan tombol harus diawali https:// dan berupa alamat lengkap.' : 'Tautan tombol belum diisi.');
      var e = A.main.querySelector('#he-url-err'); e.hidden = false; e.textContent = probs[probs.length - 1]; A.main.querySelector('#he-url').setAttribute('aria-invalid', 'true');
    }
    if (failSave) probs = ['Belum tersimpan karena koneksi terputus. Isian dan foto Anda masih ada. Coba simpan lagi.'];
    if (probs.length){ box.className = 'sp-msg err'; box.hidden = false; box.innerHTML = '<ul>' + probs.map(function(p){ return '<li>' + p + '</li>'; }).join('') + '</ul>'; box.setAttribute('tabindex', '-1'); box.focus(); return; }
    var out = clone(H); out.slides = filled(); dirty = false; stop();
    C.onSave(out); A.toast('Hero ' + C.page + ' disimpan dan tayang.'); location.hash = C.back;
  }
  var guard = {
    dirty: function(){ return dirty; },
    allows: function(){ return false; },
    ask: function(proceed){
      UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan hero halaman ' + esc(C.page) + ' belum disimpan dan akan hilang, termasuk foto yang baru diunggah.</p>',
        actions:[{label:'Tetap di sini', kind:'primary'}, {label:'Tinggalkan', onClick:function(){ dirty = false; stop(); proceed(); }}]});
    }
  };
  document.addEventListener('keydown', function(e){
    if (!/\/hero$/.test(location.hash) || document.getElementById('ui-modal')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ var s = document.getElementById('he-save'); if (s){ e.preventDefault(); s.click(); } }
  });
  return {render:render, card:card, guard:guard};
})();
