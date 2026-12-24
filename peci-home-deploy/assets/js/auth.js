/* Login pop-up, shared by every page (needs role.js first). PROTOTYPE: no server; nothing is checked or sent.
   Opened by the header's MASUK link (.account-action).

   Admin: Microsoft SSO only (one button). MFA is handled by Microsoft.
   Donor: username + password, then a 6-digit code from Microsoft Authenticator (MFA, decided 18 Des 2026).
     Lupa password: only an admin can reset it; the donor emails PECI.
     Aktifkan akun (first time): the admin gives the donor an activation code ->
       1. username + activation code
       2. the donor makes their own password (the admin never knows it)
       3. scan a QR in Microsoft Authenticator, type its 6-digit code
       -> account active, signed in.
   Signed-in donor: role becomes "donor" (PECI.role), the header shows the username; Keluar returns to "publik".
   Connected to the Admin Dashboard (same browser, prototype): donor accounts come from Pengguna (peci-admin-users-v1).
     - only an Active donor can sign in; Pending must use Aktifkan akun with the code the admin issued (valid 30 minutes);
     - the password the donor makes at activation is kept on the account (prototype only: production stores a hash on the server);
       sample donors that never activated here accept any password;
     - a donor disabled in the dashboard is signed out on the next page load (DG-028).
   Admin: "Masuk dengan Microsoft" simulates SSO: pick one of the active admin accounts from Pengguna (its role decides the menus),
     then Microsoft MFA (any 6 digits in the demo), then the dashboard opens signed in as that account.
   Demo rule left: any 6 digits pass the Authenticator step. */
