# Brief 3.3: Berita & Artikel

Ikuti CLAUDE.md. Kerjakan item ini saja. Bangun di dalam shell brief 3.1 (`admin/`), menggantikan placeholder Berita & Artikel.
Modul ini menjadi **acuan pola List → Form → Preview → Publish** untuk modul konten lain (Gallery, Knowledge, FAQ, E-Learning, halaman website). Komponen dibuat supaya bisa dipakai ulang.

## Tujuan
Admin Konten menulis, menyunting, mempratinjau, dan mempublikasi berita atau artikel bilingual **tanpa developer**, dan selalu tahu status, akses, serta dampak aksinya.

## Model konten (mengikuti website publik, `assets/js/news-data.js`)
| Field | Keterangan |
|---|---|
| Jenis | Berita (tanggal penting) / Artikel (tahan lama) |
| Kategori | Tepat satu. Default 4 topik: Wildlife, Habitat, Community, Livelihood. Admin bisa menambah kategori |
| Label | Opsional, dari daftar label milik kategori terpilih. Admin bisa mengelola label per kategori |
| Tanggal | Tanggal terbit |
| Foto sampul | Upload + teks alt (wajib) + kredit foto |
| Judul, ringkasan, isi | **Bilingual ID / EN** |
| Slug | Dibuat otomatis dari judul ID, bisa diedit |
| Status publikasi | Draft, Published, Archived |
| Akses | Selalu **Public** (diputuskan 23 Des 2026). Tetap ditampilkan di list dan panel status, tidak bisa diubah |

## Yang dibuat
1. **List**: judul + deskripsi 1 kalimat + primary action "Tulis berita". Filter inline: search, jenis, status, kategori. Kolom: thumbnail 40px, judul (+ jenis), kategori (tag), status, akses (Public), diubah (siapa, kapan). Klik baris = buka form. Aksi lain di menu "..." (Preview, Duplikat, Archive / Restore, Hapus).
2. **Form**: konten kiri, **panel status kanan** (sticky 320px): status, akses, metadata (jenis, kategori, label, tanggal, slug), terakhir diubah, tombol Simpan draft, Preview, Publish. Publish satu-satunya tombol solid.
3. **Bilingual**: tab Indonesia / English; tab menandai field kosong ("2 field kosong"); Publish dicegah bila EN belum lengkap, dengan pesan field mana; tombol "Bandingkan" (side by side, read-only).
4. **Preview**: tampilan halaman baca website + banner "Preview, belum tayang" + toggle bahasa. Tanpa toggle Public/Donor karena berita selalu Public.
5. **Aksi berisiko**: modal yang menyebut judul, dampak (misal "Berita ini hilang dari halaman News & Article"), tawarkan Archive sebelum Hapus, tombol berlabel spesifik ("Hapus '[judul]'").
6. **Perubahan belum disimpan**: peringatan saat meninggalkan form.
7. **Kelola kategori & label**: dibuka dari halaman list (bukan menu sidebar baru), di side panel. Tambah, ubah nama (ID/EN), dan urutkan kategori; tambah/ubah/hapus label per kategori. Hapus kategori atau label yang masih dipakai: modal menyebut jumlah berita terdampak dan menawarkan pindah ke kategori/label lain.
8. **Editor isi**: paragraf, subjudul, kutipan, gambar dalam isi (dengan alt dan kredit), tautan.

## Aturan
- Label hanya dari kategori terpilih; ganti kategori mengosongkan label (beri tahu).
- Tidak ada penjadwalan terbit: Publish langsung menerbitkan (diputuskan 23 Des 2026).
- Published yang diedit: tampilkan bahwa perubahan baru tayang setelah Publish ulang (bukan banner "langsung tampil").
- Contoh isi: dari berita yang sudah ada di `news-data.js`, label "Contoh" di demo. Nama orang "Akun demo", waktu ditandai contoh.

## State
- List: loading (skeleton baris), empty ("Belum ada berita" + "Tulis berita"), filter kosong (reset filter), error muat.
- Form: validasi per field, EN belum lengkap, gagal simpan (data yang diketik tidak hilang), upload foto gagal / terlalu besar.
- Success: toast dengan kata kerja sama ("Draft disimpan", "Berita dipublikasi", "Berita diarsipkan").
- No permission: Admin Data membuka URL modul ini → Akses ditolak (sudah ada dari 3.1).
- Teks panjang: judul panjang di list dan panel.

## Sudah diputuskan (23 Des 2026)
- Berita & Artikel untuk semua pengunjung; tidak ada Donor-only atau Internal.
- Editor isi: paragraf, subjudul, kutipan, gambar dalam isi, tautan.
- Kategori bisa ditambah (default 4 topik) dan label dikelola per kategori.
- Tidak ada penjadwalan terbit.

- **Kategori & label dipakai bersama dengan Gallery** (diputuskan setelah 3.4): satu daftar, side panel yang sama dari kedua modul (`admin/taxonomy.js`).

## Perlu konfirmasi
1. **Warna kategori baru**: 4 topik punya warna resmi; kategori tambahan memakai warna netral atau dipilih dari palet tertentu.
2. **Hubungan kategori dengan halaman Topik**: kategori baru hanya untuk filter News & Article, bukan membuat halaman Topik baru (asumsi, perlu dicek).
3. **ID SRS** yang dipenuhi modul ini.

## Langkah
1. Beri 2-3 opsi layout untuk **List** dan **Form** (wireframe visual ringan). Rekomendasi + alasan. **Tunggu pilihan.**
2. Build opsi terpilih.

## Kriteria selesai
- Alur lengkap: tulis draft → isi ID + EN → preview → publish → muncul status Published di list → archive → restore.
- Publish tertahan bila EN belum lengkap, dan admin tahu field mana.
- Semua state di atas bisa dipicu di demo.
- Komponen list, panel status, tab bahasa, dan modal bisa dipakai modul lain.
- Tidak ada pelanggaran daftar "Dilarang" di CLAUDE.md.

## Laporan
Daftar file yang diubah/dibuat, state yang tersedia, komponen yang bisa dipakai ulang, dan ID SRS yang terpenuhi. Tanpa screenshot.
