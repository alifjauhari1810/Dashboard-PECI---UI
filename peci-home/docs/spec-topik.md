# PECI Dashboard: Spec Data per Topik (untuk desain UI)

Sumber: Content & Data Specification terbaru dari Tim PECI (21 Des 2026). Data yang dicoret sudah dibuang.
Total 31 data di 4 topik. Semua isi diisi Admin (CMS) kecuali yang ditandai "otomatis".
Bahasa UI: Indonesia, dengan versi EN (language switcher IND/EN).

## Template komponen yang dipakai
- Hero: foto lebar penuh (slideshow) + judul topik + subjudul + 1 kalimat narasi
- Kartu foto, daftar ikon + teks, katalog (gajah, pakan)
- Daftar berita + halaman detail

### 6 jenis visualisasi data (keputusan 21 Des 2026, semua digambar oleh assets/js/facts.js)
Pilih dengan aturan ini, jangan tambah jenis baru tanpa alasan kuat:
0. Satu angka terhadap target (khusus Luas agroforestri Livelihood) → **Progress** (type progress): angka besar, "dari X target", satu bar panjang 0 sampai target. Opsi composition highlight:true = batang terbesar kuning.
1. Ada satu angka penting → **Angka besar** (type stat): angka + satuan, lalu salah satu:
   kalimat pendek dengan angka kedua ("38 gajah, hidup dalam 6 kelompok"), atau kotak ikon untuk 3+ rincian (48 kelompok dampingan).
2. Ada bagian dari keseluruhan → **Komposisi per baris** (type composition): persen besar berwarna > nama > jumlah,
   lalu ikon (maks. 60, satu ikon = satu individu) atau batang. Bisa juga persen dari sesuatu yang lebih besar (whole).
   Contoh: jenis kelamin, struktur umur, penerima manfaat.
3. Ada perubahan per tahun → **Tren garis** (type trend). Contoh: tren individu, konflik, tutupan lahan.
4. Ada tahapan atau proporsi sederhana → **Donut** (type donut); tahap tujuan disorot kuning. Contoh: desa ramah gajah.
   Varian share:true = bagian dari satu keseluruhan, persen di dalam irisan (>=10%), terbesar kuning, total di tengah, animasi isi + hover. Contoh: komoditas Livelihood.
5. Khusus status IUCN → **Skala status** (type status).
6. Luas bertingkat (lanskap > habitat > area kelola) → **Skala luas** (type scale), kotak warna topik.
   Dikembalikan atas permintaan klien; hanya untuk Gambaran umum Habitat.
Catatan teknis: setiap mengubah file di assets/js atau assets/css, naikkan angka ?v= di semua link HTML agar browser tidak memakai versi lama.
Setiap chart punya: label, sumber data, empty state (data belum diisi). Kalimat judul otomatis bisa dimatikan (headline:false).

---

## 1. WILDLIFE (11 data)
Tab: Overview · Katalog Gajah · Aksi Konservasi

Hero
1. Hero Image: slideshow foto
   Judul "Wildlife", subjudul "Perlindungan dan Pengelolaan Satwa Liar",
   narasi "upaya memastikan satwa liar dapat hidup secara aman, sehat, dan lestari."

Tab Overview · Gambaran Umum
2. Status konservasi IUCN: angka besar + skala IUCN (LC, NT, VU, EN, CR, EW, EX), posisi aktif di CR
   Contoh: Kritis (CR). Logo IUCN, link ke halaman IUCN Elephas maximus sumatranus
3. Populasi: stat card 2 kolom
   Kelompok = [angka], Individu = [angka] (angka masih dikonfirmasi)

Tab Overview · Lainnya
4. Komposisi jenis kelamin: donut, otomatis dari katalog
   Dummy: Betina 20, Jantan 14
5. Estimasi struktur usia: bar horizontal, otomatis dari katalog
   Dummy: Calf 4, Juvenile 7, Subadult 9, Adult 18
6. Tren populasi: line chart, 2 garis (individu dan kelompok)
   Dummy: 2020–2025, individu 28/30/31/33/35/38, kelompok 4/4/5/5/6/6

