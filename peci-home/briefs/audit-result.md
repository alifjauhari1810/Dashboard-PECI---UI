# Hasil Audit: SRS PECI-SRS-001 v1.3 bab 5 vs UI Publik

Tanggal: 23 Des 2026. Read-only, tidak ada kode yang diubah.

**Metode**
- Dicek dari kode: HTML, JS, dan data di `peci-home/`.
- Tampilan berjalan ikut dicek untuk Home, keempat topik, dan peta. Peta Mapbox hanya diuji dengan stub, karena browser pengujian tidak punya akses internet.

**Catatan prototype:** semua halaman statis tanpa server. Login, form, dan download disimulasikan. Penilaian mengikuti tampilan dan perilaku UI, sesuai brief.

---

## 1.1 Home, About, Topic, 4 Pilar

| ID | Halaman / Lokasi | Status | Temuan | File / komponen |
|---|---|---|---|---|
| F-PUB-01 | Home, hero | Ada | 4 slide (foto, headline, narasi, 2 CTA), dash navigasi, tombol jeda, pindah otomatis. | `index.html` `.hero`, `site.js` |
| F-PUB-02 | Home | Sebagian | Ada: Kabar Terbaru (highlight News), Profil, Fakta Program + Peta Wilayah Kerja + logo mitra, Pilar (topik). **Belum ada section Dokumentasi (preview Gallery).** About tidak berupa halaman sendiri: FAQ (`faq.html`) dan Contact (`contact.html`) ada, Profil Program hanya section `#tentang` di Home. | `index.html` sections, `faq.html`, `contact.html` |
| F-PUB-03 | Topic | Sebagian | Pilar Wildlife, Habitat, Community, Livelihood ada dengan navigasi antar pilar (`.topic-index`). **Belum ada halaman Topic dengan Peta Interaktif.** Tidak ada `topic.html` maupun peta di halaman pilar. | `wildlife/habitat/community/livelihood.html`, `topic.js` |
| F-PUB-04 | Wildlife | Ada | Ada semua: hero, status IUCN (warna standar, logo, link ke halaman spesies IUCN), populasi individu dan kelompok, komposisi gender dan umur, tren populasi, kelompok, dan konflik, katalog gajah dengan pencarian dan filter (jenis kelamin, usia), strategi dengan link artikel per poin, teknologi konservasi, card artikel di kiri atas Overview. | `wildlife.html`, `wildlife.js`, `facts.js` |
| F-PUB-05 | Habitat | Ada | Ada semua: hero, luas lanskap/habitat/area kelola, tren tutupan hutan, habitat inti, katalog pakan, card artikel. Catatan: angka ±48.600 ha adalah hasil hitungan (TODO). | `habitat.html`, `habitat.js` |
| F-PUB-06 | Livelihood | Sebagian | Ada: hero, target vs realisasi, kelompok tani, distribusi komoditas, card artikel, tab Data Petani. **Belum ada filter zona dan kepemilikan di Data Petani.** Isinya panel statistik dan kolom bibit (versi A ringkas, sesuai keputusan 23 Des), bukan multi-grafik yang bisa difilter. | `livelihood.html`, `livelihood.js` |
| F-PUB-14 | Community | Ada | Aksi Masyarakat paling atas, kelompok dampingan, penerima manfaat per gender, progres Desa Ramah Gajah, tanpa card artikel. Konteks kelompok warga masih TODO. | `community.html`, `community.js` |
| F-PUB-17 | FAQ | Ada | Accordion buka-tutup. | `faq.html`, `faq.js` |
| F-MAP-01 | Peta | Sebagian | Peta Wilayah Kerja di Home: bisa geser, zoom, dan memilih lensa Desa atau Kawasan hutan. **Peta Interaktif Topic belum ada** (lihat F-PUB-03). | `peta.js`, `index.html` |
| F-MAP-02 | Peta Home | Ada | Popup desa (kabupaten, nama, kecamatan, luas, sumber) dan popup kawasan hutan. | `peta.js` |
| F-MAP-03 | Peta Home | Ada | Legenda dengan pilihan area dan lensa. Kontrol layer berupa lensa yang saling menggantikan, bukan on/off bebas per layer. | `peta.js` |
| F-MAP-04 | Peta Home | Sebagian | Kalau Mapbox gagal dimuat, gambar statis tetap tampil dan halaman lain tidak terganggu. **Belum ada state loading yang terlihat dan belum ada pesan error untuk pengguna.** Gagal muat jatuh diam-diam ke gambar statis. | `peta.js`, `.peta-frame` |

