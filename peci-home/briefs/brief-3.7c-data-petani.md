# Brief 3.7c Data Petani (layout P1)

Route `#/data-petani`. Memakai mesin impor Dataset Statistik (`admin/dataset.js`, spec `farmer`), izin fitur `data-petani`.

## Sumber
DRD CSV-007 / DS-AGR-001 (provisional): record_number, land_area_ha, planting_zone, land_base, land_condition, land_inventory, land_ownership, available_seedling_type, available_seedling_count. Full replacement, kunci record_number. Tolak identitas personal dan koordinat (NF-13).

Kolom opsional dari Data Dictionary (tab 102): village_name, 10 kolom planted_* (robusta, arabica, cocoa, durian, avocado, candlenut, jeruk_sayur, jeruk_nipis, petai_papan, lamtaro), reported_planted_total. Grafik Jenis bibit = KPI-AGR-012 / VIS-AGR-010; Bibit tertanam = KPI-AGR-014 (cocokkan dengan reported_planted_total, tidak dijumlah dua kali).

## Perilaku
- Data aktif: pratinjau renderer website (statrow + grafik kolom jenis bibit), akses File: Internal / Ringkasan: Public, tabel isi file (Internal).
- Impor 4 langkah seperti Dataset Statistik. Kolom bernama nama/nik/hp/email/alamat/lat/lon/koordinat ditolak dengan pesan khusus.
- Tabel perubahan meringkas record baru/hilang jadi satu baris.
- Riwayat versi + Pulihkan, log modul "Data Petani".

## Perlu konfirmasi
- Website menampilkan Penerima manfaat (412 petani) dan Kelompok tani (35); DRD tidak punya kolom untuk keduanya. Pratinjau memakai Unit lahan tercatat, Total luas lahan, Bibit tertanam.
- Template CSV-007 (tab 105) menyebut planted_* dan village_name nonaktif sampai disetujui, sementara website sudah memakainya.
- Apakah 1 record = 1 petani atau 1 bidang lahan (DRD: "one record per unit assumed").
- Satuan luas dan multi-bibit per record (DRD pending); kolom planted_* dan village_name nonaktif sampai disetujui.
