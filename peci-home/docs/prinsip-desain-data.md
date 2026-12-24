# Prinsip desain data PECI (4 topik)

Pegangan untuk halaman Wildlife, Habitat, Community, dan Livelihood. Disusun dari keputusan desain sampai 23 Des 2026. Aturan teknis (ukuran, warna, token) ada di `spec-topik.md` bagian "Sistem visual grafik".

Pembaca kita: publik dan donatur, bukan analis. Tujuannya: setiap orang pulang membawa satu fakta per card.

---

## 1. Fakta, bukan dashboard
Setiap card menjawab satu pertanyaan, dan judulnya adalah jawabannya dalam kalimat biasa ("59% gajah adalah betina"), bukan nama metrik ("Jenis kelamin").
- Judul dihitung otomatis dari data, jadi selalu sama dengan angka di grafik.
- Section diberi judul pertanyaan ("Siapa yang menanam?"), card memberi jawabannya.
- Kalimat konteks menjelaskan kenapa angka itu penting, maksimal 2 baris.

## 2. Satu sorotan per card
Kuning WWF hanya untuk satu nilai yang paling penting di card itu: titik terakhir tren, porsi terbesar, area yang dikelola, tahap tujuan.
- Sisanya warna topik. Abu-abu untuk "Lainnya" atau sisa.
- Kalau semua ditonjolkan, tidak ada yang tertonjol.

## 3. Label menempel pada datanya
Pembaca tidak boleh bolak-balik mencocokkan legenda dengan grafik.
- Angka duduk di baris atau kolom yang sama dengan barnya.
- Urutan teks mengikuti urutan visual.
- Satu satuan per perbandingan (semua ha, atau semua %). Kalau perlu keduanya, ha jadi angka utama dan % jadi pendamping.

## 4. Bentuk mengikuti jenis data
| Data | Bentuk |
|---|---|
| Satu angka penting | Stat besar, angka adalah judulnya |
| Beberapa angka dari satu sumber | Satu panel berkolom, sumber ditulis sekali |
| Bagian dari keseluruhan | Donut (sedikit kategori) atau bar sejajar |
| Peringkat banyak item | Kolom vertikal, terbesar kuning |
| Perubahan dari waktu ke waktu | Garis, nilai terakhir disorot |
| Menuju target | Bar progres dengan target di ujung |
| Tingkatan bersarang (lanskap > habitat > dikelola) | Bar terpisah dengan satu skala |

Hindari bentuk yang hanya dekoratif. Kalau sebuah grafik butuh penjelasan untuk dibaca, ganti bentuknya.

## 5. Siap untuk data yang bertambah
Desain harus tetap jalan saat angkanya 10 kali lipat.
- Ikon satu-per-individu hanya untuk jumlah kecil (maks 60). Di atas itu otomatis jadi bar.
- Daftar panjang: 7 teratas, sisanya jadi "Lainnya", dan daftar lengkap tersedia lewat "Lihat semua".
- Teks dari CMS dibatasi panjangnya supaya tata letak tidak rusak.

## 6. Jujur pada data
- Tidak ada angka karangan. Data contoh ditandai dummy, data yang belum ada ditandai "Perlu dari tim".
- Angka hasil hitungan diberi tanda ± dan dicatat untuk dikonfirmasi.
- Sumbu tidak menipu: perubahan kecil pada angka besar tidak digambar seolah mulai dari nol.
- Setiap card mencantumkan sumber dan tahun.

## 7. Melindungi orang di balik data
Kita menampilkan gambaran, bukan detail pribadi.
- Nama perorangan (petani, penerima manfaat) dipakai untuk menghitung, tidak pernah ditampilkan.
- Koordinat, nomor urut, dan kolom yang terlalu rinci tidak masuk ke halaman.

## 8. Satu sistem untuk empat topik
Yang membedakan topik hanya warnanya. Selebihnya sama:
- Bar bersudut tegas, tebal sama, track sama.
- Ukuran angka bertingkat tetap: angka utama, angka baris, persen kecil.
- Card, label, judul, konteks, dan sumber selalu di urutan yang sama.
- Grafik baru memakai token yang ada, bukan gaya sendiri.

## 9. Interaksi hanya jika menambah informasi
Hover dipakai di tempat label bisa terpotong atau terlalu kecil (irisan donut, titik tren). Tidak ada animasi atau hover yang hanya hiasan. Animasi menghormati pengaturan "kurangi gerakan".

## 10. Halaman data tetap terasa hidup
Data dibuka dengan card cerita bergambar ("Kabar dari lapangan") yang mengarah ke berita topik itu, supaya halaman angka tidak terasa kosong dan pembaca punya jalan ke kisah di baliknya.

---

### Cek cepat sebelum menambah card baru
1. Apa satu fakta yang harus dibawa pulang? Apakah judulnya mengatakan itu?
2. Mana satu nilai yang disorot kuning?
3. Bisakah dibaca tanpa legenda?
4. Apa yang terjadi kalau datanya 10 kali lebih banyak?
5. Apakah ada angka karangan atau data pribadi?
6. Apakah memakai bentuk dan token yang sudah ada?

---

## Prinsip copy (CMS)
Setiap card punya 4 lapisan teks, masing-masing satu tugas, tidak boleh saling mengulang atau mengulang grafik.

| Lapisan | Tugas | Diisi | Batas |
|---|---|---|---|
| Judul section | Pertanyaan pembaca | Editor (`PECI.facts.page`, per id heading) | ≤ 6 kata, kalimat tanya |
| Label | Apa yang diukur (kata benda, juga dipakai rumus judul) | Editor | ≤ 4 kata |
| Judul card | Jawaban, dihitung dari data | Otomatis, `title` untuk menimpa | 1 baris |
| Konteks | Kenapa penting, hal yang tidak tampak di grafik | Editor | ≤ 2 baris, tanpa angka yang sudah tampil |

