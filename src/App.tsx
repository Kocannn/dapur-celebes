import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { BookOpen, RotateCcw, TriangleAlert } from "lucide-react";
import { KakiSitus } from "@/components/KakiSitus";
import { KepalaRingkas } from "@/components/KepalaRingkas";
import { Button } from "@/components/ui/button";
import { DataProvider } from "@/lib/DataProvider";
import { bersihkanChecklistUsang, muatData, resepTerbit } from "@/lib/data";
import { DaftarIsi } from "@/pages/DaftarIsi";
import { DetailResep } from "@/pages/DetailResep";
import { EditResep } from "@/pages/EditResep";
import { KirimResep } from "@/pages/KirimResep";
import { Sampul } from "@/pages/Sampul";
import { Tentang } from "@/pages/Tentang";
import { TidakDitemukan } from "@/pages/TidakDitemukan";
import type { Resep, SiteData } from "@/types/resep";

type StatusMuat =
  | { tahap: "memuat" }
  | { tahap: "gagal"; pesan: string }
  | {
      tahap: "siap";
      semuaResep: Resep[];
      daftarResep: Resep[];
      site: SiteData;
    };

function ScrollKeAtas() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function App() {
  const [status, setStatus] = useState<StatusMuat>({ tahap: "memuat" });
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    let aktif = true;

    muatData()
      .then(({ resep, site }) => {
        if (!aktif) return;
        bersihkanChecklistUsang(resep);
        setStatus({
          tahap: "siap",
          semuaResep: resep,
          daftarResep: resepTerbit(resep),
          site,
        });
      })
      .catch((err: unknown) => {
        if (!aktif) return;
        const pesan =
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat data ebook.";
        setStatus({ tahap: "gagal", pesan });
      });

    return () => {
      aktif = false;
    };
  }, [percobaan]);

  function cobaLagi() {
    setStatus({ tahap: "memuat" });
    setPercobaan((n) => n + 1);
  }

  if (status.tahap === "memuat") {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <div className="flex w-full max-w-xs flex-col items-center gap-5 text-center">
          <div className="grid size-14 place-items-center rounded-2xl bg-daun text-krim shadow-[0_18px_40px_-24px_rgba(39,59,46,0.7)]">
            <BookOpen className="size-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="font-display text-xl font-semibold text-daun-tua">
              Menyiapkan ebook
            </p>
            <p className="text-sm text-muted-foreground">
              Memuat resep dan cerita dapur...
            </p>
          </div>
          <div
            className="h-1 w-44 overflow-hidden rounded-full bg-daun-muda"
            aria-hidden="true"
          >
            <div className="h-full w-1/2 animate-pulse rounded-full bg-daun" />
          </div>
        </div>
      </main>
    );
  }

  if (status.tahap === "gagal") {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <div className="w-full max-w-md space-y-5 rounded-[1.75rem] border border-border bg-kertas p-8 text-center shadow-[0_24px_60px_-40px_rgba(39,59,46,0.5)]">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-terracotta/10 text-terracotta">
            <TriangleAlert className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold text-daun-tua">
              Data tidak dapat dimuat
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {status.pesan}
            </p>
          </div>
          <Button
            onClick={cobaLagi}
            className="min-h-11 gap-2 px-5 font-semibold"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Coba lagi
          </Button>
        </div>
      </main>
    );
  }

  return (
    <DataProvider
      value={{
        semuaResep: status.semuaResep,
        daftarResep: status.daftarResep,
        site: status.site,
      }}
    >
      <ScrollKeAtas />
      <div className="flex min-h-screen flex-col text-tinta">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-full focus:bg-daun focus:px-4 focus:text-sm focus:font-semibold focus:text-krim"
        >
          Lewati ke konten
        </a>
        <KepalaRingkas />
        <main id="konten-utama" className="flex-1">
          <Routes>
            <Route path="/" element={<Sampul />} />
            <Route path="/daftar-isi" element={<DaftarIsi />} />
            <Route path="/resep/:id" element={<DetailResep />} />
            <Route path="/resep/:id/edit" element={<EditResep />} />
            <Route path="/kirim-resep" element={<KirimResep />} />
            <Route path="/tentang" element={<Tentang />} />
            <Route path="*" element={<TidakDitemukan />} />
          </Routes>
        </main>
        <KakiSitus />
      </div>
    </DataProvider>
  );
}

export default App;
