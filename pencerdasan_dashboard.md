# Panduan Memahami Dashboard Seismik Indonesia (Versi Final)

Dokumen ini menjelaskan isi setiap bagian di [index.html](index.html) dan [indonesia_seismic_hazard_map.html](indonesia_seismic_hazard_map.html) dengan bahasa sederhana agar seluruh anggota tim bisa membaca dan menjelaskannya dengan lancar.

---

## Inti Proyek dalam Satu Kalimat

Kami mengolah **314.023 catatan gempa Indonesia (1960 s.d. 2024)** dan membagi seluruh Indonesia menjadi **7.017 petak sarang lebah (Uber H3)** berukuran sama (~253 km²) untuk memberi **skor bahaya 0 sampai 100**, lalu membandingkannya dengan kepadatan penduduk, potensi tsunami, dan zona penyimpan tegangan.

---

## Peta Navigasi (Sidebar Kiri)

Dashboard memiliki 6 menu utama di sidebar kiri, plus 2 tombol bawah (**Mode Gelap** dan **Buka Peta Penuh** untuk membuka [indonesia_seismic_hazard_map.html](indonesia_seismic_hazard_map.html)):

### 1. Ringkasan (`#cerita`)
Bagian pembuka yang langsung menjawab pertanyaan utama: **"Di mana gempa paling sering dan paling mengancam warga?"**
- **4 Kartu KPI Utama:**
  - `314.023` data gempa bersih (1960 s.d. 2024, disaring dari 322.961 data mentah).
  - `7.017 petak` sarang lebah (~253 km² per petak atau sekitar setengah Jakarta, syarat minimal 10 gempa).
  - `Maluku Utara (83,5)` sebagai puncak aktivitas alam murni (17 dari 20 petak teratas, mayoritas di laut).
  - `Banten & Jawa Barat` sebagai puncak ancaman ke penduduk saat digabung kepadatan warga BPS.
- **4 Kartu Temuan Utama:** Ringkasan cepat 4 sudut pandang utama (*Bahaya Alam Murni*, *Ancaman ke Penduduk*, *Zona Potensi Tsunami 74 petak laut*, dan *Zona Menyimpan Tegangan 1.205 petak*). Setiap tombol **"Lihat daftarnya"** langsung melompat ke tabel terkait.

### 2. Cara Kerja (`#cara-kerja`)
Menjelaskan **kenapa pakai sarang lebah (Uber H3), bukan K-Means**:
- K-Means memaksa bentuk kelompok bulat, padahal jalur patahan Indonesia memanjang dan melengkung (Megathrust Sunda ~4.000 km, Busur Banda melengkung).
- 4 tahap kerja: (1) Saring data 1960 s.d. 2024 dengan PySpark, (2) Bagi menjadi 7.017 petak darat/laut, (3) Hitung skor 0 s.d. 100 dari 4 indikator, (4) Gabung data penduduk BPS, pisahkan 58,3% gempa susulan, dan kalibrasi 7 gempa raksasa.

### 3. Cek Daerahmu (`#peta-daerah`)
Panel kiri berisi **Peta SVG Interaktif 7.017 Petak**, panel kanan berisi **Bedah 4 Indikator Petak**.
- **Dropdown 3 Lapisan Warna Peta:**
  1. `Skor Bahaya Gabungan (0 s.d. 100)` -> skor akhir SHI.
  2. `Seberapa Sering Gempa Terjadi` -> total kejadian per petak.
  3. `Tegangan Batuan (Nilai b Terukur)` -> makin kecil nilainya (< 0,75), makin besar porsi gempa kuat.
