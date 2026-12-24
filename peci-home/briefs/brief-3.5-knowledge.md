# Brief 3.5: Knowledge

Ikuti CLAUDE.md (termasuk "Gaya content area"). Kerjakan item ini saja. Bangun di dalam shell `admin/`, menggantikan placeholder Knowledge.
Pakai ulang komponen 3.3 dan 3.4: list satu panel, tab status, chip filter, panel status baris properti, tab bahasa, modal, side panel, kategori & label bersama (`taxonomy.js`).

## Tujuan
Admin Konten mengunggah dokumen (laporan, riset populer, versi PDF artikel) beserta metadata, menentukan **siapa yang boleh melihat dan mengunduh**, lalu mempublikasi ke halaman Knowledge & Download Center **tanpa developer**. Tidak ada dokumen sensitif yang salah tayang ke publik.

## Model konten (mengikuti website publik, `assets/js/docs-data.js` dan `knowledge.js`)
| Field | Keterangan |
|---|---|
| File | Upload PDF, DOCX, atau ZIP. ZIP menampilkan daftar isi file, bukan jumlah halaman |
| Judul, ringkasan | **Bilingual ID / EN**. Teks yang tampil di kartu dan pratinjau |
| Penulis | Nama tim (misal Tim Monitoring) |
| Jenis | Default Laporan, Riset Populer, Artikel (versi PDF artikel; cerita blog tetap di Berita & Artikel). Bisa ditambah admin |
| Kategori | Topik dari daftar bersama (Wildlife, Habitat, Community, Livelihood, dan tambahan) |
| Tanggal | Tanggal dokumen |
| Akses | **Public**: terlihat, bisa dipratinjau, **tidak bisa diunduh**, ada formulir "Ajukan permintaan". **Donor-only (sensitif)**: hanya Donor yang login melihat dokumennya; publik tidak tahu dokumen itu ada. Donor bisa mengunduh semua |
| Status publikasi | Draft, Published, Archived |

Karena akses **berbeda per dokumen**, list menampilkan **kolom Akses** (CLAUDE.md: kolom akses hanya bila akses bisa berbeda per item).

## Yang dibuat
1. **List**: kolom ikon format, judul (+ jenis, ukuran, tanggal), kategori, akses, status, diubah. Filter: cari, kategori, jenis, akses. Primary action "Unggah dokumen".
2. **Form**: area file (unggah, ganti file, info format/ukuran/halaman, isi ZIP), metadata kiri; panel status kanan dengan **Akses** sebagai pilihan yang jelas dampaknya (siapa melihat, siapa mengunduh).
3. **Preview**: kartu dan pratinjau seperti di website + banner "Preview, belum tayang" + toggle **Public / Donor** (Donor-only tidak tampil sama sekali saat Public).
4. **Aksi berisiko**: mengubah dokumen Published dari Donor-only ke Public meminta konfirmasi yang menyebut dampaknya ("Dokumen ini akan terlihat oleh semua pengunjung"). Ganti file pada dokumen Published menjelaskan bahwa file lama tetap tayang sampai Publish ulang.

## Aturan
- Format PDF, DOCX, ZIP. Batas **50 MB**.
- Publish dicegah bila file belum ada, judul/ringkasan kosong, atau kategori/jenis belum dipilih.
- Formulir permintaan dokumen **tidak disimpan di dashboard** (pola Volunteer/Contact: dikirim lewat email ke WWF). Dashboard tidak punya inbox permintaan.
- Contoh isi: dokumen dari `docs-data.js`, label "Contoh".

## State
- List: skeleton, belum ada dokumen, filter kosong, gagal dimuat.
- Form: belum ada file, unggah berjalan/gagal/terlalu besar/format salah, gagal simpan, teks panjang.
- Success toast, no permission (Admin Data → Akses ditolak).

## Sudah diputuskan (23 Des 2026)
- **Bilingual**: judul dan ringkasan ID / EN, Publish dicegah bila EN kosong. **File cukup satu** (tidak per bahasa).
- **Jenis dokumen bisa ditambah** admin (default Laporan, Riset Populer, Artikel).
- **Akses hanya dua**: Public dan Donor-only. Tidak ada Internal.
- **Email penerima formulir permintaan bisa diatur** dari dashboard.
- **Batas file 50 MB** (PDF, DOCX, ZIP).

- **Layout F1 + P1**: file di atas form, akses sebagai dua pilihan di panel status; pengaturan (jenis dokumen, email penerima) dari ikon di toolbar list.
- Kategori memakai daftar bersama (`taxonomy.js`). Dokumen tidak memakai label (model website hanya topik + jenis).

## Perlu konfirmasi
1. Email penerima: satu alamat atau boleh beberapa? (Asumsi: satu atau lebih, dipisah koma.)
2. Siapa yang boleh mengubah email penerima: Admin Konten atau hanya Super Admin? (Asumsi: Admin Konten.)
3. Apakah dokumen perlu label seperti Berita dan Gallery?
4. ID SRS.

## Langkah
2. Beri 2-3 opsi layout untuk List dan Form. Rekomendasi + alasan. **Tunggu pilihan.**
3. Build opsi terpilih.

## Kriteria selesai
- Alur: unggah dokumen → isi metadata → pilih akses → preview sebagai Public dan Donor → publish → ubah akses dengan konfirmasi → arsipkan → pulihkan.
- Dokumen Donor-only tidak pernah terlihat di preview Public.
- Semua state bisa dipicu di demo. Tidak melanggar daftar "Dilarang".

## Laporan
File yang diubah/dibuat, state, komponen yang dipakai ulang, ID SRS. Tanpa screenshot.
