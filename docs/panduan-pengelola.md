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

## 6. Kontribusi Resep dari Pengunjung (Tanpa Login)

Pengunjung dapat mengirim resep baru lewat halaman `/kirim-resep`. Server (Netlify Function `/api/kirim-resep`) memvalidasi data, mengonversi ulang foto menjadi WebP tanpa metadata EXIF, lalu menulis entri resep ke `public/recipes.json` (dan foto ke `public/foto/<id>.webp`) pada **branch baru + Pull Request** ke GitHub. Server tidak pernah menulis langsung ke branch `main`.

### Alur Moderasi Admin

1. Buka tab **Pull Requests** di GitHub dan saring label `kontribusi`.
2. Periksa diff `public/recipes.json` (ejaan, kelengkapan bahan/langkah, bebas spam) dan foto di `public/foto/<id>.webp` (jika ada).
3. Buka tautan **Deploy Preview** dari Netlify di PR tersebut untuk mengecek tampilan resep secara langsung.
4. **Menyetujui (ACC):** klik **Merge pull request**. Netlify akan otomatis membangun ulang dan menerbitkan resep. Setelah itu, tambahkan URL resep baru ke `public/sitemap.xml` bila diperlukan.
5. **Menolak:** klik **Close pull request**, lalu klik **Delete branch** agar branch kontribusi tidak menumpuk.
6. Bila ada beberapa PR antre bersamaan, workflow `.github/workflows/sinkron-kontribusi.yml` akan otomatis menyinkronkan PR lain terhadap `main` setiap kali `public/recipes.json` di `main` diperbarui sehingga konflik merge teratasi otomatis.

### Pengaturan Awal (Wajib Sebelum Aktif)

#### A. Buat Fine-Grained Personal Access Token (PAT) di GitHub

1. Buka **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Atur **Expiration** (mis. 90 hari; catat pengingat untuk rotasi berkala).
3. Pada **Repository access**, pilih **Only select repositories** → pilih `Kocannn/dapur-celebes` saja.
4. Pada **Repository permissions**, berikan **hanya**:
   - **Contents:** Read and write
   - **Pull requests:** Read and write
   - (Metadata: Read-only otomatis aktif)
5. Salin token lalu simpan **hanya** di Environment Variables Netlify dengan nama `GITHUB_TOKEN` (jangan pernah memakai prefix `VITE_` atau menaruhnya di kode/Git).

#### B. Buat Label `kontribusi` & Aktifkan Branch Protection di GitHub

1. Di tab **Issues → Labels**, buat label baru bernama `kontribusi` (huruf kecil).
2. Di **Settings → Branches** (atau **Rulesets**), lindungi branch `main`:
   - Aktifkan **Require a pull request before merging**.
   - Nonaktifkan force push dan penghapusan branch.
   - Izinkan admin bypass bila pengelola ingin merge tanpa reviewer tambahan.
   - Dengan perlindungan ini, bahkan jika `GITHUB_TOKEN` bocor, tidak ada pihak yang bisa mendorong perubahan langsung ke `main` tanpa persetujuan admin.

#### C. Aktifkan Cloudflare Turnstile (Anti-Bot)

1. Buka [Cloudflare Dashboard → Turnstile](https://dash.cloudflare.com/) dan buat widget baru.
2. Daftarkan domain situs Netlify Anda (termasuk domain pratinjau jika diperlukan).
3. Salin **Site Key** ke variabel Netlify `VITE_TURNSTILE_SITE_KEY` dan **Secret Key** ke `TURNSTILE_SECRET_KEY`.

#### D. Variabel Lingkungan Netlify & Deploy Previews

Di **Netlify → Site configuration → Environment variables**, isi seluruh variabel berikut (lihat contoh di `.env.example`):

- `VITE_TURNSTILE_SITE_KEY` — Site Key Turnstile (terbuka ke browser)
- `TURNSTILE_SECRET_KEY` — Secret Key Turnstile (rahasia server)
- `GITHUB_TOKEN` — Fine-grained PAT GitHub (rahasia server)
- `GITHUB_REPO` — `Kocannn/dapur-celebes`
- `GITHUB_BASE_BRANCH` — `main` (opsional)
- `KONTRIBUSI_SALT` — string acak panjang (minimal 32 karakter, mis. hasil `openssl rand -hex 32`) untuk hash IP rate-limit
- `KONTRIBUSI_ORIGIN_TAMBAHAN` — opsional, daftar origin tambahan dipisah koma jika situs diakses dari domain kustom selain `URL` Netlify

Pastikan **Deploy Previews** aktif di **Site configuration → Build & deploy → Continuous deployment** agar admin bisa meninjau setiap PR kontribusi sebelum merge.

#### E. Rotasi Token

Saat masa berlaku `GITHUB_TOKEN` mendekati habis (atau dicurigai bocor), buat token baru dengan izin yang sama, perbarui nilai `GITHUB_TOKEN` di Netlify, lakukan redeploy, lalu cabut (revoke) token lama di GitHub.
