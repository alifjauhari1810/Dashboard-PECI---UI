# Audit Brief: SRS vs UI Publik PECI

## Tugas

Audit prototype website publik PECI di repo ini terhadap kebutuhan fungsional **SRS PECI-SRS-001 v1.3 bab 5** (sisi publik dan Donor).
Tujuannya menemukan fitur yang **tercantum di SRS tapi belum ada atau belum lengkap di tampilan**.

Aturan:
- **Jangan mengubah kode apa pun.** Ini audit saja, read-only.
- Cek dari kode (route, komponen, state, data) dan, kalau bisa, dari tampilan yang berjalan.
- Prototype boleh memakai data dummy. Yang dinilai adalah **tampilan dan perilaku UI**, bukan backend sungguhan. Contoh: "konten Donor-only tidak tampil untuk Public" dinilai dari apakah UI punya kondisi atau tampilan terkunci, bukan dari keamanan server.
- Kalau ragu, tandai **Sebagian** dan jelaskan.

## Status yang dipakai

- **Ada**: sudah sesuai kriteria SRS.
- **Sebagian**: ada, tapi kurang elemen atau state tertentu (sebutkan apa yang kurang).
- **Belum**: tidak ditemukan sama sekali.
- **N/A UI**: murni backend atau keamanan, tidak perlu tampilan (sebutkan alasannya).

---

## 1.1 Home, About, Topic, 4 Pilar

| ID | Yang dicek |
|---|---|
| F-PUB-01 | Home: hero slideshow (foto, headline, narasi, CTA), lebih dari 1 slide, navigasi slide berfungsi |
| F-PUB-02 | Home: Profil PECI, Fakta Program + **Peta Wilayah Kerja (WebGIS 01)** + logo mitra, Highlight dari News, Pilar Program, Dokumentasi (preview Gallery). About: Profil Program, FAQ, Contact Us |
| F-PUB-03 | Topic: Peta Interaktif + Pilar Program (Wildlife, Habitat, Community, Livelihood), navigasi antar pilar |
| F-PUB-04 | Wildlife: hero, status IUCN + tautan rujukan (warna standar IUCN), populasi individu/kelompok, komposisi gender & usia, tren populasi & konflik, **katalog gajah yang bisa dicari dan difilter**, strategi pengelolaan konflik (tiap poin ada button ke artikel), teknologi konservasi, card ke artikel di overview kiri atas |
| F-PUB-05 | Habitat: hero, luas lanskap/habitat/area pengelolaan, tren tutupan lahan, pengelolaan habitat inti, **katalog pakan**, card ke artikel |
| F-PUB-06 | Livelihood: hero, target vs realisasi agroforestri, kelompok tani, distribusi komoditas, tampilan multi-grafik Data Petani (filter zona/kepemilikan), card ke artikel |
| F-PUB-14 | Community: hero, kelompok dampingan, penerima manfaat per gender, progres Desa Ramah Gajah, **Aksi Masyarakat di paling atas**, tanpa card ke artikel |
| F-PUB-17 | FAQ bisa dibuka-tutup (accordion) |
| F-MAP-01 | Dua peta: Peta Wilayah Kerja (Home) dan Peta Interaktif (Topic). Bisa geser, zoom, layer on/off |
| F-MAP-02 | Klik fitur di peta memunculkan popup info |
| F-MAP-03 | Ada legenda dan kontrol visibility layer |
| F-MAP-04 | Ada state loading dan error peta, dan gangguan peta tidak merusak bagian halaman lain |

## 1.2 Halaman lain

| ID | Yang dicek |
|---|---|
| F-PUB-08 | Knowledge: daftar dokumen, **pencarian, filter topik/jenis, sorting**, preview dokumen. Public hanya preview (tanpa download), Donor bisa download |
| F-FIL-05 | Thumbnail atau badge tipe file (PDF, dll) di daftar |
| F-FIL-06 | Counter jumlah dokumen per kategori |
| F-PUB-09 | Gallery: grid foto & video, **search bar**, filter/kategori, video dari YouTube |
| F-PUB-10 | E-Learning: hero dengan tombol tunggal "BUKA E-LEARNING WWF" (buka tab baru), kartu course informatif (foto, topik, judul, deskripsi), **tanpa penyelenggara, tanpa tombol/link di kartu** |
| F-PUB-15 | News & Article: daftar + halaman detail, **tab jenis (Semua/Berita/Artikel), filter Topik dan Label**, klik card membuka halaman baca yang sesuai |
| F-PUB-12 | Halaman 404 dengan pesan dan tautan kembali |
| F-ENG-01 | Volunteer: form nama, email, kabupaten, bidang minat |
| F-ENG-02 | Contact Us: form nama, email, subjek, pesan |
| F-ENG-03 | Validasi input dengan pesan error yang jelas per field |
| F-ENG-05 | Feedback berhasil dan gagal setelah kirim (status berhasil hanya setelah terkirim) |
| F-ENG-06 | Ada indikasi anti-spam (misalnya captcha atau honeypot) dan pesan kalau dibatasi |
| F-ENG-07 | Tombol Donasi menuju URL resmi WWF (tab baru) |

