import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../data'
import { useSpace } from '../space'
import { Header } from '../components/Header'
import { Avatar } from '../components/Avatar'
import { ICheers } from '../components/Icons'
import { supabase } from '../supabase'
import { setMe } from '../me'

export function Live() {
  const d = useData()
  const { userId, base, name } = useSpace()
  const [sent, setSent] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const mine = new Set(d.members.filter((m) => m.user_id === userId).map((m) => m.visit_id))
  const limit = Date.now() - 12 * 3600 * 1000
  const active = d.visits.find((v) => mine.has(v.id) && !v.left_at && new Date(v.entered_at).getTime() > limit)

  if (!active) {
    return (
      <>
        <Header back={base} title="相席中" sub={name} />
        <main className="main" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 20 }}>
          <div style={{ color: 'var(--muted)' }}><ICheers size={64} /></div>
          <div style={{ fontWeight: 800, fontSize: 18 }}>今は相席中ではありません</div>
          <div className="sub" style={{ lineHeight: 1.7 }}>お店に入ったら「入店する」で記録を作ると、<br />一緒に来た人に「レモンサワーで」を送れます。</div>
          <Link to={`${base}/visit/new`} className="btn lime">入店する</Link>
        </main>
      </>
    )
  }

  const store = d.stores.find((s) => s.id === active.store_id)
  const squad = d.members.filter((m) => m.visit_id === active.id && m.user_id !== userId)
  const mins = Math.floor((Date.now() - new Date(active.entered_at).getTime()) / 60000)

  async function send() {
    setErr('')
    setMe(userId)
    const { error } = await supabase.from('signals').insert({ visit_id: active!.id, sender_id: userId })
    if (error) return setErr(error.message)
    if ('vibrate' in navigator) navigator.vibrate(80)
    setSent(new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }))
  }
  async function checkout() {
    if (!confirm('退店時刻を今にして、相席を終了しますか？')) return
    await supabase.from('visits').update({ left_at: new Date().toISOString() }).eq('id', active!.id)
    await d.reload()
  }

  return (
    <>
      <Header back={base} title="相席中" sub={`${store?.name ?? '?'} · ${Math.floor(mins / 60)}時間${mins % 60}分経過`} />
      <main className="main">
        <div className="chips">
          {squad.length === 0 && <div className="sub">一緒に来た人が登録されていません（記録の編集から追加できます）</div>}
          {squad.map((m) => {
            const p = d.profiles.find((x) => x.id === m.user_id)
            return <div key={m.user_id} className="row card" style={{ padding: 10, gap: 10, borderRadius: 20 }}><Avatar id={m.user_id} name={p?.display_name ?? '?'} size={36} /><b>{p?.display_name}</b></div>
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, padding: '24px 0' }}>
          <button className="lemon-btn" onClick={send} disabled={squad.length === 0}><ICheers size={48} /><span>レモンサワーで</span></button>
          {sent ? <div style={{ fontWeight: 800, color: 'var(--ink)' }}>{sent} 送信しました（{squad.length}人）</div>
            : <div className="sub" style={{ textAlign: 'center', lineHeight: 1.7 }}>押すと、一緒に来た人に「レモンサワーで」と通知します<br />（チェンジ希望の合図）</div>}
          {err && <div className="err">{err}</div>}
        </div>
        <div className="grid2">
          <Link to={`${base}/visit/${active.id}`} className="btn">記録を見る</Link>
          <button className="btn primary" onClick={checkout}>退店する</button>
        </div>
      </main>
    </>
  )
}
