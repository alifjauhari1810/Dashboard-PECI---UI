/* Role for the prototype: "publik" or "donor". Later this comes from login.
   Only two places react to it: the elephant catalog (body-detail photos) and Knowledge (sensitive files, download).
   The choice is kept in localStorage so it holds across pages.

   DEMO ONLY: the floating switcher (bottom right) appears on pages with <body data-role-switch>.
   Remove the switcher before launch; PECI.role.isDonor() stays and reads the real login. */
(function(){
  var KEY = 'peci-role';
  function get(){ try { return localStorage.getItem(KEY) === 'donor' ? 'donor' : 'publik'; } catch (e){ return 'publik'; } }
  function set(r){
    try { localStorage.setItem(KEY, r); } catch (e){}
    document.dispatchEvent(new CustomEvent('peci:role', {detail:{role:r}}));
    paint();
  }
  /* old links with ?donor=1 still open the donor view */
  if (/[?&]donor=1\b/.test(location.search)) { try { localStorage.setItem(KEY, 'donor'); } catch (e){} }

  var box = null;
  function paint(){
    if (!box) return;
    var r = get();
    box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.role === r)); });
  }
  function mount(){
    if (!document.body.hasAttribute('data-role-switch')) return;
    box = document.createElement('div');
    box.className = 'role-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Mode demo: pilih peran');
    box.innerHTML = '<p class="role-switch-title">Mode demo <span>hapus sebelum rilis</span></p>' +
      '<div class="role-switch-btns"><button type="button" data-role="publik">Publik</button><button type="button" data-role="donor">Donor</button></div>';
    box.addEventListener('click', function(e){
      var b = e.target.closest('button'); if (b && b.dataset.role !== get()) set(b.dataset.role);
    });
    document.body.appendChild(box);
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  window.PECI = window.PECI || {};
  window.PECI.role = {get:get, set:set, isDonor:function(){ return get() === 'donor'; }};
})();
