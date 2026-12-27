// Local prototype. No credentials are sent to Microsoft.
(function(){
  const db=PECI.accounts;
  const user=()=>db.current()?.username||'';
  const admins=()=>db.list().filter(u=>u.role!=='donor'&&db.active(u));
  const roleLabel=r=>r==='super'?'Super Admin':'Admin';
  var role = window.PECI && PECI.role;
  if (!role) return;


  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  var X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>';
  var BACK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>';
  var EYE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.5 10S4.5 4 10 4s8.5 6 8.5 6-3 6-8.5 6S1.5 10 1.5 10z"/><circle cx="10" cy="10" r="2.6"/></svg>';
  var MS = '<svg viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#F25022"/><rect x="11" y="1" width="9" height="9" fill="#7FBA00"/><rect x="1" y="11" width="9" height="9" fill="#00A4EF"/><rect x="11" y="11" width="9" height="9" fill="#FFB900"/></svg>';
  var OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="m7 12.5 3.2 3.2L17 9"/></svg>';

  /* a fake QR: a fixed pattern with the three finder squares, not a scannable code */
  function fakeQR(){
    var n = 25, cells = '', seed = 7;
    function rnd(){ seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    function finder(x, y){ return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#000"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#000"/>'; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++){
      var inFinder = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inFinder && rnd() > .52) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    return '<svg class="au-qr" viewBox="-2 -2 29 29" role="img" aria-label="Kode QR contoh"><rect x="-2" y="-2" width="29" height="29" fill="#fff"/><g fill="#000">' + cells + '</g>' +
      finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + '</svg>';
  }

  function field(id, label, type, extra){
    var pw = type === 'password';
    return '<div class="au-field"><label for="' + id + '">' + label + '</label>' +
      '<div class="au-input' + (pw ? ' has-eye' : '') + '"><input id="' + id + '" name="' + id + '" type="' + type + '" ' + (extra || '') + '>' +
      (pw ? '<button type="button" class="au-eye" data-eye="' + id + '" aria-label="Tampilkan password" aria-pressed="false">' + EYE + '</button>' : '') + '</div>' +
      '<p class="au-err" id="' + id + '-err"></p></div>';
  }
  /* a code typed one character per box; the joined value sits in a hidden input with the field's id, so validation reads it as before */
  function boxes(id, label, n, split, numeric){
    var h = '<div class="au-field"><span class="au-label" id="' + id + '-l">' + label + '</span>' +
      '<div class="au-code" data-code="' + id + '" data-num="' + (numeric ? 1 : 0) + '" role="group" aria-labelledby="' + id + '-l">';
    for (var i = 0; i < n; i++){
      if (i === split) h += '<span class="au-code-sep" aria-hidden="true">\u2013</span>';
      h += '<input class="au-box" type="text" maxlength="1" autocapitalize="characters" spellcheck="false" ' + (numeric ? 'inputmode="numeric" ' : '') +
        (i === 0 ? 'autocomplete="one-time-code" ' : 'autocomplete="off" ') + 'aria-label="' + (numeric ? 'Angka' : 'Karakter') + ' ' + (i + 1) + ' dari ' + n + '">';
    }
    return h + '</div><input type="hidden" id="' + id + '"><p class="au-err" id="' + id + '-err"></p></div>';
  }
  function otp(id, label){ return boxes(id, label, 6, 3, true); }
  /* app icon drawn for the prototype; replace with the official Microsoft Authenticator icon from Microsoft's brand assets before launch */
  var AUTH_ICON = '<svg class="au-app-ic" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="au-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B88D8"/><stop offset="1" stop-color="#0F5BA7"/></linearGradient></defs>' +
    '<rect width="48" height="48" rx="11" fill="url(#au-g)"/><circle cx="24" cy="17" r="6.5" fill="#fff"/><path d="M12.5 36c0-6.4 5.1-11 11.5-11s11.5 4.6 11.5 11v1.5h-23z" fill="#fff"/>' +
    '<rect x="29" y="27" width="11" height="9" rx="2" fill="#0F5BA7" stroke="#fff" stroke-width="1.6"/><path d="M31.5 27v-2.2a3 3 0 0 1 6 0V27" fill="none" stroke="#fff" stroke-width="1.6"/></svg>';
  function appBadge(text){ return '<div class="au-app">' + AUTH_ICON + '<div><p class="au-app-n">Microsoft Authenticator</p><p class="au-app-t">' + text + '</p></div></div>'; }
  function head(title, back){
    return '<div class="au-head">' + (back ? '<button type="button" class="au-back" data-go="' + back + '" aria-label="Kembali">' + BACK + '</button>' : '') +
      '<h2 id="au-title">' + title + '</h2></div>';
  }
  function steps(n){
    return '<ol class="au-steps" aria-label="Langkah ' + n + ' dari 3">' + [1, 2, 3].map(function(i){
      return '<li' + (i < n ? ' class="done"' : i === n ? ' class="on" aria-current="step"' : '') + '><span></span></li>';
    }).join('') + '</ol>';
  }

  var VIEWS = {
    login: function(tab){
      tab = tab || 'donor';
      return '<h2 id="au-title" class="au-brand">Masuk</h2>' +
        '<div class="au-tabs" role="tablist" aria-label="Masuk sebagai">' +
          '<button type="button" role="tab" data-tab="donor" aria-selected="' + (tab === 'donor') + '">Donor</button>' +
          '<button type="button" role="tab" data-tab="admin" aria-selected="' + (tab === 'admin') + '">Admin</button></div>' +
        (tab === 'donor'
          ? '<form class="au-form" data-form="login" novalidate>' +
              field('au-user', 'Username', 'text', 'autocomplete="username" autocapitalize="none" spellcheck="false"') +
              field('au-pass', 'Password', 'password', 'autocomplete="current-password"') +
              '<button type="button" class="au-link au-forgot" data-go="forgot">Lupa kata sandi atau kehilangan MFA?</button>' +
              '<button type="submit" class="btn btn-primary au-wide">MASUK</button></form>' +
            '<div class="au-foot"><span>Pertama kali masuk?</span><button type="button" class="au-link" data-go="act1">Aktifkan akun</button></div>'
          : '<div class="au-admin"><p>Admin masuk dengan akun Microsoft WWF.</p>' +
              '<button type="button" class="au-ms" data-sso>' + MS + 'Masuk dengan Microsoft</button>' +
              '<p class="au-demo">Demo: tombol ini mensimulasikan login Microsoft, lalu membuka Admin PECI.</p></div>');
    },
    msPick: function(){
      return head('Pilih akun', 'login') +
        '<p class="au-text">Masuk ke Admin PECI dengan akun Microsoft WWF. Menu yang tampil mengikuti role akun.</p>' +
        '<ul class="au-accts">' + admins().map(function(u, i){
          return '<li><button type="button" class="au-acct" data-acct="' + i + '"><span class="au-av" aria-hidden="true">' + esc(String(u.name).charAt(0)) + '</span>' +
            '<span class="au-acct-t"><b>' + esc(u.name) + '</b><span>' + esc(u.username || '') + '</span></span><span class="au-acct-r">' + esc(roleLabel(u.role)) + '</span></button></li>';
        }).join('') + '</ul>' +
        '<p class="au-demo">Demo: daftar ini adalah admin aktif di menu Pengguna.</p>';
    },
    msMfa: function(){
      return head('Verifikasi Microsoft', 'msPick') +
        appBadge('Buka aplikasi, lalu masukkan 6 digit kode untuk <b>' + esc(draft.admin.email || draft.admin.name) + '</b>.') +
        '<form class="au-form" data-form="msMfa" novalidate>' + otp('au-msmfa', 'Kode Authenticator') +
        '<button type="submit" class="btn btn-primary au-wide">VERIFIKASI</button></form>';
    },
    mfa: function(){
      return head('Verifikasi', 'login') +
        appBadge('Buka aplikasi, lalu masukkan 6 digit kode untuk PECI.') +
        '<form class="au-form" data-form="mfa" novalidate>' + otp('au-mfa', 'Kode Authenticator') +
        '<button type="submit" class="btn btn-primary au-wide">VERIFIKASI</button></form>';
    },
    forgot: function(){
      const mail=window.PECI_CMS?.read('nav-v1')?.footer?.cs||'';
      const cs=/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]+$/i.test(mail)?'<a class="au-link" href="mailto:'+esc(mail)+'">CS · '+esc(mail)+'</a>':'<a class="au-link" href="contact.html">Kontak CS belum tersedia · Hubungi WWF</a>';
      return head('Bantuan akun','login')+
        '<p class="au-text">Hubungi CS WWF melalui kontak resmi program untuk verifikasi identitas. CS membantu pemulihan kata sandi. Hanya Super Admin dapat menerbitkan kode pemulihan MFA setelah verifikasi terpisah. Kode berlaku 15 menit.</p>'+
        cs+'<button class="btn au-wide" data-go="reset">Pulihkan kata sandi</button><button class="btn au-wide" data-go="recover">Pulihkan MFA</button>';
    },
    act1: function(){
      return head('Aktifkan akun', 'login') + steps(1) +
        '<p class="au-text">Masukkan username dan kode aktivasi yang Anda terima dari admin PECI.</p>' +
        '<form class="au-form" data-form="act1" novalidate>' +
        field('au-auser', 'Username', 'text', 'autocomplete="username" autocapitalize="none" spellcheck="false"') +
        boxes('au-acode', 'Kode aktivasi', 8, 4, false) +
        '<button type="submit" class="btn btn-primary au-wide">LANJUT</button></form>';
    },
    act2: function(){
      return head('Buat password', draft.kind==='reset'?'reset':'act1') + (draft.kind==='reset'?'':steps(2)) +
        '<p class="au-text">Password ini hanya Anda yang tahu. Admin tidak bisa melihatnya.</p>' +
        '<form class="au-form" data-form="act2" novalidate>' +
        field('au-new', 'Password baru', 'password', 'autocomplete="new-password" aria-describedby="au-new-hint"') +
        '<p class="au-hint" id="au-new-hint">Minimal 8 karakter.</p>' +
        field('au-new2', 'Ulangi password', 'password', 'autocomplete="new-password"') +
        '<button type="submit" class="btn btn-primary au-wide">LANJUT</button></form>';
    },
    act3: function(){
      return head('Hubungkan Authenticator', draft.kind==='recover'?'recover':'act2') + (draft.kind==='recover'?'':steps(3)) + appBadge('Pasang aplikasi ini di ponsel Anda bila belum ada.') +
        '<div class="au-qrbox">'+fakeQR()+'<p>QR ilustrasi. Gunakan kode demo 123456.</p></div>'+
        '<form class="au-form" data-form="act3" novalidate>' + otp('au-totp', 'Kode Authenticator') +
        '<button type="submit" class="btn btn-primary au-wide">AKTIFKAN AKUN</button></form>';
    },
    done: function(){
      return '<div class="au-done">' + OK + '<h2 id="au-title">Akun aktif</h2>' +
        '<p class="au-text">Anda masuk sebagai <b>' + esc(user()) + '</b>. Mulai sekarang, masuk dengan username, password, dan kode Authenticator.</p>' +
        '<button type="button" class="btn btn-primary au-wide" data-close>SELESAI</button></div>';
    },
    account: function(){
      return '<h2 id="au-title" class="au-brand">Akun donor</h2>' +
        '<p class="au-text">Masuk sebagai '+esc(user())+'</p><button class="btn au-wide" data-go="change">Ubah kata sandi</button>'+
        '<button type="button" class="btn btn-outline au-wide" data-logout>KELUAR</button>';
    }
  };

  /* ---------- dialog ---------- */
  var dlg = document.createElement('dialog');
  dlg.className = 'au-dlg';
  dlg.setAttribute('aria-labelledby', 'au-title');
  dlg.innerHTML = '<button type="button" class="au-close" data-close aria-label="Tutup">' + X + '</button><div class="au-body" id="au-body"></div>' +
    '<p class="au-proto">Demo lokal · donor / Donor123 · MFA 123456. Jangan gunakan data asli.</p>';
  document.body.appendChild(dlg);
  var body = dlg.querySelector('#au-body'), draft = {}, opener = null;

  function show(view, arg){
    body.innerHTML = VIEWS[view](arg);
    body.dataset.view = view;
    var first = body.querySelector('input, .au-ms, .au-acct, [data-close].btn, [data-logout]');
    if (first) first.focus();
  }
  function open(from){
    opener = from || null;
    draft = {};
    if (!dlg.open) dlg.showModal();   /* open first: a closed dialog cannot take focus */
    show(user() && role.isDonor() ? 'account' : 'login');
  }

  /* ---------- validation ---------- */
  function err(id, msg){
    var el = document.getElementById(id), e = document.getElementById(id + '-err');
    e.textContent = msg || '';
    var g = body.querySelector('[data-code="' + id + '"]');
    if (g){ g.classList.toggle('bad', !!msg); g.querySelectorAll('.au-box').forEach(function(b){ msg ? b.setAttribute('aria-describedby', id + '-err') : b.removeAttribute('aria-describedby'); }); }
    if (msg){ el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id + '-err'); }
    else { el.removeAttribute('aria-invalid'); if (el.getAttribute('aria-describedby') === id + '-err') el.removeAttribute('aria-describedby'); }
    return !msg;
  }
  function val(id){ return document.getElementById(id).value.trim(); }
  function need(id, msg){ return err(id, val(id) ? '' : msg); }
  function six(id){ var v = val(id).replace(/\s/g, ''); return err(id, !v ? 'Masukkan 6 digit kode.' : /^\d{6}$/.test(v) ? '' : 'Kode harus 6 angka.'); }
  function firstBad(){ var b = body.querySelector('[aria-invalid="true"]');
    if (b && b.type === 'hidden'){ var bx = body.querySelectorAll('[data-code="' + b.id + '"] .au-box'), t = bx[0];
      for (var i = 0; i < bx.length; i++) if (!bx[i].value){ t = bx[i]; break; } if (t) t.focus(); }
    else if (b) b.focus();
    return !!b; }

  // This verifier only models a password in the demo. Never use production credentials.
  async function verifier(id,password){
    const data=new TextEncoder().encode(id+'|'+password);
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).join('.');
  }
  function warn(message){
    let box=body.querySelector('[role=alert]');
    if(!box){box=document.createElement('p');box.setAttribute('role','alert');box.style.color='#a51b10';body.append(box)}
    box.textContent=message;
  }
  function reject(){warn('Verifikasi gagal. Periksa data atau hubungi CS.')}
  function challenge(u,input){
    if(!db.active(u)||u.lock>Date.now()){reject();return false}
    if(val(input)==='123456'){u.errors=0;db.save(u);return true}
    fail(u);return false;
  }
  function fail(u){
    if(u){
      if(!u.since||Date.now()-u.since>=900000){u.since=Date.now();u.errors=0}
      if(++u.errors>=5){u.lock=Date.now()+900000;u.errors=0;draft={};show('login')}
      db.save(u);
    }
    reject();
  }
  function valid(u,kind){
    const t=u?.ticket;
    return db.active(u)&&t?.kind===kind&&t.until>Date.now()&&draft.code===t.code;
  }
  function finish(u){
    db.audit(u,"update",draft.kind==="recover"?"Pendaftaran ulang MFA":"Perubahan kata sandi");
    u.rev++;delete u.ticket;db.save(u);draft={};show('login');
    warn('Perubahan tersimpan. Masuk kembali dengan kata sandi dan MFA.');
  }
  function recovery(kind){
    return head(kind==='recover'?'Pulihkan MFA':'Pulihkan kata sandi','forgot')+
      '<form class="au-form" data-form="'+kind+'">'+field('au-ruser','Username','text')+
      (kind==='recover'?field('au-rpass','Kata sandi','password'):'')+
      field('au-rcode','Kode pemulihan dari petugas','text','maxlength="8"')+
      '<button class="btn btn-primary au-wide">LANJUT</button></form>';
  }
  VIEWS.reset=()=>recovery('reset');
  VIEWS.recover=()=>recovery('recover');
  VIEWS.change=()=>head('Ubah kata sandi','account')+
    '<form class="au-form" data-form="change">'+field('au-old','Kata sandi saat ini','password')+
    field('au-new','Kata sandi baru · minimal 8 karakter','password')+field('au-new2','Ulangi kata sandi','password')+
    '<button class="btn btn-primary au-wide">SIMPAN DAN KELUAR</button></form>';
  const password=id=>document.getElementById(id).value;
  async function submit(mode){
    const kind=mode==='act1'?'activate':mode;
    if(mode==='msMfa'){
      const u=db.get(draft.admin?.id);
      if(!u||u.role==='donor'||!challenge(u,'au-msmfa'))return;
      if(db.login(u))location.href='admin/index.html#/ringkasan';
      return;
    }
    if(mode==='login'||['activate','reset','recover'].includes(kind)){
      const name=val(mode==='login'?'au-user':mode==='act1'?'au-auser':'au-ruser').toLowerCase();
      const u=db.list().find(a=>a.role==='donor'&&a.username===name);
      if(!db.active(u)||u.lock>Date.now())return reject();
      draft={id:u.id,rev:u.rev,kind};
      if(mode==='login'||kind==='recover'){
        const pw=password(mode==='login'?'au-pass':'au-rpass');
        if(!u.start||!pw||await verifier(u.id,pw)!==(u.digest||await verifier(u.id,'Donor123')))return fail(u);
        if(mode==='login'){
          if(u.mfaReset)return reject();
          return show('mfa');
        }
      }
      draft.code=val(mode==='act1'?'au-acode':'au-rcode').toUpperCase();
      if(!valid(u,kind)){
        if(u.ticket&&++u.ticket.failed>=5)delete u.ticket;
        db.save(u);draft={};return reject();
      }
      return show(kind==='recover'?'act3':'act2');
    }
    const u=mode==='change'?db.current():db.get(draft.id);
    if(!db.active(u)||u.role!=='donor'||(mode!=='change'&&draft.rev!==u.rev))return reject();
    if(mode==='mfa'){
      if(draft.kind==='login'&&!u.mfaReset&&challenge(u,'au-mfa')&&db.login(u)){dlg.close();paintHeader()}
      return;
    }
    if(mode!=='change'&&!valid(u,draft.kind))return reject();
    if(mode==='change'||mode==='act2'){
      if(mode==='change'&&await verifier(u.id,password('au-old'))!==(u.digest||await verifier(u.id,'Donor123')))return reject();
      const pw=password('au-new');
      if(pw.length<8||pw!==password('au-new2'))return warn('Isi minimal 8 karakter dan samakan kedua kata sandi.');
      const digest=await verifier(u.id,pw);
      if(mode==='change'||draft.kind==='reset'){
        if(mode==='change')db.logout();
        u.digest=digest;return finish(u);
      }
      draft.digest=digest;return show('act3');
    }
    if(mode==='act3'&&challenge(u,'au-totp')){
      if(draft.kind==='recover'){delete u.mfaReset;return finish(u)}
      if(draft.kind!=='activate'||!draft.digest)return reject();
      u.digest=draft.digest;delete u.ticket;u.start=db.today();db.save(u);
      db.audit(u,"update","Aktivasi Donor");db.login(u);draft={};show('done');
    }
  }
  dlg.addEventListener('submit',async e=>{
    e.preventDefault();
    if(dlg.dataset.busy)return;
    dlg.dataset.busy='1';
    try{await submit(e.target.dataset.form)}
    catch(err){warn('Simulasi gagal. Buka melalui localhost atau HTTPS.');console.error(err)}
    finally{delete dlg.dataset.busy}
  });

  /* code boxes: one character each, move on as you type, Backspace goes back, paste fills every box */
  function sync(g){ var v = ''; g.querySelectorAll('.au-box').forEach(function(b){ v += b.value; }); document.getElementById(g.dataset.code).value = v; }
  function clean(g, s){ s = String(s || '').toUpperCase(); return g.dataset.num === '1' ? s.replace(/\D/g, '') : s.replace(/[^A-Z0-9]/g, ''); }
  function fill(g, from, s){ var bx = g.querySelectorAll('.au-box'), i = from; s.split('').forEach(function(c){ if (i < bx.length) bx[i++].value = c; }); sync(g); (bx[Math.min(i, bx.length - 1)]).focus(); }
  dlg.addEventListener('input', function(e){
    var b = e.target; if (!b.classList || !b.classList.contains('au-box')) return;
    var g = b.closest('.au-code'), bx = Array.prototype.slice.call(g.querySelectorAll('.au-box')), s = clean(g, b.value);
    if (s.length > 1){ b.value = ''; fill(g, bx.indexOf(b), s); return; }
    b.value = s; sync(g);
    if (s && bx[bx.indexOf(b) + 1]) bx[bx.indexOf(b) + 1].focus();
  });
  dlg.addEventListener('paste', function(e){
    var b = e.target; if (!b.classList || !b.classList.contains('au-box')) return;
    var g = b.closest('.au-code'), s = clean(g, (e.clipboardData || window.clipboardData).getData('text'));
    e.preventDefault(); if (s) fill(g, Array.prototype.indexOf.call(g.querySelectorAll('.au-box'), b), s);
  });
  dlg.addEventListener('keydown', function(e){
    var b = e.target; if (!b.classList || !b.classList.contains('au-box')) return;
    var bx = Array.prototype.slice.call(b.closest('.au-code').querySelectorAll('.au-box')), i = bx.indexOf(b);
    if (e.key === 'Backspace' && !b.value && i > 0){ e.preventDefault(); bx[i - 1].value = ''; sync(b.closest('.au-code')); bx[i - 1].focus(); }
    else if (e.key === 'ArrowLeft' && i > 0){ e.preventDefault(); bx[i - 1].focus(); }
    else if (e.key === 'ArrowRight' && i < bx.length - 1){ e.preventDefault(); bx[i + 1].focus(); }
  });
  dlg.addEventListener('focusin', function(e){ if (e.target.classList && e.target.classList.contains('au-box')) e.target.select(); });
  dlg.addEventListener('input', function(e){
    if (e.target.classList.contains('au-otp')) e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
  });
  dlg.addEventListener('click', function(e){
    if (e.target === dlg){ dlg.close(); return; }
    var t;
    if ((t = e.target.closest('[data-close]'))){ dlg.close(); return; }
    if ((t = e.target.closest('[data-tab]'))){ show('login', t.dataset.tab); body.querySelector('[data-tab="' + t.dataset.tab + '"]').focus(); return; }
    if ((t = e.target.closest('[data-go]'))){ show(t.dataset.go, t.dataset.go === 'login' && /^ms/.test(body.dataset.view) ? 'admin' : undefined); return; }
    if ((t = e.target.closest('[data-sso]'))){
      /* simulated Microsoft SSO: a short wait, then the dashboard opens signed in (an existing admin session is kept) */
      t.disabled = true; t.setAttribute('aria-busy', 'true'); t.lastChild.textContent = 'Menghubungkan ke Microsoft…';
      setTimeout(function(){ show('msPick'); }, 700);
      return;
    }
    if ((t = e.target.closest('[data-acct]'))){ draft.admin = admins()[+t.dataset.acct]; show('msMfa'); return;
    }
    if ((t = e.target.closest('[data-logout]'))){ dlg.close(); signOut(); return; }
    if ((t = e.target.closest('[data-eye]'))){
      var inp = document.getElementById(t.dataset.eye), on = inp.type === 'password';
      inp.type = on ? 'text' : 'password';
      t.setAttribute('aria-pressed', String(on));
      t.setAttribute('aria-label', on ? 'Sembunyikan password' : 'Tampilkan password');
    }
  });
  dlg.addEventListener('keydown', function(e){
    /* arrow keys move between the Donor / Admin tabs */
    var t = e.target.closest('[data-tab]');
    if (t && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')){
      var next = t.dataset.tab === 'donor' ? 'admin' : 'donor';
      show('login', next); body.querySelector('[data-tab="' + next + '"]').focus();
    }
  });
  dlg.addEventListener('close', function(){ if (opener && document.contains(opener)) opener.focus(); });

  /* ---------- header ---------- */
  var links = document.querySelectorAll('.account-action');
  function adminSession(){const u=db.current();return u&&u.role!=='donor'?u:null}
  function state(){return role.isDonor()?'donor':adminSession()?'admin':'out'}
  function paintHeader(){
    var s = state(), u = user() || 'donor', a0 = adminSession();
    links.forEach(function(a){
      a.textContent = s === 'donor' ? 'AKUN' : s === 'admin' ? 'DASHBOARD' : 'MASUK';
      a.dataset.state = s;
      a.setAttribute('href', s === 'admin' ? 'admin/index.html#/ringkasan' : '#');
      a.setAttribute('role', s === 'admin' ? 'link' : 'button');
      a.setAttribute('title', s === 'donor' ? 'Masuk sebagai ' + u : s === 'admin' ? 'Masuk sebagai ' + ((a0 && a0.name) || 'admin') : '');
      a.setAttribute('aria-label', s === 'donor' ? 'Pengaturan akun donor ' + u : s === 'admin' ? 'Buka Admin PECI' : 'Masuk');
    });
  }
  function signOut(){
    db.logout();paintHeader();
    if (PECI.toast) PECI.toast('Anda sudah keluar dari akun donor.');
  }
  links.forEach(function(a){
    a.addEventListener('click', function(e){
      var s = state();
      if (s === 'admin') return;   /* plain link to the dashboard */
      e.preventDefault();
      open(a);
    });
  });
  document.addEventListener('peci:role',paintHeader);
  dlg.addEventListener('close',()=>{draft={};body.replaceChildren()});
  paintHeader();

  window.PECI.auth = {open: open};
})();
