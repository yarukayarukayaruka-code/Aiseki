import { useState } from 'react'
import { supabase } from '../supabase'

export function Join({ onJoined }: { onJoined: () => void }) {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg('')
    const { error } = await supabase.rpc('join_squad', { invite_code: code.trim().toUpperCase(), name: name.trim() })
    setBusy(false)
    if (error) setMsg(/invalid invite/.test(error.message) ? '招待コードが違います。' : /duplicate|unique/.test(error.message) ? 'その名前は使われています。' : error.message)
    else onJoined()
  }

  return (
    <div className="app" style={{ justifyContent: 'center' }}>
      <form onSubmit={submit} className="main" style={{ justifyContent: 'center', paddingBottom: 40 }}>
        <div className="title" style={{ textAlign: 'center' }}>OPERATOR REGISTRATION</div>
        <div className="sub" style={{ textAlign: 'center' }}>仲間から聞いた招待コードと、表示名を入力してください</div>
        <label className="field"><span>招待コード</span>
          <input className="input mono" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="LEMON-XXXXXX" autoCapitalize="characters" /></label>
        <label className="field"><span>表示名（仲間に見える名前）</span>
          <input className="input" required maxLength={20} value={name} onChange={(e) => setName(e.target.value)} /></label>
        {msg && <div className="err">{msg}</div>}
        <button className="btn primary" disabled={busy}>{busy ? '通信中…' : 'JOIN SQUAD'}</button>
        <button type="button" className="btn" onClick={() => supabase.auth.signOut()}>ログアウト</button>
      </form>
    </div>
  )
}
