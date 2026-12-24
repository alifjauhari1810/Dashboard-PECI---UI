# Brief 3.8: Pengguna (Akses & Sistem)

Ikuti CLAUDE.md. Kerjakan item ini saja. Bangun di dalam shell `admin/`, menggantikan placeholder Pengguna. Hanya **Super Admin** yang melihat grup Akses & Sistem (sudah begitu di shell).
Urutan grup ini: **3.8 Pengguna**, lalu Role & Permission, Activity Log, Navigasi.

## Tujuan
Super Admin mengatur **siapa yang boleh masuk** dan **sebagai apa**, tanpa developer. Tidak ada akses yang tertinggal (staf keluar, donor selesai kontrak), dan setiap perubahan akses tercatat.

## Dua jenis akun (mengikuti cara login di website, `assets/js/auth.js`)
| | Admin (tim PECI) | Donor |
|---|---|---|
| Masuk | **SSO Microsoft** saja (MFA oleh Microsoft) | Username + password + kode Microsoft Authenticator (MFA) |
| Dibuat oleh | Super Admin menambah email Microsoft WWF + role | Super Admin membuat akun, sistem memberi **kode aktivasi** |
| Password | Tidak ada di PECI | Dibuat sendiri oleh donor saat aktivasi; admin tidak pernah tahu |
| Lupa password | Lewat Microsoft | Hanya admin yang bisa **reset** (donor mengirim email ke PECI) |
| Role | Super Admin, Admin Konten, Admin Data | Donor |

## Yang dibuat (usulan, layout menyusul)
1. **List pengguna**: tab Admin / Donor (atau filter jenis), nama, email/username, role, status (Aktif, Menunggu aktivasi, Dinonaktifkan), login terakhir, diubah. Primary action "Tambah pengguna".
2. **Tambah admin**: email Microsoft WWF + role. Penjelasan dampak role (menu apa yang terlihat).
3. **Tambah donor**: nama, lembaga, username, email kontak, masa akses (opsional). Hasilnya **kode aktivasi** sekali tampil + cara memberikannya ke donor.
4. **Detail / edit** (side panel): ubah role, nonaktifkan / aktifkan lagi, reset password donor (kode aktivasi baru), riwayat singkat dari Activity Log.
5. **Aksi berisiko**: nonaktifkan dulu, hapus belakangan; tidak bisa menonaktifkan diri sendiri atau Super Admin terakhir; modal menyebut nama dan dampaknya ("[Nama] tidak bisa masuk lagi; konten yang ia buat tetap ada").

## State
Skeleton, belum ada donor, filter kosong, gagal dimuat, email bukan domain WWF, username sudah dipakai, kode aktivasi kedaluwarsa, gagal simpan, no permission (selain Super Admin: Akses ditolak).

## Sudah diputuskan (23 Des 2026)
- Email admin **hanya `@wwf.id`**.
- **Satu orang satu role**.
- Kode aktivasi donor: contoh **berlaku 30 menit** (angka final perlu konfirmasi).
- **Hapus akun ada**, setelah dinonaktifkan (Archive sebelum Delete).

## Menurut DRD (PECI-DRD-001 v1.0 draft)
- **Admin, DS-OPS-001**: name, wwf_email, verified_identity (Microsoft), role, status **Active / Disabled**.
- **Donor, DS-OPS-002**: name, username (unik), organization (opsional), role donor, status **Pending Activation / Active / Disabled**. **Tidak ada** email kontak dan tanggal berakhir.
- **Role, DS-OPS-003**: role_name unik, description, feature_permissions. Role bisa ditambah Super Admin (contoh DRD: "GIS Admin"), jadi pilihan role di Pengguna diambil dari Role & Permission.
- **DG-028**: menonaktifkan akun langsung memutus sesi yang sedang berjalan.
- **DG-035**: akun aktif **ditinjau tiap triwulan**; tidak boleh ada kenaikan hak akses diam-diam.
- **DS-OPS-005**: Activity Log mencatat Create/Update/Delete/Publish/Login/Export, tanpa data rahasia.

Akibatnya untuk desain:
- Form donor hanya nama, username, organisasi. Kode aktivasi **disampaikan sendiri oleh Super Admin** (tidak ada email di data).
- Pengganti tanggal berakhir: penanda **"Perlu ditinjau"** untuk akun yang belum ditinjau lebih dari 3 bulan, plus aksi "Tandai sudah ditinjau".

## Perlu konfirmasi
1. Kolom "terakhir ditinjau" belum ada di DRD; perlu ditambahkan bila penanda tinjauan triwulan dipakai.
2. Kode aktivasi 30 menit: angka contoh, belum di DRD/SRS.
3. ID SRS (F-USR-01, F-USR-03, F-AUT-08, F-AUT-10 dari DRD; cek ke SRS).

## Langkah
2. Beri 2-3 opsi layout. Rekomendasi + alasan. **Tunggu pilihan.**
3. Build opsi terpilih. Contoh akun memakai label "Contoh", tanpa nama orang sungguhan.

## Laporan
File yang diubah/dibuat, state, komponen yang dipakai ulang, ID SRS. Verifikasi tampilan dengan screenshot.

## Build (23 Des 2026, layout U1)
`admin/pengguna.js`: tab Admin / Donor / Perlu ditinjau, side panel tambah dan detail, kode aktivasi tampil sekali (30 menit), guard: tidak bisa menonaktifkan diri sendiri, Super Admin aktif terakhir dilindungi. Role admin sementara 3 role tetap; nanti diambil dari Role & Permission.