Tab Katalog Gajah
7. Katalog individu gajah: grid kartu + search + filter + panel detail + tombol donasi
   Field: nama, jenis kelamin, estimasi usia, kelompok usia, foto
   Tombol donasi ke 1 link donasi WWF (sama untuk semua gajah)
8. Foto detail bagian tubuh: galeri per individu (di panel detail)
   Field: foto, keterangan bagian tubuh. KHUSUS DONOR: publik melihat badge terkunci

Tab Aksi Konservasi
9. Tren konflik manusia–gajah (HEC): line chart
   Dummy: 2022 100, 2023 85, 2024 72, 2025 60
10. Pengelolaan konflik manusia–gajah: 3 butir ikon + judul + narasi singkat
   - Pencegahan dan mitigasi
   - Patroli dan monitoring
   - Kelompok mitigasi berbasis masyarakat
11. Teknologi konservasi: daftar kartu alat (foto, nama alat, narasi)

---

## 2. HABITAT (7 data)
Tab: Overview · Pengelolaan Habitat

Hero
1. Hero: foto + narasi
   Judul "Habitat", subjudul "Perlindungan dan Pengelolaan Habitat",
   narasi "upaya menjaga, memulihkan, dan mengelola bentang alam agar tetap mampu mendukung keberlangsungan hidup satwa liar sekaligus memberikan ruang yang aman bagi masyarakat."

Tab Overview · Gambaran Umum
2. Lanskap Peusangan: stat card. Dummy: 57.172 ha
3. Kawasan habitat gajah: stat card. Dummy: ± 85%
4. Area pengelolaan habitat: stat card. Dummy: ± 6 ribu ha

Tab Overview · Gambaran Habitat
5. Tren perubahan tutupan lahan: line chart + legenda
   Dummy: 2020 100, 2021 97, 2022 95, 2023 94, 2024 92, 2025 91

Tab Pengelolaan Habitat
6. Habitat inti: 6 kartu foto + grafis
   EFG, Tower, Biochar, Connectivity, Salt lick, Feeding
7. Katalog pakan: tabel (nama lokal, nama latin, foto, keterangan)

---

## 3. COMMUNITY (5 data, halaman community.html)
Satu tab: Overview (keputusan 21 Des 2026). Pelatihan dan Dialog Komunitas pindah ke Berita & Artikel.

Hero
1. Hero Image: slideshow foto
   Judul "Community", subjudul "Penguatan Kesejahteraan dan Ketahanan Masyarakat",
   narasi "upaya membangun masyarakat yang aman, tangguh, dan memiliki kapasitas untuk hidup berdampingan secara harmonis dengan satwa liar."
   TODO: foto kegiatan masyarakat dari tim PECI (sementara memakai foto yang ada).

Tab Overview · Community dalam angka (satu angka besar per kartu, tanpa kalimat judul otomatis)
2. Kelompok dampingan: angka total + 4 kotak (ikon, angka, nama kelompok)
   Dummy: total 48 = tani + wanita tani 20, mitigasi konflik 12, usaha 10, LPHD 6
3. Penerima manfaat: angka total, lalu satu baris per jenis kelamin (persen besar berwarna > nama > jumlah) + batang sepanjang persennya.
   Susunan baris sama dengan kartu Jenis kelamin di Wildlife (di sana batang diganti ikon gajah).
   Dummy: Laki-laki 620, Perempuan 540
4. Progres Desa Ramah Gajah: donut per tahap, total desa di tengah, legenda di samping.
   Tahap dengan 0 desa tidak punya irisan tapi tetap ada di legenda. Tahap Berjalan berwarna kuning.
   Dummy: Direncanakan 8, Dipersiapkan 2, Berjalan 0
Susunan: kelompok dampingan selebar penuh di atas; penerima manfaat dan progres desa berdampingan di bawahnya.

