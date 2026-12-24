# Brief 3.14: Halaman Topik (Wildlife, Habitat, Community, Livelihood)

Layout A (sama dengan Home), `admin/topik.js`, route `#/topik/<topik>`.

- Kiri: urutan section per tab (Hero, Kabar dari lapangan, lalu section per tab). Titik oranye = perlu dilengkapi, gembok = isi dari modul lain.
- Tengah: halaman topik asli di iframe, semua tab ditampilkan berurutan dengan label "Tab ...". Grafik langsung tampil tanpa animasi. Klik section, kartu, atau teks untuk membuka field-nya; field yang difokus disorot di preview.
- Kanan: panel dengan toggle Indonesia/English (+ jumlah kosong) dan footer "Simpan dan tayangkan" (langsung tayang).

Yang bisa diedit:
- Hero: subjudul, narasi, 1-3 foto (ganti, tambah, lepas, naikkan urutan, teks alt ID/EN, titik fokus). Judul = nama topik, tetap.
- Kabar dari lapangan: judul, teks, foto. Tombol selalu ke Berita & Artikel topik itu.
- Tiap section: judul pertanyaan; tiap kartu: kalimat konteks. Tidak ada pengaturan akses atau lebar kartu (semua isi Topik Public; layout kartu tetap).
- Isi naratif: 3 butir strategi konflik (Wildlife), 6 kartu habitat inti (Habitat).
- Kotak ajakan (t-next) di semua topik: judul, teks, label tombol. `{jumlah}` diganti otomatis dengan jumlah gajah di Katalog Gajah. Tujuan tombol tetap.

Tidak diedit di sini (baris terkunci + tautan): angka dan grafik (Angka Kunci, Dataset Statistik, Katalog Gajah, Data Petani), Teknologi Konservasi, Katalog Pakan, Katalog Gajah (section), Aksi masyarakat (Berita & Artikel). Pemetaan sumber tetap (hardcode), sesuai keputusan 23 Des 2026.

State: loading, gagal dimuat, gagal simpan (demo), validasi ID/EN dan batas karakter, guard tinggalkan tanpa simpan, role tanpa izin Publish (hanya lihat: semua field terkunci, footer menjelaskan alasannya).

Aturan izin: halaman yang langsung tayang (Home, Topik, Contact Us) tidak punya draft, jadi level "Edit draft" hanya bisa melihat.

Perlu konfirmasi:
- Teks English belum ada di website. Editor mengisi terjemahan awal (draf dari Claude) untuk semua teks yang bisa diedit; perlu ditinjau tim sebelum dipakai.
- Kalimat judul otomatis kartu (formula dari data) dan label kartu tidak diedit; versi EN-nya mengikuti website.
- (Diputuskan 23 Des 2026) Hero Topik tetap diedit di panel editor Topik (1-3 foto), tidak memakai `hero-editor.js` (template H1).

Pembaruan 23 Des 2026:
- Baris sumber tiap kartu menyebut nama item persis seperti di modul sumber, dan "Buka angka ini" membuka item itu langsung (misalnya `#/dataset/gender`, `#/angka-kunci/com`). Semua angka Topik sudah ada di Angka Kunci, Dataset Statistik, Katalog Gajah, atau Data Petani.
- Status IUCN: kategori tetap dari IUCN Red List (tidak diedit). Link "Lihat penilaian di situs IUCN" bisa diganti di kartu Status IUCN (wajib https://, sama untuk ID dan EN).
- Email kontak satu sumber: diubah hanya di Contact Us; footer (Navigasi) dan FAQ membacanya dari sana.
