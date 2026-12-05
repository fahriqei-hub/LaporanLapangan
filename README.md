# Aplikasi Laporan Kondisi Lapangan

Aplikasi mobile untuk mencatat dan memantau kondisi lapangan secara offline. Dibuat dengan React Native (Expo), TypeScript, dan SQLite.

## Deskripsi Proyek

Petugas lapangan sering mencatat temuan seperti kerusakan fasilitas, area rawan, atau kondisi peralatan di kertas atau chat yang tercecer. Catatan seperti itu sulit dicari kembali, tidak punya status yang seragam, dan tidak bisa dibuat saat tidak ada sinyal.

Aplikasi ini menyelesaikan masalah tersebut dengan:

- Menyimpan setiap laporan beserta lokasi, status kondisi, catatan, dan waktu pencatatan.
- Menyimpan data langsung di perangkat, sehingga tetap bisa dipakai tanpa koneksi internet.
- Menampilkan ringkasan jumlah laporan per status, sehingga laporan yang berbahaya cepat terlihat.

## Fitur Utama

- **Tambah laporan:** catat lokasi atau titik pantau, status kondisi, dan catatan temuan.
- **Lihat daftar laporan:** laporan terbaru tampil paling atas, lengkap dengan tanggal dan jam.
- **Ubah laporan:** perbarui data laporan yang sudah tersimpan.
- **Hapus laporan:** dilengkapi dialog konfirmasi agar tidak terhapus tidak sengaja.
- **Tiga status kondisi:** Aman, Perlu Perbaikan, dan Bahaya, masing-masing dengan warna berbeda.
- **Ringkasan dan filter:** kotak jumlah per status yang bisa diketuk untuk memfilter daftar.
- **Validasi input:** lokasi wajib diisi sebelum laporan disimpan.
- **Penyimpanan offline:** data tetap ada setelah aplikasi ditutup dan tidak memerlukan internet.

## Teknologi yang Digunakan

| Kategori | Teknologi |
|---|---|
| Bahasa | TypeScript |
| Framework | React Native, Expo |
| Database | SQLite (lewat `expo-sqlite`) |
| Pendukung | `react-native-safe-area-context` |

## Cara Instalasi dan Menjalankan

### Prasyarat

- [Node.js](https://nodejs.org) versi LTS
- [Git](https://git-scm.com)
- Aplikasi **Expo Go** di HP Android atau iOS, atau emulator Android/iOS
- Laptop dan HP terhubung ke Wi-Fi yang sama

### Langkah-langkah

1. **Clone repositori**

   ```bash
   git clone https://github.com/fahriqei-hub/weather-app.git
   cd laporan-lapangan
   ```

2. **Pasang dependensi**

   ```bash
   npm install
   ```

3. **Jalankan aplikasi**

   ```bash
   npx expo start
   ```

4. **Buka di perangkat**

   - **HP:** buka Expo Go, lalu scan QR code yang muncul di terminal.
   - **Android emulator:** tekan `a` di terminal.
   - **iOS simulator (khusus Mac):** tekan `i` di terminal.

> Jika QR code tidak bisa dipindai, jalankan `npx expo start --tunnel`.
> Dukungan SQLite pada mode web masih terbatas, jadi gunakan HP atau emulator.


## Dokumentasi

<p align="left">
  <img width="200" alt="Screenshot 1" src="https://github.com/user-attachments/assets/33b45c12-e1e8-4659-af78-d998e63664fc" />
  <img width="200" alt="Screenshot 2" src="https://github.com/user-attachments/assets/dd4b4aa9-15a3-450d-9bb5-a8f0981fec93" />
  <img width="200" alt="Screenshot 3" src="https://github.com/user-attachments/assets/1a74d09b-5221-418c-892d-824ebd7f6ed7" />
  <img width="200" alt="Screenshot 4" src="https://github.com/user-attachments/assets/67b1e7f3-f3d6-4d0a-bbfe-d175040784d0" />
</p>

## Pembuat

**Fahri Qeizal Sabil**

© 2026 Fahri Qeizal Sabil