- **Pencarian Kota / Provinsi:** Ketik nama kota atau provinsi (misalnya *Bandung*, *Aceh*, *Bali*), peta otomatis memperbesar wilayah tersebut dan menampilkan kartu ringkasan daerah.
- **Bedah 4 Indikator (Panel Kanan):** Menampilkan 4 batang indikator (skala 0 s.d. 100) dibanding garis rata-rata Indonesia:
  1. *Seringnya gempa* (frekuensi M >= 4,0)
  2. *Gempa dangkal* (kedalaman < 50 km, paling merusak)
  3. *Indikator nilai b* (tegangan batuan sekitar)
  4. *Gempa terbesar* (magnitudo puncak tercatat)
  Tersedia 4 tombol contoh cepat (`#1 Maluku Utara`, `#1 Risiko Warga Banten`, `#1 Tsunami Aceh`, `#20 Darat Papua`) serta lipatan *"Lihat angka teknis"* untuk referensi dosen.

### 4. Bandingkan Risiko (`#perbandingan`)
Bagian terpenting saat presentasi karena menunjukkan **pergeseran peringkat** lewat 5 tab:
1. **Ancaman ke Warga (SREI):** Puncak di daratan padat **Banten, Jawa Barat, Bali, dan DI Yogyakarta**.
2. **Bahaya Alam Murni (SHI):** Puncak di **Maluku Utara** (17 dari 20 petak teratas, mayoritas lepas pantai).
3. **Guncangan Daratan:** Khusus petak di darat (*onshore*) dengan gempa dangkal dan magnitudo kuat.
4. **Potensi Tsunami:** 10 contoh teratas dari **74 petak laut** dangkal dengan riwayat M >= 6,5 pasca-kalibrasi GCMT (**Aceh, Bengkulu, Sumatera Barat**).
5. **Zona Menyimpan Tegangan:** 10 contoh dari **1.205 petak** bertegangan tinggi (b < 0,75) yang belum melepas gempa M >= 6,0 selama 2005 s.d. 2024 (*seismic gap*).

Klik baris mana saja di tabel untuk langsung menyorot lokasinya pada peta di atas. Di bawah tabel tersedia lipatan grafik **10 provinsi dengan rata-rata skor bahaya tertinggi**.

### 5. Bukti & Validasi (`#validasi`)
Membuktikan bahwa hasil analisis bukan kebetulan:
- **2 Kartu Sorotan:** Pemisahan 58,3% gempa susulan (Gardner-Knopoff) dan lonjakan pencatatan gempa kecil pasca-2005 akibat sensor modern.
- **Tabel Validasi 6 Gempa Besar Sejarah:** Aceh 2004, Nias 2005, Yogyakarta 2006, Padang 2009, Lombok 2018, dan Palu 2018. Menunjukkan temuan audit bahwa katalog pra-2010 tersaturasi (Aceh tertulis M 7,1 padahal Mw 9,1) lalu dikalibrasi dengan GCMT/USGS.
- **Tabel 5 Uji Ketahanan Model (Uji A s.d. E):** Menguji perubahan ambang minimum gempa, pembuangan 30,24% kedalaman default (20/20 tetap bertahan), konversi/kalibrasi magnitudo, variasi ukuran heksagon (Res 4/5/6), dan pemisahan gempa susulan (korelasi Spearman tetap kuat 0,87).
- **Panel Lipat Grafik Teknis Notebook:**
  - *Grafik 1 (Sebaran Kekuatan Gempa):* Sisi kiri (M 0 s.d. 3) melengkung turun karena sensor lama kurang peka; mulai garis merah **M 4,0** ke kanan titik oranye turun lurus rapi sehingga data lengkap dan adil dihitung. Sumbu kiri memakai kelipatan sepuluh (`10^1` = 10 sampai `10^5` = 100.000 gempa).
  - *Grafik 2 (Tren 1960 s.d. 2024):* Garis ungu (M < 4,5) naik tajam setelah 2005 karena penambahan sensor modern, sedangkan gempa besar (M >= 6,0) stabil sekitar 10 s.d. 35 kali per tahun.
- **Kamus Istilah Singkat & 4 Batasan Data:** Menegaskan bahwa ini peta kerawanan wilayah (bukan ramalan tanggal gempa), keterbatasan kedalaman default, saturasi alat pra-2010, dan sebaran gempa susulan sepanjang patahan.

