# Brief 3.7h: Master Data (Admin)

File: `admin/master.js` (PECI_MASTER), CSS `.md-*` di `admin/admin.css`. Layout **M1**: daftar tipe di kiri, nilai tipe terpilih di kanan, edit lewat side panel.

## Apa ini
Daftar pilihan baku (kamus) untuk dropdown di modul lain dan validasi impor CSV. Sumber: DRD DS-OPS-008. Field: `category_type`, `stable_code`, `label_id`, `label_en`, `active_status`.

## Tipe awal (Contoh)
| Tipe | Dipakai di | Sumber isi |
|---|---|---|
| Topik (4) | Berita, Gallery, Knowledge, E-Learning, Layer Peta | Website |
| Jenis dokumen (3) | Knowledge | Modul Knowledge (DRD mengusulkan Report/Brief/Policy/Guideline) |
| Bagian tubuh gajah (9) | Katalog Gajah | Modul Katalog Gajah |
| Jenis kelompok dampingan (4) | Angka Kunci | DRD DS-COM-001 |
| Status desa ramah gajah (3) | Dataset CSV-005 | DRD DS-COM-003 |
| Jenis kelamin penerima manfaat (2) | Dataset CSV-004 | DRD DS-COM-002 |
| Zona tanam (kosong) | Data Petani CSV-007 | DRD DS-AGR-001, menunggu DD-005–008 |

## Layar
- **Kiri:** tipe dengan ikon dan jumlah nilai aktif. Tipe terpilih memakai pola item aktif sidebar.
- **Kanan:**
  - nama tipe, deskripsi, "Dipakai di ...", dan catatan sumber bila ada;
  - tombol Tambah nilai;
  - tabel Kode, Label Indonesia, Label English ("Kosong" bila belum diisi), Status (Aktif/Nonaktif), Diubah.
- **Side panel:**
  - Kode: dikunci setelah disimpan, karena dipakai di CSV.
  - Label ID dan EN.
  - Status, lalu Simpan dan Batal.
  - Nonaktifkan atau Aktifkan lagi.
  - Hapus, hanya untuk nilai yang belum pernah dipakai.

## Aturan
- Kode wajib dan unik per tipe. Hanya huruf kecil, angka, dan garis bawah.
- Label ID wajib dan unik per tipe. Label EN kosong boleh disimpan, tapi diberi tanda. Website EN menampilkan label ID sampai diisi.
- Nilai yang sudah dipakai (semua isi awal) tidak bisa dihapus, hanya dinonaktifkan.
  - Modal menyebut modul terdampak dan bahwa baris CSV dengan kode itu akan ditolak.
  - Item lama tetap tampil.
- Mengubah label nilai yang dipakai memunculkan hint "Label baru tampil di semua item yang memakai nilai ini".
- Semua aksi tercatat di Activity Log (module "Master Data").
- Tidak ada angka "dipakai N item", karena belum ada data nyata. Yang ditampilkan nama modulnya.

## State
Loading (skeleton), gagal dimuat, tipe tanpa nilai, error per field, gagal simpan (demo), read-only, konfirmasi tutup panel saat ada perubahan, guard pindah halaman.

## SRS / DRD
F-ADM-10, BR-09, F-DAT-05; DS-OPS-008; DD-012.

## Perlu konfirmasi
- **DD-012:** daftar tipe dan nilai final.
- **Jenis dokumen:** daftar DRD berbeda dengan daftar di modul Knowledge.
- **Kategori dan Label Berita:** saat ini dikelola di modul Berita. Apakah dipindah ke sini?
- **Kategori lahan petani** (DD-005–008): baru Zona tanam yang disiapkan sebagai tipe kosong.
- **Modul lain belum membaca daftar dari Master Data.** Di prototipe, daftarnya masih tersimpan di masing-masing modul.
- **Urutan nilai di dropdown:** belum ada fitur atur urutan.

## Update: tipe baru dan pemilih ikon
- **Tambah tipe:** tombol "+ Tambah tipe" di bawah daftar tipe membuka side panel dengan nama (wajib, unik), deskripsi, dan ikon.
  - Tipe baru berstatus "Belum terhubung ke modul mana pun". Menghubungkannya ke dropdown atau kolom CSV dikerjakan developer.
- **Ubah tipe:** ikon pensil di samping judul tipe. Hapus tipe hanya untuk tipe buatan admin yang belum dipakai.
- **Pemilih ikon:** 30 ikon garis monokrom (`UI.PICK` di `ui.js`), termasuk ikon gajah WWF.
  - Pustaka ikon untuk produksi perlu konfirmasi. Usulan: Lucide atau Tabler (lisensi bebas, gaya garis sama).
