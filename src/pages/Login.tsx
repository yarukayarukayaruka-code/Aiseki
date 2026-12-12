import { useState } from 'react'
import { supabase } from '../supabase'
import { SQUAD_EMAIL } from '../config'

// 最初の1回だけ。ログイン状態は端末に保存され、次回からは表示されない。
export function Login() {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg('')
    const { error } = await supabase.auth.signInWithPassword({ email: SQUAD_EMAIL, password })
    setBusy(false)
    if (error) setMsg(/Invalid login/i.test(error.message) ? 'パスワードが違います' : /rate limit/i.test(error.message) ? 'しばらく時間をおいてからもう一度お試しください' : error.message)
  }

  return (
    <div className="app" style={{ justifyContent: 'center' }}>
      <form onSubmit={submit} className="main" style={{ justifyContent: 'center', paddingBottom: 40 }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width={96} height={96} style={{ borderRadius: 24, boxShadow: '0 10px 30px rgba(0,0,0,.18)' }} />
          <div className="logo">aiseki<span>.</span></div>
          <div className="sub">はじめに合言葉を入れてください（最初の1回だけ）</div>
        </div>
        <label className="field"><span>合言葉</span>
          <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {msg && <div className="err">{msg}</div>}
        <button className="btn primary" disabled={busy}>{busy ? '確認中…' : 'はじめる'}</button>
      </form>
    </div>
  )
}
