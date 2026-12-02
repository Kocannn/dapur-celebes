# Catatan Kurasi Data Resep

Setiap perubahan, perbaikan tipografi, atau catatan placeholder terhadap konten sumber `Resep_Seed.pdf` dicatat di sini.

| Resep | Field | Sebelum → Sesudah | Alasan |
|---|---|---|---|
| `tobaro-dange-sagu` | `bahan`, `langkah`, `tips`, `sumber` | Salin persis dari contoh Bab 6 PRD + lengkapi 2 referensi dari Bab 7.2 | `Resep_Seed.pdf` tidak tersedia di repo; contoh Bab 6 memakai teks sumber asli. Tipografi `1/2` mengikuti aturan Bab 7 |
| `tobaro-dange-ketan-hitam` | `langkah`, `statusKonten` | Ringkasan Bab 7.2 → 5 langkah sementara; `statusKonten: "perlu-konfirmasi"` | **PLACEHOLDER:** langkah diturunkan dari ringkasan PRD Bab 7.2 karena `Resep_Seed.pdf` belum tersedia di repo — ganti dengan teks PDF lalu ubah status ke `siap` |
| `sup-ubi-khas-palu` | `bahan`, `langkah`, `statusKonten` | Isi rusak (duplikat Dange Ketan Hitam di PDF) → dikosongkan (`[]`); `statusKonten: "belum-lengkap"` | Ditahan dari publikasi (FR-14 / Bab 15.2) sampai isi asli diterima |
| `bubur-kaili` | `langkah`, `statusKonten` | Ringkasan Bab 7.2 → 7 langkah sementara; `statusKonten: "perlu-konfirmasi"` | **PLACEHOLDER:** langkah diturunkan dari ringkasan PRD Bab 7.2 karena `Resep_Seed.pdf` belum tersedia di repo — ganti dengan teks PDF lalu ubah status ke `siap` |
| `bubur-kaili` | `bahan` (cabai rawit) | Tidak tercantum di daftar bahan, disebut pada langkah ke-4 → tetap tidak ditambahkan | Menunggu konfirmasi takaran cabai rawit dari pemilik proyek; tidak mengarang takaran (Bab 7) |
| `bubur-kaili` | `bahan` (daun kelor) | Tercantum tanpa jumlah → dibiarkan apa adanya | Tidak menambah takaran karangan sesuai aturan Bab 7 |
| `bolu-paranggi` | `langkah`, `statusKonten` | Ringkasan Bab 7.2 → 10 langkah sementara; `statusKonten: "perlu-konfirmasi"` | **PLACEHOLDER:** langkah dipecah dari ringkasan PRD Bab 7.2 agar sesuai jumlah kanonik (10) karena `Resep_Seed.pdf` belum tersedia di repo — ganti dengan teks PDF lalu ubah status ke `siap` |
| `sarabba` | `langkah`, `statusKonten` | Ringkasan Bab 7.2 → 10 langkah sementara; `statusKonten: "perlu-konfirmasi"` | **PLACEHOLDER:** langkah dipecah dari ringkasan PRD Bab 7.2 agar sesuai jumlah kanonik (10) karena `Resep_Seed.pdf` belum tersedia di repo — ganti dengan teks PDF lalu ubah status ke `siap` |
| Semua resep | `waktuMenit`, `porsi` | Tidak ada di sumber → `null` | Tidak mengarang angka; tampil disembunyikan hingga dilengkapi manual (FR-07) |
| Semua resep | `gambar` | Belum tersedia → `null` | Menampilkan ilustrasi pola pengganti resmi sampai foto asli tersedia (Bab 10.7, 15.4) |