### 6. Pengguna (`#penggunaan`)
Menjawab **"siapa yang memakai informasi ini?"**:
- **BNPB & BPBD:** Prioritas logistik darurat, edukasi warga, dan kajian jalur evakuasi tsunami.
- **Pemda & PUPR:** Masukan evaluasi tata ruang dan standar bangunan tahan gempa di wilayah darat padat.
- **BMKG & Peneliti:** Evaluasi sensor di 1.205 petak *seismic gap* dan audit katalog sejarah.
- **Pengembang Infrastruktur & Asuransi:** Penyaringan awal risiko tapak per petak ~253 km².

### Halaman Pendukung: Peta Penuh 7.017 Petak (`indonesia_seismic_hazard_map.html`)
- Ukuran ringan **1,00 MB** (sudah dioptimalkan dari 16 MB).
- Arahkan kursor ke heksagon mana saja untuk melihat kotak info ramah awam (Skor 0 s.d. 100, kategori warna, jumlah gempa, gempa terkuat, porsi dangkal, tegangan batuan, dan faktor pemicu utama).
- Klik titik biru cyan untuk info 20 petak paling aktif, atau klik **Reset Tampilan** untuk kembali ke seluruh Indonesia.

---

## Script Singkat Presentasi Dashboard (3 s.d. 4 Menit)

Gunakan alur ini sambil menggeser [index.html](index.html) dari atas ke bawah:

1. **Buka di Ringkasan (30 detik):**
   > "Dashboard ini merangkum 314 ribu catatan gempa Indonesia tahun 1960 sampai 2024 ke dalam 7.017 petak sarang lebah berukuran sama, masing-masing diberi skor bahaya 0 sampai 100. Tujuannya memetakan prioritas mitigasi secara objektif, bukan meramal tanggal gempa."

2. **Geser ke Cara Kerja (30 detik):**
   > "Kami memakai grid heksagon Uber H3, bukan K-Means, karena K-Means memaksa bentuk bulat sedangkan jalur patahan Indonesia memanjang dan melengkung. Setiap petak dinilai dari 4 hal: seringnya gempa, porsi gempa dangkal, kekuatan terbesar, dan tegangan batuan."

3. **Demo di Cek Daerahmu (45 detik):**
   *(Ketik 1 provinsi di kotak cari, misal Jawa Barat atau Aceh, lalu ganti 1 lapisan warna peta).*
   > "Di sini pengguna bisa mencari kota atau provinsinya, peta otomatis zoom, dan panel kanan langsung membedah 4 indikator penyusun skornya dibanding rata-rata nasional. Warna peta juga bisa diganti untuk melihat jumlah gempa atau tegangan batuan."

4. **Puncak Temuan di Bandingkan Risiko (60 detik):**
   *(Klik tab: Bahaya Alam Murni -> Ancaman ke Warga -> Potensi Tsunami).*
   > "Temuan utamanya ada di perbandingan ini. Secara keaktifan alam murni, Maluku Utara mendominasi 17 dari 20 petak teratas, tapi mayoritas di laut. Begitu kami gabungkan kepadatan penduduk BPS, ancaman tertinggi ke manusia berpindah ke Banten, Jawa Barat, Bali, dan DI Yogyakarta. Sementara untuk potensi tsunami, puncaknya di laut dangkal Aceh, Bengkulu, dan Sumatera Barat."

5. **Tutup di Bukti & Validasi + Pengguna (45 detik):**
   *(Tunjukkan tabel 6 gempa sejarah dan 5 uji ketahanan; buka lipatan grafik teknis hanya jika dosen meminta).*
   > "Untuk memastikan hasilnya kokoh, kami memvalidasinya terhadap 6 gempa besar sejarah, mengkalibrasi saturasi alat pra-2010 pada Aceh 2004, dan menjalankan 5 uji ketahanan termasuk membuang 30% kedalaman default serta memisahkan 58% gempa susulan. Informasi ini ditujukan sebagai panduan awal mitigasi bagi BNPB, Pemda/PUPR, BMKG, dan pengembang infrastruktur. Terima kasih."
