# Brief 3.7f: Teknologi Konservasi

Modul admin untuk kartu "Teknologi konservasi" di halaman Wildlife (tab aksi, "Alat apa yang dipakai di lapangan?").
Layout terpilih: **T1** (tabel berurutan + side panel), pola sama dengan Katalog Pakan.
File: `admin/teknologi.js` (PECI_TEKNO), CSS `.tk-*` di `admin/admin.css`. Route `#/teknologi`.

## Acuan

- SRS: F-ADM-13 (kelola teknologi konservasi)
- DRD: DS-WLD-006 (CRUD/publish, Public approved, ad-hoc), VIS-WLD-010 (content cards di Wildlife)
- Empty state website dari DRD: "Konten teknologi konservasi belum tersedia"

## Data

| Field | DRD | Aturan di admin |
|---|---|---|
| name_id | Wajib | Wajib untuk draft dan Publish, unik |
| name_en | Wajib | Wajib sebelum Publish |
| description_id | Wajib | Wajib sebelum Publish, maks 160 karakter |
| description_en | Wajib | Wajib sebelum Publish, maks 160 karakter |
| image | Opsional (JPG/PNG/WebP) | **Wajib sebelum Publish** (keputusan user, berbeda dari DRD), maks 5 MB, dipotong 4:3. Foto kartu yang tayang tidak bisa dihapus |
| Urutan | Tidak ada di DRD | Posisi kartu di Wildlife, hanya item Published |

Seed: 5 kartu dari website (`assets/tech/*.webp`), teks EN diterjemahkan dari ID, ditambah 1 contoh draft "Menara pantau" tanpa foto dan tanpa EN. Storage prototipe: `peci-admin-tekno-v1`.

## List

- Tab Aktif / Published / Draft / Archived, pencarian nama ID dan EN
- Kolom: grip, Urutan, foto, nama ID + nama EN, deskripsi, status, Diubah, menu
- Atur urutan: seret atau Alt + panah, hanya di tab Aktif tanpa pencarian
- Pagination dan tabel bergulir dari enhancer bersama

## Side panel

- Foto (wajib sebelum Publish) dengan Ganti / Hapus foto; Hapus foto ditolak untuk kartu yang tayang
- Status + kalimat dampak, Publish / Simpan dan tayangkan, Simpan draft
- "Isi kartu": tab Indonesia / English dengan penanda "N kosong", field Nama dan Deskripsi, teks ID tampil sebagai acuan saat mengisi EN
- Pesan error menyebut semua yang kurang, misalnya "Lengkapi nama Indonesia, deskripsi Indonesia, nama English, deskripsi English, foto sebelum Publish."

## Aksi berisiko

Publish (posisi kartu ke-N dari M), Jadikan draft, Arsipkan ("Tersisa N teknologi tayang"; bila 0, website menampilkan empty state DRD), Pulihkan ke draft, Hapus permanen (hanya dari arsip). Semua tercatat di Activity Log, modul "Teknologi Konservasi".

## State

Default, panel edit berfoto, panel baru dengan error, nama ganda, filter kosong, belum ada teknologi, gagal dimuat, gagal simpan (demo), tab arsip. Dicek visual di 1440x900.

## Perlu konfirmasi

1. **Urutan kartu** tidak ada di DRD.
2. **Foto wajib sebelum Publish** (diputuskan user). DRD menulis image opsional: DRD perlu diperbarui.
3. **Batas deskripsi 160 karakter** diambil dari panjang kartu website, belum ada di DRD.
4. Teks English contoh adalah terjemahan, perlu ditinjau tim konten.
