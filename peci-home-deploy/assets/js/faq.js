/* FAQ accordion: one answer open at a time. Deep link: faq.html#fq-3 opens the third question. */
(function(){
  var list = document.querySelector('.fq-list');
  if (!list) return;
  var items = [].slice.call(list.querySelectorAll('.fq-item'));
  function set(item, open){
    item.classList.toggle('open', open);
    item.querySelector('.fq-q button').setAttribute('aria-expanded', String(open));
  }
  function toggle(item, scroll){
    var open = !item.classList.contains('open');
    items.forEach(function(it){ set(it, it === item && open); });
    list.classList.toggle('has-open', open);
    var n = items.indexOf(item) + 1;
    history.replaceState(null, '', open ? '#fq-' + n : location.pathname + location.search);
    if (open && scroll) item.scrollIntoView({block:'center', behavior:'smooth'});
  }
  list.addEventListener('click', function(e){
    var b = e.target.closest('.fq-q button'); if (b) toggle(b.closest('.fq-item'));
  });
  var m = location.hash.match(/^#fq-(\d+)$/);
  if (m && items[m[1] - 1]) toggle(items[m[1] - 1], true);
})();
