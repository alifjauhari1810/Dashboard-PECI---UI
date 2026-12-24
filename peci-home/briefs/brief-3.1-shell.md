# Brief 3.1: Shell Admin Dashboard

Ikuti CLAUDE.md. Kerjakan item ini saja.

## Tujuan
Membangun kerangka dashboard yang dipakai semua modul: login, sidebar, topbar, dan halaman akses ditolak. Modul di dalamnya cukup halaman kosong dengan empty state.

## Yang dibuat
1. **Login Admin**: tombol "Masuk dengan Microsoft" (SSO), keterangan singkat MFA, logo WWF + "PECI Admin". State: loading setelah klik, gagal login (pesan umum), akun tidak terdaftar di allowlist.
2. **Sidebar** sesuai navigasi di CLAUDE.md: grup berlabel, item aktif, collapse 248 → 72px dengan tooltip, item tanpa izin tidak dirender (grup kosong ikut hilang). Logout di bawah.
3. **Topbar**: breadcrumb, tombol "Lihat website" (tab baru), avatar + nama + role, menu akun.
4. **Halaman placeholder** untuk setiap item navigasi: H1 + deskripsi satu kalimat + empty state yang jujur ("Modul ini sedang disiapkan").
5. **Halaman akses ditolak** (dibuka lewat URL tanpa izin) + nama/kontak Super Admin.
6. **Halaman 404 admin** dengan link ke Ringkasan.
7. **Simulasi role** untuk demo: Super Admin (semua menu), Admin Konten (Halaman Website + Publikasi), Admin Data (Data & Peta). Letakkan di menu akun, beri label "Demo".

## Langkah
1. Beri 2-3 opsi layout shell (ASCII): perbedaan pada struktur sidebar/topbar, bukan warna. Rekomendasi + alasan. **Tunggu pilihan.**
2. Build opsi terpilih.

## Kriteria selesai
- Semua item navigasi bisa diklik dan membuka placeholder yang benar.
- Ganti role demo langsung mengubah menu.
- Collapse sidebar tetap menunjukkan item aktif.
- Keyboard: semua item bisa difokus, focus ring hijau terlihat.
- Tidak ada pelanggaran daftar "Dilarang" di CLAUDE.md (terutama kuning, sidebar hitam, stat card).

## Acuan SRS
F-ADM-01, F-ADM-02, F-AUT-01, F-AUT-02, F-AUT-03, F-AUT-08, F-RBAC-03, SRS 4.2-4.3.

## Laporan
Daftar file yang dibuat, screenshot tiap state, dan ID SRS yang terpenuhi.
