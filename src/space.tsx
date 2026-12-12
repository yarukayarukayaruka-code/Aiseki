import { createContext, useContext } from 'react'
import type { Scope } from './stats'

export type SpaceInfo = { sid: string; base: string; readOnly: boolean; scope: Scope; userId: string; name: string }
export const SpaceCtx = createContext<SpaceInfo | null>(null)
export function useSpace() {
  const s = useContext(SpaceCtx)
  if (!s) throw new Error('no space')
  return s
}
