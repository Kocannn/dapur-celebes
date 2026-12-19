import { Link } from "react-router-dom";
import { List, SearchX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useDataEbook } from "@/lib/data-context";
import { useMetaHalaman } from "@/lib/useMetaHalaman";
import { cn } from "@/lib/utils";

interface TidakDitemukanProps {
  judul?: string;
  pesan?: string;
  kode?: string;
}

export function TidakDitemukan({
  judul = "Halaman tidak ditemukan",
  pesan = "Alamat yang Anda buka tidak tersedia di ebook resep ini.",
  kode = "404",
}: TidakDitemukanProps) {
  const { site } = useDataEbook();
  useMetaHalaman(`${judul} — ${site.judul}`, pesan);

  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center px-5 py-16 text-center sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
      <div className="grid size-16 place-items-center rounded-3xl bg-daun-muda text-daun">
        <SearchX className="size-7" aria-hidden="true" />
      </div>

      <p className="eyebrow mt-6">{kode}</p>

      <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-daun-tua sm:text-4xl">
        {judul}
      </h1>

      <p className="mt-3 max-w-md text-base leading-7 text-tinta/70">{pesan}</p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/daftar-isi"
          className={cn(
            buttonVariants({ variant: "default" }),
            "min-h-11 gap-2 px-5 font-semibold",
          )}
        >
          <List className="size-4" aria-hidden="true" />
          Kembali ke Daftar Isi
        </Link>
        <Link
          to="/"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "min-h-11 px-5 font-semibold text-daun-tua",
          )}
        >
          Buka Beranda
        </Link>
      </div>
    </div>
  );
}
