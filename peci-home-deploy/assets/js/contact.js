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
  const volunteer=!!form.querySelector('#ct-city'),en=window.PECI_LANG==='en';
  const t=(id,eng)=>en?eng:id;
  const consent=document.getElementById('ct-consent');
  consent.style.cssText='width:18px;height:18px;margin-right:6px;vertical-align:middle';
  document.getElementById('ct-consent-label').textContent=volunteer
    ? t('Saya setuju tim Volunteer WWF memproses data saya untuk menindaklanjuti pendaftaran relawan.','I consent to the WWF volunteer team processing my data to follow up on this application.')
    : t('Saya setuju tim PECI WWF memproses data saya untuk menanggapi pesan ini.','I consent to the WWF PECI team processing my data to respond to this message.');
  if(en){
    done.querySelector('h3').textContent='Submission request accepted';
    done.querySelector('p').textContent='Simulation complete. No email was sent.';
    const legend=document.querySelector('#ct-subject legend');
    if(legend)legend.textContent='Subject';
    document.querySelector('.cat-sample').textContent='Local demo · Use fictitious data. Test with #demo-gagal, #demo-timeout or #demo-batas.';
  }
  const FAIL={
    gagal:t('Pengiriman ditolak. Isian tetap tersedia. Silakan coba lagi nanti.','Request rejected. Your answers are still available. Try again later.'),
    timeout:t('Status pengiriman belum dapat dipastikan. Sistem tidak akan mengirim ulang secara otomatis.','Delivery status is uncertain. Your request will not be retried automatically.'),
    batas:t('Batas lima permintaan dalam 15 menit tercapai. Coba lagi setelah periode ini berakhir.','Five requests in 15 minutes. Please try again after this period.')
  };
  // Local demo only. Production limit is per form and IP on the server.
  const key='peci-demo-limit-'+(volunteer?'volunteer':'contact');
  let fallback;
  function sendIt(){
    let demo=(location.hash.match(/^#demo-(gagal|batas|timeout)$/)||[])[1];
    let bucket=fallback;
    try{bucket=JSON.parse(sessionStorage.getItem(key))||fallback}catch{}
    const now=Date.now();
    if(!bucket||now-bucket.start>=900000)bucket={start:now,count:0};
    if(bucket.count>=5)demo='batas';
    else if(demo!=='batas'){
      bucket.count++;fallback=bucket;
      try{sessionStorage.setItem(key,JSON.stringify(bucket))}catch{}
    }
    return new Promise((ok,no)=>setTimeout(()=>demo?no(demo):ok(),550));
  }

  function err(el, text){
    var e = document.getElementById(el.id + '-err');
    if (e) e.textContent = text || '';
    if (text){ el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-errormessage', el.id + '-err'); }
    else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-errormessage'); }
  }
  function check(el){
    if (el.matches('fieldset')){
      err(el, el.querySelector('input:checked') ? '' : t(el.dataset.msg,'Select at least one option.'));
      return;
    }
    if(el===consent)return err(el,el.checked?'':t(el.dataset.msg,'Consent is required.'));
    var v = el.value.trim();
    if (!v) err(el, t(el.dataset.msg || 'Wajib diisi.','This field is required.'));
    else if (el.type === 'email' && !EMAIL.test(v)) err(el, t('Format email belum benar, contoh: nama@domain.com','Enter a valid email address.'));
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
    if(send.disabled||form.hidden)return;
    form.querySelectorAll('[required], fieldset[data-need-one]').forEach(check);
    var bad = form.querySelector('[aria-invalid="true"]');
    if (bad){ (bad.matches('fieldset') ? bad.querySelector('input') : bad).focus(); return; }
    var label = send.textContent;
    function thanks(){
      done.querySelectorAll('[data-fill]').forEach(function(b){ b.textContent = document.getElementById(b.dataset.fill).value.trim(); });
      form.hidden = true; done.hidden = false; done.focus();
    }
    if (hp && hp.value) { thanks(); return; }   /* bot: look successful, send nothing */
    fail.hidden = true; send.disabled = true; send.textContent = t('MENGIRIM...','SENDING...');
    sendIt().then(()=>{thanks();window.PECI.track?.(volunteer?'volunteer_accepted':'contact_accepted')}, function(kind){
      fail.textContent = FAIL[kind] || FAIL.gagal; fail.hidden = false;
    }).then(function(){ send.disabled = false; send.textContent = label; });
  });
  document.getElementById('ct-again').addEventListener('click', function(){
    form.reset();
    if (count) count.textContent = '0 / ' + msg.getAttribute('maxlength');
    done.hidden = true; form.hidden = false; if (fail) fail.hidden = true;
    form.querySelector('input').focus();
  });
})();