- Uji tutup grafik: konteks harus tetap menambah pengetahuan.
- Rumus judul memakai slot data, bukan kode per topik. Kolom pendukung: `focus` (item yang jadi judul), `wholeWord` (sebutan untuk keseluruhan: lahan, gajah, penerima manfaat).
- Satu istilah untuk satu hal. Huruf kalimat, bahasa awam.
- Klaim yang belum dikonfirmasi ditandai `TODO copy` di data.

## Judul aktif (active title)
Judul card menyatakan kesimpulan, dihitung dari data. Aturan menulis rumus:
1. Subjek yang dikenal pembaca di depan, angka sesudahnya. Maks ±10 kata.
2. Angka di judul sama persis dengan angka di grafik.
3. Kata kerja yang tepat: "bertambah/berkurang" untuk perubahan bersih (bukan "baru"), "terbanyak" untuk peringkat.
4. Persen selalu punya dasar ("dari target 6.000 ha", "dari semua bibit").
5. Kata penilaian ("baru", "hampir") hanya berdasar ambang yang jelas (di bawah 50%, selisih pembulatan).

| Tipe | Rumus | Contoh |
|---|---|---|
| status | {n} langkah lagi, punah di alam liar | Satu langkah lagi, punah di alam liar |
| progress | [Baru] {persen}% dari target {target} {satuan} tercapai | Baru 7% dari target 6.000 ha tercapai |
| trend naik | Bertambah {selisih} {satuan} dalam {tahun} tahun | Bertambah 10 gajah dalam 5 tahun |
| trend turun | {label} berkurang {persen}% dalam {tahun} tahun | Tutupan hutan berkurang 9% dalam 5 tahun |
| trend datar | Stabil di {nilai} {satuan} sejak {dari} | |
| composition (focus) | {persen}% {keseluruhan} adalah {item} | 47% penerima manfaat adalah perempuan |
| donut porsi | {item} menempati {persen}% {keseluruhan} | Kopi menempati 35% lahan |
| donut tahapan | {n} dari {total} {satuan} sudah {tahap akhir} / Belum ada {satuan} yang {tahap akhir}, {n} {satuan} sedang {tahap sebelumnya} | Belum ada desa yang berjalan, 2 desa sedang dipersiapkan |
| columns | {item} terbanyak: {persen}% dari semua {satuan} | Kopi Robusta terbanyak: 20% dari semua bibit |
| scale | [hampir] {n} dari 10 hektar {keseluruhan} adalah {bagian} | Hampir 9 dari 10 hektar Lanskap Peusangan adalah kawasan habitat gajah |

### Judul sendiri dengan slot
Kolom `title` di CMS. Kosong = rumus. Berisi `{slot}` = kalimat editor, angka tetap dari data. Teks tanpa slot = judul tetap (hanya untuk data bukan angka; jangan menulis angka).
Slot: `{nilai} {satuan} {persen} {target} {total} {label} {selisih} {tahun} {dari} {sampai} {keseluruhan}`.
Contoh: `Kini ada {nilai} {satuan}, naik {selisih} sejak {dari}` → "Kini ada 40 gajah, naik 10 sejak 2020". Slot yang tidak dikenal atau kosong membuat judul kembali ke rumus, jadi tanda kurung tidak pernah tampil.

---

## Prinsip motion (arah B: bertingkat sesuai makna)
Gerak membantu mata membaca arti angka: seberapa besar, ke mana arahnya, seberapa mendesak. Ujian: kalau gerakan dihapus, makna apa yang hilang? Kalau tidak ada, jangan diberi gerak.

| Tingkat | Chart | Motion | Makna |
|---|---|---|---|
| P1 | Status IUCN | Semua langkah muncul bersamaan, lalu tag merah meluncur dari langkah pertama dan melambat sampai berhenti di CR (2 s). Setelah berhenti, glow bernapas 3 kali (opacity saja) lalu diam | Penasaran, lalu urgensi |
| P1 | Tren | Garis tergambar sepanjang jalurnya (1,8 s), titik muncul saat dilewati, angka terakhir muncul paling akhir | Arah waktu |
| P1 | Progres | Bar tumbuh lalu berhenti, persen muncul setelah bar berhenti | Jarak ke target |
| P2 | Skala, kolom, donut | Tumbuh berurutan (jeda 90 ms) | Perbandingan, peringkat |
| P3 | Komposisi, bar kelompok | Tumbuh bersamaan, tanpa urutan | Proporsi |
| Diam | Stat besar, statrow, daftar, kartu | Tidak bergerak | Angka adalah pesannya |

Aturan:
1. **Yang bergerak hanya tanda yang membawa nilai.** Judul dan teks tidak bergerak; angka tidak dihitung naik.
2. **Sekali saja**, saat grafik (bukan card) melewati 85% tinggi layar.
3. **Card yang masuk bersamaan antre kiri ke kanan**, jeda 200 ms.
4. **Tenang:** bar 1,2 s, garis 1,8 s, kurva melambat di akhir, total per card maks ±2,5 s.
5. **Satu-satunya gerak berulang di situs: napas IUCN**, 3 kali lalu berhenti. Tidak dihidupkan lagi oleh hover (memicu kedip).
6. **Teks tidak melar:** bar dibuka dengan clip-path, bukan scale.
7. **Kurangi gerakan:** semua tampil final, IUCN hanya glow statis.
8. Warna glow memakai merah IUCN yang sudah ada.

Token: `--ease-data`, `--dur-data`. Kode: `reveal()` / `play()` di `facts.js`, blok MOTION di `topic.css`.
