// Account administration for the local demo. Never enter real identities.
window.PECI_PENGGUNA = (function(){
  const db=PECI.accounts, esc=PECI_UI.esc;
  const roles={super:'Super Admin',admin:'Admin',donor:'Donor'};
  const kinds={activate:'Aktivasi',reset:'Pemulihan kata sandi',recover:'Pemulihan MFA'};
  const root=()=>db.allowed('super');
  const manage=u=>db.allowed('pengguna')&&(root()||u.role==='donor');
  function audit(u,action,note){
    PECI_LOG.add({action,module:u.role==='donor'?'Akun Donor':'Pengguna',target:u.username,note});
  }
  function render(_,A){
    A.token();A.setCrumbs(['Pengguna']);document.title='Pengguna · PECI Admin';
    const main=A.main;
    function list(){
      const users=db.list().filter(manage).sort((a,b)=>a.name.localeCompare(b.name,'id'));
      main.innerHTML=`<div class="page page-wide"><div class="page-head"><div><h1 class="page-title" tabindex="-1">Pengguna</h1>
        <p class="page-desc">${root()?'Akun internal menggunakan SSO Microsoft WWF. Atur izin pada setiap akun Admin.':'CS · Kelola akun Donor dan pemulihan kata sandi.'}</p></div>
        <button class="btn btn-primary" id="add-user">Tambah akun</button></div>
        <p class="hint">Simulasi lokal · gunakan data fiktif. Tanggal akhir berlaku sampai akhir hari WIB.</p>
        <section class="lp"><table class="table"><thead><tr><th>Nama dan identitas</th><th>Peran</th><th>Status</th><th>Mulai / Akhir</th><th>Aksi</th></tr></thead>
        <tbody>${users.map(u=>{
          const status=[u.disabled?'Nonaktif':'',u.end&&u.end<db.today()?'Kedaluwarsa':'',!u.start?'Menunggu aktivasi':'',u.mfaReset?'Pemulihan MFA':''].filter(Boolean).join(' · ')||'Aktif';
          return `<tr><td><strong>${esc(u.name)}</strong><br>${esc(u.username)}</td><td>${roles[u.role]}${u.role==='admin'?'<br>'+esc(u.label||''):''}</td><td>${status}</td><td>${u.start||'—'} / ${u.end||'—'}</td>
          <td><button class="btn btn-sm" data-edit="${u.id}">Kelola</button></td></tr>`;
        }).join('')}</tbody></table></section></div>`;
      main.querySelector('#add-user').onclick=()=>edit(null);
      main.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(db.get(b.dataset.edit)));
    }
    function edit(old){
      const u=old||{role:root()?'admin':'donor',perms:[],rev:0};
      if(!manage(u))return;
      const self=u.id===db.current().id;
      main.innerHTML=`<div class="page"><h1 class="page-title">${old?'Kelola akun':'Tambah akun'}</h1>
        <form id="account-form" class="account-form">
        <label>Peran<select name="kind" class="input" ${self?'disabled':''}>${Object.keys(roles).filter(r=>old?(r==='donor')===(u.role==='donor'):root()||r==='donor').map(r=>'<option value="'+r+'" '+(r===u.role?'selected':'')+'>'+roles[r]+'</option>').join('')}</select></label>
        <label>Nama lengkap<input class="input" name="fullname" maxlength="80" required value="${esc(u.name||'')}"></label>
        <label><span id="identity"></span><input class="input" name="identityKey" maxlength="90" required ${old?'readonly':''} value="${esc(u.username||'')}"></label>
        <label id="affil">Instansi jika mewakili organisasi<input class="input" name="org" maxlength="100" value="${esc(u.org||'')}"></label>
        <label id="expiry">Tanggal akhir akses (opsional, WIB)<input class="input" name="end" type="date" value="${u.end||''}"></label>
        <div id="permissions"><label>Label tugas<input class="input" name="task" placeholder="Contoh: GIS Admin" maxlength="45" value="${esc(u.label||'')}"></label>
        <fieldset><legend>Izin fitur</legend>${Object.entries(db.features).map(([k,n])=>'<label><input type="checkbox" name="perm" value="'+k+'" '+(u.perms.includes(k)?'checked':'')+'> '+n+'</label>').join('')}</fieldset></div>
        <p role="alert" id="account-error"></p>
        <div class="account-actions"><button class="btn btn-primary">Simpan</button><button type="button" class="btn" id="cancel-user">Kembali</button></div></form>
        <div class="account-actions" id="ops"></div></div>`;
      const f=main.querySelector('form'), el=f.elements, error=msg=>main.querySelector('#account-error').textContent=msg;
      function update(){
        const donor=el.kind.value==='donor';
        main.querySelector('#identity').textContent=donor?'Username':'Email WWF untuk daftar izin SSO';
        main.querySelector('#permissions').hidden=el.kind.value!=='admin';
        main.querySelector('#expiry').hidden=main.querySelector('#affil').hidden=!donor;
      }
      update();el.kind.onchange=update;main.querySelector('#cancel-user').onclick=list;
      function issue(a,kind){
        if(!manage(a)||a.role!=='donor'||!db.active(a)||kind==='recover'&&!root())return;
        if(kind!=='activate'&&!confirm(kind==='recover'?'Verifikasi identitas terpisah telah selesai? Semua sesi dan MFA lama akan dicabut.':'Identitas Donor telah diverifikasi melalui jalur resmi WWF?'))return;
        const minutes=kind==='activate'?1440:15;
        const code=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0').toUpperCase();
        a.ticket={kind,code,until:Date.now()+minutes*60000,failed:0};
        if(kind==='recover'){a.rev++;a.mfaReset=true}
        db.save(a);audit(a,'update','Kode '+kinds[kind]);
        main.innerHTML=`<div class="page"><h1 class="page-title">${kinds[kind]}</h1><p>Username · ${esc(a.username)}</p><h2 id="once">${code}</h2>
        <p>Kode demo sekali pakai, berlaku ${minutes===15?'24 jam':'15 menit'}. Salin sekarang dan sampaikan secara pribadi. Kode baru membatalkan kode sebelumnya.</p>
        <button class="btn btn-primary">Selesai</button></div>`;
        main.querySelector('button').onclick=list;
      }
      f.onsubmit=e=>{
        e.preventDefault();
        const role=el.kind.value, donor=role==='donor', username=el.identityKey.value.trim().toLowerCase();
        if(old&&JSON.stringify(db.get(u.id))!==JSON.stringify(old))return error('Akun berubah di tab lain. Muat ulang sebelum menyimpan.');
        if(!manage(u)||!manage({role})||self&&role!==u.role)return;
        if(!el.fullname.value.trim()||!(donor?/^[a-z0-9_.-]{3,64}$/:/^[a-z0-9._+-]+@wwf\.id$/).test(username))return error(donor?'Isi nama dan username 3–64 karakter tanpa spasi.':'Isi nama dan email @wwf.id untuk simulasi.');
        if(db.list().some(a=>a.username===username&&a.id!==u.id))return error('Identitas sudah digunakan.');
        if(!old&&donor&&el.end.value&&el.end.value<db.today())return error('Tanggal akhir sudah lewat.');
        const a={...u,id:u.id||crypto.randomUUID(),role,name:el.fullname.value.trim(),username,
          org:donor?el.org.value.trim():'',end:donor?el.end.value:'',label:role==='admin'?el.task.value.trim():'',
          perms:role==='admin'?new FormData(f).getAll('perm'):[]};
        if(old&&db.active(u)&&!db.active(a))a.rev++;
        db.save(a);audit(a,old?'update':'create','Akun dan izin · '+roles[role]+' · '+a.perms.join(', ')+' · akhir '+(a.end||'—'));
        if(!old&&donor)return issue(a,'activate');
        list();A.toast('Akun tersimpan.');
      };
      if(!old)return;
      function action(title,fn){
        const b=document.createElement('button');b.className='btn';b.textContent=title;b.onclick=()=>{if(JSON.stringify(db.get(u.id))!==JSON.stringify(u))return error('Muat ulang data akun terlebih dahulu.');fn()};main.querySelector('#ops').append(b);
      }
      if(!self)action(u.disabled?'Aktifkan kembali':'Nonaktifkan',()=>{
        if(!manage(u)||!confirm('Ubah status akun '+u.username+'? Masa akses tidak berubah.'))return;
        u.disabled=!u.disabled;u.rev++;db.save(u);audit(u,u.disabled?'disable':'enable');list();
      });
      if(u.role==='donor'&&db.active(u)){
        if(!u.start)action('Terbitkan ulang kode aktivasi',()=>issue(u,'activate'));
        else{
          action('Pulihkan kata sandi',()=>issue(u,'reset'));
          if(root())action('Pulihkan MFA',()=>issue(u,'recover'));
        }
      }
    }
    list();
  }
  return {render};
})();