## 1.2 Halaman lain

| ID | Halaman / Lokasi | Status | Temuan | File / komponen |
|---|---|---|---|---|
| F-PUB-08 | Knowledge | Ada | Daftar, pencarian, filter, urutkan (Terbaru, A–Z), preview. Public preview saja dengan form permintaan, Donor bisa download. | `knowledge.html`, `knowledge.js` |
| F-FIL-05 | Knowledge | Ada | Badge tipe file di daftar. | `knowledge.js` |
| F-FIL-06 | Knowledge | Sebagian | Perlu konfirmasi apakah counter per kategori tampil di semua filter. Dari kode ada hitungan hasil, counter per kategori belum terlihat jelas. | `knowledge.js` |
| F-PUB-09 | Gallery | Ada | Grid foto dan video, search bar, chip topik, empty state dengan reset, video YouTube (di balik consent media). | `galeri.html`, `gallery.js` |
| F-PUB-10 | E-Learning | Ada | Tombol tunggal "BUKA E-LEARNING WWF" ke tab baru, kartu foto/topik/judul/deskripsi tanpa penyelenggara dan tanpa link. | `elearning.html`, `elearning.js` |
| F-PUB-15 | News & Article | Ada | Tab Semua/Berita/Artikel, filter Topik, Label, tahun, pencarian, halaman baca. | `berita.html`, `news.js`, `baca.html` |
| F-PUB-12 | 404 | Ada | Pesan dan tombol "Kembali ke beranda". | `404.html` |
| F-ENG-01 | Volunteer | Sebagian | Ada nama, email, bidang minat. **Kabupaten masih isian bebas "Domisili"**, bukan pilihan kabupaten. | `volunteer.html` |
| F-ENG-02 | Contact Us | Ada | Nama, email, topik/subjek (radio), pesan. | `contact.html` |
| F-ENG-03 | Form | Ada | Pesan error per field (`data-msg`, `aria-invalid`), fokus ke field pertama yang salah. | `contact.js` |
| F-ENG-05 | Form | Sebagian | Ada tampilan berhasil ("Pesan terkirim"). **Belum ada tampilan gagal kirim.** | `contact.html`, `volunteer.html`, `contact.js` |
| F-ENG-06 | Form | Belum | Tidak ada honeypot, captcha, maupun pesan "terlalu sering mengirim". | `contact.js` |
| F-ENG-07 | Header | Sebagian | Tombol Donasi menuju URL resmi WWF, tapi **tidak membuka tab baru** (tanpa `target="_blank"`). | header semua halaman |

## 1.3 Fitur Donor