Tab Overview · Aksi masyarakat
5. Aksi masyarakat: TIDAK diisi di halaman ini. Cerminan dari Berita & Artikel, topik Community, label "Aksi Masyarakat".
   Layout sama dengan highlight Kabar Terbaru di homepage: 4 cerita terbaru (1 besar + 3 daftar), tombol ke berita.html#topik=community&label=aksi,
   plus tautan "Lihat juga" ke label Pelatihan dan Dialog Komunitas.

Pindah ke Berita & Artikel (topik Community): Pelatihan, Dialog Komunitas. Aksi Masyarakat ada di keduanya.

---

## 4. LIVELIHOOD (6 data)
Halaman: livelihood.html + assets/js/livelihood.js (dibangun 23 Des 2026, Opsi A dari design plan). Tab Data Petani = versi A (ringkas). Semua angka masih dummy.
Tab: Overview · Data Petani (tab diusulkan konsultan)

Hero
1. Hero Image: slideshow foto
   Judul "Livelihood", subjudul "Pengembangan Mata Pencaharian Ramah Satwa Liar",
   narasi "upaya memperkuat ketahanan ekonomi dan keberlanjutan mata pencaharian masyarakat melalui pengembangan kegiatan ekonomi yang selaras dengan prinsip konservasi satwa liar"

Tab Overview · Gambaran Umum
2. Luas agroforestri: stat card 2 kolom
   Target 6.000 ha, Realisasi 2026: 400 ha (tahun dan angka dinamis)
3. Kelompok tani: stat card. Dummy: 35 kelompok. DIPINDAH (23 Des 2026) ke tab Data Petani, card sendiri di samping Penerima manfaat (4 stat card sejajar)
4. Area distribusi komoditas: bar chart (luas per komoditas)
   Dummy: Kopi 320, Kakao 240, Durian 150, Kemiri 110, Pinang 80 (ha)

Tab Data Petani  [STATUS: BELUM FINAL]
5. Dashboard data_baseline_agro.csv: menurut rapat 18 Des tidak masuk lingkup.
   Desain dua versi:
   A. Versi ringkas (rekomendasi): 3 stat card (jumlah petani, total luas lahan, total bibit tertanam)
      + 1 bar chart gabungan 10 jenis bibit tertanam
   B. Versi lengkap (kalau tetap diminta), 20 kolom:
      - Stat card: jumlah petani, total luas, rata-rata luas, total bibit
      - Histogram: sebaran luas lahan (<0,5 / 0,5–1 / 1–1,5 / 1,5–2 / >2 ha)
      - 5 donut: zona tanam, dasar lahan, kondisi lahan, inventarisasi, kepemilikan
      - Bar: bibit tersedia per jenis
      - Bar gabungan: 10 bibit tertanam (Jeruk Sayur, Jeruk Nipis, Kopi Robusta, Alpokat, Kemiri,
        Petai Papan, Kopi Arabica, Durian, Kakao, Lamtaro) + total
      - Tabel lengkap + filter zona tanam dan kepemilikan
      Tidak ada filter desa dan peta (kolom Nama Desa dan koordinat sudah dicoret)
   Aturan kolom CSV (keputusan 23 Des 2026): tujuan halaman = data agregat untuk publik, bukan data per orang.
      - Nama Penerima Manfaat: tetap ada di data, hanya untuk MENGHITUNG jumlah penerima manfaat. Nama perorangan tidak pernah tampil.
      - No (no_urut): dasar kode petani, tidak ditampilkan.
      - Kolom 7 dan 11 di dokumen CSV: dicoret, tidak dipakai.
      - Titik koordinat: dicoret, tidak ada peta (popup peta di Kepemilikan Lahan ikut gugur).
      - Jenis + Jumlah Bibit Tersedia: dua kolom pasangan, jadi satu grafik batang per jenis.
      - Tabel lengkap di versi B pun hanya boleh berisi kolom agregat/kategori, tanpa nama.
6. Data RECONNECT: DITUNDA (keputusan 23 Des 2026), tidak dibuat dulu

---

## Catatan desain
- Navigasi sama untuk semua role. Konten khusus Donor diberi badge terkunci untuk publik.
- Highlight per topik sudah dihapus. Berita hanya di menu Berita & Artikel (berita.html).

