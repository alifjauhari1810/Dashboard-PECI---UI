# PECI: Template Chart Reusable

Dasar: [spec-topik.md](spec-topik.md) (31 data, 4 topik) + PECI Dashboard Color (Figma node 1:84).
Tujuan: sesedikit mungkin template, semuanya dipakai ulang di 4 topik.

## 0. Bingkai bersama: Chart Card
Semua chart dibungkus satu bingkai yang sama:
- Judul berupa kesimpulan ("Konflik turun 40% sejak 2022"), bukan nama data
- Keterangan singkat (opsional)
- Isi chart
- Legend (hanya jika label tidak bisa ditulis langsung di grafik)
- Sumber data + tahun pembaruan
- State: normal · kosong (data belum diisi) · terkunci (khusus Donor: badge hitam + ikon gembok)

## 1. Stat
Angka besar (font WWF) + satuan + label. Bisa diberi catatan atau perubahan (misal "+36% sejak 2020").
Varian:
- Tunggal
- Grup (2–4 stat dalam satu baris, gaya sama dengan Capaian di home)
- Dengan rincian: total + stacked bar 100% di bawahnya (pakai template 3)

## 2. Progres ke Target
Realisasi vs target dalam satu bar: isi = realisasi, track = target, label persen.
Menggantikan "stat card 2 kolom target vs realisasi".

## 3. Komposisi (bagian dari keseluruhan)
Mode donut: 2–4 kategori, total di tengah, label langsung.
Mode bar 100%: lebih dari 4 kategori, atau beberapa komposisi yang perlu dibandingkan (ditumpuk berbaris).

## 4. Bar
Satu komponen dengan tiga mode:
- Horizontal urut (ranking): default untuk kategori
- Horizontal urutan tetap: untuk kategori berurutan (kelompok usia)
- Vertikal rapat tanpa jarak antar bar: histogram (sebaran luas lahan)
Label angka di ujung bar, tanpa gridline jika label sudah ada.

## 5. Tren (line)
Sumbu X tahun. Titik terakhir diberi label, plus perubahan otomatis (awal → akhir, %).
- 1 seri: garis + area tipis
- Lebih dari 1 seri dengan skala berbeda jauh: small multiples (chart kecil berdampingan, sumbu X sama), bukan dua sumbu Y
- Lebih dari 1 seri dengan skala sama: multi garis, label di ujung garis

## 6. Skala Tahap
Deret tahap berurutan dengan posisi aktif atau jumlah per tahap.
- IUCN: 7 tahap, satu aktif
- Desa Ramah Gajah: 3 tahap dengan jumlah per tahap (menggantikan donut, karena tahap "Berjalan = 0" tidak bisa tampil di donut)

## Aturan warna chart
- Satu topik = satu warna data + turunannya (tua, utama, muda, sangat muda)
  Wildlife #9A681C · Habitat #007932 · Community #00728F · Livelihood #812990
- Jenis kelamin / gender: Betina/Perempuan #9A0064, Jantan/Laki-laki #009191
- Track, sisa, dan bar latar: #ECE9DF
- Hijau UI #00561F dan kuning tidak dipakai di chart
- Untuk menonjolkan satu kategori, pakai warna utama dan buat yang lain lebih muda

## Pemetaan data → template

| Topik | Data | Template |
|---|---|---|
| Wildlife | Status IUCN | 6 Skala tahap |
| Wildlife | Populasi (kelompok, individu) | 1 Stat grup |
| Wildlife | Komposisi jenis kelamin | 3 Donut |
| Wildlife | Struktur usia | 4 Bar horizontal urutan tetap |
| Wildlife | Tren populasi (2 seri) | 5 Small multiples |
| Wildlife | Tren konflik HEC | 5 Tren 1 seri |
| Habitat | Lanskap, kawasan habitat, area pengelolaan | 1 Stat grup |
| Habitat | Tren tutupan lahan | 5 Tren 1 seri |
| Community | Kelompok dampingan (total + 4 rincian) | 1 Stat dengan rincian |
| Community | Penerima manfaat (gender) | 3 Donut |
| Community | Progres Desa Ramah Gajah | 6 Skala tahap |
| Livelihood | Luas agroforestri (target vs realisasi) | 2 Progres ke target |
| Livelihood | Kelompok tani | 1 Stat |
| Livelihood | Distribusi komoditas | 4 Bar horizontal urut |
| Livelihood · Petani A | 3 stat + 10 bibit tertanam | 1 Stat grup + 4 Bar urut |
| Livelihood · Petani B | 4 stat | 1 Stat grup |
| Livelihood · Petani B | Sebaran luas lahan | 4 Histogram |
| Livelihood · Petani B | 5 komposisi (zona, dasar lahan, kondisi, inventarisasi, kepemilikan) | 3 Bar 100% ditumpuk |
| Livelihood · Petani B | Bibit tersedia, 10 bibit tertanam | 4 Bar urut |
| Livelihood | RECONNECT | 1 Stat (kosong / placeholder) |

## Bukan chart, tapi juga template
- Tabel: katalog pakan, data petani (dengan filter)
- Grid kartu foto: katalog gajah, habitat inti, teknologi konservasi
- Daftar ikon: pengelolaan konflik (3 butir)
- Daftar cerita + halaman detail: aksi masyarakat, pelatihan, dialog komunitas
