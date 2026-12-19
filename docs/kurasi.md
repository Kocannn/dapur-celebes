# Catatan Kurasi Data Resep

Sumber konten resep saat ini adalah `Resep Seed.docx`. Dokumen ini mencatat keputusan kurasi terhadap isi sumber; angka yang tidak tersedia tidak diisi dengan karangan.

| Resep | Field | Perubahan | Alasan |
|---|---|---|---|
| `tobaro-dange-sagu` | `deskripsi`, `bahan`, `langkah`, `sumber` | Diselaraskan dengan `Resep Seed.docx`; 4 bahan, 6 langkah; `statusKonten: "siap"` | Sumber asli tersedia; referensi Budaya Indonesia dan dua unggahan Instagram dicantumkan |
| `tobaro-dange-ketan-hitam` | `deskripsi`, `langkah`, `sumber`, `statusKonten` | Placeholder diganti teks asli; 6 bahan, 5 langkah; `perlu-konfirmasi` → `siap` | Sumber asli tersedia; referensi sama dengan Tobaro Dange Sagu |
| `sup-ubi-khas-palu` | `deskripsi`, `bahan`, `langkah`, `sumber` | 22 bahan, 7 langkah; bahan mie menjadi `2 bungkus mie telur`; `statusKonten: "siap"` | Diselaraskan dengan docx; referensi Cookpad, Budaya Indonesia, GalaPos, dan TikTok dilengkapi |
| `bubur-kaili` | `deskripsi`, `bahan`, `langkah`, `sumber`, `statusKonten` | Placeholder diganti teks asli; 11 bahan, 7 langkah; `perlu-konfirmasi` → `siap` | Sumber asli tersedia; empat referensi dicantumkan |
| `bubur-kaili` | `bahan` (cabai rawit) | Tetap tidak ditambahkan | Docx menyebut cabai rawit pada langkah ke-4 tanpa takaran bahan; tidak mengarang takaran |
| `bubur-kaili` | `bahan` (daun kelor) | Dibiarkan tanpa jumlah | Docx mencantumkan daun kelor tanpa takaran |
| `bolu-paranggi` | `deskripsi`, `bahan`, `langkah`, `sumber`, `statusKonten` | Placeholder diganti teks asli; 9 bahan, 10 langkah; air menjadi `1,5–1,75 gelas`; `perlu-konfirmasi` → `siap` | Sumber asli tersedia; referensi hanya berupa nama sumber tanpa URL, jadi `url` dibiarkan kosong |
| `sarabba` | `deskripsi`, `bahan`, `langkah`, `sumber`, `statusKonten` | Placeholder diganti teks asli; 9 bahan, 10 langkah; `perlu-konfirmasi` → `siap` | Sumber asli tersedia; referensi hanya berupa nama sumber tanpa URL, jadi `url` dibiarkan kosong |
| Semua resep | `waktuMenit`, `porsi` | Tetap `null` bila tidak ada di sumber | Tidak mengarang angka; tampil disembunyikan hingga dilengkapi manual (FR-07) |
| Semua resep | `gambar` | Sudah tersedia untuk 6 resep | Foto/ilustrasi resep sudah dipetakan sesuai entri |
