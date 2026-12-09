# Audit instruksi tugas

## Ketentuan yang ditemukan dalam PDF

1. Aplikasi bernama **Laporan Kondisi Lapangan**, dibuat dengan React Native dan Expo menggunakan TypeScript.
2. Data disimpan secara lokal/offline di SQLite (`laporan_lapangan.db`).
3. Model laporan memiliki `id`, `lokasi`, `kondisi`, `deskripsi`, dan `tanggal`.
4. Pilihan kondisi dibatasi pada `Aman`, `Perlu Perbaikan`, dan `Bahaya`.
5. Implementasikan Create, Read, Update, dan Delete.
6. Antarmuka memuat form lokasi, pilihan status, catatan, daftar tersimpan, dan tindakan edit/hapus.
7. Gunakan API async modern Expo SQLite (`openDatabaseAsync`, `execAsync`, `runAsync`, `getAllAsync`).

## Catatan audit atas contoh kode PDF

- Pemanggilan `setup()` di dalam `useEffect` tidak menangani kegagalan membuka database; aplikasi dapat menghasilkan unhandled rejection bila inisialisasi gagal.
- Penulisan tipe kondisi pada fungsi tambah/ubah sebagai `string` terlalu longgar. Implementasi ini memakai union type agar nilai status sesuai pilihan tugas.
- Lokasi contoh hanya diperiksa saat kosong, tetapi spasi saja masih lolos. Implementasi memangkas spasi dan menolak lokasi kosong.
- Contoh tidak mencegah beberapa operasi tulis dilakukan bersamaan dan tidak memberikan keadaan proses simpan. Implementasi menonaktifkan tombol saat simpan berlangsung dan menangani error CRUD.
- Nama tabel contoh belum membatasi nilai kondisi. Implementasi menambahkan `CHECK` constraint agar data status selalu valid.
- Tanggal contoh meminta format tanggal bersama jam melalui `toLocaleDateString`; implementasi menggunakan `toLocaleString` untuk menampilkan keduanya.
- Tampilan contoh menggunakan elemen dasar tanpa ringkasan jumlah atau keadaan loading/error. Implementasi menambahkan ringkasan dan umpan balik tersebut sambil mempertahankan form dan daftar yang diminta.

## Hasil terhadap ketentuan

Semua fitur dan kolom wajib tercakup. Query tulis memakai parameter binding, data diurutkan terbaru lebih dulu, dan konfirmasi hapus ditampilkan sebelum penghapusan. Aplikasi menargetkan Android/iOS melalui Expo; penyimpanan database offline tidak membutuhkan koneksi internet setelah aplikasi terpasang.
