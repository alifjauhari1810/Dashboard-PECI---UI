# Brief 3.7g: Layer Peta (Admin)

File: `admin/layer.js` (PECI_LAYER), CSS `.lyr-*` di `admin/admin.css`. Layout **L1**: daftar layer, lalu halaman detail bertab dengan preview peta di sampingnya dan panel status di kanan.

## Dua peta (keputusan user, DRD belum diperbarui)
- **Peta Wilayah Kerja** (Home). DRD menyebutnya "About".
- **Peta Interaktif** (Topik). Belum dibuat di website.

Satu file bisa tampil di dua peta tanpa diunggah ulang (GS-010).

## Daftar
- Kolom: Layer (nama, jumlah fitur, jenis geometri, nama file, atau "Belum ada file" + kode GIS), Tampil di (ikon + nama peta, "· tersembunyi" bila tidak langsung terlihat), Akses (ikon + teks), Status, Diubah, menu.
- Filter: cari, Peta (Wilayah Kerja / Interaktif / Belum dipasang), Akses. Tab status: Aktif, Published, Draft, Archived.
- Data contoh:
  - Desa dampingan (13 fitur) dan Kawasan hutan (4 fitur) memakai file yang sekarang tayang di Home (`assets/js/desa-data.js`, `hutan-data.js`).
  - GIS-001, 003, 005–008 dari DRD masuk sebagai draft tanpa file. Catatan sensitif dan geometri invalid dari DRD ditampilkan di tab Data.

## Detail: 4 tab
1. **Data**: nama ID/EN, sumber, kartu file aktif, Ganti file.
   - Impor 4 langkah: syarat file, unggah, validasi, pasang/ganti.
   - Kalimat wajib "Data lama tetap tayang sampai proses selesai."
   - Validasi GeoJSON di browser:
     - bukan JSON, bukan FeatureCollection, atau tanpa fitur;
     - CRS selain WGS 84, atau koordinat di luar rentang (kemungkinan UTM);
     - fitur tanpa geometri;
     - LineString (DD-023);
     - poligon tidak tertutup atau terlalu sedikit titik.
   - Masalah ditampilkan per fitur dengan arahan "perbaiki di QGIS". Tidak ada perbaikan otomatis.
   - Bila ada masalah, file tidak bisa dipasang.
   - Peringatan bila atribut yang dipakai popup atau warna hilang di file baru.
   - Tombol menyebut angka: "Ganti 13 fitur dengan 1 fitur baru".
2. **Popup**: pilih atribut judul; centang atribut lain yang tampil, dengan label ID/EN dan contoh nilai.
   - Atribut yang tidak dicentang tidak dikirim ke website.
   - Atribut koordinat dikunci (DD-026).
3. **Gaya**: satu warna, atau warna per kategori (atribut, warna, teks legenda ID/EN, fallback abu-abu untuk nilai lain). Transparansi dan tebal garis.
   - Peringatan bila lebih dari 10 kategori.
4. **Tayang**: centang Peta Wilayah Kerja / Peta Interaktif, opsi "Langsung terlihat saat peta dibuka", dan akses Public atau Donor-only saja (keputusan user: tanpa Internal; layer sensitif cukup tetap draft).

**Preview**: SVG dari GeoJSON (tanpa peta dasar), klik bentuk untuk melihat popup, legenda, toggle ID/EN. File baru yang belum dipasang ikut dipratinjau.

**Panel status**:
- Status + tempat tayang.
- Publish / "Tayangkan perubahan", Simpan draft (hanya bila belum tayang).
- Daftar "Sebelum Publish" yang bisa diklik ke tab terkait. Angka di tab menunjukkan berapa yang belum lengkap.
- Properti: Akses, Tampil di, File, Diubah. Lalu Jadikan draft dan Arsipkan.

## Aturan
- Publish butuh: nama ID dan EN, file, judul popup, atribut kategori dan legenda EN (bila mode kategori), minimal satu peta.
- Modal Publish menyebut jumlah fitur, peta, audiens, peta yang dilepas, perubahan akses, dan catatan bahwa Peta Interaktif belum ada di website.
- Mengubah Donor-only ke Public pada layer bercatatan sensitif memunculkan pengingat persetujuan pemilik data.
- Arsip, jadikan draft, pulihkan, hapus permanen (hanya dari arsip). Semua tercatat di Activity Log (module "Layer Peta").

## State
Loading (skeleton), daftar kosong, gagal dimuat, filter kosong + reset, tab arsip kosong, tab Popup/Gaya tanpa file, impor error, gagal simpan (demo), read-only tanpa izin edit, layer tidak ditemukan.

## SRS / DRD
F-MAP-01, F-MAP-06–15, BR-11, NF-13; GS-001..016 (alur GS-015), GIS-001..008.

## Perlu konfirmasi
- **DD-010**: inventaris layer final dan akses tiap layer.
- **DD-020**: daftar atribut popup yang boleh tampil.
- **DD-019**: penanganan geometri invalid. Prototipe menolak dan meminta perbaikan di QGIS.
- **DD-023**: dukungan garis (LineString). Prototipe menolak.
- **SHP ZIP** diproses di server. Di prototipe hanya pesan; validasi dicoba dengan GeoJSON.
- **Palet warna resmi** untuk peta.
- **DRD perlu diperbarui** ke nama Peta Wilayah Kerja / Peta Interaktif.
- **Urutan layer** di peta dan pengelompokan per kategori topik (GS-010) belum dibuat.
