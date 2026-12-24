# PECI: Aturan Proyek

PECI (Peusangan Elephant Conservation Initiative) adalah website WWF Indonesia: website publik bilingual, akses Donor, dan **Admin Dashboard**.
Acuan fungsi: **SRS PECI-SRS-001 v1.3** (bab 4 role, bab 5 fungsi, bab 6 data). Rincian field dan formula: **DRD**. Aturan di file ini berlaku untuk desain.

Bahasa kerja: Indonesia. Istilah teknis tetap Inggris (screen, state, layout, CTA). Tanpa em dash.

## Cara kerja

- Kerjakan **hanya item yang diminta** di prompt. Jangan mengerjakan modul lain.
- Untuk layout baru: beri **2-3 opsi (ASCII), rekomendasi, alasan**, lalu tunggu pilihan sebelum coding (pakai skill `senior-uiux-brainstorm` jika ada).
- Setelah build: laporkan apa yang dibuat, state yang tersedia, dan ID SRS yang dipenuhi.
- Kalau sumber data atau aturan tidak jelas: **jangan menebak**, tandai "perlu konfirmasi".

## Admin Dashboard: objective

1. Tim PECI (staf konservasi, bukan orang teknis) mengelola website **tanpa developer**.
2. **Tidak ada data yang salah tayang**: setiap layar menunjukkan status, siapa yang bisa melihat, dan dampak aksi.
3. **Angka bisa dipertanggungjawabkan**: sumber, periode, siapa dan kapan mengubah.
4. Admin langsung tahu **apa yang perlu dikerjakan**.
5. Kesalahan **bisa dipulihkan** (archive/restore, data lama tetap aktif bila impor gagal).

Konteks: desktop-first, SSO Microsoft, menu mengikuti feature permission (fitur tanpa izin tidak dirender).

## Keputusan desain final

**Navigasi** (sidebar, dikelompokkan per jenis pekerjaan):
```
Ringkasan
HALAMAN WEBSITE   Home, About, Topik (Wildlife, Habitat, Community, Livelihood), FAQ, Mitra & Footer
PUBLIKASI         Berita & Artikel, Gallery, Knowledge, E-Learning
DATA & PETA       Angka Kunci, Dataset Statistik, Data Petani, Katalog Gajah, Katalog Pakan, Teknologi Konservasi, Layer Peta, Master Data
ANALYTICS
AKSES & SISTEM    Pengguna, Role & Permission, Navigasi, Activity Log
```

**Ringkasan** = inbox pekerjaan, bukan stat card:
1. Sapaan + jumlah hal yang perlu perhatian
2. Perlu tindakan (urut risiko: impor gagal, draft, data kedaluwarsa), tiap item punya tombol aksi
3. Pintasan (kiri) + Aktivitas terbaru (kanan)
4. Satu baris analytics + link
Empty: "Semua beres." Isi mengikuti permission.

**Pola konten**: List → Form → Preview → Publish.
- **List**: judul + deskripsi 1 kalimat + primary action; filter inline (search, status, akses, topik); kolom wajib: judul, status, akses (hanya bila akses bisa berbeda per item), diubah (siapa, kapan). Klik baris = buka. Aksi lain di menu "...".
- **Form**: konten kiri, **panel status kanan** (sticky, 320px): status publikasi, akses, metadata, terakhir diubah, tombol Simpan draft, Preview, Publish. Publish satu-satunya tombol solid.
- **Bilingual**: tab Indonesia / English, tab menandai field kosong ("2 field kosong"), Publish dicegah bila EN belum lengkap, tombol "Bandingkan" untuk side by side read-only.
- **Preview**: tampilan website + banner "Preview, belum tayang" + toggle bahasa dan Public/Donor.
- **Hero halaman**, dua pola sesuai jenis halaman; keduanya mulai dari preview, kolom isian baru muncul saat admin memilih edit:
  - **Modul berisi daftar** (E-Learning, Berita & Artikel): kartu preview hero di atas daftar (`PECI_HERO.card`, toggle ID/EN, info foto + diubah) + tombol "Edit hero" ke template H1 (`admin/hero-editor.js`, route `#/<modul>/hero`): kiri preview langsung + 3 slot foto (1 wajib, 2 opsional; titik fokus, alt ID/EN, urutkan), kanan panel teks (judul, subjudul opsional, paragraf, link tombol opsional) + "Simpan dan tayangkan".
  - **Editor halaman** (Home, Topik): hero diklik langsung di preview halaman, lalu diedit di panel kanan bersama section lain.
