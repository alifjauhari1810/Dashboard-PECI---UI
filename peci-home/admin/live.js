/* Tayang vs draft (penyambung ke website).
   Modul admin menyimpan "Simpan draft" pada item yang sedang tayang langsung ke item yang sama (pending:true).
   Supaya website tidak menayangkan draft itu, setiap kali data admin disimpan, versi yang sedang tayang
   disalin ke item.pub sebelum ditimpa. Publish (pending:false) menghapus item.pub.
   Website (assets/js/cms.js) membaca item.pub bila ada, selain itu item itu sendiri bila status published. */
(function(){
  'use strict';
  var KEYS = /^peci-admin-(berita|gallery|knowledge|elearning|faq|profil|katalog|pakan|tekno|layer)/;
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function snap(old){ var s = clone(old); delete s.pub; s.pending = false; return s; }
  function fix(nw, old){
    if (!nw || typeof nw !== 'object' || !old || typeof old !== 'object') return;
    if (!Array.isArray(nw) && nw.status && 'pending' in nw){
      if (nw.pending && nw.status === 'published'){
        if (old.status === 'published') nw.pub = old.pending ? old.pub : snap(old);
      } else delete nw.pub;
    }
    if (Array.isArray(nw)){
      var byId = {}; old.forEach && old.forEach(function(o){ if (o && o.id != null) byId[o.id] = o; });
      nw.forEach(function(n){ if (n && n.id != null && byId[n.id]) fix(n, byId[n.id]); });
      return;
    }
    Object.keys(nw).forEach(function(k){ if (k !== 'pub' && nw[k] && typeof nw[k] === 'object' && old[k]) fix(nw[k], old[k]); });
  }
  var set = Storage.prototype.setItem;
  Storage.prototype.setItem = function(k, v){
    if (this === window.localStorage && KEYS.test(k)){
      try { var old = JSON.parse(this.getItem(k)), nw = JSON.parse(v); if (old && nw){ fix(nw, old); v = JSON.stringify(nw); } } catch (e){}
    }
    return set.call(this, k, v);
  };
})();