| ID | Halaman / Lokasi | Status | Temuan | File / komponen |
|---|---|---|---|---|
| F-AUT-01, F-DON-01 | Pop-up login | Ada | Username + password. Setelah login tetap di halaman yang sama. Admin lewat tombol SSO Microsoft. | `auth.js` |
| F-AUT-09 | Pop-up login | Ada | Langkah kode 6 digit dari Authenticator. | `auth.js` |
| F-AUT-10 | Aktivasi | Sebagian | Ada 3 langkah: kode aktivasi, buat password, QR + kode. **Belum ada state kode kedaluwarsa atau sudah dipakai.** | `auth.js` |
| F-AUT-02 | Login | Belum | Demo menerima input apa pun, jadi **tidak ada tampilan gagal login**. Pesan umum perlu ditambahkan. | `auth.js` |
| F-AUT-07 | Login | Belum | Tidak ada pesan login dibatasi sementara. | `auth.js` |
| F-DON-04 | Lupa password | Sebagian | Ada keterangan bahwa admin yang mereset dan donor menghubungi PECI lewat email. Arahnya ke "kode aktivasi baru", bukan kontak CS khusus. Perlu konfirmasi apakah email PECI sudah dianggap CS. | `auth.js` |
| F-AUT-03 | Header | Ada | Tombol Keluar mengembalikan role ke publik di halaman yang sama. | `auth.js` |
| F-AUT-04 | Sesi | Belum | Tidak ada pesan sesi berakhir. | |
| F-PUB-11 (status login) | Header | Ada | Header menampilkan username setelah login. | `auth.js` `paintHeader` |
| F-DON-02 | Topik, Knowledge, Katalog | Ada | Card donor-only terkunci dengan badge "Khusus donatur" untuk Public, dokumen sensitif disembunyikan, foto detail katalog terkunci. Ada toggle "Mode demo" Publik/Donor. | `facts.js`, `knowledge.js`, `wildlife.js`, `role.js` |
| F-DON-03 | Knowledge | Ada | Download hanya untuk Donor. | `knowledge.js` |
| F-DON-05 | Katalog Gajah | Ada | Public hanya melihat foto utama dengan pratinjau terkunci, Donor melihat foto detail. | `wildlife.js` |
| F-DON-06 | Peta | Belum | Belum ada layer khusus Donor di peta. | `peta.js` |
| F-DON-07, F-AUT-11 | Account Settings | Belum | Belum ada halaman atau panel ganti password. | |

## 1.4 Lintas halaman

| ID | Halaman / Lokasi | Status | Temuan | File / komponen |
|---|---|---|---|---|
| F-PUB-13 | Semua halaman data | Sebagian | Card topik punya state loading, empty, error, dan terkunci (`facts.js`). Gallery, News, dan Knowledge punya empty dengan reset. **Peta, katalog gajah, dan Knowledge belum punya state loading dan error yang terlihat.** | `facts.js`, `gallery.js`, `news.js` |
| F-PUB-16 | Header | Sebagian | Pilihan bahasa tersimpan antar halaman (`peci-lang`), tapi **hanya label kode bahasa yang berubah**. Konten belum diterjemahkan. | `site.js` |
| F-PUB-11 (header/footer) | Semua | Sebagian | Menu, bahasa, Donasi, dan Masuk ada di semua halaman. Footer punya kontak, mitra, dan sosmed. **Link kebijakan ke `#`** (lihat baris Halaman legal). | header/footer semua halaman |
| F-ANA-01 | Semua | Ada | Banner consent dan modal Pengaturan Cookie (analytics, media). | `cookies.js` |
| Halaman legal | Footer | Belum | "Kebijakan Privasi" dan "Syarat Penggunaan" ada di footer, tapi **link-nya `#` dan halamannya belum ada.** | footer `index.html` dan lainnya |
| F-FIL-11 | Knowledge preview, Gallery | Sebagian | Preview Public tanpa tombol download. Perlu konfirmasi apakah viewer foto dan video menyembunyikan opsi simpan (klik kanan tidak dicegah, dan ini memang tidak bisa dicegah sepenuhnya di sisi UI). | `knowledge.js`, `gallery.js` |
| Responsif (SRS 3.5) | Semua | Sebagian | Ada media query sampai sekitar 1100px dan sebagian mobile. **Keputusan proyek saat ini: desktop dulu, mobile ditunda.** Belum diuji menyeluruh di tablet dan mobile. | `base.css`, `topic.css` |

## 1.5 Sumber data (SRS 6.1, DRD, CLAUDE.md)

