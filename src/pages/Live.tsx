import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../data'
import { Header } from '../components/Header'
import { ILemon } from '../components/Icons'
import { supabase } from '../supabase'

export function Live({ userId }: { userId: string }) {
  const d = useData()
  const [sent, setSent] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const mine = new Set(d.members.filter((m) => m.user_id === userId).map((m) => m.visit_id))
  const limit = Date.now() - 12 * 3600 * 1000
  const active = d.visits.find((v) => mine.has(v.id) && !v.left_at && new Date(v.entered_at).getTime() > limit)

  if (!active) {
    return (
      <>
        <Header title="LIVE OPERATION" sub="STANDBY" />
        <main className="main" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div className="sub">進行中のミッションはありません</div>
          <div style={{ fontSize: 13, color: 'var(--soft)' }}>入店したら「チェックイン」で来店記録を作成すると、<br />同行メンバーに「レモンサワーで」を送れるようになります。</div>
          <Link to="/visit/new" className="btn primary">チェックイン（入店）</Link>
        </main>
      </>
    )
  }

  const store = d.stores.find((s) => s.id === active.store_id)
  const squad = d.members.filter((m) => m.visit_id === active.id && m.user_id !== userId)
  const mins = Math.floor((Date.now() - new Date(active.entered_at).getTime()) / 60000)

  async function send() {
    setErr('')
    const { error } = await supabase.from('signals').insert({ visit_id: active!.id, sender_id: userId })
    if (error) return setErr(error.message)
    if ('vibrate' in navigator) navigator.vibrate(80)
    setSent(new Date().toLocaleTimeString('ja-JP'))
  }
  async function checkout() {
    if (!confirm('退店時刻を今にして、ミッションを終了しますか？')) return
    await supabase.from('visits').update({ left_at: new Date().toISOString() }).eq('id', active!.id)
    await d.reload()
  }

  return (
    <>
      <Header title="LIVE OPERATION" sub={`${store?.name ?? '?'} · 経過 ${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}m`} />
      <main className="main">
        <div className="sec-label">SQUAD LINK</div>
        <div className="chips">
          {squad.length === 0 && <div className="sub">同行メンバーが登録されていません（来店記録の編集で追加）</div>}
          {squad.map((m) => <div key={m.user_id} className="panel row" style={{ padding: 10, gap: 8, flex: 1 }}><span className="live-dot" />{d.profiles.find((p) => p.id === m.user_id)?.display_name}</div>)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: '20px 0' }}>
          <div className="sub" style={{ letterSpacing: 2 }}>TAP TO TRANSMIT</div>
          <button className="lemon-btn" onClick={send} disabled={squad.length === 0}><ILemon /><span>レモンサワーで</span></button>
          {sent ? <div className="mono" style={{ fontSize: 12, color: 'var(--green)' }}>{sent} 送信完了 → {squad.length}名に通知</div>
            : <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center' }}>同行メンバーに「レモンサワーで」と通知します<br />（＝チェンジ希望の合図）</div>}
          {err && <div className="err">{err}</div>}
        </div>
        <div className="grid2">
          <Link to={`/visit/${active.id}`} className="btn">記録を見る</Link>
          <button className="btn amber" onClick={checkout}>退店する</button>
        </div>
      </main>
    </>
  )
}
