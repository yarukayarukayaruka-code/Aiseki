import { createContext, useContext, useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { DataProvider, useData } from './data'
import type { Signal } from './types'
import { SpaceCtx } from './space'
import { Login } from './pages/Login'
import { Home } from './pages/Home'
import { NewMember } from './pages/NewMember'
import { Dashboard } from './pages/Dashboard'
import { LogPage } from './pages/Log'
import { VisitDetail } from './pages/VisitDetail'
import { VisitForm } from './pages/VisitForm'
import { ContactForm } from './pages/ContactForm'
import { MapPage } from './pages/MapPage'
import { Live } from './pages/Live'
import { Settings } from './pages/Settings'
import { SignalOverlay } from './components/SignalOverlay'
import { Nav } from './components/Nav'
import { getMe } from './me'

const SignalCtx = createContext<{ signal: Signal | null; clear: () => void }>({ signal: null, clear: () => {} })

export function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [signal, setSignal] = useState<Signal | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <div className="app" />
  if (!session) return <Login />

  return (
    <DataProvider userId="squad" onSignal={setSignal}>
      <SignalCtx.Provider value={{ signal, clear: () => setSignal(null) }}>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/new-member" element={<NewMember />} />
            <Route path="/s/:sid/*" element={<Space />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <GlobalSignal />
        </HashRouter>
      </SignalCtx.Provider>
    </DataProvider>
  )
}

function Space() {
  const { sid = 'all' } = useParams()
  const d = useData()
  const all = sid === 'all'
  const prof = d.profiles.find((p) => p.id === sid)
  if (!all && !prof) return d.loading ? <div className="app" /> : <Navigate to="/" replace />
  const info = { sid, base: `/s/${sid}`, readOnly: all, scope: all ? ('squad' as const) : ('self' as const), userId: all ? '' : sid, name: all ? 'Assemble' : prof!.display_name }

  return (
    <SpaceCtx.Provider value={info}>
      <div className="app">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="log" element={<LogPage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="visit/:id" element={<VisitDetail />} />
          {!all && <>
            <Route path="live" element={<Live />} />
            <Route path="settings" element={<Settings />} />
            <Route path="visit/new" element={<VisitForm />} />
            <Route path="visit/:id/edit" element={<VisitForm />} />
            <Route path="visit/:id/contact/new" element={<ContactForm />} />
            <Route path="visit/:id/contact/:cid" element={<ContactForm />} />
          </>}
          <Route path="*" element={<Navigate to={info.base} replace />} />
        </Routes>
        <Nav base={info.base} readOnly={all} />
      </div>
    </SpaceCtx.Provider>
  )
}

// この端末の持ち主あての合図なら、どの画面にいても大きく表示する
function GlobalSignal() {
  const d = useData()
  const { signal, clear } = useContext(SignalCtx)
  if (!signal) return null
  const me = getMe()
  if (!me || signal.sender_id === me) return null
  const forMe = signal.recipients
    ? signal.recipients.includes(me)
    : d.members.some((m) => m.visit_id === signal.visit_id && m.user_id === me)
  return forMe ? <SignalOverlay signal={signal} onClose={clear} /> : null
}
