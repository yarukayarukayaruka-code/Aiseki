import { Link, useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data'
import { useSpace } from '../space'
import { Header } from '../components/Header'
import { IEdit } from '../components/Icons'
import { RANK_BG, RANK_COLOR, duration, fmtDate, fmtTime, toRank, visitScore, yen } from '../stats'
import { supabase } from '../supabase'

const EXT: Record<string, { label: string; bg: string; fg: string }> = {
  success: { label: '連れ出し成功', bg: 'var(--lime)', fg: 'var(--ink)' },
  fail: { label: '連れ出し失敗', bg: '#FADADA', fg: '#C92A2A' },
  none: { label: '打診せず', bg: 'var(--card2)', fg: 'var(--muted)' }
}

export function VisitDetail() {
  const { id } = useParams()
  const d = useData()
  const sp = useSpace()
  const nav = useNavigate()
  const v = d.visits.find((x) => x.id === id)
  if (!v) return <><Header title="来店記録" back={sp.base} /><main className="main"><div className="sub">{d.loading ? '読み込み中…' : '記録が見つかりません'}</div></main></>
  const store = d.stores.find((s) => s.id === v.store_id)
  const ms = d.members.filter((m) => m.visit_id === v.id)
  const cs = d.contacts.filter((c) => c.visit_id === v.id)
  const score = visitScore(v)
  const rank = toRank(score)
  const name = (uid: string) => d.profiles.find((p) => p.id === uid)?.display_name ?? '?'
  const total = ms.reduce((a, m) => a + m.spent, 0)
  const ratings: [string, number | null][] = [['店内の清潔さ', v.rate_clean], ['相手の質', v.rate_quality], ['店員の対応', v.rate_staff], ['コスパ', v.rate_value]]
  const canEdit = !sp.readOnly

  async function remove() {
    if (!confirm('この来店記録を削除しますか？相席相手の記録も消えます。')) return
    await supabase.from('visits').delete().eq('id', v!.id)
    await d.reload()
    nav(`${sp.base}/log`)
  }

  return (
    <>
      <Header back title={store?.name ?? '来店記録'} sub={`${fmtDate(v.entered_at)}　${!v.left_at ? '相席中' : ''}`}
        right={canEdit ? <Link to={`${sp.base}/visit/${v.id}/edit`} className="icon-btn" aria-label="編集"><IEdit /></Link> : undefined} />
      <main className="main">
        <section className="card grid2" style={{ gap: 14 }}>
          <Info k="滞在" v={<span className="num">{fmtTime(v.entered_at)} → {fmtTime(v.left_at)}{duration(v) ? `（${duration(v)}）` : ''}</span>} wide />
          <Info k="一緒に行った人" v={ms.map((m) => name(m.user_id)).join('、')} wide />
          <Info k="使った金額" v={<>{ms.map((m) => `${name(m.user_id)} ${yen(m.spent)}`).join(' / ')}<span className="muted">（計 {yen(total)}）</span></>} wide />
          <Info k="混み具合" v={v.crowd ?? '-'} />
          <Info k="料金プラン" v={v.plan || '-'} />
        </section>

        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="h2">相席した人（{cs.length}）</div>
          {canEdit && <Link to={`${sp.base}/visit/${v.id}/contact/new`} className="btn lime small">＋ 追加</Link>}
        </div>
        {cs.length === 0 && <div className="sub">まだ登録がありません</div>}
        {cs.map((c) => {
          const body = (
            <>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={{ fontWeight: 800, fontSize: 18 }}>{c.name || '名前不明'} <span className="sub">{c.group_order ? `${c.group_order}組目` : ''}{c.group_size ? `・${c.group_size}人組` : ''}</span></div>
                <span className="tag" style={{ background: EXT[c.extraction].bg, color: EXT[c.extraction].fg }}>{EXT[c.extraction].label}</span>
              </div>
              <div className="grid3" style={{ fontSize: 13 }}>
                <Mini k="年齢" v={c.age ? `${c.age}前後` : '-'} /><Mini k="身長" v={c.height ? `${c.height}前後` : '-'} /><Mini k="住まい" v={c.area || '-'} />
                <Mini k="仕事" v={c.job || '-'} /><Mini k="趣味" v={c.hobby || '-'} /><Mini k="SNS" v={c.sns.length ? c.sns.join('・') : 'なし'} />
              </div>
              {c.features && <div style={{ fontSize: 13, color: 'var(--soft)' }}><span className="muted">特徴　</span>{c.features}</div>}
              {c.topics && <div style={{ fontSize: 13, color: 'var(--soft)' }}><span className="muted">話題　</span>{c.topics}</div>}
              {c.impression && <div style={{ fontSize: 13, color: 'var(--soft)' }}><span className="muted">感想　</span>{c.impression}</div>}
              <div className="row" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                <span style={{ letterSpacing: 2, color: 'var(--ink)' }}>{c.rating ? '●'.repeat(c.rating) + '○'.repeat(5 - c.rating) : '○○○○○'}</span>
                <span className="sub">その後：<b style={{ color: 'var(--text)' }}>{c.followup ?? '-'}</b></span>
              </div>
            </>
          )
          return canEdit
            ? <Link key={c.id} to={`${sp.base}/visit/${v.id}/contact/${c.id}`} className="card-link" style={{ gap: 10 }}>{body}</Link>
            : <div key={c.id} className="card-link" style={{ gap: 10 }}>{body}</div>
        })}

        <div className="h2">お店の評価</div>
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="row">
            <div className="rank" style={{ width: 60, height: 60, fontSize: 32, background: RANK_BG[rank], color: RANK_COLOR[rank] }}>{rank}</div>
            <div className="sub">平均 <b className="num" style={{ color: 'var(--text)', fontSize: 16 }}>{score?.toFixed(2) ?? '-'}</b><br />4.0以上A / 3.0以上B / 2.0以上C / それ未満D</div>
          </div>
          {ratings.map(([k, n]) => (
            <div key={k} className="row" style={{ gap: 10, fontSize: 13 }}>
              <span style={{ width: 96, color: 'var(--soft)', fontWeight: 700 }}>{k}</span>
              <div className="bar" style={{ flex: 1 }}><div style={{ width: `${((n ?? 0) / 5) * 100}%` }} /></div>
              <span className="num">{n ?? '-'}</span>
            </div>
          ))}
        </section>

        {v.memo && <section className="card flat" style={{ fontSize: 14, color: 'var(--soft)', whiteSpace: 'pre-wrap' }}><b>メモ　</b>{v.memo}</section>}
        {canEdit && <button className="btn danger" onClick={remove}>この記録を削除</button>}
      </main>
    </>
  )
}

function Info({ k, v, wide }: { k: string; v: React.ReactNode; wide?: boolean }) {
  return (
    <div style={{ gridColumn: wide ? 'span 2' : undefined, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
      <div className="sub" style={{ fontWeight: 700 }}>{k}</div>
      <div style={{ fontSize: 15, fontWeight: 700 }}>{v}</div>
    </div>
  )
}
function Mini({ k, v }: { k: string; v: string }) {
  return <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}><div className="sub" style={{ fontSize: 11 }}>{k}</div><b>{v}</b></div>
}