## 5. BERITA & ARTIKEL (berita.html)
Satu konten ditulis sekali di CMS. Field:
- Jenis (wajib, pilih 1): Berita (kabar kegiatan) / Artikel (cerita mendalam). Keduanya tampil dengan tanggal; tidak ada waktu baca
- Topik (wajib, pilih 1): Wildlife / Habitat / Community / Livelihood
- Label (boleh kosong): daftar milik topiknya
  Community: Pelatihan, Dialog Komunitas (dari klien)
  Wildlife: Patroli, Konflik, Teknologi · Habitat: Restorasi, Koridor · Livelihood: Agroforestri, Kopi (CONTOH, menunggu daftar resmi)
- Judul, ringkasan, foto utama + alt + kredit, tanggal terbit, isi (paragraf pembuka, subjudul, foto + keterangan, testimoni)
Halaman daftar: hero seperti halaman topik (tanpa label dan tanpa kotak topik), tab jenis (besar), filter topik (tombol outline) → label (pil kecil abu-abu, muncul setelah topik dipilih), tahun, cari, 9 kartu per muat.
Kartu: kata Berita/Artikel hanya tampil di tab Semua.
Filter tersimpan di URL, contoh: berita.html#topik=community&label=pelatihan
Halaman detail (baca.html?id=<slug>, satu halaman untuk semua cerita; isi lengkap baru ada untuk 1 contoh, cerita lain tampil ringkasan + catatan): breadcrumb, topik + label, judul, jenis + tanggal, foto utama, paragraf pembuka, isi 720px,
foto di isi 16:9, tombol salin link, tombol 4 topik (lihat cerita per topik), blok donasi, 3 cerita lain dari topik yang sama.
- Tidak ada peta di halaman topik.

## 6. KNOWLEDGE & DOWNLOAD CENTER (knowledge.html)

Perpustakaan digital berisi dokumen program. Halamannya polos tanpa hero, karena tugas utamanya mencari file.

- **Data:** `assets/js/docs-data.js` (sementara menggantikan CMS). Field: judul, penyusun, topik (4 topik), jenis, format (PDF, DOCX, ZIP), ukuran, tanggal, sensitif, jumlah halaman, ringkasan. Semua isinya masih contoh.
- **Jenis dokumen:**
  - Laporan
  - Riset Populer
  - Artikel: versi PDF. Artikel gaya blog ada di menu Berita & Artikel.
- **Navigasi:** bar filter yang sama dengan Berita & Artikel. Topik tampil sebagai chip utama, jenis sebagai pill kecil di bawahnya. Ada kolom cari judul atau penyusun, pilihan urutan Terbaru atau Nama A–Z, dan paginasi 10 baris per halaman.
- **Tabel:** Nama dokumen, Topik, Jenis, Ukuran, Tanggal, Aksi.
- **Peran:**

  | | Publik | Donatur |
  |---|---|---|
  | Dokumen sensitif | Disembunyikan seluruhnya, tidak ikut dihitung | Tampil dengan label SENSITIF |
  | Pratinjau | Seluruh dokumen | Seluruh dokumen |
  | Unduh | Tidak bisa. Pratinjau menyediakan tombol "Ajukan permintaan" yang membuka formulir (nama, email, instansi, keperluan, pesan). | Bisa |

- **Formulir permintaan:** belum terhubung ke server. Setelah dikirim, formulir hanya menampilkan pesan demo.
- **Peran demo:** `assets/js/role.js` menyimpan peran di localStorage. Panel pilihan peran muncul di kanan bawah hanya di halaman dengan `<body data-role-switch>`, yaitu Knowledge dan Wildlife (foto detail tubuh di katalog gajah). Hapus panel ini sebelum rilis, lalu ganti dengan status login.

## 7. GALERI (galeri.html)

Daftar album dengan latar gelap dan hampir tanpa warna. Warna datang dari foto dan videonya saja. Bagian atas polos tanpa hero, dan semua album terbuka untuk publik.

