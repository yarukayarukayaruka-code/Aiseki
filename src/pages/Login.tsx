import { useState } from 'react'
import { supabase } from '../supabase'
import { SQUAD_EMAIL } from '../config'

export function Login() {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg('')
    const { error } = await supabase.auth.signInWithPassword({ email: SQUAD_EMAIL, password })
    setBusy(false)
    if (error) setMsg(/Invalid login/i.test(error.message) ? 'ACCESS DENIED — パスワードが違います' : /rate limit/i.test(error.message) ? 'しばらく時間をおいてからもう一度お試しください。' : error.message)
  }

  return (
    <div className="app" style={{ justifyContent: 'center' }}>
      <form onSubmit={submit} className="main" style={{ justifyContent: 'center', paddingBottom: 40 }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width={88} height={88} style={{ marginBottom: 8, boxShadow: '0 0 24px rgba(46,230,240,0.35)' }} />
          <div className="logo" style={{ fontSize: 30 }}>僕たちの相席</div>
          <div className="logo-sub">BOKUTACHI NO AISEKI // OPS</div>
          <div className="sub" style={{ marginTop: 10 }}>AUTHORIZED OPERATORS ONLY</div>
        </div>
        <label className="field"><span>パスワード</span>
          <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {msg && <div className="err">{msg}</div>}
        <button className="btn primary" disabled={busy}>{busy ? '認証中…' : 'ACCESS'}</button>
      </form>
    </div>
  )
}
