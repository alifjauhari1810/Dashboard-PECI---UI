# Brief 3.9: Role & Permission

## Tujuan
Super Admin menentukan role dan fitur apa yang boleh dibuka tiap role. Menu admin mengikuti izin ini (fitur tanpa izin tidak dirender). Pengguna (3.8) memilih role dari daftar ini.

## Menurut DRD (PECI-DRD-001 v1.0 draft)
- **DS-OPS-003**: role_name (unik), description (opsional), feature_permissions (koleksi izin tetap, contoh `gis:upload, gis:configure, gis:publish`). Dikelola manual oleh Super Admin. ID SRS: F-RBAC-01 s.d. 03.
- **DG-035**: tidak boleh ada kenaikan hak akses diam-diam; akun ditinjau tiap triwulan.
- **DG-005/006**: contoh role pemilik data: GIS Admin, Content Admin.
- Izin bertingkat per fitur: lihat/kelola (upload, configure) dan publish dipisah.
- Role donor (`role-donor-viewer`) juga tercatat di DS-OPS-003.

## Pertanyaan
1. **Tingkat izin per fitur**: cukup 3 tingkat (Tidak ada, Edit draft, Edit + Publish), atau perlu lebih rinci seperti DRD (upload, configure, publish, hapus)?
2. **Role bawaan**: Super Admin terkunci (selalu semua izin, tidak bisa dihapus)? Role lain (Admin Konten, Admin Data, dst.) boleh diubah?
3. **Role donor**: cukup satu role donor tetap, atau perlu beberapa role donor dengan akses berbeda?
4. **Hapus role yang masih dipakai**: wajib pindahkan penggunanya ke role lain dulu (usulan saya)?
5. **Izin Akses & Sistem** (Pengguna, Role, Activity Log): hanya untuk Super Admin, atau boleh diberikan ke role lain?

## Perlu konfirmasi
- Daftar nama izin final (DRD baru memberi contoh `gis:*`).

## Sudah diputuskan (23 Des 2026)
1. Tiga tingkat izin per fitur: Tidak ada, Edit draft, Edit + Publish.
2. Super Admin terkunci: semua izin, tidak bisa diubah atau dihapus.
3. Satu role donor tetap (tidak diedit di sini).
5. Akses & Sistem hanya Super Admin (tidak muncul di matriks izin role lain).
4. Hapus role yang masih dipakai: pengguna dipindah ke role lain dulu (modal "Pindahkan ke").

## Build (23 Des 2026, layout R1)
`admin/role.js`: daftar role kiri, izin kanan (3 tingkat, Analytics: Tidak ada/Lihat), "Atur semua" per grup, bar simpan sticky dengan jumlah izin berubah dan pengguna terdampak, modal ringkasan perubahan, tambah/duplikat/hapus role. Pengguna membaca daftar role dari sini.
Sidebar dan routing kini mengikuti izin per fitur (admin.js canItem). Pengganti role demo membaca daftar role dari sini. Tingkat "Edit draft" dipasang di Berita, Gallery, Knowledge, E-Learning: tanpa Publish, Arsipkan, dan Hapus untuk item yang tayang; hero E-Learning (langsung tayang) butuh Edit + Publish. Modul baru wajib memakai `A.level(feature)`.
