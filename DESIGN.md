# DESIGN.md · SAPA Digital

Aturan desain dan gaya untuk portal layanan arsip **LADS (Lembaga Arsip & Dokumentasi Sejarah)**.
Semua nilai di dokumen ini diambil dari kode yang berjalan (`assets/css/style.css`, `index.html`, `assets/js/main.js`).
Kalau ada perubahan desain, ubah token di `:root` dulu, baru komponennya.

---

## 1. Identitas

**Gaya:** *Modern Heritage*. Rasanya seperti ruang arsip yang rapi: kertas, map, kartu katalog, stempel, dan bingkai foto. Tampilannya tetap bersih dan modern.

**Arah desain**

| Dial | Nilai | Artinya |
| --- | --- | --- |
| ENERGY | 1 (tenang) | Layanan publik. Tidak ada yang berteriak, fokus pada tugas. |
| RHYTHM | 2 (seimbang) | Tiap section punya komposisi sendiri (lemari laci, masonry, lembar disposisi), tapi sistem warna dan spasinya sama. |
| MOTION | 2 (seimbang) | Animasi masuk per section dan transisi status. Tidak ada parallax. |

**Motif identitas: map arsip.** Setiap section adalah sebuah map dengan tab di kiri atas. Tab di navbar berwarna sama dengan badan map section yang sedang dibuka, jadi tab dan section terbaca sebagai satu map yang terbuka.

**Tes keunikan:** kalau logo dan nama diganti, desain ini tetap terbaca sebagai portal arsip karena motifnya (map, laci katalog, stempel, passe-partout), bukan karena teksnya.

---

## 2. Warna

### Token inti

| Token | Hex | Peran |
| --- | --- | --- |
| `--ink` | `#1F3A34` | Warna utama: judul, tombol utama, section gelap |
| `--ink-deep` | `#132622` | Hover tombol utama, section CTA, latar lightbox |
| `--ink-soft` | `#2C4C45` | Teks nav, aksen judul miring |
| `--brass` | `#B08D57` | Aksen tunggal: garis eyebrow, outline fokus, tombol kuningan |
| `--brass-light` | `#D9BF8E` | Aksen di atas latar gelap |
| `--brass-text` | `#7A5E33` | Teks berwarna kuningan di atas latar terang |
| `--parchment` | `#F6F1E7` | Latar halaman |
| `--paper` | `#FFFDF8` | Permukaan kartu, input, modal |

**Netral dan status**

| Token | Hex | Peran |
| --- | --- | --- |
| `--text` | `#2A2A28` | Teks isi |
| `--muted` | `#6B675E` | Deskripsi, keterangan |
| `--line` / `--line-strong` | `#E3DACA` / `#D3C6AE` | Garis dan border |
| `--success` / `--success-bg` | `#3F7D58` / `#E6F0E8` | Tahap selesai, validasi berhasil |
| `--error` / `--error-bg` | `#B3402E` / `#F8E7E3` | Pesan galat |

### Warna map (badan section)

Diatur lewat kelas: `--fs` untuk warna badan map, `--ft` untuk warna teks di atasnya.

| Kelas | `--fs` | Dipakai di |
| --- | --- | --- |
| `.f-paper` | `--paper` | Katalog Layanan, Pusat Unduhan |
| `.f-sand` | `#EFE6D3` | Galeri Arsip, Lacak Status, FAQ |
| `.f-ink` | `--ink` | Alur Layanan |
| `.f-deep` | `--ink-deep` | Ajukan Layanan (CTA) |

Urutan terang, gelap, terang membuat ritme saat menggulir. Jangan menaruh dua section gelap berdampingan.

### Aturan warna

