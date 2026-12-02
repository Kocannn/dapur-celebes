import { createContext, useContext } from 'react'
import type { Resep, SiteData } from '@/types/resep'

export interface DataEbookValue {
  semuaResep: Resep[]
  daftarResep: Resep[]
  site: SiteData
}

export const DataEbookContext = createContext<DataEbookValue | null>(null)

export function useDataEbook(): DataEbookValue {
  const ctx = useContext(DataEbookContext)
  if (!ctx) {
    throw new Error('useDataEbook harus dipakai di dalam DataProvider')
  }
  return ctx
}
