import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { supabase } from './supabase'
import type { Contact, Profile, Signal, Store, Visit, VisitMember } from './types'

type Data = {
  profiles: Profile[]
  stores: Store[]
  visits: Visit[]
  members: VisitMember[]
  contacts: Contact[]
  loading: boolean
  reload: () => Promise<void>
  lastSync: Date | null
}

const Ctx = createContext<Data | null>(null)

export function DataProvider({ userId, onSignal, children }: { userId: string; onSignal: (s: Signal) => void; children: ReactNode }) {
  const [state, setState] = useState<Omit<Data, 'reload' | 'loading' | 'lastSync'>>({ profiles: [], stores: [], visits: [], members: [], contacts: [] })
  const [loading, setLoading] = useState(true)
  const [lastSync, setLastSync] = useState<Date | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const signalRef = useRef(onSignal)
  signalRef.current = onSignal

  const reload = useCallback(async () => {
    const [p, s, v, m, c] = await Promise.all([
      supabase.from('profiles').select('id,display_name,gender').order('created_at'),
      supabase.from('stores').select('*'),
      supabase.from('visits').select('*').order('entered_at', { ascending: false }),
      supabase.from('visit_members').select('*'),
      supabase.from('contacts').select('*').order('created_at')
    ])
    setState({
      profiles: (p.data ?? []) as Profile[],
      stores: (s.data ?? []) as Store[],
      visits: (v.data ?? []) as Visit[],
      members: (m.data ?? []) as VisitMember[],
      contacts: (c.data ?? []) as Contact[]
    })
    setLastSync(new Date())
    setLoading(false)
  }, [])

  useEffect(() => {
    reload()
    const ch = supabase
      .channel('squad')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        if (payload.table === 'signals') {
          if (payload.eventType === 'INSERT') signalRef.current(payload.new as Signal)
          return
        }
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(reload, 300)
      })
      .subscribe()
    const onVis = () => { if (document.visibilityState === 'visible') reload() }
    document.addEventListener('visibilitychange', onVis)
    return () => { supabase.removeChannel(ch); document.removeEventListener('visibilitychange', onVis) }
  }, [reload, userId])

  const value = useMemo(() => ({ ...state, loading, reload, lastSync }), [state, loading, reload, lastSync])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useData() {
  const d = useContext(Ctx)
  if (!d) throw new Error('DataProvider missing')
  return d
}
