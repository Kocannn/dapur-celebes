# Ebook Resep Kuliner Sulawesi (`dapur-celebes`)

Website ebook resep statis (frontend-only) sebagai pendamping hampers **kue bagea** dan **gula semut**. Dibangun dengan Vite, React, TypeScript, Tailwind CSS v4, shadcn/ui, `lucide-react`, dan `react-router-dom`. Tanpa login, tanpa backend — seluruh konten dibaca dari `public/recipes.json` dan `public/site.json`.

## Perintah Utama

```bash
npm install        # Pasang dependensi
npm run dev        # Jalankan server pengembangan lokal
npm run validate   # Validasi skema recipes.json & site.json
npm run lint       # Pemeriksaan ESLint
npm run build      # Kompilasi TypeScript & build produksi ke dist/
npm run preview    # Pratinjau hasil build produksi lokal
```

## Struktur Penting

- `public/recipes.json` — satu-satunya sumber data resep.
- `public/site.json` — judul ebook, teks halaman tentang, dan kontak publik.
- `public/_redirects` — aturan SPA fallback untuk Netlify (`/* /index.html 200`).
- `public/sitemap.xml` — sitemap statis rute terbit.
- `public/ilustrasi/` — ilustrasi pengganti resmi selama foto asli belum tersedia.
- `scripts/validate-resep.mjs` — skrip validasi data sebelum deploy.
- `netlify/functions/kirim-resep.mts` — endpoint kontribusi resep tanpa login (membuat Pull Request ke GitHub untuk di-ACC admin; lihat [Panduan Pengelola](docs/panduan-pengelola.md#6-kontribusi-resep-dari-pengunjung-tanpa-login)).

## Dokumentasi Pengelola

- [Panduan Pengelola (edit JSON, ganti foto, deploy)](docs/panduan-pengelola.md)
- [Catatan Kurasi Data Resep](docs/kurasi.md)
- [Daftar Periksa Uji Penerimaan & Rilis QR](docs/uji-penerimaan.md)
