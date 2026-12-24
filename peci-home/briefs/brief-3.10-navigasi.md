# Brief 3.10: Navigasi (menu website)

## Tujuan
Tim Komunikasi mengatur menu header website publik tanpa developer, tanpa bisa merusak struktur halaman.

## Menurut DRD (DS-CMS-007, F-CMS-04)
- Field: menu_key (unik, dari menu yang didukung), parent_menu (tanpa siklus), label ID/EN, destination_url (path internal aman atau HTTPS yang disetujui), is_visible, sort_order. Status Draft/Published.
- "Fixed supported menu structure": struktur tetap, bukan menu builder bebas.

## Menu website saat ini (index.html)
About (Profil Program, FAQ, Contact Us) · Topic (Peta Interaktif, Wildlife, Habitat, Community, Livelihood) · Knowledge & E-Learning (Knowledge, E-Learning) · Berita & Artikel · Galeri · Volunteer · pemilih bahasa. Tombol Donasi terpisah.

## Pertanyaan
1. Yang boleh diubah: label ID/EN, urutan, tampil/sembunyi. Boleh juga **menambah menu baru** (misal link eksternal), atau hanya mengatur menu yang sudah ada?
2. Boleh **memindahkan** item ke grup lain (misal FAQ dari About ke menu utama)?
3. Tombol **Donasi** (kuning) ikut diatur di sini (label, URL), atau di Mitra & Footer / pengaturan situs?
4. Perubahan menu: **langsung tayang** saat disimpan (seperti hero), atau Draft → Publish?
5. Menu footer: di modul ini juga, atau tetap di Mitra & Footer?

## Sudah diputuskan (23 Des 2026)
1. Hanya mengatur menu yang sudah ada (label ID/EN, urutan dalam grupnya, tampil/sembunyi). Tidak menambah menu.
2. Item tidak boleh dipindah ke grup lain.
3. Tombol Donasi diatur di modul ini.
4. Perubahan langsung tayang saat disimpan.
5. Menu footer dan logo mitra pindah ke modul ini; menu sidebar "Mitra & Footer" dihapus.

Layout: N1 (preview header di atas, daftar di bawah; tab Menu header / Footer / Mitra / Tombol Donasi).

## Build (23 Des 2026)
`admin/navigasi.js`: preview header/footer langsung (toggle ID/EN), tab Menu header / Footer / Mitra / Tombol Donasi, label ID/EN inline, urutan (naik/turun + seret dalam grup), toggle tampil, validasi URL https dan email, logo mitra (SVG/PNG/WebP, 1 MB, ganti, sembunyikan, hapus), bar "Simpan dan tayangkan" dengan modal ringkasan perubahan, tercatat di Activity Log. Menu sidebar "Mitra & Footer" dihapus; fitur "Mitra & Footer" keluar dari matriks Role (Navigasi hanya Super Admin).
Perlu konfirmasi: label EN untuk item yang di website hanya berbahasa Indonesia (PROGRAM PROFILE, INTERACTIVE MAP, NEWS & ARTICLES, GALLERY, DONATE, dll.); URL resmi media sosial dan halaman legal.

## Revisi 23 Des 2026
- Preview memakai markup header/footer website asli + `assets/css/base.css` di iframe, dirender 1440px lalu diskalakan.
- Urutan: panah naik/turun diganti pegangan drag (keyboard: fokus pegangan + panah atas/bawah).
- Daftar header: menu utama berlatar abu-abu tebal, submenu putih menjorok dengan garis cabang.
- Menu footer bisa ditambah: tujuan dipilih dari daftar halaman website atau "Link luar" (wajib https://), label ID/EN wajib, maksimal 6 menu (usulan, perlu konfirmasi). Menu bawaan hanya bisa disembunyikan; menu tambahan bisa dihapus. Penambahan/penghapusan tercatat di modal perubahan dan Activity Log.
- Perlu konfirmasi: DRD DS-CMS-008 belum menyebut menu footer boleh ditambah.
