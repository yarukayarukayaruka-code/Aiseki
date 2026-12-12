import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../data'
import { Header } from '../components/Header'
import { fmtDate, fmtTime, missionNo, scopedVisits, yen, type Scope } from '../stats'

export function LogPage({ userId }: { userId: string }) {
  const d = useData()
  const [scope, setScope] = useState<Scope>('squad')
  const vs = scopedVisits(d.visits, d.members, scope, userId)
  return (
    <>
      <Header title="MISSION LOG" sub={`${vs.length} MISSIONS`} />
      <main className="main">
        <div className="seg">
          <button className={scope === 'self' ? 'on' : ''} onClick={() => setScope('self')}>自分 / SELF</button>
          <button className={scope === 'squad' ? 'on' : ''} onClick={() => setScope('squad')}>全員 / SQUAD</button>
        </div>
        {vs.length === 0 && <div className="sub">記録はまだありません。</div>}
        {vs.map((v) => {
          const cs = d.contacts.filter((c) => c.visit_id === v.id)
          const ex = cs.filter((c) => c.extraction === 'success').length
          const ms = d.members.filter((m) => m.visit_id === v.id)
          const spent = ms.filter((m) => scope === 'squad' || m.user_id === userId).reduce((a, m) => a + m.spent, 0)
          return (
            <Link key={v.id} to={`/visit/${v.id}`} className="card-link">
              <div className="row mono" style={{ justifyContent: 'space-between', fontSize: 11, color: 'var(--cyan)' }}>
                <span>{missionNo(d.visits, v)} · {fmtDate(v.entered_at)}</span>
                <span style={{ color: !v.left_at ? 'var(--amber)' : ex ? 'var(--green)' : 'var(--muted)' }}>{!v.left_at ? 'ACTIVE' : ex ? `EXTRACTED ×${ex}` : 'NO EXTRACT'}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{d.stores.find((s) => s.id === v.store_id)?.name ?? '?'} · {fmtTime(v.entered_at)} → {fmtTime(v.left_at)}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {ms.map((m) => d.profiles.find((p) => p.id === m.user_id)?.display_name ?? '?').join('、')} ／ 接触 {cs.length}人 ／ {yen(spent)}
              </div>
            </Link>
          )
        })}
      </main>
    </>
  )
}
