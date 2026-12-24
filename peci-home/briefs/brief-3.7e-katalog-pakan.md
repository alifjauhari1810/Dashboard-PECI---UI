# Brief 3.7e: Katalog Pakan

Modul admin untuk tumbuhan pakan gajah yang tampil sebagai kartu di halaman Habitat.
Layout terpilih: **P1** (tabel berurutan + side panel).
File: `admin/pakan.js` (PECI_PAKAN), CSS `.pk-*` di `admin/admin.css`. Route `#/katalog-pakan`.

## Acuan

- SRS: F-ADM-14 (kelola katalog pakan), F-PUB-05 (tampil di Topik Habitat)
- DRD: DS-HAB-004 (dataset katalog pakan), VIS-HAB-006 (kartu pakan di Habitat)
- Cara input: CRUD / CMS (sesuai tabel sumber data di CLAUDE.md)

## Data

| Field | Aturan |
|---|---|
| Foto | Persegi, JPG/PNG/WebP maks 5 MB. Wajib sebelum Publish |
| Nama lokal | Wajib, unik (tidak boleh sama dengan tumbuhan lain) |
| Nama ilmiah | Wajib. Format `Genus spesies`, `Genus sp.`/`spp.`, opsional `var.`/`subsp.`. Tampil miring di website |
| Deskripsi ID / EN | Bagian yang dimakan, 1 kalimat, maks 200 karakter. EN wajib sebelum Publish bila ID terisi |
| Status | Draft, Published, Archived |
| Urutan | Posisi kartu di halaman Habitat, hanya item Published |

Akses: semua Public, tidak ada kolom akses.
Seed: 9 tumbuhan dari website (`assets/pakan/*.jpg`), ditambah 1 contoh draft "Rotan manau" tanpa foto.
Storage prototipe: `peci-admin-pakan-v1`.

## List

- Judul + deskripsi 1 kalimat + "Tambah tumbuhan"
- Tab Aktif / Published / Draft / Archived, pencarian (`/`)
- Kolom: grip, Urutan, foto 40px, nama + nama ilmiah, deskripsi (ellipsis, tanda "English kosong"), status, Diubah, menu "..."
- Atur urutan: seret pegangan atau Alt + panah. Aktif hanya di tab Aktif tanpa pencarian. Draft tidak diberi nomor

## Side panel

- Foto persegi + "Pilih foto"
- Status + kalimat dampak ("Tayang di halaman Habitat, kartu ke-N" / "Belum tampil di website")
- Publish (solid) + Simpan draft
- Baris properti: Nama lokal, Nama ilmiah
- Deskripsi tab Indonesia / English + penghitung /200
- Error di atas properti menyebut field yang kurang ("Lengkapi nama lokal, nama ilmiah, foto sebelum Publish.")
- Menutup panel dengan perubahan belum disimpan: modal konfirmasi

## Aksi berisiko

| Aksi | Isi modal |
|---|---|
| Publish | Posisi kartu ("kartu ke-3 dari 9") |
| Batalkan publikasi | Kartu hilang dari Habitat, sisa jumlah tayang |
| Arsipkan | "Tersisa N tumbuhan tayang", bisa dipulihkan |
| Pulihkan | Kembali sebagai Draft |
| Hapus | Hanya dari arsip, label "Hapus 'Nama'" |

Semua aksi tercatat di Activity Log, modul "Katalog Pakan".

## State

Default, panel edit, panel baru dengan error, filter kosong (reset pencarian), katalog kosong ("Bagian Katalog pakan di halaman Habitat disembunyikan sampai ada tumbuhan yang tayang"), gagal dimuat (Muat ulang), tab arsip kosong, gagal simpan (demo), teks panjang (ellipsis). Semua sudah dicek visual di 1440x900.

## Perlu konfirmasi

1. **Urutan kartu** tidak ada di DRD. Ditambahkan karena website menampilkan kartu dengan urutan tetap.
2. **Foto wajib sebelum Publish**: usulan desain, belum ada di DRD.
3. **Batas deskripsi 200 karakter**: diambil dari panjang kartu di website, belum ada di DRD.
4. Rasio foto persegi mengikuti kartu website saat ini; konfirmasi ke tim desain website.
