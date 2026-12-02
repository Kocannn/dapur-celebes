import type { ReactNode } from 'react'
import { DataEbookContext, type DataEbookValue } from '@/lib/data-context'

interface DataProviderProps {
  value: DataEbookValue
  children: ReactNode
}

export function DataProvider({ value, children }: DataProviderProps) {
  return (
    <DataEbookContext.Provider value={value}>
      {children}
    </DataEbookContext.Provider>
  )
}
