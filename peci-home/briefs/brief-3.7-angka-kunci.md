# Brief 3.7: Angka Kunci

Ikuti CLAUDE.md (termasuk "Gaya content area" dan "Aturan sumber data"). Kerjakan item ini saja. Bangun di dalam shell `admin/`, menggantikan placeholder Angka Kunci (grup DATA & PETA).
Pakai ulang: list satu panel, chip filter, side panel, modal, panel status baris properti, pola Import bertahap (CLAUDE.md).

## Tujuan
Satu tempat untuk setiap angka yang tampil di website (**BR-10: satu sumber untuk semua halaman**). Admin Data mengubah nilai sekali, semua halaman yang memakainya ikut berubah. Setiap angka **bisa dipertanggungjawabkan**: nilai, satuan, periode, sumber, siapa dan kapan mengubah.

## Angka yang ada di website sekarang (contoh, belum terverifikasi)
| Angka | Nilai di website | Dipakai di |
|---|---|---|
| Luas lanskap Koridor Peusangan | 57.172 ha | Home (Fakta Program) |
| Periode program | 2025 sampai 2030 | Home |
| Fokus kerja | 4 topik | Home |
| Kelompok mitra | 5 mitra | Home |
| Populasi saat ini | 38 gajah, 6 kelompok | Wildlife |
| Kelompok warga didampingi | 48 kelompok (rincian 4 jenis) | Community |

Catatan: di kode website, angka populasi ditandai **"angka dummy, ganti dengan data terverifikasi"**. Dashboard menampilkannya dengan label **Contoh** dan peringatan "belum terverifikasi", bukan sebagai data resmi.

## Model data (usulan, cek ke DRD)
| Field | Keterangan |
|---|---|
| Nama | ID / EN, misal "Luas lanskap" |
| Nilai | Angka (tabular), atau rentang untuk periode |
| Satuan | ID / EN, misal ha, gajah, kelompok |
| Rincian | Opsional, misal 48 kelompok = 20 + 12 + 10 + 6 (jumlah dicek otomatis) |
| Periode | Tahun atau rentang data berlaku |
| Sumber | Label wajib: `Manual` atau `CSV: [dataset]` + nama lembaga |
| Akses | Public / Donor-only |
| Dipakai di | **Otomatis** dari halaman yang menampilkan angka ini (read-only), misal "Home · Fakta Program" |
| Riwayat | Nilai sebelumnya, siapa, kapan |

Bukan Angka Kunci: tren dan seri waktu (populasi per tahun, konflik, tutupan lahan) masuk **Dataset Statistik (CSV)**. Populasi resmi berbeda dari jumlah individu Katalog Gajah (BR-01).

## Yang dibuat (usulan, layout menyusul)
1. **List**: nama, nilai + satuan (rata kanan), periode, sumber, akses, dipakai di (jumlah halaman), diubah. Filter: halaman, sumber, akses. Peringatan baris untuk angka contoh atau kedaluwarsa.
2. **Edit angka**: nilai, satuan, periode, sumber, akses; **dampak** sebelum simpan ("Mengubah angka ini memperbarui Home dan Wildlife"); riwayat nilai.
3. **Impor CSV** (bila DRD mengizinkan): pola Import 4 langkah, tombol akhir menyebut jumlah ("Perbarui 6 angka").
4. Aksi berisiko: menghapus angka yang masih dipakai halaman dicegah, sebutkan halamannya.

## State
Skeleton, belum ada angka, filter kosong, gagal dimuat, gagal simpan, validasi (nilai bukan angka, rincian tidak sama dengan total, sumber kosong), impor gagal sebagian, no permission (Admin Konten: hanya lihat? lihat perlu konfirmasi).

## Perlu konfirmasi
1. **DRD**: daftar resmi angka kunci dan field-nya. Apakah daftar di atas sudah lengkap?
2. **Cara input**: manual saja, CSV saja, atau keduanya (CLAUDE.md: "Manual atau CSV (DRD)")? Jika CSV, format kolomnya?
3. **Persetujuan**: perubahan angka langsung tayang, atau perlu draft lalu Publish?
4. **Kedaluwarsa**: kapan angka dianggap perlu diperbarui (misal periode lebih dari 12 bulan)? Ini dipakai Ringkasan "data kedaluwarsa".
5. **Role**: siapa yang boleh mengubah, Admin Data saja atau juga Admin Konten?
6. Angka "4 topik" dan "Periode program" termasuk Angka Kunci, atau teks biasa di halaman Home?
7. ID SRS.

