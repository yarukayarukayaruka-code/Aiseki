import { useCallback, useEffect, useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { DataProvider } from './data'
import type { Signal } from './types'
import { Login } from './pages/Login'
import { WhoAmI } from './pages/WhoAmI'
import { Dashboard } from './pages/Dashboard'
import { LogPage } from './pages/Log'
import { VisitDetail } from './pages/VisitDetail'
import { VisitForm } from './pages/VisitForm'
import { ContactForm } from './pages/ContactForm'
import { MapPage } from './pages/MapPage'
import { Live } from './pages/Live'
import { Me } from './pages/Me'
import { SignalOverlay } from './components/SignalOverlay'
import { Nav } from './components/Nav'

const ME_KEY = 'aiseki.me'

export function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [me, setMe] = useState<string | null | undefined>(undefined)
  const [signal, setSignal] = useState<Signal | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // この端末で「誰か」を覚えておく（プロフィールが消えていたら選び直し）
  useEffect(() => {
    if (!session) return
    const saved = localStorage.getItem(ME_KEY)
    if (!saved) { setMe(null); return }
    supabase.from('profiles').select('id').eq('id', saved).maybeSingle().then(({ data }) => setMe(data ? saved : null))
  }, [session])

  const pick = useCallback((id: string | null) => {
    if (id) localStorage.setItem(ME_KEY, id); else localStorage.removeItem(ME_KEY)
    setMe(id)
  }, [])

  const userId = me ?? ''
  const onSignal = useCallback(async (s: Signal) => {
    if (s.sender_id === userId) return
    const { data } = await supabase.from('visit_members').select('user_id').eq('visit_id', s.visit_id).eq('user_id', userId).maybeSingle()
    if (!data) return
    setSignal(s)
    if ('vibrate' in navigator) navigator.vibrate([300, 150, 300, 150, 600])
  }, [userId])

  if (session === undefined) return <Boot />
  if (!session) return <Login />
  if (me === undefined) return <Boot />
  if (!me) return <WhoAmI onPick={pick} />

  return (
    <DataProvider userId={userId} onSignal={onSignal}>
      <HashRouter>
        <div className="app">
          <Routes>
            <Route path="/" element={<Dashboard userId={userId} />} />
            <Route path="/log" element={<LogPage userId={userId} />} />
            <Route path="/visit/new" element={<VisitForm userId={userId} />} />
            <Route path="/visit/:id" element={<VisitDetail userId={userId} />} />
            <Route path="/visit/:id/edit" element={<VisitForm userId={userId} />} />
            <Route path="/visit/:id/contact/new" element={<ContactForm userId={userId} />} />
            <Route path="/visit/:id/contact/:cid" element={<ContactForm userId={userId} />} />
            <Route path="/map" element={<MapPage userId={userId} />} />
            <Route path="/live" element={<Live userId={userId} />} />
            <Route path="/me" element={<Me userId={userId} onSwitch={() => pick(null)} />} />
          </Routes>
          <Nav />
          {signal && <SignalOverlay signal={signal} onClose={() => setSignal(null)} />}
        </div>
      </HashRouter>
    </DataProvider>
  )
}

function Boot() {
  return <div className="app" style={{ alignItems: 'center', justifyContent: 'center' }}><div className="sub">BOOTING…</div></div>
}
