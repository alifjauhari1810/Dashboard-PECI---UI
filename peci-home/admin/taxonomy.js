/* Kategori & label bersama (diputuskan 23 Des 2026): satu daftar untuk Berita & Artikel dan Gallery.
   Dibuka dari tombol tag di list kedua modul (side panel yang sama). Modul mendaftarkan cara menghitung
   dan memindahkan isinya, supaya hapus kategori/label menyebut dampak di semua modul.
   PROTOTYPE: disimpan di localStorage. Default: 4 topik + label dari website publik (news-data.js). */
window.PECI_TAX = (function(){
  'use strict';
  var UI = PECI_UI, esc = UI.esc;
  var KEY = 'peci-admin-taxonomy-v1', data = null, providers = [];

  function seed(){
    var topics = window.NEWS_TOPICS || [{id:'wildlife',name:'Wildlife'},{id:'habitat',name:'Habitat'},{id:'community',name:'Community'},{id:'livelihood',name:'Livelihood'}];
    return {cats:topics.map(function(t){
      return {id:t.id, base:true, name:{id:t.name, en:t.name},
        labels:((window.NEWS_LABELS || {})[t.id] || []).map(function(l){ return {id:l.id, name:{id:l.name, en:''}}; })};
    })};
  }
  function load(){ if (data) return data; try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e){ data = null; } if (!data || !data.cats){ data = seed(); save(); } return data; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e){} }
  function reset(){ data = seed(); save(); }
  function cats(){ return load().cats; }
  function cat(id){ var c = cats(); for (var i = 0; i < c.length; i++) if (c[i].id === id) return c[i]; return null; }
  function catName(id){ var c = cat(id); return c ? c.name.id : 'Tanpa kategori'; }
  function labels(cid){ var c = cat(cid); return c ? c.labels : []; }
  function labelName(cid, lid){ var l = labels(cid).filter(function(x){ return x.id === lid; })[0]; return l ? l.name.id : ''; }
  function slugify(s){ return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }
  function short(s, n){ s = String(s); return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }

  /* provider: {noun:'berita', count(cid, lid), move(cid, lid, toCid, toLid)} ; lid null = whole category */
  function register(p){ providers.push(p); }
  function usage(cid, lid){ return providers.map(function(p){ return {noun:p.noun, n:p.count(cid, lid == null ? null : lid)}; }); }
  function total(u){ return u.reduce(function(s, x){ return s + x.n; }, 0); }
  function usageText(u, empty){ var t = u.filter(function(x){ return x.n; }).map(function(x){ return x.n + ' ' + x.noun; }).join(' \u00b7 '); return t || (empty || 'Belum dipakai'); }

  /* ---------- panel: daftar kategori -> detail satu kategori (opsi A, 23 Des 2026) ----------
     Baca dulu, edit seperlunya: baris teks biasa; ubah nama inline lewat menu "..."; hapus hanya di menu.
     Satu cara simpan: Enter / Simpan, Esc / Batal, lalu toast. */
  var A, body, view = null, editing = null; /* view: null = daftar, atau id kategori. editing: 'cat:<id>', 'lab:<id>', 'new-cat', 'new-lab' */
  function open(helpers, onClose){
    A = helpers; view = null; editing = null;
    body = UI.sidePanel('Kategori & label', '', onClose);
    draw();
  }
  var DOT = function(c){ return '<i class="tx-dot" style="--c:' + (UI.TOPIC_COLOR && UI.TOPIC_COLOR[c.id] || '#A8A8A8') + '" aria-hidden="true"></i>'; };
  function moreBtn(kind, id, name){ return '<button type="button" class="icon-btn tx-more" data-more="' + kind + ':' + id + '" aria-haspopup="menu" aria-expanded="false" aria-label="Aksi untuk ' + esc(name) + '">' + UI.icon('more', 'ic') + '</button>'; }
  function editRow(key, idv, env, what){
    return '<li class="tx-row tx-editing" data-edit="' + key + '"><div class="tx-edit">' +
      '<div class="two"><div><label class="sub-label" for="tx-id">Nama Indonesia</label><input id="tx-id" class="input" value="' + esc(idv) + '"></div>' +
      '<div><label class="sub-label" for="tx-en">Nama English</label><input id="tx-en" class="input" value="' + esc(env) + '" placeholder="Bisa diisi nanti"></div></div>' +
      '<p class="field-err" id="tx-err" hidden></p><div class="tx-edit-act"><button type="button" class="btn btn-sm btn-primary" data-ok>' + (key.indexOf('new') === 0 ? 'Tambah ' + what : 'Simpan') + '</button>' +
      '<button type="button" class="btn btn-sm" data-cancel>Batal</button><span class="tx-keys">Enter untuk simpan, Esc untuk batal</span></div></div></li>';
  }
  function draw(focusSel){
    var h;
    if (!view){
      var list = cats();
      h = '<p class="sp-intro">Satu daftar untuk Berita & Artikel, Gallery, Knowledge, dan E-Learning, dipakai sebagai filter di website. Label dipakai Berita dan Gallery.</p>' +
        '<div class="tx-head"><h3>Kategori <span class="rk-n">' + list.length + '</span></h3>' +
        (editing === 'new-cat' ? '' : '<button type="button" class="btn btn-sm" data-add-cat>' + UI.icon('plus') + 'Tambah kategori</button>') + '</div><ul class="tx-list">' +
        (editing === 'new-cat' ? editRow('new-cat', '', '', 'kategori') : '') +
        list.map(function(c){
          if (editing === 'cat:' + c.id) return editRow('cat:' + c.id, c.name.id, c.name.en, 'kategori');
          var u = usage(c.id);
          return '<li class="tx-row"><button type="button" class="tx-open" data-open="' + c.id + '">' + DOT(c) + '<span class="tx-name">' + esc(c.name.id) +
            (c.name.en ? '' : '<span class="tx-warn">EN belum diisi</span>') + '</span><span class="tx-meta">' + c.labels.length + ' label \u00b7 ' + usageText(u, 'belum dipakai') + '</span>' +
            UI.icon('chevr', 'ic tx-chev') + '</button>' + moreBtn('cat', c.id, c.name.id) + '</li>';
        }).join('') + '</ul><p class="hint tx-foot">Warna kategori baru netral sampai palet disepakati <span class="tag-confirm">perlu konfirmasi</span></p>';
    } else {
      var c = cat(view); if (!c){ view = null; return draw(); }
      var u = usage(c.id);
      h = '<button type="button" class="tx-back" data-back>' + UI.icon('back') + 'Semua kategori</button>' +
        (editing === 'cat:' + c.id ? '<ul class="tx-list">' + editRow('cat:' + c.id, c.name.id, c.name.en, 'kategori') + '</ul>' :
        '<div class="tx-title">' + DOT(c) + '<div><h3 tabindex="-1" id="tx-h">' + esc(c.name.id) + '</h3><p>' + (c.name.en ? 'English: ' + esc(c.name.en) : '<span class="tx-warn">Nama English belum diisi</span>') +
          ' \u00b7 ' + usageText(u, 'belum dipakai') + '</p></div>' + moreBtn('cat', c.id, c.name.id) + '</div>') +
        '<div class="tx-head"><h3>Label <span class="rk-n">' + c.labels.length + '</span></h3></div><ul class="tx-list">' +
        c.labels.map(function(l){
          if (editing === 'lab:' + l.id) return editRow('lab:' + l.id, l.name.id, l.name.en, 'label');
          return '<li class="tx-row"><div class="tx-static"><span class="tx-name">' + esc(l.name.id) + (l.name.en ? '<span class="tx-sub">' + esc(l.name.en) + '</span>' : '<span class="tx-warn">EN belum diisi</span>') + '</span>' +
            '<span class="tx-meta">' + usageText(usage(c.id, l.id), 'belum dipakai') + '</span></div>' + moreBtn('lab', l.id, l.name.id) + '</li>';
        }).join('') +
        (editing === 'new-lab' ? editRow('new-lab', '', '', 'label') : '<li class="tx-row"><button type="button" class="tx-add" data-add-lab>' + UI.icon('plus') + 'Tambah label</button></li>') + '</ul>' +
        (c.labels.length ? '' : '<p class="hint">Label opsional. Tanpa label, berita dan album cukup punya kategori.</p>') +
        (c.base ? '<p class="hint tx-foot">Kategori bawaan tidak bisa dihapus karena terhubung dengan halaman Topik.</p>' : '');
    }
    body.innerHTML = h; bind();
    var f = focusSel && body.querySelector(focusSel); if (!f && editing) f = body.querySelector('#tx-id');
    if (f){ f.focus(); if (f.select && f.id === 'tx-id') f.select(); }
  }
  function impactList(u){ return '<ul class="tax-impact">' + u.filter(function(x){ return x.n; }).map(function(x){ return '<li>' + x.n + ' ' + x.noun + '</li>'; }).join('') + '</ul>'; }
  function commit(){
    var idv = body.querySelector('#tx-id').value.trim(), env = body.querySelector('#tx-en').value.trim(), err = body.querySelector('#tx-err');
    function bad(m){ err.textContent = m; err.hidden = false; body.querySelector('#tx-id').setAttribute('aria-invalid', 'true'); body.querySelector('#tx-id').focus(); }
    if (!idv) return bad('Isi nama Indonesia.');
    var c = view ? cat(view) : null, key = editing, sel;
    if (key === 'new-cat' || key.indexOf('cat:') === 0){
      var self = key === 'new-cat' ? null : cat(key.slice(4));
      if (cats().some(function(x){ return x !== self && x.name.id.toLowerCase() === idv.toLowerCase(); })) return bad('Kategori \u201c' + idv + '\u201d sudah ada.');
      if (self){ self.name = {id:idv, en:env}; A.toast('Nama kategori disimpan.'); sel = view ? '#tx-h' : '[data-open="' + self.id + '"]'; }
      else { var n = {id:slugify(idv) + '-' + Date.now().toString(36), base:false, name:{id:idv, en:env}, labels:[]}; cats().push(n); A.toast('Kategori ditambahkan.'); sel = '[data-open="' + n.id + '"]'; }
    } else {
      var lid = key === 'new-lab' ? null : key.slice(4);
      if (c.labels.some(function(l){ return l.id !== lid && l.name.id.toLowerCase() === idv.toLowerCase(); })) return bad('Label \u201c' + idv + '\u201d sudah ada di ' + c.name.id + '.');
      if (lid){ c.labels.forEach(function(l){ if (l.id === lid) l.name = {id:idv, en:env}; }); A.toast('Label disimpan.'); sel = '[data-more="lab:' + lid + '"]'; }
      else { c.labels.push({id:slugify(idv) + '-' + Date.now().toString(36), name:{id:idv, en:env}}); A.toast('Label ditambahkan.'); sel = '[data-add-lab]'; }
    }
    editing = null; save(); draw(sel);
  }
  function delLabel(c, l){
    var u = usage(c.id, l.id), n = total(u), others = c.labels.filter(function(x){ return x !== l; });
    UI.modal({title:'Hapus label \u201c' + l.name.id + '\u201d?',
      body: n ? '<p>Label ini dipakai di kategori ' + esc(c.name.id) + ':</p>' + impactList(u) + '<p>Pilih ke mana semuanya dipindah.</p><label class="sub-label" for="m-move">Pindahkan ke</label>' +
        '<select id="m-move" class="input"><option value="">Tanpa label</option>' + others.map(function(o){ return '<option value="' + o.id + '">' + esc(o.name.id) + '</option>'; }).join('') + '</select>'
        : '<p>Label ini belum dipakai berita atau album mana pun.</p>',
      actions:[{label:'Batal'}, {label:'Hapus \u201c' + short(l.name.id, 24) + '\u201d', kind:'danger', onClick:function(w){
        var to = n ? w.querySelector('#m-move').value : '';
        providers.forEach(function(p){ p.move(c.id, l.id, c.id, to); });
        c.labels = others; save(); draw('[data-add-lab]'); A.toast('Label dihapus' + (n ? ', ' + usageText(u) + ' dipindah.' : '.'));
      }}]});
  }
  function delCat(c){
    var u = usage(c.id), n = total(u), others = cats().filter(function(x){ return x !== c; });
    UI.modal({title:'Hapus kategori \u201c' + c.name.id + '\u201d?',
      body: (n ? '<p>Kategori ini dipakai:</p>' + impactList(u) + '<p>Semuanya dipindah ke kategori lain, dan labelnya dikosongkan.</p><label class="sub-label" for="m-move">Pindahkan ke</label>' +
        '<select id="m-move" class="input">' + others.map(function(o){ return '<option value="' + o.id + '">' + esc(o.name.id) + '</option>'; }).join('') + '</select>'
        : '<p>Kategori ini belum dipakai berita atau album mana pun.</p>') + (c.labels.length ? '<p>' + c.labels.length + ' label di dalamnya ikut terhapus.</p>' : ''),
      actions:[{label:'Batal'}, {label:'Hapus \u201c' + short(c.name.id, 24) + '\u201d', kind:'danger', onClick:function(w){
        var to = n ? w.querySelector('#m-move').value : '';
        providers.forEach(function(p){ p.move(c.id, null, to, ''); });
        data.cats = others; view = null; save(); draw('[data-add-cat]'); A.toast('Kategori dihapus' + (n ? ', ' + usageText(u) + ' dipindah.' : '.'));
      }}]});
  }
  function bind(){
    function on(sel, fn){ body.querySelectorAll(sel).forEach(function(el){ el.addEventListener('click', function(e){ fn(el, e); }); }); }
    on('[data-open]', function(b){ view = b.dataset.open; editing = null; draw('#tx-h'); });
    on('[data-back]', function(){ var from = view; view = null; editing = null; draw('[data-open="' + from + '"]'); });
    on('[data-add-cat]', function(){ editing = 'new-cat'; draw(); });
    on('[data-add-lab]', function(){ editing = 'new-lab'; draw(); });
    on('[data-ok]', commit);
    on('[data-cancel]', function(){ var k = editing; editing = null; draw(k === 'new-cat' ? '[data-add-cat]' : k === 'new-lab' ? '[data-add-lab]' : k.indexOf('cat:') === 0 ? (view ? '#tx-h' : '[data-open="' + k.slice(4) + '"]') : '[data-more="' + k + '"]'); });
    var ed = body.querySelector('.tx-edit');
    if (ed) ed.addEventListener('keydown', function(e){
      if (e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); commit(); }
      else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); body.querySelector('[data-cancel]').click(); }
    });
    on('[data-more]', function(b, e){
      e.stopPropagation();
      var p = b.dataset.more.split(':'), kind = p[0], id = p.slice(1).join(':'), items = [];
      if (kind === 'cat'){
        var c = cat(id), list = cats(), i = list.indexOf(c);
        items.push({label:'Ubah nama', icon:'edit', onClick:function(){ editing = 'cat:' + id; draw(); }});
        if (!view){
          if (i > 0) items.push({label:'Naikkan', icon:'chevu', onClick:function(){ list.splice(i, 1); list.splice(i - 1, 0, c); save(); draw('[data-more="cat:' + id + '"]'); A.toast('Urutan kategori diubah.'); }});
          if (i < list.length - 1) items.push({label:'Turunkan', icon:'chev', onClick:function(){ list.splice(i, 1); list.splice(i + 1, 0, c); save(); draw('[data-more="cat:' + id + '"]'); A.toast('Urutan kategori diubah.'); }});
        }
        if (!c.base){ items.push({sep:true}); items.push({label:'Hapus kategori', icon:'trash', onClick:function(){ delCat(c); }}); }
      } else {
        var cc = cat(view), l = cc.labels.filter(function(x){ return x.id === id; })[0];
        items.push({label:'Ubah nama', icon:'edit', onClick:function(){ editing = 'lab:' + id; draw(); }});
        items.push({sep:true}); items.push({label:'Hapus label', icon:'trash', onClick:function(){ delLabel(cc, l); }});
      }
      UI.rowMenu(b, items);
    });
  }

  return {cats:cats, cat:cat, catName:catName, labels:labels, labelName:labelName, register:register, open:open, reset:reset};
})();
