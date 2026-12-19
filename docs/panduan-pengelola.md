# Panduan Pengelola — Mengubah Resep & Menerbitkan Ulang

Seluruh isi ebook diatur lewat **dua berkas JSON** di folder `public/`. Tidak perlu mengubah kode tampilan.

## 1. Menambah, Mengubah, atau Menghapus Resep (`public/recipes.json`)

- **Menambah resep:** salin satu blok `{ ... }` di dalam tanda `[ ... ]`, pisahkan dengan koma `,`, lalu isi datanya.
- **Mengubah resep:** edit teks `judul`, `deskripsi`, `bahan`, `langkah`, `tips`, atau `sumber` langsung. **Jangan mengubah `id`** resep yang sudah terbit agar tautan yang dibagikan tidak rusak.
- **Menghapus / menahan resep:** hapus blok resepnya, atau ubah `"statusKonten": "belum-lengkap"` bila ingin menahannya sementara.
- **Kategori yang diizinkan:** `Kudapan Panggang`, `Makanan Berkuah`, `Bubur Tradisional`, `Kue Tradisional`, `Minuman Hangat`.

Contoh satu entri resep:

```json
{
  "id": "nama-resep-unik",
  "judul": "Nama Resep",
  "asal": "Palu",
  "kategori": "Kudapan Panggang",
  "deskripsi": "Ringkasan 1–2 kalimat tentang hidangan.",
  "gambar": null,
  "waktuMenit": null,
  "porsi": null,
  "bahan": ["250 gram bahan A", "1/2 sdt garam"],
  "langkah": ["Langkah pertama.", "Langkah kedua."],
  "tips": [],
  "sumber": [{ "label": "Nama Sumber", "url": "" }],
  "statusKonten": "siap"
}
```

## 2. Mengganti Foto Resep atau Sampul

1. Kompres foto hingga ukuran **maksimal 200 KB** (disarankan format `.jpg` atau `.webp`, rasio 16:9).
2. Simpan foto di `public/foto/<id>.jpg` (misalnya `public/foto/sarabba.jpg`).
3. Di `public/recipes.json`, ubah `"gambar": null` menjadi `"gambar": "/foto/sarabba.jpg"`.
4. Untuk foto sampul hampers, simpan di `public/foto/sampul.jpg` lalu isi `"gambarSampul": "/foto/sampul.jpg"` di `public/site.json`.

## 3. Mengubah Judul Ebook, Teks Tentang, dan Nomor WhatsApp (`public/site.json`)

- Edit `judul`, `subjudul`, `namaProyek`, atau bagian `tentang` di `public/site.json`.
- Untuk mengaktifkan tombol WhatsApp, isi `kontak.whatsapp` dengan angka internasional **tanpa tanda `+`**, misalnya `"6281234567890"`. Bila dikosongkan (`""`), tombol WhatsApp otomatis disembunyikan.

## 4. Memperbarui Sitemap (`public/sitemap.xml`)

Saat menambah atau menerbitkan resep baru (misalnya Sup Ubi), tambahkan `<url><loc>URL_FINAL/resep/<id></loc></url>` di `public/sitemap.xml`.

## 5. Validasi & Terbitkan Ulang (Deploy) ke Netlify

Jalankan perintah berikut sebelum unggah / push:

```bash
npm run validate
npm run build
```

- Jika `npm run validate` menunjukkan kesalahan, perbaiki baris JSON sesuai pesan yang tampil.
- Jika Netlify terhubung ke Git: cukup `git push` dan Netlify otomatis membangun dengan Build command `npm run build` dan Publish directory `dist`.
- Jika unggah manual (Netlify Drop): unggah seluruh isi folder `dist/`.
