# CRUD Inventaris Router dan Perangkat Lab

Aplikasi web berbasis React dan TypeScript untuk mencatat inventaris perangkat jaringan laboratorium seperti router, switch manageable, access point, serta kabel trunk SFP. Setiap baris perangkat menyimpan alokasi VLAN ID IEEE 802.1Q dan sandi posisi rak fisik yang diterjemahkan otomatis ke nama gedung, lantai, nomor rak, serta slot unit. Aplikasi ini juga menyertakan kalkulator subnet IPv4/CIDR terintegrasi dan pengunduhan laporan inventaris dalam format CSV.

## Teknologi yang Digunakan

- Antarmuka: React 18, TypeScript 5, Tailwind CSS 3
- Perkakas Build: Vite 5, PostCSS, Autoprefixer
- Penyimpanan Klien: `localStorage` peramban dengan pemulihan data contoh laboratorium

## Fitur Utama

- Pencatatan, pengubahan, dan penghapusan perangkat rak dengan validasi duplikasi kode aset, format IPv4/CIDR, serta rentang VLAN 1 sampai 4094
- Penerjemahan otomatis sandi posisi rak (misalnya `FT-L2-R01-U06`) dan pengelompokan segmen fungsi VLAN pada tabel maupun pratinjau formulir
- Penyaringan cepat berdasarkan kata kunci, kategori perangkat, serta kondisi fisik (`aktif`, `cadangan`, `perbaikan`)
- Kalkulator subnet IPv4/CIDR berbasis operasi bitwise 32-bit tak bertanda yang mendukung prefix `/0` hingga `/32` termasuk tautan titik-ke-titik `/31` RFC 3021
- Ekspor daftar perangkat yang sedang tampil ke berkas CSV siap buka di aplikasi lembar sebar
- Pengalih mode terang dan gelap dengan dukungan navigasi keyboard penuh

## Cara Menjalankan secara Lokal

Pastikan Node.js versi 18 ke atas sudah terpasang, kemudian jalankan perintah berikut:

```bash
npm install
npm run dev
```

Buka alamat `http://localhost:5174` di peramban. Untuk memeriksa tipe TypeScript dan membuat bundel produksi:

```bash
npm run build
npm run preview
```

## Lisensi

Proyek ini dilisensikan di bawah Lisensi MIT. Lihat berkas `LICENSE` untuk rincian hak cipta Fauzan Aidil Luthfi (2026).
