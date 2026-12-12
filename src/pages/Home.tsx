import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChangeSheet } from '../components/ChangeSheet'
import { useData } from '../data'
import { Avatar } from '../components/Avatar'
import { ICheers, IChevron, IPlus } from '../components/Icons'
import { summarize, yen } from '../stats'

export function Home() {
  const d = useData()
  const [sheet, setSheet] = useState(false)
  const all = summarize(d.visits, d.members, d.contacts, 'squad', '')
  const lastVisit = (uid: string) => {
    const mine = new Set(d.members.filter((m) => m.user_id === uid).map((m) => m.visit_id))
    // 一番新しい来店日の記録
    return d.visits.filter((v) => mine.has(v.id)).sort((a, b) => b.entered_at.localeCompare(a.entered_at))[0]
  }
  const WD = ['日', '月', '火', '水', '木', '金', '土']
  const postDate = (iso: string) => { const t = new Date(iso); return `${t.getMonth() + 1}月${t.getDate()}日(${WD[t.getDay()]})` }

  return (
    <div className="app">
      <header className="hdr" style={{ paddingTop: 24 }}>
        <div className="grow"><div className="logo">aiseki<span>.</span></div></div>
        <Link to="/new-member" className="icon-btn" aria-label="メンバーを追加"><IPlus /></Link>
      </header>
      <main className="main">
        <Link to="/s/all" className="card flat" style={{ textDecoration: 'none', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontFamily: 'var(--num)', fontWeight: 900, fontSize: 26, letterSpacing: -0.5 }}>Assemble</div>
            <div style={{ fontSize: 14, color: 'var(--soft)', lineHeight: 1.6 }}>
              みんなの記録の合計です。<br />
              出撃 <b className="num">{all.missions}</b>回 · 接触 <b className="num">{all.contacts}</b>人 · 連れ出し <b className="num">{all.extracted}</b>人<br />
              累計 <b className="num">{yen(all.spent)}</b>
            </div>
          </div>
          <div style={{ color: 'var(--ink)', background: 'var(--lime)', width: 64, height: 64, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 6px rgba(180,240,124,.35)' }}><ICheers size={34} /></div>
        </Link>

        <div className="h2">メンバー</div>
        {d.profiles.length === 0 && !d.loading && (
          <Link to="/new-member" className="btn lime">＋ 最初のメンバーを追加</Link>
        )}
        {d.profiles.map((p) => {
          const v = lastVisit(p.id)
          const n = d.members.filter((m) => m.user_id === p.id).length
          return (
            <Link key={p.id} to={`/s/${p.id}`} className="member">
              <Avatar id={p.id} name={p.display_name} />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div className="name">{p.display_name}</div>
                <div className="sub" style={{ lineHeight: 1.4 }}>{v ? <>直近の来店<br /><b style={{ color: 'var(--soft)', whiteSpace: 'nowrap' }}>{postDate(v.entered_at)}</b></> : 'まだ記録なし'}</div>
              </div>
              <div className="badge-lime" aria-label={`出撃${n}回`}><b>{n}</b><small>出撃</small></div>
              <span className="chev"><IChevron /></span>
            </Link>
          )
        })}
      </main>
      <button className="change-fab" onClick={() => setSheet(true)} aria-label="チェンジの合図を送る">
        <ICheers size={30} /><span>チェンジ</span>
      </button>
      {sheet && <ChangeSheet onClose={() => setSheet(false)} />}
    </div>
  )
}
