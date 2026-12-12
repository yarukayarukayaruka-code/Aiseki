import { useEffect, useState } from 'react'
import { useData } from '../data'
import { Header } from '../components/Header'
import { supabase } from '../supabase'
import { currentSubscription, disablePush, enablePush, isStandalone, pushConfigured, pushSupported } from '../push'

export function Me({ userId }: { userId: string }) {
  const d = useData()
  const me = d.profiles.find((p) => p.id === userId)
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [pushOn, setPushOn] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (me) setName(me.display_name) }, [me])
  useEffect(() => { currentSubscription().then((s) => setPushOn(!!s)).catch(() => {}) }, [])

  async function saveName() {
    const { error } = await supabase.from('profiles').update({ display_name: name.trim() }).eq('id', userId)
    setMsg(error ? (/unique|duplicate/.test(error.message) ? 'その名前は使われています' : error.message) : '保存しました')
    d.reload()
  }
  async function togglePush() {
    setBusy(true); setMsg('')
    try {
      if (pushOn) { await disablePush(); setPushOn(false) } else { await enablePush(); setPushOn(true); setMsg('通知をオンにしました') }
    } catch (e) { setMsg((e as Error).message) }
    setBusy(false)
  }

  return (
    <>
      <Header title="OPERATOR" sub="マイページ" back />
      <main className="main">
        <label className="field"><span>表示名</span>
          <div className="row" style={{ gap: 8 }}><input className="input" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} /><button className="btn" onClick={saveName}>保存</button></div>
        </label>

        <div className="sec-label">NOTIFICATION / 通知</div>
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: 'var(--soft)' }}>
          {!pushConfigured() ? <div>プッシュ通知は準備中です。アプリを開いている間は「レモンサワーで」が画面に表示されます。</div>
            : !pushSupported() || !isStandalone() ? <div>通知を受け取るには、Safariの共有ボタン → 「ホーム画面に追加」でアプリを追加し、ホーム画面から開いてください。</div>
            : <button className="btn primary" onClick={togglePush} disabled={busy}>{pushOn ? '通知をオフにする' : '「レモンサワーで」通知をオンにする'}</button>}
          <div className="sub">iPhoneはマナーモードでも振動するよう、設定 → サウンドと触覚 を確認しておくと確実です。</div>
        </div>

        <div className="sec-label">SQUAD / メンバー</div>
        <div className="chips">{d.profiles.map((p) => <span key={p.id} className="chip" style={{ display: 'inline-flex', alignItems: 'center' }}>{p.display_name}</span>)}</div>

        {msg && <div className="sub" style={{ color: 'var(--green)' }}>{msg}</div>}
        <button className="btn danger" onClick={() => supabase.auth.signOut()}>ログアウト</button>
      </main>
    </>
  )
}
