/* Forms on Hubungi Kami and Volunteer: checks the form on send, then shows the thank-you panel.
   Rules come from the markup, so both pages share this file:
     [required] field        -> must not be empty; its data-msg is the error text
     type="email"            -> must look like an email
     fieldset[data-need-one] -> at least one checkbox ticked; data-msg is the error text
     [data-fill="<field id>"] in the thank-you panel shows what was typed in that field
   Honeypot: #ct-website is hidden from people; if a bot fills it, we show the thank-you panel and send nothing.
   Sending: the button says MENGIRIM and is disabled; the thank-you panel shows only after the send succeeded.
   Failure keeps every answer in place and says what to do. Rate limit (server says too many) gets its own message.
   PROTOTYPE: nothing is sent; a real build emails WWF (SRS: not stored). Demo the failures with #demo-gagal / #demo-batas. */
(function(){
  var form = document.getElementById('ct-form');
  if (!form) return;
  var done = document.getElementById('ct-done');
  var msg = document.getElementById('ct-msg'), count = document.getElementById('ct-msg-count');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var fail = document.getElementById('ct-fail'), send = form.querySelector('.ct-send'), hp = document.getElementById('ct-website');
  var FAIL = {gagal:'<b>Belum terkirim.</b> Ada gangguan saat mengirim. Isian Anda masih ada, coba kirim lagi sebentar lagi.',
              batas:'<b>Terlalu banyak kiriman dalam waktu singkat.</b> Tunggu beberapa menit, lalu kirim lagi. Isian Anda masih ada.'};
  function sendIt(){   /* stands in for the real request */
    var demo = (location.hash.match(/demo-(gagal|batas)/) || [])[1];
    return new Promise(function(ok, no){ setTimeout(function(){ demo ? no(demo) : ok(); }, 900); });
  }

  function err(el, text){
    var e = document.getElementById(el.id + '-err');
    if (e) e.textContent = text || '';
    if (text){ el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-errormessage', el.id + '-err'); }
    else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-errormessage'); }
  }
  function check(el){
    if (el.matches('fieldset')){
      err(el, el.querySelector('input:checked') ? '' : el.dataset.msg);
      return;
    }
    var v = el.value.trim();
    if (!v) err(el, el.dataset.msg || 'Wajib diisi.');
    else if (el.type === 'email' && !EMAIL.test(v)) err(el, 'Format email belum benar, contoh: nama@domain.com');
    else err(el, '');
  }

  if (msg && count){
    var max = msg.getAttribute('maxlength');
    msg.addEventListener('input', function(){ count.textContent = msg.value.length + ' / ' + max; });
  }
  /* clear an error as soon as it is fixed */
  form.addEventListener('input', function(e){
    var el = e.target.closest('[aria-invalid="true"]') || e.target.closest('fieldset[aria-invalid="true"]');
    if (el) check(el);
  });
  form.addEventListener('change', function(e){
    var fs = e.target.closest('fieldset[data-need-one]');
    if (fs && fs.getAttribute('aria-invalid') === 'true') check(fs);
  });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    form.querySelectorAll('[required], fieldset[data-need-one]').forEach(check);
    var bad = form.querySelector('[aria-invalid="true"]');
    if (bad){ (bad.matches('fieldset') ? bad.querySelector('input') : bad).focus(); return; }
    var label = send.textContent;
    function thanks(){
      done.querySelectorAll('[data-fill]').forEach(function(b){ b.textContent = document.getElementById(b.dataset.fill).value.trim(); });
      form.hidden = true; done.hidden = false; done.focus();
    }
    if (hp && hp.value) { thanks(); return; }   /* bot: look successful, send nothing */
    fail.hidden = true; send.disabled = true; send.textContent = 'MENGIRIM...';
    sendIt().then(thanks, function(kind){
      fail.innerHTML = FAIL[kind] || FAIL.gagal; fail.hidden = false;
    }).then(function(){ send.disabled = false; send.textContent = label; });
  });
  document.getElementById('ct-again').addEventListener('click', function(){
    form.reset();
    if (count) count.textContent = '0 / ' + msg.getAttribute('maxlength');
    done.hidden = true; form.hidden = false; if (fail) fail.hidden = true;
    form.querySelector('input').focus();
  });
})();
