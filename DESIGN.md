# Catatan Desain Antarmuka Inventaris Perangkat Lab Jaringan

Reading this as: meja kerja inventaris perangkat rak dan kalkulator subnet untuk asisten laboratorium jaringan kampus, dalam gaya lembar aset teknis yang terstruktur dan kontras tajam, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

## Alasan Keputusan Visual

1. Palet dasar memakai abu batu netral (`#F8FAFC` dan `#FFFFFF` pada mode terang, `#020617` dan `#1E293B` pada mode gelap) supaya kode aset dan notasi CIDR mudah dipindai dalam waktu lama.
2. Satu warna aksen tembaga kabel (`#9A3412` dengan teks putih rasio 7.31:1 pada mode terang, `#FB923C` dengan teks gelap rasio 7.89:1 pada mode gelap) dipilih hanya untuk tombol simpan, unduh CSV, serta indikator fokus keyboard.
3. Tombol pengalih tema terang dan gelap ditempatkan di bagian kepala halaman karena pendataan dilakukan di ruang kelas terang maupun ruang rak server yang minim cahaya.
4. Tipografi memisahkan teks antarmuka umum (`Segoe UI` / `system-ui`) dari motif identitas teknis berhuruf lebar tetap (`Consolas`) pada kode aset, sandi posisi rak (`FT-L2-R01-U06`), VLAN ID, dan alamat IPv4/CIDR.
5. Susunan halaman menempatkan tabel inventaris penuh beserta penyaring kondisi di bagian atas sebagai titik fokus utama, lalu memecah bagian bawah secara asimetris 7 banding 5 antara formulir CRUD dan kalkulator subnet CIDR (RHYTHM 2).
6. Setiap batas bidang input memakai warna tepi berasio kontras di atas 3:1 dengan sudut tegas `4px` hingga `6px` tanpa efek kabur kaca atau bayangan tebal.
7. Lapisan dasar CSS menetapkan `cursor: pointer` pada semua elemen interaktif aktif guna mengoreksi reset bawaan Tailwind Preflight, ditambah tinggi sentuh minimum `44px` untuk penggunaan layar ponsel.
8. Tampilan tabel memiliki keadaan memuat, keadaan kosong (baik saat daftar kosong maupun hasil filter nihil), serta keadaan galat pemulihan penyimpanan lokal secara eksplisit.
