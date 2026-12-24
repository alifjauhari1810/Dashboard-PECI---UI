# Brief 3.2: Ringkasan

Ikuti CLAUDE.md. Kerjakan item ini saja. Bangun di dalam shell brief 3.1 (`admin/`), menggantikan placeholder Ringkasan.

## Tujuan
Ringkasan adalah halaman pertama setelah login. Admin langsung tahu **apa yang perlu dikerjakan**, urut dari yang paling berisiko. Bukan halaman stat card.

## Yang dibuat
1. **Sapaan + jumlah perhatian**: "Selamat pagi, [nama]" (nama dari akun SSO) + satu kalimat jumlah hal yang perlu perhatian ("3 hal perlu perhatian"). Bila nol: "Semua beres."
2. **Perlu tindakan**: daftar item, urut risiko:
   1. Impor gagal (CSV/GeoJSON/SHP) — aksi: "Lihat error"
   2. Draft belum dipublikasi — aksi: "Lanjutkan"
   3. Data kedaluwarsa (periode Angka Kunci/dataset lewat) — aksi: "Perbarui"
   Tiap item: jenis, nama objek, modul, siapa dan kapan terakhir diubah, satu tombol aksi yang membuka modul terkait. Maksimal 5 item tampil, sisanya "Lihat semua (n)".
3. **Pintasan (kiri)**: aksi yang paling sering, sesuai permission (misal "Tulis berita", "Impor dataset", "Upload layer peta"). Maksimal 4.
4. **Aktivitas terbaru (kanan)**: 5-8 entri dari Activity Log: siapa, aksi (kata kerja), objek, kapan. Link "Lihat Activity Log" hanya bila punya izin.
5. **Satu baris analytics**: satu kalimat ringkas dari GA4 + label sumber `GA4` + periode + link ke Analytics. Hanya untuk role dengan izin Analytics.

## Aturan
- **Isi mengikuti permission**: item, pintasan, dan aktivitas dari modul tanpa izin tidak dirender. Cek dengan 3 role demo dari brief 3.1.
- Tidak ada stat card berikon, donut/pie, atau angka tanpa sumber dan periode.
- Item "perlu tindakan" bukan tombol hapus; aksi berisiko tidak ada di halaman ini.

## State
- Loading: skeleton per section.
- Semua beres: "Semua beres." + pintasan tetap tampil.
- Aktivitas kosong: alasan + 1 aksi.
- Error per section (misal GA4 tidak terhubung): pesan apa yang gagal + langkah, section lain tetap tampil.
- Teks panjang: nama objek dan nama pengguna dipotong dengan tooltip.

## Perlu konfirmasi sebelum build
1. ~~Contoh isi~~ **Diputuskan (23 Des 2026): opsi a.** Contoh isi diambil dari konten PECI yang sudah ada di website publik (judul berita, nama dataset, layer), diberi label "Contoh" di demo. Nama orang dan waktu aktivitas tetap tidak dikarang: pakai "Akun demo" dan tandai waktu sebagai contoh.
2. **Batas "kedaluwarsa"**: aturan kapan Angka Kunci/dataset dianggap kedaluwarsa (DRD).
3. **Kalimat analytics**: metrik GA4 mana yang ditampilkan (misal pengunjung 30 hari terakhir).
4. **ID SRS** yang dipenuhi halaman ini.

## Langkah
1. Beri 2-3 opsi layout (wireframe visual ringan, sesuai format yang disepakati). Rekomendasi + alasan. **Tunggu pilihan.**
2. Build opsi terpilih.

## Kriteria selesai
- Tiap role demo melihat isi yang berbeda sesuai permission.
- Setiap item "perlu tindakan" membuka modul yang benar.
- Semua state di atas bisa dipicu di demo.
- Tidak ada pelanggaran daftar "Dilarang" di CLAUDE.md.

## Laporan
Daftar file yang diubah/dibuat, state yang tersedia, dan ID SRS yang terpenuhi. Tanpa screenshot.
