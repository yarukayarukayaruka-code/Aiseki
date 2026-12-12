import { Link } from 'react-router-dom'
import { useData } from '../data'
import { useSpace } from '../space'
import { Header } from '../components/Header'
import { Avatar } from '../components/Avatar'
import { IGear } from '../components/Icons'
import { VisitCard } from './Log'
import { RANK_BG, RANK_COLOR, monthly, pct, scopedVisits, storeStats, summarize, yen } from '../stats'

export function Dashboard() {
  const d = useData()
  const sp = useSpace()
  const vs = scopedVisits(d.visits, d.members, sp.scope, sp.userId)
  const s = summarize(vs, d.members, d.contacts, sp.scope, sp.userId)
  const year = new Date().getFullYear()
  const months = monthly(vs, year)
  const max = Math.max(1, ...months)
  const thisMonth = new Date().getMonth()
  const ranking = d.stores
    .map((st) => ({ st, ...storeStats(st, vs, d.members, d.contacts, sp.scope, sp.userId) }))
    .filter((x) => x.visits.length > 0)
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || b.visits.length - a.visits.length)

  // 全体のときはメンバー別の内訳も出す
  const perMember = sp.readOnly ? d.profiles.map((p) => {
    const mv = scopedVisits(d.visits, d.members, 'self', p.id)
    return { p, ...summarize(mv, d.members, d.contacts, 'self', p.id) }
  }).sort((a, b) => b.missions - a.missions) : []

  return (
    <>
      <Header back="/" title={sp.name} sub={sp.readOnly ? 'みんなの合計（見るだけ）' : 'ダッシュボード'}
        right={sp.readOnly ? undefined : <Link to={`${sp.base}/settings`} className="icon-btn" aria-label="設定"><IGear /></Link>} />
      <main className="main">
        <div className="grid2">
          <div className="kpi hero"><div className="k">出撃回数</div><div className="v">{s.missions}<small> 回</small></div></div>
          <div className="kpi"><div className="k">累計投資額</div><div className="v">{yen(s.spent)}</div></div>
          <div className="kpi"><div className="k">接触人数</div><div className="v">{s.contacts}<small> 人</small></div></div>
          <div className="kpi"><div className="k">連れ出し成功</div><div className="v">{s.extracted}<small> 人</small></div></div>
          <div className="kpi"><div className="k">連れ出し率</div><div className="v">{s.extractRate.toFixed(1)}<small>%</small></div><div className="bar"><div style={{ width: `${s.extractRate}%` }} /></div></div>
          <div className="kpi"><div className="k">SNS交換率</div><div className="v">{s.snsRate.toFixed(1)}<small>%</small></div><div className="bar"><div style={{ width: `${s.snsRate}%` }} /></div></div>
        </div>
        <div className="sub" style={{ textAlign: 'center' }}>1人あたり <b className="num" style={{ color: 'var(--text)' }}>{yen(s.costPerContact)}</b>　·　1回あたり <b className="num" style={{ color: 'var(--text)' }}>{yen(s.avgPerMission)}</b></div>

        {sp.readOnly && perMember.length > 0 && <>
          <div className="h2">メンバー別</div>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {perMember.map((m) => (
              <Link key={m.p.id} to={`/s/${m.p.id}`} className="row" style={{ textDecoration: 'none', color: 'var(--text)' }}>
                <Avatar id={m.p.id} name={m.p.display_name} size={40} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800 }}>{m.p.display_name}</div>
                  <div className="sub">出撃 {m.missions} · 接触 {m.contacts} · 連れ出し {m.extracted} · {yen(m.spent)}</div>
                </div>
              </Link>
            ))}
          </div>
        </>}

        <div className="h2">月別の出撃（{year}年）</div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ height: 110, display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: 6, alignItems: 'end' }}>
            {months.map((n, i) => (
              <div key={i} title={`${i + 1}月 ${n}回`} style={{ height: `${Math.max(n ? 8 : 4, (n / max) * 100)}%`, borderRadius: 99, background: i === thisMonth ? 'var(--lime-deep)' : n ? '#CFE9B8' : 'var(--card2)' }} />
            ))}
          </div>
          <div className="row sub" style={{ justifyContent: 'space-between' }}><span>1月</span><span>4月</span><span>7月</span><span>10月</span><span>12月</span></div>
        </div>

        <div className="h2">店別ランキング</div>
        {ranking.length === 0 && <div className="sub">まだ記録がありません</div>}
        {ranking.map((r) => (
          <Link key={r.st.id} to={`${sp.base}/map?store=${r.st.id}`} className="member" style={{ padding: 14 }}>
            <div className="rank" style={{ background: RANK_BG[r.rank], color: RANK_COLOR[r.rank] }}>{r.rank}</div>
            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>{r.st.name}</div>
              <div className="sub">来店 {r.visits.length} · 連れ出し率 {pct(r.extracted, r.contacts).toFixed(0)}% · {yen(r.costPerContact)}/人</div>
            </div>
          </Link>
        ))}

        <div className="h2">最近の記録</div>
        {vs.length === 0 && <div className="sub">{sp.readOnly ? 'まだ誰も記録していません' : '右下の＋から最初の来店を記録しよう'}</div>}
        {vs.slice(0, 3).map((v) => <VisitCard key={v.id} v={v} />)}
      </main>
    </>
  )
}