- **Data:** `assets/js/gallery-data.js` (sementara menggantikan CMS). Semua album masih contoh.
- **Album:** judul, topik, tanggal, deskripsi, sampul (opsional; tanpa sampul, item pertama yang dipakai), lalu daftar media.
- **Media:**
  - **Foto:** diupload, diisi keterangan dan kredit. Kredit bawaan: "© Tim PECI / WWF-Indonesia".
  - **Video:** tautan YouTube (link penuh atau ID), diisi keterangan dan durasi. Thumbnail diambil dari YouTube. Video diputar lewat youtube-nocookie dan baru dimuat saat diklik.
- **Satu album bisa berisi 1 media atau banyak, foto dan video dicampur:**
  - **1 media:** pop-up langsung menampilkannya besar.
  - **Banyak media:** pop-up menampilkan grid. Klik untuk membuka penampil dengan panah, strip thumbnail, dan tombol panah keyboard. Esc kembali ke grid, Esc kedua menutup album.
- **Daftar album:**
  - Mozaik 4 kolom. Album terbaru tampil besar.
  - Kartu menampilkan jumlah isi (misalnya "4 foto · 2 video") atau durasi kalau isinya satu video.
  - Filter topik tanpa warna topik.
- **Tautan langsung ke album:** `galeri.html#album=<id>`.

## 8. E-LEARNING (elearning.html)

Halaman ini jadi pintu masuk ke platform E-Learning WWF. Course-nya tidak ada di website PECI.

- **Hero:** foto, judul, dan satu kalimat pengantar (tanpa subjudul). Tombol **BUKA E-LEARNING WWF** mengarah ke https://learning.wwf.id/ dan terbuka di tab baru.
- **Rekomendasi course:** 4 kartu yang diisi manual dari CMS (`assets/js/courses-data.js`).
  - Isi kartu: foto, topik (4 topik), judul, dan penyelenggara.
  - Kartu tidak punya tombol atau link, karena tiap course di LMS tidak punya alamat sendiri.
- Daftar course masih contoh.

## 9. LOGIN (pop-up di semua halaman, `assets/js/auth.js`)

Tombol MASUK di header membuka pop-up dengan dua tab: **Donor** dan **Admin**. Ini masih prototipe: belum terhubung ke server, dan isian apa pun diterima.

- **Admin:** satu tombol "Masuk dengan Microsoft" (SSO). MFA diurus oleh Microsoft. Dashboard admin belum dibuat.
- **Donor:**
  - Masuk dengan **username dan password**, lalu memasukkan **6 digit kode dari Microsoft Authenticator** (MFA, keputusan rapat 18 Des 2026).
  - **Lupa password:** hanya admin yang bisa mereset. Donor mengirim email ke peusanganinitiative@wwf.id, lalu admin memberi kode aktivasi baru.
  - **Aktifkan akun** (pertama kali masuk), 3 langkah:
    1. Username dan kode aktivasi yang diberikan admin.
    2. Donor membuat password sendiri (minimal 8 karakter). Admin tidak tahu password donor.
    3. Pindai QR di Microsoft Authenticator, lalu masukkan 6 digit kodenya.
  - Setelah masuk, mode donor langsung aktif:
    - Header menampilkan username donor.
    - Dokumen sensitif di Knowledge dan foto detail tubuh gajah terbuka.
    - Klik username di header untuk keluar.
- Panel "Mode demo" di Knowledge dan Wildlife tetap ada untuk pengujian, dan ikut tersambung dengan status login.

## 10. FAQ (faq.html)

Halaman polos. Judul "FAQ" di kiri ikut menempel saat di-scroll, beserta email PECI untuk pertanyaan lain. Daftar pertanyaan ada di kanan.

- **Accordion**, mengikuti gaya wwf.fr/faq: huruf besar dan garis tipis. Hanya satu jawaban terbuka pada satu waktu.
- **Interaksi:**
  - Saat disorot, pertanyaan bergeser sedikit.
  - Saat dibuka, jawaban meluncur turun, tombol + berubah jadi − dengan latar kuning, dan pertanyaan lain meredup.
