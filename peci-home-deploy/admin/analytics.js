// Simulasi lokal untuk F-ANA-02–08. Laporan tidak membaca aktivitas pengunjung.
window.PECI_ANALYTICS=(()=>{
  const day=86400000;
  const iso=t=>new Date(t).toISOString().slice(0,10);
  const end=Date.parse(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date()));
  const start=end-89*day;
  const fmt=n=>n.toLocaleString('id-ID');
  const date=t=>new Date(t).toLocaleDateString('id-ID',{timeZone:'UTC',day:'numeric',month:'short'});
  const groups=[
    ['Tayangan halaman',['Home','Wildlife','Habitat','Community','Livelihood','Knowledge','Gallery','E-Learning','Volunteer','Contact Us']],
    ['Sumber kunjungan',['Pencarian organik','Langsung','Rujukan','Media sosial']],
    ['Perangkat',['Ponsel','Komputer','Tablet']],
    ['Wilayah',['Aceh','DKI Jakarta','Sumatera Utara','Jawa Barat','Lainnya']],
    ['Interaksi',['Klik Donate','Klik E-Learning','Buka PDF','Unduh PDF','Buka foto','Unduh foto','Volunteer diterima','Kontak diterima','Pilih layer','Informasi peta','Ganti bahasa']]
  ];
  function report(from,to){
    const counts=groups.map(([,labels])=>labels.map(()=>0)),users=new Set(),daily=[];
    let sessions=0,views=0,engaged=0;
    for(let t=from;t<=to;t+=day){
      const d=t/day,seen=new Set();
      // Stable daily fixture. The same visitor may return on multiple dates.
      let seed=d;
      function pick(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
      const size=70+pick(65)+d%17;
      for(let i=0;i<size;i++){
        const id=pick(650),pages=1+pick(4);
        seen.add(id);users.add(id);sessions++;views+=pages;
        if(pages>1)engaged++;
        for(let j=0;j<pages;j++)counts[0][pick(10)]++;
        for(let j=1;j<=3;j++)counts[j][pick(counts[j].length)]++;
        if(pick(3)===0)counts[4][pick(counts[4].length)]++;
      }
      daily.push([date(t),seen.size]);
    }
    return {daily,counts,values:[fmt(users.size),fmt(sessions),fmt(views),(100*engaged/sessions).toLocaleString('id-ID',{maximumFractionDigits:1})+'%']};
  }
  const metrics=['Pengguna unik','Sesi','Tayangan halaman','Tingkat interaksi'];
  function summary(){
    const r=report(end-6*day,end);
    return '<strong>7 hari terakhir · Data simulasi</strong><p>'+metrics.map((m,i)=>m+' '+r.values[i]).join(' · ')+'</p>';
  }
  function render(sub,A){
    if(!PECI.accounts.allowed('analytics'))return;
    document.title='Website Analytics · PECI Admin';
    A.setCrumbs(['Website Analytics']);
    A.main.innerHTML=`<div class="page page-wide" id="ana">
      <h1 class="page-title" tabindex="-1">Website Analytics</h1>
      <p class="page-desc">Simulasi GA4 · 90 hari data fiktif hingga hari ini (WIB). Laporan hanya baca.</p>
      <form><label>Mulai<input class="input" type="date" min="${iso(start)}" max="${iso(end)}" required value="${iso(end-6*day)}"></label>
      <label>Sampai<input class="input" type="date" min="${iso(start)}" max="${iso(end)}" required value="${iso(end)}"></label>
      <button class="btn btn-primary">Terapkan</button><button type="button" class="btn" data-month>30 hari terakhir</button>
      <label>Simulasi layanan<select class="input"><option>Normal</option><option>GA4 gagal</option></select></label></form>
      <div id="ana-result" aria-live="polite"></div></div>`;
    const root=A.main.querySelector('#ana'),form=root.querySelector('form'),[a,b]=form.querySelectorAll('input'),out=root.querySelector('#ana-result');
    function draw(){
      const from=Date.parse(a.value),to=Date.parse(b.value);
      if(!form.checkValidity()||!(from<=to)){out.innerHTML='<p role="alert">Periksa rentang tanggal. Tanggal mulai harus sama atau lebih awal dari tanggal akhir.</p>';return}
      if(form.querySelector('select').selectedIndex){out.innerHTML='<p role="alert">Analitik sementara tidak tersedia. Fitur lainnya tetap dapat digunakan.</p>';return}
      const {daily,counts,values}=report(from,to),peak=Math.max(...daily.map(x=>x[1]));
      out.innerHTML=`<p>Periode ${a.value} — ${b.value} · ${daily.length} hari</p>
        <div class="ana-grid">${metrics.map((m,i)=>`<section>${m}<strong>${values[i]}</strong></section>`).join('')}</div>
        <section><h2>Pengguna unik harian</h2><div class="ana-chart">${daily.map(([label,n])=>`<div title="${label} · ${n} pengguna" style="height:${n*100/peak}%"></div>`).join('')}</div>
        <div class="ana-axis">${date(from)}<span>${date(to)}</span></div>
        <details><summary>Lihat angka per hari</summary>${daily.map(([d,n])=>`<p>${d} · ${n}</p>`).join('')}</details>
        <small>Pengguna yang kembali dihitung sekali dalam total periode.</small></section>
        <div class="ana-grid">${groups.map(([title,labels],k)=>`<section><h2>${title}</h2><small>${k===0?'Tayangan':k===4?'Jumlah kejadian. Klik Donate tidak menunjukkan transaksi.':'Sesi'}</small>
          ${labels.map((label,i)=>[label,counts[k][i]]).sort((a,b)=>b[1]-a[1]).map(([label,n])=>`<div class="ana-row"><span>${label}</span><meter aria-label="${label}" value="${n}" max="${Math.max(1,...counts[k])}"></meter><b>${fmt(n)}</b></div>`).join('')}</section>`).join('')}</div>`;
    }
    form.onsubmit=e=>{e.preventDefault();draw()};
    form.querySelector('select').onchange=draw;
    form.querySelector('[data-month]').onclick=()=>{a.value=iso(end-29*day);b.value=iso(end);draw()};
    form.oninput=()=>{out.textContent='Pilih Terapkan untuk memperbarui laporan.'};
    draw();
  }
  return {render,summary};
})();
