/* E-Learning: renders the course recommendations from courses-data.js (CMS). Cards have no link:
   a course on the WWF LMS has no address of its own, so the hero button is the only way in. */
(function(){
  var TOPIC_NAME = {wildlife:'Wildlife', habitat:'Habitat', community:'Community', livelihood:'Livelihood'};
  var grid = document.getElementById('el-grid');
  if (!grid) return;
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var list = (window.COURSES || []).slice(0, 4);
  if (!list.length){ grid.outerHTML = '<div class="c-empty"><p class="c-empty-title">Belum ada rekomendasi course</p></div>'; return; }
  grid.innerHTML = list.map(function(c){
    return '<li class="el-card t-' + c.topic + '">' +
      '<img src="' + esc(c.image) + '" alt="" loading="lazy"' + (c.pos ? ' style="object-position:' + c.pos + '"' : '') + '>' +
      '<div class="el-card-body"><p class="el-meta"><span class="rule"></span>' + (TOPIC_NAME[c.topic] || '') + '</p>' +
      '<h3>' + esc(c.title) + '</h3>' + (c.desc ? '<p class="el-desc">' + esc(c.desc) + '</p>' : '') + '</div></li>';
  }).join('');
})();
