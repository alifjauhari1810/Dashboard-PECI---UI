/* About > Contact Us: teks halaman, kontak, pintasan, topik formulir. Satu halaman, langsung tayang saat disimpan.
   Pesan dari formulir dikirim ke email dan TIDAK disimpan (CLAUDE.md: Volunteer / Contact Us).
   PROTOTYPE: localStorage. Seed = teks contact.html (EN diterjemahkan, berlabel Contoh). */
window.PECI_CONTACT = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc, I = UI.icon;
  var KEY = 'peci-admin-contact-v1', MOD = 'Contact Us';
  var A, db, W, dirty = false, lang = 'id', tried = false, demoFail = false, state = 'normal';
  var LINKS = [['FAQ', 'faq.html'], ['Knowledge Center', 'knowledge.html'], ['Donasi WWF-Indonesia', 'Tautan donasi']];
  function L(id, en){ return {id:id, en:en}; }
  function seed(){
    return {sample:true, by:'Admin 1', updatedAt:new Date('2026-12-10T09:00:00').getTime(),
      email:'peusanganinitiative@wwf.id', address:'Jl. Kuala Raja, Dusun Arun, Desa Ujong Blang, Kec. Kuala, Kab. Bireuen, Aceh',
      title:L('Hubungi kami', 'Contact us'),
      intro:L('Punya pertanyaan, masukan, atau ingin bekerja sama dengan PECI? Kirim pesan lewat formulir, atau email kami langsung.', 'Have a question, feedback, or want to work with PECI? Send a message through the form, or email us directly.'),
      office:L('Kantor lapangan', 'Field office'),
      links:[{t:L('Pertanyaan umum', 'General questions'), d:L('Lihat jawabannya di FAQ', 'See the answers in the FAQ')},
        {t:L('Butuh laporan atau data', 'Need a report or data'), d:L('Cari di Knowledge Center', 'Search the Knowledge Center')},
        {t:L('Ingin mendukung PECI', 'Want to support PECI'), d:L('Donasi lewat WWF-Indonesia', 'Donate through WWF-Indonesia')}],
      formTitle:L('Kirim pesan', 'Send a message'),
      topics:[L('Umum', 'General'), L('Kerja sama', 'Partnership'), L('Media', 'Media'), L('Data & dokumen', 'Data & documents'), L('Lainnya', 'Other')],
      privacy:L('Data Anda hanya dipakai untuk membalas pesan ini.', 'Your data is only used to reply to this message.'),
      success:L('Terima kasih. Tim PECI akan membalas ke email Anda.', 'Thank you. The PECI team will reply to your email.')};
  }
  function load(){ try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e){ db = null; } if (!db || !db.title){ db = seed(); save(); } }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e){ return false; } }
  function canEdit(){ return !A || !A.level || A.level('contact') === 'publish'; }   /* langsung tayang tanpa draft: hanya level Publish */
  function textFields(o){
    var f = [['title', 'Judul', o.title], ['intro', 'Deskripsi', o.intro], ['office', 'Label alamat', o.office], ['formTitle', 'Judul formulir', o.formTitle], ['privacy', 'Catatan privasi', o.privacy], ['success', 'Pesan berhasil', o.success]];
    o.links.forEach(function(k, i){ f.push(['l' + i + 't', 'Judul pintasan ' + (i + 1), k.t], ['l' + i + 'd', 'Keterangan pintasan ' + (i + 1), k.d]); });
    o.topics.forEach(function(t, i){ f.push(['tp' + i, 'Topik ' + (i + 1), t]); });
    return f;
  }
  function missing(l){ return textFields(W).filter(function(f){ return !(f[2][l] || '').trim(); }); }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function render(sub, helpers){
    A = helpers; load();
    A.setCrumbs(['Halaman website', 'About', 'Contact Us']); document.title = 'Contact Us \u00b7 PECI Admin';
    if (!(W && dirty)){ W = JSON.parse(JSON.stringify(db)); dirty = false; tried = false; }
    var tok = A.token();
    A.main.innerHTML = '<div class="page page-wide" aria-busy="true"><div class="skel" style="width:200px;height:32px"></div><div class="skel" style="height:420px;margin-top:32px;border-radius:8px"></div></div>';
    setTimeout(function(){ if (tok === A.current()) draw(); }, 150);
  }
  var MAX = {title:60, intro:240, office:40, formTitle:40, privacy:160, success:160, lt:50, ld:60, tp:30};
  function maxOf(k){ return MAX[k] || (/^l\dt$/.test(k) ? MAX.lt : /^l\dd$/.test(k) ? MAX.ld : MAX.tp); }
  function labelOf(k){ var f = textFields(W).filter(function(x){ return x[0] === k; })[0]; return f ? f[1] : k; }
  /* one inline-editable text in the preview; empty shows its label in red */
  function ed(o, k, tag){
    var v = o[lang] || '', ro = !canEdit();
    return '<' + (tag || 'span') + ' class="cu-ed" data-k="' + k + '" data-ph="' + esc(labelOf(k)) + (lang === 'en' ? ' (English)' : '') + '"' +
      (ro ? '' : ' contenteditable="plaintext-only" role="textbox" spellcheck="true"') + ' aria-label="' + esc(labelOf(k)) + '"' +
      (lang === 'en' && o.id ? ' data-tt="Indonesia: ' + esc(o.id) + '"' : '') + '>' + esc(v) + '</' + (tag || 'span') + '>';
  }
  function draw(){
    if (state === 'gagal'){
      A.main.innerHTML = '<div class="page page-wide"><h1 class="page-title" tabindex="-1">Contact Us</h1><section class="empty" role="alert"><h2>Isi halaman Contact Us belum bisa dimuat</h2><p>Koneksi ke server terputus. Halaman di website tetap tayang seperti biasa. Coba muat ulang.</p><button type="button" class="btn" id="ct-retry">Muat ulang</button></section>' + demo() + '</div>';
      A.main.querySelector('#ct-retry').addEventListener('click', function(){ state = 'normal'; draw(); }); bindDemo(); return;
    }
    var ro = !canEdit(), l = lang;
    var h = '<div class="page page-wide"><div class="form-grid"><div class="form-main">' +
      '<h1 class="page-title" tabindex="-1">Contact Us</h1>' +
      '<div class="cu-contact"><div class="field"><label for="ct-email">Email kontak</label><input id="ct-email" class="input" type="email" value="' + esc(W.email) + '"' + (ro ? ' disabled' : '') + '><p class="hint">Juga menerima pesan dari formulir. Sama untuk kedua bahasa.</p><p class="field-err" id="err-email" hidden></p></div>' +
      '<div class="field"><label for="ct-address">Alamat kantor</label><textarea id="ct-address" class="input" rows="2" maxlength="200"' + (ro ? ' disabled' : '') + '>' + esc(W.address) + '</textarea><p class="field-err" id="err-address" hidden></p></div></div>' +
      '<div class="cu-bar"><div class="pv-seg" role="group" aria-label="Bahasa">' + ['id', 'en'].map(function(x){ var n = missing(x).length;
        return '<button type="button" id="tab-' + x + '" aria-pressed="' + (l === x) + '">' + (x === 'id' ? 'Indonesia' : 'English') + '<span class="ltab-n' + (n ? ' has' : '') + '">' + (n ? ' \u00b7 ' + n + ' kosong' : '') + '</span></button>'; }).join('') + '</div>' +
      '<p class="cu-tip">' + I('edit') + (ro ? 'Role Anda hanya bisa melihat isi halaman ini.' : 'Klik teks di preview untuk mengubahnya langsung. Teks merah masih kosong.') + '</p></div>' +
      '<div class="cu-pv" id="cu-pv" lang="' + l + '" aria-label="Halaman Contact Us, bisa diedit langsung">' + preview() + '</div>' +
      (db.sample ? '<p class="table-note"><span class="tag-demo">Contoh</span> Teks dari website. Teks English diterjemahkan dari teks Indonesia.</p>' : '') + '</div>';
    h += '<aside class="status-panel" aria-label="Status"><div class="sp-sec sp-head2">' + UI.statusBadge('published') + '<p class="sp-v">Tayang di About > Contact Us. Perubahan langsung tayang saat disimpan.</p>' +
      (dirty ? '<p class="sp-note">Versi lama masih tayang. Simpan untuk menayangkan perubahan.</p>' : '') +
      '<div class="sp-actions">' + (ro ? '' : '<button type="button" class="btn btn-primary" id="ct-save" data-tt="Ctrl+S">' + I('send') + 'Simpan dan tayangkan</button>') +
      '<a class="btn" href="../contact.html" target="_blank" rel="noopener">' + I('external') + 'Buka halaman</a></div><div class="sp-msg err" id="sp-msg" role="alert" hidden></div></div>' +
      '<div class="sp-sec sp-props"><div class="pr"><span class="pr-k">' + I('globe') + 'Akses</span><div class="pr-v"><span class="pr-txt">Public</span></div></div>' +
      '<div class="pr"><span class="pr-k">' + I('clock') + 'Diubah</span><div class="pr-v"><span class="pr-txt cu-nowrap">' + esc(db.by) + ' \u00b7 ' + UI.when(db.updatedAt) + '</span></div></div></div>' + demo() + '</aside></div></div>';
    A.main.innerHTML = h; bind(); if (tried) validate();
  }
  function preview(){
    var en = lang === 'en';
    return '<div>' + ed(W.title, 'title', 'h3') + ed(W.intro, 'intro', 'p') +
      '<dl class="cu-dl"><dt>Email</dt><dd><button type="button" class="cu-jump" data-jump="ct-email">' + esc(W.email || '\u2013') + '</button></dd><dt>' + ed(W.office, 'office') + '</dt><dd><button type="button" class="cu-jump" data-jump="ct-address">' + esc(W.address || '\u2013') + '</button></dd></dl>' +
      '<div class="cu-links">' + W.links.map(function(k, i){ return '<div class="cu-link"><span class="cu-dest">' + I('external') + 'Pintasan ' + (i + 1) + ' \u00b7 ke ' + esc(LINKS[i][0]) + '</span>' + ed(k.t, 'l' + i + 't', 'b') + ed(k.d, 'l' + i + 'd') + '</div>'; }).join('') + '</div></div>' +
      '<div class="cu-form">' + ed(W.formTitle, 'formTitle', 'h4') + '<div class="cu-ph"></div><div class="cu-ph"></div>' +
      '<div class="cu-chips" role="group" aria-label="Pilihan topik">' + W.topics.map(function(x, i){ return ed(x, 'tp' + i); }).join('') + '</div>' +
      '<div class="cu-ph tall"></div>' + ed(W.privacy, 'privacy', 'p') + '<span class="cu-btn">' + (en ? 'SEND MESSAGE' : 'KIRIM PESAN') + '</span>' +
      '<div class="cu-after"><span class="cu-after-k">Setelah pesan terkirim</span>' + ed(W.success, 'success', 'p') + '</div></div>';
  }
  function demo(){ return '<div class="rk-demo sp-demo"><span class="tag-demo">Demo</span><select id="ct-state" aria-label="Kondisi"><option value="normal">Normal</option><option value="gagal"' + (state === 'gagal' ? ' selected' : '') + '>Gagal dimuat</option></select><label><input type="checkbox" id="ct-fail"' + (demoFail ? ' checked' : '') + '> Gagal simpan</label></div>'; }
  function bindDemo(){ var m = A.main; m.querySelector('#ct-state').addEventListener('change', function(e){ state = e.target.value; draw(); }); m.querySelector('#ct-fail').addEventListener('change', function(e){ demoFail = e.target.checked; }); }
  function objFor(key){
    if (/^l\d[td]$/.test(key)) return W.links[+key[1]][key[2]];
    if (/^tp\d$/.test(key)) return W.topics[+key[2]];
    return W[key];
  }
  function markDirty(){ if (dirty) return; dirty = true; var s = A.main.querySelector('.status-panel .sp-sec'); s.insertAdjacentHTML('beforeend', '<p class="sp-note">Versi lama masih tayang. Simpan untuk menayangkan perubahan.</p>'); }
  function counts(){ ['id', 'en'].forEach(function(x){ var n = missing(x).length, t = A.main.querySelector('#tab-' + x + ' .ltab-n'); t.textContent = n ? ' \u00b7 ' + n + ' kosong' : ''; t.classList.toggle('has', !!n); }); }
  function bind(){
    var m = A.main;
    ['email', 'address'].forEach(function(k){ var el = m.querySelector('#ct-' + k); el.addEventListener('input', function(){ W[k] = el.value; markDirty(); var j = m.querySelector('[data-jump="ct-' + k + '"]'); if (j) j.textContent = el.value || '\u2013'; if (tried) validate(); }); });
    m.querySelectorAll('.cu-ed[contenteditable]').forEach(function(el){
      var k = el.dataset.k;
      el.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); el.blur(); } });
      el.addEventListener('input', function(){
        var v = el.textContent.replace(/\s+/g, ' '); if (!v.trim()) el.textContent = '';
        objFor(k)[lang] = v.trim() ? v : ''; el.classList.toggle('over', v.length > maxOf(k));
        if (v.length > maxOf(k)) el.setAttribute('data-tt', 'Maksimal ' + maxOf(k) + ' karakter, sekarang ' + v.length); else el.removeAttribute('data-tt');
        markDirty(); counts();
      });
    });
    m.querySelectorAll('[data-jump]').forEach(function(b){ b.addEventListener('click', function(){ var el = m.querySelector('#' + b.dataset.jump); el.focus(); el.select && el.select(); }); });
    ['id', 'en'].forEach(function(x){ m.querySelector('#tab-' + x).addEventListener('click', function(){ lang = x; draw(); m.querySelector('#tab-' + x).focus(); }); });
    var s = m.querySelector('#ct-save'); if (s) s.addEventListener('click', commit);
    m.onkeydown = function(e){ if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ e.preventDefault(); commit(); } };
    bindDemo();
  }
  function validate(){
    var m = A.main;
    function flag(k, msg){ var el = m.querySelector('#err-' + k); if (el){ el.textContent = msg; el.hidden = !msg; } }
    flag('email', !W.email.trim() ? 'Isi email kontak.' : !EMAIL.test(W.email.trim()) ? 'Format email belum benar, contoh: nama@wwf.id.' : '');
    flag('address', W.address.trim() ? '' : 'Isi alamat kantor.');
    var over = textFields(W).filter(function(f){ return (f[2].id || '').length > maxOf(f[0]) || (f[2].en || '').length > maxOf(f[0]); });
    return {id:missing('id'), en:missing('en'), over:over};
  }
  function commit(){
    tried = true; var v = validate(), msg = A.main.querySelector('#sp-msg');
    var emailBad = !EMAIL.test(W.email.trim()) || !W.address.trim();
    if (emailBad || v.id.length || v.en.length || v.over.length){
      var parts = []; if (emailBad) parts.push('email dan alamat kantor');
      if (v.id.length) parts.push(v.id.length + ' teks Indonesia'); if (v.en.length) parts.push(v.en.length + ' teks English');
      if (v.over.length) parts.push('perpendek ' + v.over.map(function(f){ return f[1].toLowerCase(); }).join(', '));
      msg.innerHTML = '<p><strong>Belum bisa disimpan.</strong> Lengkapi ' + parts.join(', ') + '.' + (v.en.length && lang === 'id' ? ' <button type="button" class="link-btn" id="go-en">Buka tab English</button>' : '') + '</p>'; msg.hidden = false;
      var g = msg.querySelector('#go-en'); if (g) g.addEventListener('click', function(){ lang = 'en'; draw(); var f = A.main.querySelector('.cu-ed:empty'); if (f) f.focus(); });
      var first = emailBad ? A.main.querySelector(EMAIL.test(W.email.trim()) ? '#ct-address' : '#ct-email') : A.main.querySelector('.cu-ed:empty, .cu-ed.over'); if (first) first.focus();
      return;
    }
    if (demoFail){ msg.innerHTML = '<p>Perubahan belum tersimpan karena koneksi terputus. Isian Anda masih ada di layar dan halaman lama tetap tayang. Coba lagi.</p>'; msg.hidden = false; return; }
    var emailChanged = W.email.trim() !== db.email;
    function go(){
      db = JSON.parse(JSON.stringify(W)); db.email = db.email.trim(); db.sample = false; db.by = 'Superadmin'; db.updatedAt = Date.now(); save();
      if (window.PECI_LOG) PECI_LOG.add({action:'Mengubah', module:MOD, target:'Halaman Contact Us', changes:emailChanged ? [{field:'Email', from:'', to:db.email}] : [], result:'Berhasil'});
      W = JSON.parse(JSON.stringify(db)); dirty = false; tried = false; A.toast('Contact Us disimpan dan tayang.'); draw();
    }
    if (!emailChanged) return go();
    UI.modal({title:'Ganti email kontak ke ' + W.email.trim() + '?', body:'<p>Pesan baru dari formulir Contact Us akan dikirim ke alamat ini, dan email di halaman Contact Us, FAQ, serta footer website ikut berganti. Pesan yang sudah terkirim ke ' + esc(db.email) + ' tidak dipindahkan.</p>',
      actions:[{label:'Batal'}, {label:'Ganti email dan tayangkan', kind:'primary', onClick:function(){ setTimeout(go, 0); }}]});
  }
  /* single source: footer (Navigasi) and FAQ read the contact email from here */
  function email(){ var d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e){ d = null; } return (d && d.email) || seed().email; }
  return {email:email, render:render, guard:{dirty:function(){ return dirty; }, allows:function(){ return false; },
    ask:function(proceed){ UI.modal({title:'Tinggalkan tanpa menyimpan?', body:'<p>Perubahan Contact Us belum disimpan. Halaman di website tidak berubah.</p>', actions:[{label:'Tetap di sini'}, {label:'Tinggalkan', kind:'primary', onClick:function(){ dirty = false; W = null; proceed(); }}]}); }}};
})();