| Data di UI | Lokasi | Sumber seharusnya | Temuan |
|---|---|---|---|
| Populasi gajah (38 gajah, 6 kelompok) | Wildlife, card Populasi | CSV populasi resmi (BR-01) | Ditulis manual di `wildlife.js`. Tidak dihitung dari katalog, jadi BR-01 aman. Perlu diganti sumber CSV. |
| Komposisi gender dan umur | Wildlife | Otomatis dari katalog | Ditulis manual (20 betina + 14 jantan = 34). **Belum dihitung dari katalog.** Totalnya beda dari populasi 38, dan ini wajar menurut BR-01, tapi perlu label sumber "Katalog". |
| Tren populasi, kelompok, konflik | Wildlife | CSV | Data dummy di JS. Perlu label "CSV: [dataset]". |
| Status IUCN | Wildlife | Manual | Sesuai. |
| Luas lanskap 57.172 ha | Home (Capaian) dan Habitat (skala) | Angka Kunci, satu sumber (BR-10) | **Ditulis dua kali di dua file** (`index.html` dan `habitat.js`). Melanggar BR-10, harus dari satu Angka Kunci. |
| Kawasan habitat ±48.600 ha | Habitat | Angka Kunci atau GIS | **Hasil hitungan** (85% x lanskap). Perlu konfirmasi DRD. |
| Area pengelolaan 6.000 ha | Habitat, Livelihood (target) | Angka Kunci | Perlu konfirmasi apakah sama dengan target agroforestri 6.000 ha atau berbeda. |
| Tren tutupan hutan | Habitat | CSV | Dummy di JS. Satuan perlu konfirmasi DRD. |
| Kelompok warga, penerima manfaat, desa ramah gajah | Community | Sesuai DRD | Dummy. Perlu konfirmasi DRD. |
| Target vs realisasi, komoditas | Livelihood | Sesuai DRD | Dummy. Komoditas 900 ha vs realisasi 400 ha belum konsisten. Perlu konfirmasi DRD. |
| Data Petani (statrow, bibit) | Livelihood | CSV saja, tanpa identitas | Sesuai arah (agregat, tanpa nama). Masih dummy. |
| Batas desa (13 desa, 61.272,5 ha) | Peta Home | GIS: layer desa | Sesuai (GeoJSON). Total 61.272,5 ha berbeda dari lanskap 57.172 ha, perlu konfirmasi. |
| Kawasan hutan | Peta Home | GIS: layer fungsi kawasan | Sesuai (GeoJSON, SIGAP Kemenhut 2026). |
| Periode, 4 topik, 5 mitra | Home | Angka Kunci atau manual | Ditulis langsung di HTML. Perlu masuk Angka Kunci. |
| Katalog gajah, katalog pakan, teknologi | Wildlife, Habitat | CRUD/CMS | Sesuai (data JS sebagai pengganti CMS). |

---

## 1. Ringkasan

| Bagian | Ada | Sebagian | Belum | N/A UI |
|---|---|---|---|---|
| 1.1 Home, Topic, Pilar, Peta | 7 | 5 | 0 | 0 |
| 1.2 Halaman lain | 8 | 4 | 1 | 0 |
| 1.3 Fitur Donor | 7 | 2 | 5 | 0 |
| 1.4 Lintas halaman | 1 | 5 | 1 | 0 |
| **Total** | **23** | **16** | **7** | **0** |

Bagian 1.5 tidak memakai status. Isinya 4 temuan sumber data yang perlu diperbaiki, dan sisanya perlu konfirmasi DRD.

## 2. Daftar gap prioritas (paling berdampak dulu)

