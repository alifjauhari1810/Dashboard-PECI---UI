# Brief 3.12: Halaman Home (Admin)

File: `admin/home.js` (PECI_HOME, key `peci-admin-home-v2`), CSS `.hc-*` dan `.cv-*` di `admin/admin.css`.
Layout **A, kanvas 3 kolom** (versi pertama berupa daftar section dinilai tidak memberi gambaran, jadi diganti).

## Struktur
- **Kiri, outline:** 5 section sesuai urutan website. Titik oranye berarti ada yang perlu dilengkapi, gembok berarti datanya dari modul lain. Di bawahnya tombol "Simpan dan tayangkan" (satu untuk seluruh halaman), status perubahan, waktu terakhir tayang, dan kontrol demo.
- **Tengah, preview:** halaman website asli (`../index.html`) di dalam iframe selebar 1440 px yang diperkecil, jadi font, layout, dan komponennya sama persis dengan website. Isinya ditimpa langsung dari data editor. Section bisa diklik; section yang dipilih diberi garis hijau dan label "sedang diedit". Tinggi hero dikunci ke viewport 900 px.
- **Kanan, editor:** isinya berganti sesuai section yang dipilih.
- Saat halaman ini dibuka, sidebar admin otomatis menciut ke 72px, lalu dikembalikan saat keluar.

## Teks section (bisa diubah, ID dan EN wajib)
- Kabar terbaru: label, judul section, tombol "Semua berita".
- Tentang PECI: label, tombol donasi, tombol kedua.
- Capaian: label, judul section, tombol peta, keterangan peta, label mitra. Angka tetap dari Angka Kunci.
- Topik: label, judul section, tombol kartu.
Nomor section (01, 02, ...) mengikuti urutan dan tidak diedit. Bisa juga diklik langsung di preview.

## Preview ringan
Semua animasi dan transisi website dimatikan di preview (carousel tidak berganti sendiri).

## Sorotan dua arah
- Field yang difokus atau diketik menyorot elemennya di preview (garis putus-putus).
- Elemen di preview yang diklik (judul, teks, tombol, kartu berita, kartu topik, titik slide) membuka field-nya di kanan.

## Per section
- **Hero:** 4 thumbnail slide, geser kiri/kanan, centang Tampil, field per slide (judul 60, teks 140, tombol donasi 40, tombol kedua 40 + tautan, foto + titik fokus, alt). Slide yang tampil wajib lengkap, dan minimal satu slide harus tampil.
- **Kabar terbaru:** pilih maksimal 4 berita Published (1 utama besar + 3 kecil, sama seperti website), urutkan, lepas. Opsi "Isi slot kosong dengan berita terbaru" (kartu otomatis ditandai di preview). Berita yang di-archive atau kembali ke draft otomatis lepas.
- **Tentang PECI:** judul (110), paragraf utama (320), paragraf kedua (opsional, 400), tautan, foto latar, alt.
- **Capaian:** dikunci, dengan tautan ke Angka Kunci, Layer Peta, dan Mitra & Footer.
- **Topik:** pilih kartu (dari chip atau dari preview), lalu ubah deskripsi (60) dan foto. Kartu yang dipilih terbuka di preview.

## Aturan
- Simpan dicegah bila ada isian yang kurang. Pesan menyebut masalah pertama, lalu editor membuka section dan slide atau kartu yang bermasalah.
- Bila gagal simpan, website tetap menampilkan versi lama.
- Ada konfirmasi bila meninggalkan halaman dengan perubahan yang belum disimpan.
- Tercatat di Activity Log beserta section yang diubah.

## State
Loading (skeleton 3 kolom), gagal dimuat, gagal simpan, field kosong per bahasa, melebihi batas karakter, foto salah format atau lebih dari 3 MB, Kabar terbaru kosong, pencarian berita tanpa hasil, read-only.

## SRS / DRD
F-PUB-01/02, DS-CMS-001/002/003, BR-10.

## Perlu konfirmasi
- **Label section di mode English:** preview hanya mengganti teks yang diedit admin. Label tetap website ("KABAR TERBARU", menu) masih Indonesia karena terjemahannya diatur website, bukan admin.
- **Dua bentuk hero:** hero Home berisi 4 slide dengan teks sendiri, sedangkan template hero H1 berisi 3 foto dengan satu judul.
- **Angka Capaian:** periode program, jumlah topik, dan jumlah mitra belum ada di Angka Kunci.
- **Langsung tayang tanpa draft untuk Home.**
- **Modul Mitra & Footer** dan **section Dokumentasi** belum ada.
- **Teks English** perlu ditinjau.

## Update: panel kanan v3
- Header panel menempel di atas: nama section + satu toggle bahasa Indonesia/English ("N kosong"). Toggle ini mengatur isi panel dan preview, dan toggle di atas preview dihapus.
- Isi panel disusun sesuai urutan visual section, dalam kelompok Teks, Berita/Kartu/Angka, Tombol, dan Foto.
- Footer panel menempel di bawah: status ("Belum tayang · N perlu dilengkapi") + "Simpan dan tayangkan". Kolom kiri hanya berisi urutan section.
- Textarea memanjang sendiri mengikuti isi. Penghitung karakter hanya tampil saat field difokus atau isi mencapai 80% batas. Field pendek (label, tombol) dibuat lebih sempit.
- Hero: thumbnail jadi satu-satunya navigasi slide, diurutkan dengan diseret (atau Alt + panah). Ikon mata pada thumbnail untuk sembunyikan/tampilkan.
- Kabar terbaru: 4 slot dengan judul penuh, slot pertama "Utama". Ikon pensil membuka pemilih berita di dalam slot itu (cari + daftar), × untuk melepas, dan slot yang dipilih bisa diseret untuk mengurutkan.
- Topik: 4 tombol kartu dalam satu baris.
