# Brief 3.13: About > Profil Program

## Navigasi
Sidebar Halaman website: About menjadi grup berisi Profil Program, FAQ, Contact Us (mengikuti dropdown ABOUT di website). FAQ tidak lagi berdiri sendiri. Izin ketiganya memakai fitur `about` (FAQ tetap fitur `faq`).

## Profil Program (`admin/profil.js`, route `#/profil`)
- Satu halaman (tanpa list), pola form Berita & Artikel: foto sampul + kredit, tab Indonesia/English dengan penanda field kosong, Judul, Ringkasan (200), Teks alt, Isi (editor rich text), Bandingkan.
- Panel status kanan: status Draft/Published + kalimat dampak, Publish (solid), Simpan draft (Ctrl+S), Preview; Alamat, Akses Public, Diubah.
- Preview `#/profil/preview`: banner "Preview, belum tayang", toggle bahasa.
- Konten terpisah dari section Tentang PECI di Home.

## State
Loading skeleton, validasi Publish (ID dan EN), gagal simpan / gagal upload (demo), Publish ulang + catatan perubahan belum tayang, guard tinggalkan tanpa simpan, isi awal berlabel Contoh.

## Perlu konfirmasi
- Website belum punya halaman Profil Program (menu menuju Home #tentang). Alamat `profil.html` masih asumsi.
- Isi awal disalin dari teks Tentang PECI di Home sebagai contoh; isi resmi dari tim PECI.

## FAQ (`admin/faq.js`, route `#/faq`)
- List dalam satu panel: tab status, cari (`/`), kolom No. tayang, Pertanyaan (+cuplikan jawaban), Status, Diubah. Urutan tabel = urutan website; seret baris atau Alt + panah (hanya di tab Semua tanpa pencarian), langsung tayang.
- Klik baris membuka side panel: tab Indonesia/English (penanda field kosong), Pertanyaan (140), Jawaban (800), status + nomor tayang, Publish / Simpan draft (Ctrl+S). Pertanyaan baru ditambahkan di urutan terakhir.
- Menu "...": Sunting, Duplikat, Arsipkan / Pulihkan, Hapus (modal menawarkan Arsipkan dulu).
- Ikon pensil di toolbar: teks pembuka halaman FAQ (ID/EN).
- State: loading, kosong, filter kosong, gagal dimuat, gagal simpan (demo), English belum lengkap, perubahan belum tayang.

## Contact Us (`admin/contact.js`, route `#/contact`)
- Form satu halaman. Kontak (sama untuk kedua bahasa): email + alamat kantor. Teks ID/EN: judul, deskripsi, label alamat, 3 pintasan (judul + keterangan; tujuan tetap), judul formulir, 5 pilihan topik, catatan privasi, pesan setelah terkirim.
- Panel kanan: "Simpan dan tayangkan" (langsung tayang), Buka halaman. Ganti email memicu modal konfirmasi karena tujuan pesan formulir ikut berganti.
- Pesan formulir tidak disimpan di dashboard (dikirim ke email).

## Perlu konfirmasi (tambahan)
- Contact Us langsung tayang tanpa draft (seperti hero). Setuju?
- Email kontak dipakai juga di FAQ dan footer website: website belum membaca dari satu sumber ini.
- Kolom formulir (nama, email, organisasi, pesan) dibuat tetap, tidak bisa diubah admin.