## Langkah
1. Jawab perlu konfirmasi (minimal no. 2, 3, 5).
2. Beri 2-3 opsi layout. Rekomendasi + alasan. **Tunggu pilihan.**
3. Build opsi terpilih.

## Laporan
File yang diubah/dibuat, state, komponen yang dipakai ulang, ID SRS. Verifikasi tampilan dengan screenshot.

## Temuan DRD (23 Des 2026, tab 01, 02, 03, 04, 05)
- Angka Kunci = DS-KEY-001 (Manual, "Controlled update", "no duplicated values", BR-10). `indicator_key` enum tetap, `unit` tetap per KPI. Field: value, unit, reporting_period (YYYY / YYYY-QN / YYYY-MM), data_source (wajib), notes.
- Dataset yang diinput "Manual via KEY-001": DS-WLD-001 (individu, kelompok), DS-HAB-002 (cakupan habitat %, area pengelolaan ha), DS-COM-001 (kelompok per 4 kategori + official_total_count bila overlap, DD-013), DS-LIV-001 (kelompok tani, DD-016).
- DS-KEY-002 target & realisasi agroforestri: measure_type, period_start_year, period_end_year, area_ha, data_source. Manual; CSV hanya jika perlu (CS-020).
- Tidak ada template CSV untuk angka kunci. CSV-001 sampai CSV-007 semua untuk tren/komposisi (Dataset Statistik, Data Petani).
- Luas lanskap, desa dampingan, tutupan hutan: dari GIS (DS-GIS-008, "Imported/calculated/manual"; DD-021 metode official area belum sah).
- DQ-011: indikator yang dipakai banyak halaman harus sama nilai, sumber, periode.
- "4 topik", "periode program", "5 mitra" = teks kartu Fakta Program (DS-CMS-003), bukan Angka Kunci.

## Keputusan (23 Des 2026)
1. Langsung tayang setelah modal konfirmasi yang menyebut halaman terdampak (seperti Navigasi). Tercatat di Activity Log.
2. Yang boleh mengubah: role dengan izin Angka Kunci di Role & Permission (default Admin Data). Edit draft tidak relevan; butuh level Publish untuk mengubah.
3. Kedaluwarsa: periode lebih dari 12 bulan; muncul di Ringkasan "data kedaluwarsa".
4. Input manual saja (tanpa CSV).
5. Peringatan bila nilai beda dengan tahun yang sama di CSV tren (DQ-011); tidak mengubah otomatis.

## Build (23 Des 2026, layout K1)
- File: `admin/angka.js` (PECI_ANGKA), CSS `.ak-*` di `admin/admin.css`, didaftarkan di `admin.js` (route `#/angka-kunci`) dan `index.html`.
- Tabel satu panel dikelompokkan per topik: Wildlife, Habitat, Community, Livelihood & agroforestri, Dari peta (GIS). Kolom: Angka, Nilai (rata kanan, tabular), Periode, Sumber (label Manual/GIS), Tampil di, Diubah.
- Penanda baris: Contoh belum terverifikasi, Belum diisi, Kedaluwarsa (>12 bulan), Beda dengan tren CSV, Menunggu data GIS. Filter: cari, Halaman, Tampilkan (Perlu perhatian / Contoh).
- Side panel: nilai besar + "Tampil di", form nilai (satuan tetap), rincian per kategori + total resmi bila tumpang tindih (Community), tahun mulai/selesai (agroforestri), periode (YYYY / YYYY-QN / YYYY-MM), sumber wajib, catatan; riwayat nilai. GIS read-only dengan link ke Layer Peta.
- Simpan: modal sebelum/sesudah + "Perbarui di N halaman", riwayat, Activity Log, toast. Ctrl/Cmd+S. Guard tutup panel dan pindah halaman.
- Izin: tanpa level Publish di Angka Kunci = hanya lihat.
- Angka diambil dari website saat ini (wildlife.js, habitat.js, community.js, livelihood.js, index.html), ditandai Contoh.
- Belum: Ringkasan belum membaca `PECI_ANGKA.staleItems()`; data tren untuk cek DQ-011 masih disalin dari website sampai Dataset Statistik dibuat.
- Perlu konfirmasi: target agroforestri periode 2026 sampai 2026 (website hanya menyebut 2026); kategori LPHD.
- Ringkasan sekarang membaca `PECI_ANGKA.staleItems()`: item "Kedaluwarsa" muncul otomatis bila periode lewat >12 bulan; tombol Perbarui membuka side panel angka itu (`#/angka-kunci/<key>`). Item contoh "Populasi gajah" dihapus.
