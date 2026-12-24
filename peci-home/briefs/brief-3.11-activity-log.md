# Brief 3.11: Activity Log

## Tujuan
Super Admin bisa menjawab "siapa mengubah apa, kapan" untuk mempertanggungjawabkan angka dan konten (objective 3), dan melacak kesalahan agar bisa dipulihkan.

## Menurut DRD (DS-OPS-005, F-AUD-01/02)
- Dibuat otomatis oleh sistem, **hanya bisa dibaca** (tidak bisa diedit atau dihapus dari UI, DG-036).
- Field: actor (pengguna atau "system"), action (Create, Update, Delete, Publish, Login, Export), target (entitas:id), timestamp, result (Berhasil/Gagal).
- Tanpa data rahasia (password, isi pesan, payload sensitif).
- Retensi usulan 1-2 tahun (perlu konfirmasi WWF/ICT, OD-14/19).
- Akses: Internal, Super Admin (brief 3.9).

## Pertanyaan
1. Perlu melihat **detail perubahan** (nilai lama → baru, misal "Status: Draft → Published", "Angka populasi: 52 → 54"), atau cukup "Mengubah Berita X"? DRD belum punya field ini.
2. Perlu **ekspor CSV** log (misal untuk audit donor)? Ekspor itu sendiri tercatat sebagai aksi Export.
3. Login gagal ikut ditampilkan (berguna untuk keamanan), atau hanya login berhasil?
4. Aksi lain yang perlu dicatat di luar enum DRD: Archive, Restore, ganti role, nonaktifkan akun, impor CSV/GIS?

## Sudah diputuskan (23 Des 2026)
6. Tampilkan detail nilai lama → baru (perlu field baru di DRD, misal `changes`).
7. Ekspor CSV boleh (log yang sedang difilter); ekspor tercatat sebagai aksi Export.

Layout: L1 (tabel per hari, baris bisa dibuka untuk detail lama → baru).
8. Login gagal ditampilkan.
9. Dicatat juga: Arsipkan, Pulihkan, ganti role, nonaktifkan akun, impor CSV/GIS.

## Build (23 Des 2026)
`admin/log.js` (`PECI_LOG.add`): tabel per hari, filter Pengguna / Aksi / Modul / Periode + cari, baris dibuka untuk tabel Sebelum/Sesudah, login gagal merah, "Tampilkan 40 lagi", Unduh CSV (UTF-8, terfilter, tercatat sebagai Export). Sudah tercatat otomatis: login berhasil/gagal, Pengguna, Role & Permission, Navigasi. Belum: Berita, Gallery, Knowledge, E-Learning, hero (perlu dipasang `PECI_LOG.add` di tiap aksi).