## 1.3 Fitur Donor

| ID | Yang dicek |
|---|---|
| F-AUT-01, F-DON-01 | Halaman login Donor (username/email + password), setelah login tetap di website publik |
| F-AUT-09 | Langkah MFA: input kode dari aplikasi Authenticator |
| F-AUT-10 | Halaman **aktivasi akun** Donor: kode aktivasi, buat password, setup MFA (QR + kode). State kode kedaluwarsa/sudah dipakai |
| F-AUT-02 | Pesan gagal login yang umum (tidak menyebut username atau password yang salah) |
| F-AUT-07 | Pesan saat login dibatasi sementara karena terlalu banyak percobaan |
| F-DON-04 | Info "Lupa password? Hubungi CS" + kontak (bukan reset otomatis) |
| F-AUT-03 | Logout di header, kembali ke halaman publik |
| F-AUT-04 | Pesan sesi berakhir, diminta login ulang |
| F-PUB-11 | Header menampilkan status login (nama/role Donor) |
| F-DON-02 | Tampilan konten Donor-only: apa yang dilihat Public (terkunci/tidak tampil + ajakan login) vs Donor |
| F-DON-03 | Knowledge: tombol download hanya untuk Donor pada dokumen yang diizinkan |
| F-DON-05 | Katalog Gajah: Public hanya foto utama, Donor melihat foto detail tambahan |
| F-DON-06 | Peta: layer khusus Donor hanya tampil setelah login |
| F-DON-07, F-AUT-11 | **Account Settings**: ganti password (password lama + baru), lalu diminta login ulang |

## 1.4 Lintas halaman

| ID | Yang dicek |
|---|---|
| F-PUB-13 | Setiap halaman yang memuat data punya state **loading, empty, error**. Empty tidak tampil sebagai error. Error tidak menampilkan detail teknis |
| F-PUB-16 | Toggle bahasa IND/EN mengubah label **dan** konten, dan pilihan bahasa tetap saat pindah halaman |
| F-PUB-11 | Header (menu, bahasa, Donasi, Login) dan footer (kontak, mitra, kebijakan, sosmed) berfungsi di semua halaman |
| F-ANA-01 | **Banner cookie consent** dan halaman/modal **Pengaturan Cookie** |
| Halaman legal | Kebijakan Privasi dan Syarat Penggunaan ada dan bisa dibuka |
| F-FIL-11 | Viewer media/dokumen tidak menyediakan tombol simpan/download untuk konten yang tidak diizinkan |
| Responsif | Semua halaman publik layak di desktop, tablet, mobile (SRS 3.5) |


## 1.5 Sumber data (cek terhadap SRS 6.1 dan DRD)

| Yang dicek |
|---|
| Untuk setiap angka, grafik, katalog, dan peta di UI publik: catat dari mana datanya seharusnya datang (manual, CSV, GIS, otomatis, GA4) sesuai tabel **Aturan sumber data** di CLAUDE.md |
| Tandai angka yang dihitung dari sumber yang salah, misalnya populasi resmi dihitung dari katalog individu (melanggar BR-01) |
| Tandai data yang sumbernya belum jelas sebagai "perlu konfirmasi DRD" |

---

## Format laporan

Kirim hasil dalam format ini, satu tabel per bagian (1.1 sampai 1.5):

| ID | Halaman / Lokasi | Status | Temuan | File / komponen |
|---|---|---|---|---|
| F-PUB-04 | Wildlife | Sebagian | Katalog gajah ada, tapi belum ada pencarian dan filter | `app/topic/wildlife/...` |

Lalu tambahkan di akhir:

1. **Ringkasan**: jumlah Ada / Sebagian / Belum / N/A UI per bagian.
2. **Daftar gap prioritas**: semua item Belum dan Sebagian, diurutkan dari yang paling berdampak ke pengguna.
3. **Temuan di luar SRS**: hal yang ada di UI tapi tidak tercantum di SRS (bisa jadi perlu ditambahkan ke SRS atau dihapus dari UI).
