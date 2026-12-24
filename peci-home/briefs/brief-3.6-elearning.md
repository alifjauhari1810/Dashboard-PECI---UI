# Brief 3.6: E-Learning

Ikuti CLAUDE.md (termasuk "Gaya content area"). Kerjakan item ini saja. Bangun di dalam shell `admin/`, menggantikan placeholder E-Learning.
Pakai ulang komponen 3.3 sampai 3.5: list satu panel, tab status, chip filter, panel status baris properti, tab bahasa, modal, side panel, kategori bersama (`taxonomy.js`), pola Pengaturan (daftar lalu detail).

## Tujuan
Admin Konten mengelola **kartu rekomendasi course** di halaman E-Learning dan **satu tautan ke LMS WWF**, tanpa developer. Course sendiri hidup di LMS (learning.wwf.id); website hanya merekomendasikan.

## Model konten (mengikuti website publik, `assets/js/courses-data.js`, DR-008)
| Field | Keterangan |
|---|---|
| Foto | Satu foto per kartu, titik fokus (seperti item Gallery) |
| Topik | Kategori dari daftar bersama |
| Judul, deskripsi | Teks kartu. Deskripsi satu kalimat |
| Status publikasi | Draft, Published, Archived |

**Tidak ada**: penyelenggara, tautan per kartu (CLAUDE.md: kartu tanpa link). Satu-satunya pintu masuk adalah tombol hero "Buka E-Learning WWF" dengan **URL hero ke LMS** yang bisa diatur.
Semua kartu Public, jadi **tanpa kolom akses**; cukup satu kalimat di panel status.

## Yang dibuat
1. **List**: thumbnail, judul (+ deskripsi singkat), topik, status, diubah. Filter: cari, topik. **Urutan kartu** di website bisa diatur (kartu tampil berurutan, bukan berdasarkan tanggal).
2. **Form**: foto (unggah, ganti, titik fokus), judul dan deskripsi; panel status kanan.
3. **Pengaturan halaman** (ikon pengaturan di toolbar, pola P1): URL LMS untuk tombol hero, divalidasi (harus https), dengan tombol "Buka untuk cek".
4. **Preview**: kartu seperti di website + banner "Preview, belum tayang" + toggle bahasa.

## Aturan
- Foto JPG, PNG, WebP, maks. 3 MB (sama dengan Gallery).
- Publish dicegah bila foto, judul, deskripsi, atau topik kosong.
- Contoh isi: 4 course dari `courses-data.js`, label "Contoh".

## State
- List: skeleton, belum ada course, filter kosong, gagal dimuat.
- Form: belum ada foto, unggah gagal/terlalu besar/format salah, gagal simpan, teks panjang.
- Hero: URL kosong atau bukan https ditolak, teks ID/EN belum lengkap ditolak.
- Success toast, no permission (Admin Data: Akses ditolak).

## Sudah diputuskan (23 Des 2026)
- **Bilingual**: judul dan deskripsi kartu ID / EN; Publish dicegah bila EN kosong.
- **Urutan manual** (seret), urutan list = urutan di website.
- **Maks. 20 kartu Published**; Publish kartu ke-21 dicegah dengan pesan.
- **URL LMS wajib diisi**; tidak bisa disimpan kosong.
- **Teks hero halaman** (judul + paragraf pembuka, ID / EN) bisa diubah di sini.

- **Layout E1**: panel "Halaman E-Learning" (hero + URL LMS) di atas list kartu yang bisa diurutkan; kartu dan hero disunting di side panel. Teks hero langsung tayang saat disimpan (dikonfirmasi 23 Des 2026, tanpa draft).

## Perlu konfirmasi
1. ID SRS.

## Langkah
2. Beri 2-3 opsi layout. Rekomendasi + alasan. **Tunggu pilihan.**
3. Build opsi terpilih.

## Kriteria selesai
- Alur: tambah course → unggah foto → isi teks → preview → publish → ubah urutan → arsipkan → pulihkan; ubah URL LMS dengan validasi.
- Semua state bisa dipicu di demo. Tidak melanggar daftar "Dilarang".

## Laporan
File yang diubah/dibuat, state, komponen yang dipakai ulang, ID SRS. Tanpa screenshot.
