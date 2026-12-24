# Brief 3.7d Katalog Gajah (layout G1)

Route `#/katalog-gajah`, file `admin/katalog.js`. DRD DS-WLD-002 (CRUD manual) + DS-WLD-003 (foto detail Donor-only). KPI-WLD-003/004, BR-01, BR-02.

## Dibangun
- Daftar: ringkasan tayang per jenis kelamin + catatan "Bukan populasi resmi" (BR-01), tab status, filter, tabel, menu baris.
- Side panel: foto profil, status + Publish/Simpan draft, kode otomatis, nama, jenis kelamin, estimasi usia + tanggal acuan (usia sekarang & kelompok dihitung), deskripsi ID/EN, foto detail (bagian tubuh, keterangan ID/EN, urutan).
- Atur kelompok usia (usia awal per kelompok, dampak ditampilkan, dicatat di log).
- Arsip/pulihkan/hapus dengan modal dampak; Activity Log.

## Perlu konfirmasi
- Batas kelompok usia resmi (DD-002). Nilai awal dari website: Anak 0-2, Remaja 3-7, Pradewasa 8-15, Dewasa 16+.
- Daftar bagian tubuh (DD-012), nantinya di Master Data.
- **Impor awal (tidak dibangun)**: DRD menetapkan katalog CRUD manual, tanpa CSV. Bila ada data katalog lama (Excel) untuk migrasi, usulannya: CSV data (elephant_code, name, sex, estimated_age_years, age_reference_date, description_id, description_en) + unggah foto massal/ZIP dicocokkan lewat nama file (`PECI-ELP-001.jpg` profil, `PECI-ELP-001_telinga_kanan_1.jpg` detail), validasi per individu, semua masuk sebagai Draft. Tanyakan ke pemilik DRD/ICT apakah data lama ada.
- Tampilan read-only (tanpa izin Edit) belum dicek visual.