- **Side panel** (440-520px dari kanan) untuk detail dan edit cepat entitas kecil (individu gajah, titik, foto).

**Import** (CSV, GeoJSON, SHP ZIP): satu halaman bertahap.
1. Template, 2. Upload, 3. Validasi (jumlah valid/error, error per baris, preview tabel atau peta, CRS), 4. Ganti data aktif.
Selalu tampilkan data aktif saat ini. Kalimat wajib: "Data lama tetap tayang sampai proses selesai." Tombol akhir menyebut angka ("Ganti 412 baris dengan 410 baris baru").

**Aksi berisiko**: modal menyebut nama objek, dependensi, dan dampak. Tawarkan Archive sebelum Delete. Tombol berlabel spesifik ("Hapus 'Bunta'").

**State wajib di setiap screen**: loading (skeleton), empty (alasan + 1 aksi), filter kosong (reset), error (apa gagal + langkah, tanpa detail teknis), success (toast dengan kata kerja yang sama), no permission, teks panjang.

**Dua dimensi status** (tampil terpisah):
- Publikasi: Draft, Published, Archived
- Akses: Public, Donor-only, Internal. Modul yang semua isinya Public (misal Berita & Artikel) tidak menampilkan kolom akses; cukup satu kalimat di panel status.

**Gaya content area** (ditetapkan di Berita & Artikel, berlaku untuk semua modul):
- List: tab status, filter, dan tabel berada dalam **satu panel putih** berbingkai 1px (tanpa shadow). Tab status = segmented pill dengan angka abu-abu. Filter = chip "Nama: Nilai ▾"; chip aktif bertint hijau pucat + tombol ×. Aksi sekunder toolbar = tombol ikon + tooltip.
- Tabel: header pita abu-abu tipis; status = **titik warna + teks**; kategori/topik = **kotak bertint pucat + teks berwarna**; akses = **ikon + teks** (Public globe, Donor-only hati teal, Internal gembok merah tua); properti terpisah = kolom terpisah (misal Kategori dan Label); kolom Diubah = avatar inisial abu-abu + nama + waktu relatif.
- List panjang: panel list setinggi layar, tabel bergulir di dalam panel (header kolom menempel), **pagination** di bawah ("Menampilkan 1–10 dari N", Baris per halaman 10/25/50/100 bila > 10, nomor halaman dengan …). Dipasang otomatis lewat `UI` enhancer untuk tabel di `section.lp`.
- Panel status form: status + kalimat dampak, lalu Publish (besar, solid) dan aksi sekunder ringan (abu-abu, tanpa border) sejajar; lalu **baris properti** (ikon ghost + nama kiri, nilai rata kanan pada satu garis; kontrol baru terlihat saat hover/focus). Hint hanya bila menyangkut risiko; penjelasan lain ke tooltip.
- Ringkasan dan panel lain memakai pola yang sama: judul section di dalam panel, baris dipisah garis 1px.
- Demo control: satu baris kecil tanpa kotak.

**Ikon & kecepatan navigasi**: tombol utama, menu "...", toolbar editor, dan pencarian memakai ikon kecil monokrom (16-20px) + label atau tooltip. Aksi yang sering dipakai bisa dijangkau tanpa membuka menu (ikon aksi di baris saat hover/focus) dan lewat shortcut keyboard (misal `/` cari, Ctrl/Cmd+S simpan).

## Aturan sumber data

Cara input mengikuti SRS 6.1 dan DRD. **Jangan buat input manual untuk data yang seharusnya dari CSV/GIS, dan sebaliknya.**

