# Brief 3.4: Gallery

Ikuti CLAUDE.md (termasuk "Gaya content area"). Kerjakan item ini saja. Bangun di dalam shell `admin/`, menggantikan placeholder Gallery.
Pakai ulang komponen dari 3.3: list dalam satu panel, tab status, filter chip, panel status dengan baris properti, tab bahasa, modal, side panel, menu "...".

## Tujuan
Admin Konten mengunggah foto dan menempelkan video YouTube ke dalam **album**, mengatur urutan dan keterangan, lalu mempublikasi album ke halaman Galeri **tanpa developer**.

## Model konten (mengikuti website publik, `assets/js/gallery-data.js`)
| Field | Keterangan |
|---|---|
| Album | Judul, deskripsi singkat, kategori (default 4 topik, bisa ditambah), tanggal |
| Sampul | Opsional. Bila kosong, item pertama menjadi sampul |
| Item foto | Upload (CMS menyimpan file), keterangan, kredit (opsional), titik fokus crop (opsional) |
| Item video | **URL YouTube** (bukan upload video, CLAUDE.md), keterangan. Thumbnail diambil dari YouTube |
| Isi album | 1 sampai banyak item, foto dan video boleh campur, urutan bisa diatur |
| Status publikasi | Draft, Published, Archived |

## Yang dibuat
1. **List album**: kolom sampul, judul (+ jumlah foto/video), topik (titik warna), status, diubah. Filter: cari, topik, jenis isi (ada video / foto saja). Primary action "Buat album".
2. **Form album**: info album kiri, lalu **pengelola isi album** (grid thumbnail: upload banyak foto sekaligus, tambah video lewat URL YouTube, seret untuk urutkan, jadikan sampul, hapus). Panel status kanan seperti 3.3.
3. **Detail item** (foto atau video) di **side panel**: pratinjau, keterangan, kredit, titik fokus crop.
4. **Preview**: tampilan album seperti di halaman Galeri + banner "Preview, belum tayang".
5. **Aksi berisiko**: hapus item dari album (sekali klik + toast Urungkan), arsipkan/hapus album (modal dengan jumlah item).

## Aturan
- URL YouTube divalidasi (youtube.com/watch, youtu.be, shorts). URL salah: pesan di field, bukan detail teknis.
- Upload foto: tipe JPG/PNG/WebP, batas **3 MB per foto**. Upload banyak foto menampilkan progres per foto; satu gagal tidak menggagalkan yang lain.
- Publish dicegah bila album kosong atau ada foto tanpa keterangan (keterangan dipakai sebagai alt).
- Contoh isi: album dari `gallery-data.js`, label "Contoh".

## State
- List: skeleton, belum ada album, filter kosong, gagal dimuat.
- Form: album kosong ("Unggah foto atau tempel tautan YouTube"), upload berjalan/gagal per foto, URL YouTube salah, gagal simpan, teks panjang.
- Success toast, no permission (Admin Data → Akses ditolak).

## Sudah diputuskan (23 Des 2026)
- **Bilingual**: judul, deskripsi, dan keterangan item punya versi ID / EN. Publish dicegah bila EN belum lengkap (pola 3.3).
- **Akses**: semua album Public (tidak ada kolom Akses). Bedanya di unduhan: pengunjung publik **tanpa tombol download**, Donor yang login **bisa download** foto. Ditampilkan sebagai satu baris di panel status.
- **Kategori & label bersama** dengan Berita & Artikel: satu daftar (default 4 topik + labelnya), dibuka dari tombol tag di list Berita maupun Gallery. Album juga bisa diberi label opsional. Hapus kategori/label menyebut dampak di kedua modul.
- **Home**: section Dokumentasi di Home mengambil album dari sini (opsi "Tampilkan di Home" di panel status).
- **Batas foto**: 3 MB per foto (JPG, PNG, WebP).

## Perlu konfirmasi
1. Download Donor berlaku untuk **semua album**, atau bisa dimatikan per album? (Asumsi: semua album, tanpa pengaturan.)
2. Berapa album maksimal di section Dokumentasi Home, dan urutannya (terbaru atau dipilih manual)?
3. Video YouTube: Donor juga tidak bisa download (hanya foto). Asumsi ini benar?
4. ID SRS.

## Langkah
2. Beri 2-3 opsi layout untuk List dan Form album. Rekomendasi + alasan. **Tunggu pilihan.**
3. Build opsi terpilih.

## Kriteria selesai
- Alur: buat album → unggah beberapa foto + 1 video YouTube → urutkan → pilih sampul → isi keterangan → preview → publish → arsipkan → pulihkan.
- Semua state bisa dipicu di demo. Tidak melanggar daftar "Dilarang".

## Laporan
File yang diubah/dibuat, state, komponen yang dipakai ulang, ID SRS. Tanpa screenshot.