- **Tautan langsung:** `faq.html#fq-3` membuka pertanyaan ke-3.
- **Isi:** 5 pertanyaan dari tim. Di jawaban no. 5, "menu Donate" disesuaikan menjadi tombol Donasi, dan ditambah email PECI serta tautan ke bagian Kontak.

## 11. POP-UP COOKIE (semua halaman, `assets/js/cookies.js`)

Muncul saat kunjungan pertama, sampai pengunjung memilih salah satu dari 3 tombol: **Atur pilihan**, **Tolak semua**, atau **Terima semua**.

- Ketiga tombol sama gayanya, jadi menolak sama mudahnya dengan menerima. Tombol Esc tidak menutup pop-up.
- **Atur pilihan** membuka 3 kelompok cookie:
  - **Diperlukan:** selalu aktif.
  - **Analitik:** jumlah kunjungan dan halaman populer.
  - **Media pihak ketiga:** video YouTube di Galeri.
- Pilihan disimpan di browser (`peci-consent`).
- Tautan **Pengaturan Cookie** di footer membuka pilihan lagi.
- Perlu dari tim: tautan **Kebijakan Cookie** (sementara `#`), dan daftar alat analitik yang benar-benar dipakai.

## 12. HUBUNGI KAMI (contact.html)

Halaman polos seperti FAQ, mengacu pada konten wwf.org.au/about-us/contact-us. Menu ABOUT > CONTACT US dan HUBUNGI KAMI di footer mengarah ke sini.

- **Kiri** (ikut menempel saat di-scroll):
  - Judul dan pengantar.
  - Email peusanganinitiative@wwf.id.
  - Alamat kantor lapangan.
  - 3 tautan bantuan: FAQ, Knowledge Center, Donasi.
- **Kanan:** formulir di kartu putih.
  - Kolom: Nama lengkap, Email, Organisasi (opsional), Topik (Umum / Kerja sama / Media / Data & dokumen / Lainnya), Pesan (maks. 2000 karakter).
  - Cek isian wajib dan format email.
  - Setelah kirim, muncul pesan "Pesan terkirim" dengan nama dan email pengirim.
- **Perlu dari tim:**
  - Nomor telepon dan jam kerja (belum dicantumkan karena belum ada datanya).
  - Alamat email penerima formulir.
  - Tautan Kebijakan Privasi.

## 13. VOLUNTEER (volunteer.html)

Layout dan formulir sama dengan Hubungi Kami, dengan copy untuk calon relawan. Menu VOLUNTEER di header dan footer mengarah ke sini.

- **Kiri:**
  - Judul "Jadi relawan" dan pengantar.
  - 3 langkah: isi formulir, tim PECI meninjau, kami menghubungi saat ada kegiatan yang sesuai.
  - Tautan ke Community dan Hubungi Kami.
- **Kanan, formulir "Daftar relawan":**
  - Nama lengkap, Email, Domisili, Kampus atau organisasi (opsional).
  - **Bidang yang diminati:** boleh pilih lebih dari satu, minimal satu. Pilihan: Kegiatan lapangan / Penanaman pohon / Pendampingan warga / Foto & video / Edukasi.
  - Cerita tentang diri (maks. 1000 karakter).
  - Setelah kirim, muncul "Pendaftaran diterima".
- **Perlu dari tim:** pastikan alur 3 langkah dan daftar bidang sesuai dengan program relawan yang benar-benar ada.

   Tipe statrow = beberapa angka total dari satu sumber dalam satu panel (sumber ditulis sekali). Tipe columns = peringkat sebagai kolom vertikal berderet, terbesar kuning (bibit Livelihood).

## Sistem visual grafik (audit 23 Des 2026)
Bar horizontal & progres 14px, sudut tegas (tidak rounded); kolom sudut tegas; data = warna topik, sorotan kuning maks 1, sisa abu #D6D3CB; angka hero 96px, angka baris 32px; setiap card berjudul fakta kecuali stat tanpa rincian. Token di akhir topic.css (--bar-h, --bar-r, --col-r, --num-hero, --num-row, --chart-rest).
