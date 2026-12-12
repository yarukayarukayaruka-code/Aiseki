import { Link } from 'react-router-dom'
import { useData } from '../data'
import { useSpace } from '../space'
import { Header } from '../components/Header'
import { fmtDate, fmtTime, scopedVisits, yen } from '../stats'
import type { Visit } from '../types'

export function VisitCard({ v }: { v: Visit }) {
  const d = useData()
  const sp = useSpace()
  const cs = d.contacts.filter((c) => c.visit_id === v.id)
  const ex = cs.filter((c) => c.extraction === 'success').length
  const ms = d.members.filter((m) => m.visit_id === v.id)
  const spent = ms.filter((m) => sp.scope === 'squad' || m.user_id === sp.userId).reduce((a, m) => a + m.spent, 0)
  const status = !v.left_at ? { t: '相席中', bg: '#FFE1CF', fg: '#B5400D' } : ex ? { t: `連れ出し ${ex}`, bg: 'var(--lime)', fg: 'var(--ink)' } : { t: '連れ出しなし', bg: 'var(--card2)', fg: 'var(--muted)' }
  return (
    <Link to={`${sp.base}/visit/${v.id}`} className="card-link">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="sub" style={{ fontWeight: 700 }}>{fmtDate(v.entered_at)}　{fmtTime(v.entered_at)} → {fmtTime(v.left_at)}</span>
        <span className="tag" style={{ background: status.bg, color: status.fg }}>{status.t}</span>
      </div>
      <div style={{ fontWeight: 800, fontSize: 17 }}>{d.stores.find((s) => s.id === v.store_id)?.name ?? '?'}</div>
      <div className="sub">{ms.map((m) => d.profiles.find((p) => p.id === m.user_id)?.display_name ?? '?').join('、')}　·　接触 {cs.length}人　·　{yen(spent)}</div>
    </Link>
  )
}

export function LogPage() {
  const d = useData()
  const sp = useSpace()
  const vs = scopedVisits(d.visits, d.members, sp.scope, sp.userId)
  return (
    <>
      <Header back={sp.base} title="ログ" sub={`${sp.name}　·　${vs.length}件`} />
      <main className="main">
        {vs.length === 0 && <div className="sub">記録はまだありません</div>}
        {vs.map((v) => <VisitCard key={v.id} v={v} />)}
      </main>
    </>
  )
}
