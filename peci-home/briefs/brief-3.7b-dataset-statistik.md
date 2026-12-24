# Dataset Statistik (layout D1)

File: `admin/dataset.js`, gaya `.ds-*` di `admin/admin.css`. Route `#/dataset` dan `#/dataset/<key>`.

## Sumber (DRD 05 CSV Spec, 01 Inventory, 04 Visualization)
| Key | CSV | Dataset | Kolom | Kunci | Visual |
|---|---|---|---|---|---|
| pop | CSV-001 | DS-WLD-004 | year, individual_count, group_count | year | Line 2 panel, Wildlife |
| conflict | CSV-002 | DS-WLD-005 | year, incident_count | year | Line, Wildlife |
| forest | CSV-003 | DS-HAB-001 | year, forest_cover_value | year | Line, Habitat (satuan DD-001) |
| gender | CSV-004 | DS-COM-002 | sex, beneficiary_count | sex (female/male) | Komposisi, Community |
| village | CSV-005 | DS-COM-003 | status, village_count | status (planned/prepared/running) | Komposisi, Community |
| commodity | CSV-006 | DS-LIV-002 | commodity_name, area_ha | commodity_name dinormalisasi | Batang, Livelihood |

CSV-007 (DS-AGR-001) masuk menu Data Petani (internal).

## Perilaku
- Impor = full replacement, all-or-nothing (CS-010, CS-019). Satu baris error menolak seluruh file.
- Validasi: file .csv, maks 10 MB, deteksi titik koma, header wajib/ganda/tidak dikenal, wajib isi, tipe (tahun 4 digit, bulat, desimal titik, tanpa pemisah ribuan), tidak negatif, kategori diizinkan, kunci unik.
- Peringatan bila tahun di data aktif hilang dari file baru (CS-018).
- Metadata impor: Sumber wajib; Periode otomatis dari kolom year untuk tren, wajib diisi untuk snapshot; Catatan opsional.
- Tombol akhir menyebut angka; modal sebelum/sesudah; versi lama ke Riwayat versi dan bisa dipulihkan; Activity Log.
- Izin: ganti data perlu Publish pada `dataset`; tanpa itu hanya lihat + unduh template.
- Angka Kunci: cek beda tren (DQ-011) sekarang membaca CSV-001 (individual_count untuk Individu gajah, group_count untuk Kelompok gajah).
- Data aktif awal disalin dari grafik website, ditandai Contoh.

## Perlu konfirmasi
- Satuan tutupan hutan (DD-001).
- Kebijakan all-or-nothing (usulan untuk ICT di DRD).
- Total luas komoditas (900 ha) melebihi realisasi agroforestri (400 ha) di website.