(function(){
  var USER_KEY = 'peci-user';
  var EMAIL = 'peusanganinitiative@wwf.id';
  var role = window.PECI && PECI.role;
  if (!role) return;

  function user(){ try { return localStorage.getItem(USER_KEY) || ''; } catch (e){ return ''; } }
  function setUser(u){ try { u ? localStorage.setItem(USER_KEY, u) : localStorage.removeItem(USER_KEY); } catch (e){} }
  var USERS_KEY = 'peci-admin-users-v1', ADMIN_KEY = 'peci-admin-session';
  /* before the dashboard's Pengguna page has ever run, use the same sample donors it seeds (read only) */
  var SAMPLE = {users:[{kind:'donor', username:'donor1', status:'active'}, {kind:'donor', username:'donor2', status:'active'}, {kind:'donor', username:'donor3', status:'pending'}]};
  function db(){ var d = null; try { d = JSON.parse(localStorage.getItem(USERS_KEY)); } catch (e){} return d && d.users ? d : SAMPLE; }
  function donorOf(d, name){ if (!d || !d.users) return null; name = String(name || '').toLowerCase();
    for (var i = 0; i < d.users.length; i++){ var u = d.users[i]; if (u.kind === 'donor' && String(u.username).toLowerCase() === name) return u; } return null; }
  function touch(name, fn){ var d = db(), u = donorOf(d, name); if (!u || d === SAMPLE) return; fn(u); u.updatedAt = Date.now(); try { localStorage.setItem(USERS_KEY, JSON.stringify(d)); } catch (e){} }
  var ROLE_LABEL = {super:'Super Admin', konten:'Admin Konten', data:'Admin Data'};
  var SAMPLE_ADMINS = [{name:'Superadmin', email:'superadmin@wwf.id', role:'super'}, {name:'Admin 1', email:'admin1@wwf.id', role:'konten'}, {name:'Admin 2', email:'admin2@wwf.id', role:'data'}];
  function admins(){ var d = null; try { d = JSON.parse(localStorage.getItem(USERS_KEY)); } catch (e){}
    var l = d && d.users ? d.users.filter(function(u){ return u.kind === 'admin' && u.status === 'active'; }) : SAMPLE_ADMINS;
    return l.length ? l : SAMPLE_ADMINS; }
  function roleLabel(r){ if (ROLE_LABEL[r]) return ROLE_LABEL[r];
    try { var rs = JSON.parse(localStorage.getItem('peci-admin-roles-v1')); var l = rs && (rs.roles || rs); if (l && l.forEach) for (var i = 0; i < l.length; i++) if (l[i].id === r) return l[i].name; } catch (e){}
    return r; }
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
              '<button type="button" class="au-link au-forgot" data-go="forgot">Lupa password?</button>' +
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
            '<span class="au-acct-t"><b>' + esc(u.name) + '</b><span>' + esc(u.email || '') + '</span></span><span class="au-acct-r">' + esc(roleLabel(u.role)) + '</span></button></li>';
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
      return head('Lupa password', 'login') +
        '<p class="au-text">Password donor hanya bisa direset oleh admin PECI. Kirim email dengan menyebutkan username Anda ke:</p>' +
        '<a class="au-mail" href="mailto:' + EMAIL + '?subject=' + encodeURIComponent('Reset password donor PECI') + '">' + EMAIL + '</a>' +
        '<p class="au-text au-small">Admin akan mengirim kode aktivasi baru. Gunakan di <button type="button" class="au-link" data-go="act1">Aktifkan akun</button> untuk membuat password baru.</p>';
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
      return head('Buat password', 'act1') + steps(2) +
        '<p class="au-text">Password ini hanya Anda yang tahu. Admin tidak bisa melihatnya.</p>' +
        '<form class="au-form" data-form="act2" novalidate>' +
        field('au-new', 'Password baru', 'password', 'autocomplete="new-password" aria-describedby="au-new-hint"') +
        '<p class="au-hint" id="au-new-hint">Minimal 8 karakter.</p>' +
        field('au-new2', 'Ulangi password', 'password', 'autocomplete="new-password"') +
        '<button type="submit" class="btn btn-primary au-wide">LANJUT</button></form>';
    },
    act3: function(){
      return head('Hubungkan Authenticator', 'act2') + steps(3) + appBadge('Pasang aplikasi ini di ponsel Anda bila belum ada.') +
        '<ol class="au-howto"><li>Buka aplikasi Microsoft Authenticator di ponsel Anda.</li><li>Pilih tambah akun, lalu pindai kode QR ini.</li><li>Masukkan 6 digit kode yang muncul.</li></ol>' +
        '<div class="au-qrbox">' + fakeQR() + '<div><p class="au-small">Tidak bisa memindai? Masukkan kunci ini:</p><code class="au-key">JBSW Y3DP EHPK 3PXP</code><p class="au-demo">QR dan kunci masih contoh.</p></div></div>' +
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
        '<p class="au-text">Anda masuk sebagai <b>' + esc(user()) + '</b>. Dokumen sensitif dan foto detail tubuh gajah terbuka untuk Anda.</p>' +
        '<button type="button" class="btn btn-outline au-wide" data-logout>KELUAR</button>';
    }
  };

  /* ---------- dialog ---------- */
  var dlg = document.createElement('dialog');
  dlg.className = 'au-dlg';
  dlg.setAttribute('aria-labelledby', 'au-title');
  dlg.innerHTML = '<button type="button" class="au-close" data-close aria-label="Tutup">' + X + '</button><div class="au-body" id="au-body"></div>' +
    '<p class="au-proto">Prototipe: akun diambil dari Admin PECI di browser ini.</p>';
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

  function signIn(u){
    touch(u, function(x){ x.lastLogin = Date.now(); });
    setUser(u);
    role.set('donor');
    paintHeader();
  }

  var SUBMIT = {
    msMfa: function(){
      six('au-msmfa'); if (firstBad()) return;
      var a = draft.admin, btn = body.querySelector('[data-form=msMfa] [type=submit]');
      btn.disabled = true; btn.textContent = 'MEMBUKA ADMIN PECI…';
      try { localStorage.setItem(ADMIN_KEY, JSON.stringify({role:a.role, name:a.name, email:a.email || ''})); sessionStorage.setItem('peci-admin-welcome', '1'); } catch (e){}
      setTimeout(function(){ location.href = 'admin/index.html#/ringkasan'; }, 600);
    },
    login: function(){
      need('au-user', 'Isi username Anda.'); need('au-pass', 'Isi password Anda.');
      if (firstBad()) return;
      var u = donorOf(db(), val('au-user')), pw = document.getElementById('au-pass').value;
      if (u && u.status === 'pending'){ err('au-user', 'Akun ini belum diaktifkan. Pilih Aktifkan akun di bawah, lalu masukkan kode dari admin PECI.'); firstBad(); return; }
      if (u && u.status === 'disabled'){ err('au-user', 'Akun ini sudah dinonaktifkan. Hubungi admin PECI bila perlu akses lagi.'); firstBad(); return; }
      if (!u || (u.pw && u.pw !== pw)){ err('au-pass', 'Username atau password salah.'); firstBad(); return; }
      draft.user = u.username; show('mfa');
    },
    mfa: function(){
      six('au-mfa'); if (firstBad()) return;
      signIn(draft.user); dlg.close();
      if (PECI.toast) PECI.toast('Anda masuk sebagai ' + draft.user + '. Foto detail gajah dan dokumen donor kini terbuka.');
    },
    act1: function(){
      need('au-auser', 'Isi username Anda.'); err('au-acode', !val('au-acode') ? 'Isi kode aktivasi dari admin.' : val('au-acode').length < 8 ? 'Kode aktivasi terdiri dari 8 karakter.' : '');
      if (firstBad()) return;
      var u = donorOf(db(), val('au-auser')), code = val('au-acode').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!u || u.status === 'disabled'){ err('au-auser', 'Username tidak ditemukan. Periksa lagi username dari admin PECI.'); firstBad(); return; }
      if (u.status === 'active'){ err('au-auser', 'Akun ini sudah aktif. Masuk dengan username dan password Anda.'); firstBad(); return; }
      if (!u.secret || String(u.secret).toUpperCase().replace(/[^A-Z0-9]/g, '') !== code){ err('au-acode', 'Kode aktivasi salah. Periksa lagi, atau minta kode baru ke admin PECI.'); firstBad(); return; }
      if (!(u.codeUntil > Date.now())){ err('au-acode', 'Kode aktivasi sudah kedaluwarsa. Minta kode baru ke admin PECI.'); firstBad(); return; }
      draft.user = u.username; show('act2');
    },
    act2: function(){
      var a = document.getElementById('au-new').value, b = document.getElementById('au-new2').value;
      err('au-new', !a ? 'Buat password Anda.' : a.length < 8 ? 'Password minimal 8 karakter.' : '');
      err('au-new2', !b ? 'Ulangi password Anda.' : a !== b ? 'Password tidak sama.' : '');
      if (firstBad()) return;
      draft.pw = a; show('act3');
    },
    act3: function(){
      six('au-totp'); if (firstBad()) return;
      var pw = draft.pw;
      touch(draft.user, function(u){ u.status = 'active'; u.pw = pw; delete u.secret; delete u.code; u.codeUntil = null;
        u.history = u.history || []; u.history.unshift({t:Date.now(), text:'Akun diaktifkan oleh donor'}); });
      signIn(draft.user); show('done');
    }
  };

  dlg.addEventListener('submit', function(e){
    e.preventDefault();
    var f = e.target.dataset.form; if (SUBMIT[f]) SUBMIT[f]();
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
  /* header button: MASUK opens the pop-up; a signed-in donor gets KELUAR (signs out at once);
     a signed-in admin gets DASHBOARD (opens the Admin). A donor session wins when both exist. */
  function adminSession(){ try { return JSON.parse(localStorage.getItem(ADMIN_KEY)); } catch (e){ return null; } }
  function state(){ return role.isDonor() ? 'donor' : adminSession() ? 'admin' : 'out'; }
  function paintHeader(){
    var s = state(), u = user() || 'donor', a0 = adminSession();
    links.forEach(function(a){
      a.textContent = s === 'donor' ? 'KELUAR' : s === 'admin' ? 'DASHBOARD' : 'MASUK';
      a.dataset.state = s;
      a.setAttribute('href', s === 'admin' ? 'admin/index.html#/ringkasan' : '#');
      a.setAttribute('role', s === 'admin' ? 'link' : 'button');
      a.setAttribute('title', s === 'donor' ? 'Masuk sebagai ' + u : s === 'admin' ? 'Masuk sebagai ' + ((a0 && a0.name) || 'admin') : '');
      a.setAttribute('aria-label', s === 'donor' ? 'Keluar dari akun donor ' + u : s === 'admin' ? 'Buka Admin PECI' : 'Masuk');
    });
  }
  function signOut(){
    setUser(''); role.set('publik'); paintHeader();
    if (PECI.toast) PECI.toast('Anda sudah keluar dari akun donor.');
  }
  links.forEach(function(a){
    a.addEventListener('click', function(e){
      var s = state();
      if (s === 'admin') return;   /* plain link to the dashboard */
      e.preventDefault();
      if (s === 'donor') signOut(); else open(a);
    });
  });
  /* the demo role switch can also change the role: keep the header honest */
  document.addEventListener('peci:role', function(){
    if (!role.isDonor()) setUser('');
    paintHeader();
  });
  /* a donor removed or disabled in the dashboard loses access on the next page (DG-028) */
  (function(){ var u = user(); if (!u || !role.isDonor()) return; var d = db(); if (!d) return; var a = donorOf(d, u);
    if (!a || a.status !== 'active'){ setUser(''); role.set('publik'); } })();
  paintHeader();

  window.PECI.auth = {open: open};
})();
