# Daftar Periksa Uji Penerimaan & Rilis QR (Fase 3)

Pengujian ini dijalankan oleh pemilik proyek **pada situs produksi Netlify** (bukan pratinjau lokal) sebelum mencetak QR pada kemasan hampers.

- **URL Produksi Netlify Final (dikunci):** `____________________________________________`
- **Tanggal Uji:** `________________`

---

## A. 13 Kriteria Penerimaan (PRD Bab 12)

- [ ] **1. Scan-to-recipe:** QR contoh yang dicetak di kertas biasa membuka halaman sampul dalam sekali pindai pada minimal **3 perangkat Android** dan **1 iPhone** pada pencahayaan ruangan normal.
- [ ] **2. Kelengkapan konten:** 5 resep berstatus terbit tampil lengkap; perbandingan bahan dan langkah terhadap `Resep_Seed.pdf` tidak menemukan satu pun item hilang atau bertambah tanpa catatan di `docs/kurasi.md`.
- [ ] **3. Penahanan konten (Sup Ubi):** Sup Ubi tidak muncul di daftar isi maupun pencarian, dan URL langsung `/resep/sup-ubi-khas-palu` menampilkan halaman *"Resep belum tersedia"*.
- [ ] **4. Alur baca:** Dari sampul (`/`), pembaca mencapai langkah memasak resep mana pun dalam maksimal **3 ketukan** (Sampul → Daftar Isi → Kartu Resep).
- [ ] **5. Checklist bahan:** Mencentang bahan, memuat ulang (refresh) halaman, lalu kembali — centang tetap tersimpan di perangkat yang sama; tombol *Reset centang* mengosongkan centang.
- [ ] **6. Pencarian & filter:** Pencarian kata kunci (mis. *"sagu"*, *"jahe"*) menemukan resep yang cocok; filter *"Minuman Hangat"* hanya menampilkan Sarabba; pencarian tanpa hasil menampilkan pesan ramah dan tombol *"Tampilkan semua resep"*.
- [ ] **7. Navigasi berurutan:** Tombol *Resep Berikutnya* dari resep pertama membuka resep kedua sesuai urutan, hingga resep terakhir (tombol berikutnya mengarah ke Daftar Isi). Refresh pada URL `/resep/<id>` tidak menghasilkan 404.
- [ ] **8. Performa:** Halaman sampul terbaca (LCP) ≤ 2,5 detik pada simulasi 4G; total unduhan awal ≤ 500 KB di luar foto resep; setiap foto ≤ 200 KB.
- [ ] **9. Aksesibilitas dasar:** Kontras teks isi ≥ 4,5:1; seluruh halaman terbaca pada lebar **360 px** tanpa geser horizontal; judul tab (`document.title`) dan meta description berubah sesuai rute.
- [ ] **10. Berbagi:** Tombol *Bagikan* membuka panel bagikan perangkat atau menyalin tautan dengan pesan *"Tautan tersalin"*; tautan membuka tepat resep tujuan; pratinjau halaman sampul di WhatsApp menampilkan Open Graph statis.
- [ ] **11. Penahanan Sup Ubi sesuai Bab 15.2:** Terkonfirmasi ditahan sampai isi asli disetujui.
- [ ] **12. Pemeliharaan:** Pengelola non-teknis dapat **menambah, mengubah, dan menghapus** satu resep uji mengikuti `docs/panduan-pengelola.md`, lulus `npm run validate`, dan tampil benar setelah deploy ulang.
- [ ] **13. Tanpa kebocoran lingkup:** Tidak ada halaman login, formulir input data pengguna, atau pelacak pihak ketiga aktif.

---

## B. Aturan Pembuatan & Uji Cetak QR Code (PRD Bab 10.8)

- [ ] URL produksi Netlify sudah final dan **tidak akan diubah lagi**.
- [ ] URL di `public/sitemap.xml` sudah diganti dari placeholder ke URL produksi final.
- [ ] QR dibuat dari URL akar (`https://<domain-final>/`) dengan tingkat koreksi kesalahan (error correction) menengah–tinggi (M atau Q/H).
- [ ] QR dicetak contoh pada **ukuran dan bahan kemasan akhir**, diberi ruang kosong (*quiet zone*), tidak di lipatan/lengkungan/permukaan mengilap.
- [ ] Alamat website pendek tertulis di bawah QR sebagai cadangan manual.
- [ ] Kalimat ajakan di dekat QR menyebut ebook sebagai **pendamping hampers bagea dan gula semut** (bukan klaim resep berbahan bagea/gula semut).
- [ ] Cetakan contoh lulus pindai pada beberapa HP (termasuk kelas bawah) dalam cahaya terang dan redup.
