# Aplikasi Laporan Kondisi Lapangan

Aplikasi React Native dengan Expo dan TypeScript untuk mencatat kondisi lokasi secara offline. Data laporan disimpan di SQLite lokal perangkat.

## Fitur

- Tambah laporan dengan lokasi, kondisi, deskripsi, dan waktu pencatatan.
- Tampilkan daftar laporan terbaru beserta ringkasan kondisi.
- Ubah dan hapus laporan.
- Validasi lokasi wajib diisi dan pilihan status sesuai ketentuan tugas.

## Menjalankan di Windows

Pada komputer ini tersedia Node.js 24 LTS portable di `.tools/node-v24.22.3-win-x64`. Node dan dependensi lokal diabaikan GitHub agar repositori hanya memuat berkas sumber. Jika menjalankan hasil clone di komputer lain, pasang Node.js minimal 22.13; skrip akan menggunakan Node.js sistem bila runtime portable tidak ada.

1. Buka folder proyek di File Explorer.
2. Klik dua kali `Start-App.cmd`.
3. Pindai QR code dengan Expo Go. Untuk iPhone fisik, akun Expo CLI dan Expo Go harus sama. Ponsel dan laptop harus berada di jaringan Wi-Fi yang sama.

Skrip akan memasang dependensi saat pertama kali dijalankan. Untuk memasang ulang dependensi, klik `Install-Dependencies.cmd`. Jika jaringan memblokir koneksi lokal, jalankan `Start-App.cmd -Tunnel`.

Pemeriksaan proyek dapat dijalankan dengan `Start-App.cmd -Check`.

## Berkas utama

- `App.tsx`: layar formulir, ringkasan, daftar laporan, dan aksi CRUD.
- `database.ts`: model data, inisialisasi tabel SQLite, serta operasi CRUD asynchronous.
- `app.json`: konfigurasi aplikasi Expo.
- `AUDIT.md`: audit implementasi terhadap instruksi tugas.