- Hanya **hijau tinta + kertas** sebagai warna inti, dan **kuningan** sebagai satu-satunya aksen. Jangan tambah warna keempat.
- Kuningan dipakai sedikit: garis eyebrow, tombol aksi di area gelap, outline fokus, label galeri. Kalau semuanya kuningan, aksennya hilang.
- **Jangan pakai `--brass` (#B08D57) untuk teks di atas latar terang.** Kontrasnya hanya 2,7:1. Pakai `--brass-text`.
- Gradien hanya untuk satu fungsi: sapuan warna kertas di atas foto hero supaya teks tetap terbaca.

### Kontras yang sudah dihitung (WCAG AA)

| Teks / latar | Rasio | Status |
| --- | --- | --- |
| `--ink` di `--parchment` | 10,9:1 | Lolos |
| `--text` di `--parchment` | 12,8:1 | Lolos |
| `--muted` di `--parchment` | 5,0:1 | Lolos |
| `--muted` di `.f-sand` | 4,5:1 | Batas minimum, jangan diperkecil di bawah 14px |
| `--brass-text` di `--parchment` | 5,4:1 | Lolos |
| `--paper` di `--ink` | 12,1:1 | Lolos |
| `--brass-light` di `--ink` | 6,9:1 | Lolos |
| `--ink-deep` di `--brass` (tombol kuningan) | 5,1:1 | Lolos |
| `--error` di `--paper` | 5,6:1 | Lolos |
| `--success` di `--paper` | 4,8:1 | Lolos |
| `--brass` di `--parchment` | 2,7:1 | **Gagal untuk teks**, hanya untuk garis/ikon dekoratif |

---

## 3. Tipografi

| Token | Font | Alasan | Dipakai untuk |
| --- | --- | --- | --- |
| `--font-serif` | Fraunces (500, 600, 700, italic 500) | Serif bergaya cetakan lama, memberi rasa dokumen sejarah | h1 sampai h3, nama brand, judul kartu |
| `--font-sans` | Plus Jakarta Sans (400 sampai 700) | Sans modern buatan Indonesia, jelas untuk teks layanan | Teks isi, tombol, form, nav |
| `--font-mono` | JetBrains Mono (400, 500) | Kode arsip dan nomor resi terlihat seperti cap nomor | Nomor resi, kode arsip `LADS/FT/1925/031`, tanggal stempel |

### Skala

| Elemen | Ukuran | Catatan |
| --- | --- | --- |
| Hero h1 | `clamp(40px, 5.2vw, 64px)` | line-height 1.04, letter-spacing -0.025em, `<em>` miring warna `--ink-soft` |
| Judul section | `clamp(30px, 3.6vw, 44px)` | maks 18ch |
| Judul section bertumpuk | `clamp(28px, 3vw, 36px)` | Galeri, Lacak, Unduhan, FAQ |
| Teks isi | 16px | line-height 1.6 |
| Deskripsi section | 16,5px | warna `--muted`, maks 44ch |
| Nav, tombol | 15px | weight 500 (nav), 600 (tombol, tab aktif) |
| Eyebrow / kicker | 14px | weight 600, warna `--brass-text`, diawali garis kuningan 28×2px |

### Aturan

- Judul selalu serif, isi selalu sans. Jangan dibalik.
- Mono hanya untuk data yang memang berupa kode atau nomor. Jangan dipakai untuk judul atau gaya "terminal".
- Tidak ada label huruf kapital dengan jarak huruf lebar.
- Lebar baris dibatasi (`max-width` dalam `ch`) supaya nyaman dibaca.

---

## 4. Tata letak dan spasi

- **Container:** `max-width: 1200px`, padding samping 32px.
- **Section:** padding 96px atas-bawah (`.section`).
- **Header:** tinggi 72px (`--header-h`), sticky. `scroll-padding-top` sama dengan tinggi header, jadi section mendarat tepat di bawah tab navbar.
- **Kepala section:** judul + deskripsi, jarak ke konten 40px (28px untuk versi bertumpuk).
- **Hero:** grid 2 kolom `1.08fr / 0.92fr`, gap 56px.
- Ruang kosong dipakai sebagai pemisah, bukan sisa. Jangan mengisinya dengan dekorasi.

### Komposisi per section (jangan diseragamkan)

| Section | Komposisi |
| --- | --- |
| Hero | Teks + pencarian besar di kiri, tumpukan kartu arsip interaktif di kanan, foto ruang arsip sebagai latar |
| Katalog Layanan | Lemari laci katalog di kiri + satu kartu indeks pratinjau di kanan |
| Galeri Arsip | Masonry 3 kolom, tiap arsip dalam bingkai passe-partout + label museum |
| Alur Layanan | Section gelap, foto + langkah alur |
| Lacak Status | Lembar disposisi dengan 4 stempel tahap |
| Unduhan | Daftar 2 kolom |
| FAQ | Accordion, lebar maks 920px |
| Ajukan Layanan | Form ringkas + visual stempel dan slip resi |

---

## 5. Bentuk, radius, dan bayangan

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| `--radius` | 14px | Kartu besar, panel |
| `--radius-sm` | 10px | Elemen kecil, input |
| (langsung) | 6px | Tombol `.btn` |
| (langsung) | 999px | Hanya tombol ikon bulat `.icon-btn` dan stempel |

- **Tab map** memakai mask SVG `--tab-mask` (lengkung di kedua sisi atas). Dipakai di nav, `.nav-cta`, tab form, dan `::before` setiap section `.folder` (teks dari atribut `data-tab`).
- Tidak ada elemen berbentuk pil. Radius berbeda menandakan level yang berbeda.

| Bayangan | Dipakai untuk |
| --- | --- |
| `--shadow-sm` | Kartu dalam keadaan diam |
| `--shadow` | Kartu saat hover/terangkat, kartu indeks |
| `--shadow-lg` | Modal dan lightbox saja |

Semua bayangan berwarna hijau tinta transparan, bukan hitam.

---

## 6. Komponen

### Tombol

| Kelas | Tampilan | Kapan dipakai |
| --- | --- | --- |
| `.btn-primary` | Latar `--ink`, teks `--paper` | Satu aksi utama per area |
| `.btn-brass` | Latar `--brass`, teks `--ink-deep` | Aksi utama di atas latar gelap (CTA, lightbox) |
| `.btn-ghost` | Transparan, border `--line-strong` | Aksi kedua di latar terang |
| `.btn-ghost-light` | Transparan, border kertas | Aksi kedua di latar gelap |

Tinggi minimal 46px. Teks tombol harus spesifik ("Ajukan Layanan", "Lacak Sekarang", "Minta salinan digital"), bukan "Selengkapnya" atau "Mulai".

### Navbar

- Deretan tab map yang duduk di tepi bawah header.
- Tab aktif mengambil warna `--fs` section yang sedang terbuka, dengan garis tipis mengikuti bentuk tab.
- Tab aktif dihitung dari posisi scroll (bukan IntersectionObserver), diperbarui per frame.
- CTA "Ajukan Layanan" adalah tab map terakhir berwarna `--ink`.
- Semua tab `white-space: nowrap`. Kalau tab bertambah, kurangi padding, jangan biarkan teks turun baris.

### Pencarian (Smart Search)

Satu kolom besar dengan pilihan kategori (`<select>`) di dalamnya. Hasil muncul langsung di dropdown. Pintasan `/` untuk fokus. Ada pesan saat hasil kosong. Arsip galeri ikut bisa dicari dan membuka lightbox.

### Katalog layanan

Laci lemari katalog (`.drawer`) dengan pelat nomor dan pegangan. Laci aktif menampilkan kartu indeks (`.index-card`) di kanan. Hover, fokus, dan klik semuanya memilih laci.

### Galeri arsip

- Masonry `columns: 3`, gap 28px. Gambar tidak dipotong, tinggi mengikuti rasio aslinya.
- Bingkai `.g-mat`: padding 12px warna kertas + border, sedikit terangkat saat hover.
- Label `.g-label`: garis kiri kuningan, baris mono "jenis · tahun", lalu judul serif.
- **Lightbox:** gambar besar di kiri, panel label 340px di kanan (kode, judul, jenis, tahun, status akses, sumber + lisensi). Tombol aksi menyesuaikan status arsip dan membuka form dengan layanan terisi.

### Lacak status

- Bentuk lembar disposisi: kepala slip (nomor resi + status teks biasa), data pemohon, lalu 4 stempel.
- Stempel: **selesai** = cincin ganda hijau sedikit miring; **aktif** = cincin putus-putus kuningan berputar; **menunggu** = cincin putus-putus pudar.
- Garis progres di belakang stempel mengisi sesuai tahap.
- Nomor contoh ditulis sebagai tautan teks bergaris bawah, bukan badge.

### Form pengajuan (modal)

- `<dialog>` native, 3 langkah (satu hal per halaman), tab langkah berbentuk tab map.
- Langkah: 1 Jenis layanan, 2 Data pemohon, 3 Surat pengantar (seret-lepas, PDF/JPG ≤ 2 MB).
- Validasi inline per langkah; tombol "Kembali" tidak menghapus isian.
- Layar sukses: stempel segel, slip resi dengan tombol salin, dan "Lacak Sekarang".
- Tutup dengan Esc, klik latar, atau tombol X. Fokus terkunci di dalam modal dan kembali ke pemicunya.

---

## 7. Gerak dan animasi

| Aturan | Nilai |
| --- | --- |
| Kurva | `--ease: cubic-bezier(.2, .7, .2, 1)` |
| Transisi kecil (hover, warna) | 0,2 sampai 0,35 detik |
| Animasi masuk | 0,7 detik |
| Properti yang dianimasikan | Hanya `opacity` dan `transform` (plus `clip-path` pada anak elemen) |

Animasi masuk per section lewat atribut `data-anim` (dipicu IntersectionObserver, dilepas setelah 1,6 detik):

| Tipe | Dipakai di | Gerakan |
| --- | --- | --- |
| `catalog` | Katalog | Laci bergeser masuk, kartu indeks jatuh |
| `stagger` | Galeri, alur, unduhan, FAQ | Item muncul bergantian |
| `clip` | Foto alur | Terbuka seperti tirai (clip di anak, bukan di target) |
| `cta` | Visual CTA | Stempel dan slip masuk |

- Setiap animasi harus punya tujuan: mengarahkan mata ke konten yang baru masuk atau menunjukkan perubahan status.
- `prefers-reduced-motion: reduce` mematikan semua animasi dan menampilkan konten langsung.
- Jangan memakai efek berat saat scroll (filter noise SVG, `getBoundingClientRect` di tiap event scroll).

---

## 8. Gambar dan aset

- **Foto suasana:** Unsplash (lisensi Unsplash), dimuat lewat helper `IMG()` dengan ID di `PHOTOS` (`assets/js/data.js`).
- **Arsip galeri:** gambar historis Wikimedia Commons. Domain publik atau CC BY 4.0. Untuk CC BY, sumber **wajib** tampil di lightbox dan README.
- Hanya pakai gambar tanpa lisensi berbayar. Catat sumber setiap gambar baru di `data.js`.
- Semua `<img>` diberi `width`/`height`, `loading="lazy"` (kecuali di atas lipatan), dan `decoding="async"`.
- Ikon: sprite SVG garis 1,8px, `stroke: currentColor`. Pakai ikon hanya kalau artinya jelas.
- Logo dan segel: `assets/img/logo.svg`, `assets/img/seal.svg`.

---

## 9. Penulisan

- Bahasa Indonesia baku yang ramah, kalimat pendek.
- Hanya teks yang dibutuhkan juknis. Jangan menambah paragraf promosi.
- Tidak ada tanda pisah panjang (em dash) di teks antarmuka. Pakai koma, titik, atau titik dua.
- Tidak ada kata promosi kosong ("canggih", "revolusioner", "mudah sekali").
- Tidak ada angka statistik tanpa sumber. Data resi dan kode arsip adalah simulasi dan ditandai begitu di footer.
- Status ditulis sebagai teks biasa, bukan badge berbentuk kapsul.

---

## 10. Aksesibilitas

- Fokus keyboard: `outline: 3px solid var(--brass)` dengan offset 2px. Di tab navbar, fokus ditandai garis bawah tebal (karena mask memotong outline).
- Ada skip link ke konten utama.
- Semua kontrol bisa dipakai dengan keyboard: `/` untuk pencarian, panah kiri/kanan di lightbox, Esc menutup dialog.
- Setiap section punya `aria-labelledby`. Dialog punya judul. Pilihan layanan memakai `role="radiogroup"`.
- Target sentuh minimal 44px.
- Saat dialog terbuka, halaman di belakang tidak bisa digulir (`html:has(dialog[open])`).

---

## 11. Responsif

| Breakpoint | Perubahan utama |
| --- | --- |
| ≤ 1080px | Hero, katalog, CTA, alur, dan unduhan jadi 1 kolom; galeri 2 kolom; lightbox 1 kolom dan bisa digulir; footer 2 kolom |
| ≤ 900px | Navbar jadi tombol menu (daftar tab vertikal), kepala section ditumpuk |
| ≤ 720px | Container padding 20px, section padding 72px, tab section lebih kecil (tinggi 38px, teks 13px), form dan tombol selebar layar, footer 1 kolom |
| ≤ 420px | Subjudul brand disembunyikan |

Juknis menguji di 360, 768, 1024, dan 1440px. Setiap perubahan desain dicek di keempat ukuran itu dan tidak boleh ada scroll horizontal.

> **Catatan:** sejak v6 pengerjaan fokus di desktop. Beberapa aturan mobile di CSS masih menyasar kelas lama (`.timeline`, `.step`), jadi stempel Lacak Status dan masonry galeri belum punya aturan khusus di ≤ 720px. Ini perlu dicek sebelum final 15 Desember.

---

## 12. Yang tidak boleh

- Badge kapsul untuk status, tanggal, atau label.
- Filter kategori berbentuk chip di katalog (cukup satu `<select>` di pencarian).
- Gradien biru-ungu, glow, atau glassmorphism.
- Kartu yang semuanya identik di setiap section.
- Latar pola grid atau kertas milimeter.
- Ilustrasi generik (Undraw, karakter 3D).
- Tautan navbar ke section yang tidak ada.
- Tombol yang tidak melakukan apa-apa.