1. **F-PUB-03 / F-MAP-01: Peta Interaktif di Topic belum ada.** Ini satu dari dua peta wajib SRS.
2. **F-PUB-16: konten belum bilingual.** Toggle hanya mengganti label kode bahasa.
3. **Halaman legal belum ada** (link `#`). Ini wajib, apalagi situs memakai cookie consent.
4. **F-PUB-02: section Dokumentasi (preview Gallery) di Home belum ada.**
5. **F-AUT-02, F-AUT-07, F-AUT-04: state gagal login, login dibatasi, dan sesi berakhir belum ada.**
6. **F-DON-07 / F-AUT-11: Account Settings (ganti password) belum ada.**
7. **F-ENG-06: anti-spam belum ada. F-ENG-05: state gagal kirim belum ada.**
8. **BR-10: luas lanskap ditulis dua kali** (Home dan Habitat). Harus dari satu Angka Kunci.
9. **F-PUB-06: filter zona dan kepemilikan di Data Petani belum ada.** Perlu keputusan, karena versi A (ringkas) dipilih 23 Des.
10. **F-AUT-10: state kode aktivasi kedaluwarsa atau sudah dipakai belum ada.**
11. **F-DON-06: layer peta khusus Donor belum ada.**
12. **F-MAP-04 dan F-PUB-13: state loading dan error untuk peta, katalog, dan Knowledge belum terlihat.**
13. **F-ENG-01: kabupaten di Volunteer masih isian bebas.**
14. **F-ENG-07: Donasi belum membuka tab baru.**
15. **F-FIL-06, F-FIL-11, F-DON-04: perlu konfirmasi detail.**
16. **Responsif tablet dan mobile:** ditunda sesuai keputusan desktop dulu.

## 3. Temuan di luar SRS

- **Tombol "Mode demo" Publik/Donor** mengambang di halaman topik. Perlu dihapus sebelum rilis, dan sudah ditandai "hapus sebelum rilis" di UI.
- **Judul aktif otomatis dan slot judul di card data.** Belum ada di SRS. Perlu ditambahkan ke DRD/SRS sebagai perilaku CMS (kolom `title`, `focus`, `wholeWord`).
- **Motion grafik**, termasuk animasi status IUCN. Tidak ada di SRS, sifatnya peningkatan UX. Sudah menghormati pengaturan "kurangi gerakan".
- **Form permintaan dokumen untuk Public di preview Knowledge.** Tidak ada di SRS. Perlu diputuskan: ditambahkan ke SRS, atau dihapus kalau data form tidak boleh disimpan (CLAUDE.md: form tidak disimpan, dikirim lewat email).
- **Lensa "Kawasan hutan" di peta Home** memakai data GIS SIGAP. Sesuai F-MAP, tapi layer spesifik ini perlu dicatat di DRD.
- **Card "Kabar dari lapangan"** di Overview Wildlife, Habitat, dan Livelihood sesuai SRS. Tambahan **section "Dukung" (t-next)** dengan ajakan donasi di setiap topik tidak tercantum di SRS.
- **Pemisahan tab Overview dan Katalog Gajah / Aksi Konservasi** di Wildlife, serta tab Data Petani di Livelihood, adalah struktur UI yang belum dijelaskan di SRS.

---

## Pembaruan 23 Des 2026: perbaikan kecil

| ID | Status baru | Yang dikerjakan |
|---|---|---|
| F-ENG-07 | Ada | Semua tombol dan link Donasi (35) membuka tab baru (`target="_blank" rel="noopener"`). |
| F-ENG-01 | Ada | Volunteer: "Domisili" (isian bebas) diganti pilihan **Kabupaten** (Bener Meriah, Aceh Tengah, Bireuen, kabupaten lain di Aceh, di luar Aceh). |
| F-ENG-05 | Ada | Tombol jadi "MENGIRIM..." saat proses. Panel terima kasih hanya muncul setelah berhasil. Pesan gagal kirim muncul tanpa menghapus isian. |
| F-ENG-06 | Ada | Honeypot tersembunyi (bot yang mengisinya "berhasil" tapi tidak ada yang dikirim) dan pesan "Terlalu banyak kiriman dalam waktu singkat". Demo lewat `#demo-gagal` / `#demo-batas`. |
