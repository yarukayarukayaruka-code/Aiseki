import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../data'
import { IUser } from '../components/Icons'
import { RANK_COLOR, fmtDate, fmtTime, missionNo, monthly, pct, scopedVisits, storeStats, summarize, yen, type Scope } from '../stats'

export function Dashboard({ userId }: { userId: string }) {
  const d = useData()
  const [scope, setScope] = useState<Scope>('self')
  const vs = scopedVisits(d.visits, d.members, scope, userId)
  const s = summarize(vs, d.members, d.contacts, scope, userId)
  const year = new Date().getFullYear()
  const months = monthly(vs, year)
  const max = Math.max(1, ...months)
  const thisMonth = new Date().getMonth()
  const ranking = d.stores
    .map((st) => ({ st, ...storeStats(st, vs, d.members, d.contacts, scope, userId) }))
    .filter((x) => x.visits.length > 0)
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || b.visits.length - a.visits.length)
  const storeName = (id: string) => d.stores.find((x) => x.id === id)
  const names = (vid: string) => d.members.filter((m) => m.visit_id === vid).map((m) => d.profiles.find((p) => p.id === m.user_id)?.display_name ?? '?').join('、')

  return (
    <>
      <header className="hdr" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="logo">僕たちの相席</div>
            <div className="logo-sub">BOKUTACHI NO AISEKI // OPS</div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <span className="mono" style={{ fontSize: 11, color: 'var(--green)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}><span className="live-dot" />LIVE SYNC</span>
            <Link to="/me" className="icon-btn" aria-label="マイページ" style={{ color: 'var(--muted)' }}><IUser /></Link>
          </div>
        </div>
        <div className="sub">COMMAND CENTER · OPERATORS {d.profiles.length} · LAST UPDATE {d.lastSync ? d.lastSync.toLocaleTimeString('ja-JP') : '--'}</div>
        <div className="seg">
          <button className={scope === 'self' ? 'on' : ''} onClick={() => setScope('self')}>自分 / SELF</button>
          <button className={scope === 'squad' ? 'on' : ''} onClick={() => setScope('squad')}>全員 / SQUAD</button>
        </div>
      </header>
      <main className="main">
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="sec-label">THREAT OVERVIEW</div>
          <div className="grid2">
            <div className="kpi" style={{ borderTop: '2px solid var(--cyan)' }}><div className="k">出撃回数</div><div className="v" style={{ color: 'var(--cyan)', fontSize: 28 }}>{s.missions}</div></div>
            <div className="kpi" style={{ borderTop: '2px solid var(--amber)' }}><div className="k">累計投資額</div><div className="v" style={{ color: 'var(--amber)', fontSize: 28 }}>{yen(s.spent)}</div></div>
            <div className="kpi"><div className="k">接触人数</div><div className="v">{s.contacts}</div></div>
            <div className="kpi"><div className="k">連れ出し成功</div><div className="v">{s.extracted}</div></div>
            <div className="kpi"><div className="k">連れ出し率</div><div className="v">{s.extractRate.toFixed(1)}<small>%</small></div><div className="bar"><div style={{ width: `${s.extractRate}%` }} /></div></div>
            <div className="kpi"><div className="k">SNS交換率</div><div className="v">{s.snsRate.toFixed(1)}<small>%</small></div><div className="bar"><div style={{ width: `${s.snsRate}%` }} /></div></div>
          </div>
          <div className="sub">COST / CONTACT <span style={{ color: 'var(--amber)' }}>{yen(s.costPerContact)}</span> · AVG / MISSION <span style={{ color: 'var(--amber)' }}>{yen(s.avgPerMission)}</span></div>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><div className="sec-label">ACTIVITY / 月別</div><span className="sub">{year}</span></div>
          <div style={{ height: 96, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: 5, alignItems: 'end', borderBottom: '1px solid var(--line)' }}>
            {months.map((n, i) => (
              <div key={i} title={`${i + 1}月 ${n}回`} style={{ height: `${Math.max(n ? 6 : 2, (n / max) * 100)}%`, background: i === thisMonth ? 'var(--cyan)' : '#1E4E5C', boxShadow: i === thisMonth ? '0 0 10px var(--cyan)' : 'none' }} />
            ))}
          </div>
          <div className="row mono" style={{ justifyContent: 'space-between', fontSize: 10, color: 'var(--muted)' }}><span>JAN</span><span>APR</span><span>JUL</span><span>OCT</span><span>DEC</span></div>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="sec-label">NODE RANKING / 店別</div>
          {ranking.length === 0 && <div className="sub">まだ記録がありません。下の ◆ から最初の来店を記録しよう。</div>}
          {ranking.map((r) => (
            <Link key={r.st.id} to={`/map?store=${r.st.id}`} className="card-link" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <div className="rank" style={{ borderColor: RANK_COLOR[r.rank], color: RANK_COLOR[r.rank] }}>{r.rank}</div>
              <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{r.st.name}</div>
                <div className="sub">来店 {r.visits.length} · 連れ出し率 {pct(r.extracted, r.contacts).toFixed(0)}% · {yen(r.costPerContact)}/人</div>
              </div>
            </Link>
          ))}
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="sec-label">MISSION LOG / 最新</div>
          {vs.slice(0, 3).map((v) => {
            const cs = d.contacts.filter((c) => c.visit_id === v.id)
            const ex = cs.some((c) => c.extraction === 'success')
            const spent = d.members.filter((m) => m.visit_id === v.id && (scope === 'squad' || m.user_id === userId)).reduce((a, m) => a + m.spent, 0)
            return (
              <Link key={v.id} to={`/visit/${v.id}`} className="card-link">
                <div className="row mono" style={{ justifyContent: 'space-between', fontSize: 11, color: 'var(--cyan)' }}><span>{missionNo(d.visits, v)} · {fmtDate(v.entered_at)}</span><span style={{ color: ex ? 'var(--green)' : 'var(--muted)' }}>{!v.left_at ? 'ACTIVE' : ex ? 'EXTRACTED' : 'NO EXTRACT'}</span></div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{storeName(v.store_id)?.name ?? '?'} · {fmtTime(v.entered_at)} → {fmtTime(v.left_at)}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>同行：{names(v.id)} ／ 接触 {cs.length}人 ／ {yen(spent)}</div>
              </Link>
            )
          })}
        </section>
      </main>
    </>
  )
}