| Domain | Cara input | Jangan |
|---|---|---|
| Angka Kunci | Manual atau CSV (DRD); satu sumber untuk semua halaman (BR-10): nilai, satuan, periode, sumber | Input ulang di tiap halaman |
| Katalog Gajah | CRUD per individu; komposisi gender/usia dihitung otomatis | Populasi resmi dihitung dari katalog |
| Tren populasi & konflik | **CSV** (populasi resmi berbeda dari katalog, BR-01) | "Populasi = jumlah individu katalog" |
| Teknologi konservasi, narasi konflik, habitat inti, katalog pakan | CRUD / CMS | |
| Tren tutupan lahan | **CSV** | Form per tahun |
| Community, Livelihood | Sesuai DRD | Menebak tanpa DRD |
| Data Petani | **CSV saja**, tanpa identitas & koordinat personal | Form per petani |
| Data spasial (batas kawasan, desa, tutupan hutan, fungsi kawasan, core habitat, titik) | **Upload GeoJSON / SHP ZIP per layer**, lalu styling, atribut popup, akses, penempatan peta (Peta Wilayah Kerja di Home, Peta Interaktif di Topik). Titik manual hanya prioritas C | .shp per baris tabel; koordinat manual sebagai cara utama |
| Knowledge | Upload PDF + metadata + akses | |
| Gallery | Upload foto, URL YouTube | Upload video |
| E-Learning | Kartu (foto, topik, judul, deskripsi; tanpa penyelenggara, tanpa link) + URL hero ke LMS | Link per kartu |
| News & Article | CMS bilingual | |
| Analytics | **Otomatis GA4**, read-only | Input angka |
| Volunteer / Contact Us | **Tidak disimpan** (email ke WWF) | Inbox submission |

Setiap angka diberi label sumber: `Manual`, `CSV: [dataset]`, `GIS: [layer]`, `Otomatis`, `GA4`.

## Visual direction: Editorial WWF

Tenang, rapi, foto lapangan sebagai "warna". Modern karena restraint, bukan efek.

- **Font**: WWF font hanya H1 judul halaman (28-32). Open Sans untuk semua UI: H2 18 semibold, H3 15 semibold, body/tabel 14, meta 12 abu-abu, angka tabular rata kanan.
- **Warna**: bg `#F3F3F3`, surface `#FFFFFF`, garis `#E5E5E5`, teks `#1A1A1A` / `#6B6B6B` (semua abu-abu netral, tanpa tint hangat). **Satu aksen: hijau WWF** (primary, link aktif, focus).
  - Status: Draft abu-abu, Published hijau, Archived abu-abu redup. Akses: Public netral, Donor-only teal, Internal merah tua.
  - Tag topik (tint pucat + teks): Wildlife `#9A681C`, Habitat `#007932`, Community `#00728F`, Livelihood `#812990`.
  - **Kuning `#F5D200` tidak dipakai di dashboard.**
- **Sidebar** terang (putih/off-white). Item aktif: latar abu-abu tipis + weight 600 + garis 2px hijau di kiri, tetap terlihat saat collapse. Collapse 248 → 72px.
- **Topbar** tipis: breadcrumb, "Lihat website", avatar + nama + role.
- **Tabel**: baris 48-56px, garis 1px, header kecil sentence case, thumbnail 40px radius 4, hover abu-abu tipis.
- **Tombol**: primary solid hijau, secondary outline, destructive hanya di modal konfirmasi.
- **Radius** 6 (input, tombol), 8 (panel). **Shadow** hanya untuk dropdown, side panel, modal. **Spacing** kelipatan 4: halaman 32, section 40, field 20.

**Dilarang**:
- Card + shadow di mana-mana; stat card berikon di kotak pastel; donut/pie untuk semua hal; satu warna per card; garis warna dekoratif di kiri card
- Ikon besar berwarna, ikon AI generik, emoji
- Filter berupa form besar; tumpukan "Kelola X" dalam satu halaman; tombol hapus merah di setiap baris
- Label UPPERCASE tracked di mana-mana; banner "Perubahan langsung tampil di situs publik"
- Data palsu (John Doe, Lorem ipsum), angka/delta/aktivitas fiktif

## Website publik (ringkas)

- Font judul WWF, body Open Sans, grid 1440 / margin 144 / konten 1152, radius 8, tombol solid.
- Kuning `#F5D200` hanya untuk Donasi. Badge IUCN mengikuti warna standar IUCN. Ikon gajah standar WWF Global.
- Sitemap: Home (Hero, Highlight, Profil PECI, Fakta Program + Peta Wilayah Kerja + mitra, Pilar Program, Dokumentasi) · About (Profil Program, FAQ, Contact Us) · Topic (Peta Interaktif; Pilar Program: Wildlife, Habitat, Community, Livelihood) · Knowledge & E-Learning · Gallery · News & Article (tab Semua/Berita/Artikel, filter Topik & Label) · Volunteer.
