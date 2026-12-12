import { useState } from 'react'
import { supabase } from '../supabase'

export function Login() {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg('')
    const { data, error } = mode === 'in'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password })
    setBusy(false)
    if (error) setMsg(translate(error.message))
    else if (mode === 'up' && !data.session) setMsg('確認メールを送りました。メールのリンクを開いてからログインしてください。')
  }

  return (
    <div className="app" style={{ justifyContent: 'center' }}>
      <form onSubmit={submit} className="main" style={{ justifyContent: 'center', paddingBottom: 40 }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
          <div className="logo" style={{ fontSize: 30 }}>僕たちの相席</div>
          <div className="logo-sub">BOKUTACHI NO AISEKI // OPS</div>
          <div className="sub" style={{ marginTop: 10 }}>AUTHORIZED OPERATORS ONLY</div>
        </div>
        <div className="seg">
          <button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => setMode('in')}>ログイン</button>
          <button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => setMode('up')}>新規登録</button>
        </div>
        <label className="field"><span>メールアドレス</span>
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field"><span>パスワード（8文字以上）</span>
          <input className="input" type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {msg && <div className="err">{msg}</div>}
        <button className="btn primary" disabled={busy}>{busy ? '通信中…' : mode === 'in' ? 'ACCESS' : 'REGISTER'}</button>
      </form>
    </div>
  )
}

function translate(m: string) {
  if (/Invalid login credentials/i.test(m)) return 'メールアドレスかパスワードが違います。'
  if (/already registered/i.test(m)) return 'このメールアドレスは登録済みです。ログインしてください。'
  if (/Email not confirmed/i.test(m)) return 'メールの確認がまだです。届いたメールのリンクを開いてください。'
  if (/rate limit/i.test(m)) return 'しばらく時間をおいてからもう一度お試しください。'
  return m
}
