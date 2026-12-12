import { Link, useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data'
import { Header } from '../components/Header'
import { IEdit } from '../components/Icons'
import { RANK_COLOR, duration, fmtTime, missionNo, toRank, visitScore, yen } from '../stats'
import { supabase } from '../supabase'

const EXT: Record<string, { label: string; color: string }> = {
  success: { label: 'EXTRACTED', color: 'var(--green)' },
  fail: { label: 'FAILED', color: 'var(--red)' },
  none: { label: 'NO ATTEMPT', color: 'var(--muted)' }
}

export function VisitDetail({ userId }: { userId: string }) {
  const { id } = useParams()
  const d = useData()
  const nav = useNavigate()
  const v = d.visits.find((x) => x.id === id)
  if (!v) return <><Header title="MISSION" back /><main className="main"><div className="sub">{d.loading ? 'LOADING…' : '記録が見つかりません'}</div></main></>
  const store = d.stores.find((s) => s.id === v.store_id)
  const ms = d.members.filter((m) => m.visit_id === v.id)
  const cs = d.contacts.filter((c) => c.visit_id === v.id)
  const score = visitScore(v)
  const rank = toRank(score)
  const ex = cs.some((c) => c.extraction === 'success')
  const name = (uid: string) => d.profiles.find((p) => p.id === uid)?.display_name ?? '?'
  const total = ms.reduce((a, m) => a + m.spent, 0)
  const ratings: [string, number | null][] = [['店内の清潔さ', v.rate_clean], ['相手の質', v.rate_quality], ['店員の対応', v.rate_staff], ['コスパ', v.rate_value]]

  async function remove() {
    if (!confirm('この来店記録を削除しますか？相席相手の記録も消えます。')) return
    await supabase.from('visits').delete().eq('id', v!.id)
    await d.reload()
    nav('/log')
  }

  return (
    <>
      <Header title={`MISSION ${missionNo(d.visits, v)}`} back
        sub={<span style={{ color: !v.left_at ? 'var(--amber)' : ex ? 'var(--green)' : 'var(--muted)' }}>STATUS: {!v.left_at ? 'ACTIVE' : ex ? 'EXTRACTED' : 'NO EXTRACT'}</span>}
        right={<Link to={`/visit/${v.id}/edit`} className="icon-btn" aria-label="編集"><IEdit /></Link>} />
      <main className="main">
        <section className="panel grid2" style={{ gap: 12 }}>
          <Info k="店舗 / NODE" v={store?.name ?? '?'} wide big />
          <Info k="日付" v={new Date(v.entered_at).toLocaleDateString('ja-JP')} mono />
          <Info k="滞在" v={<>{fmtTime(v.entered_at)} → {fmtTime(v.left_at)} {duration(v) && <span style={{ color: 'var(--cyan)' }}>{duration(v)}</span>}</>} mono />
          <Info k="同行メンバー" v={ms.map((m) => name(m.user_id)).join('、')} wide />
          <Info k="支出" v={<span style={{ color: 'var(--amber)' }}>{ms.map((m) => `${name(m.user_id)} ${yen(m.spent)}`).join(' / ')}（計 {yen(total)}）</span>} wide />
          <Info k="混み具合" v={v.crowd ?? '-'} />
          <Info k="料金プラン" v={v.plan || '-'} />
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="sec-label">CONTACTS / 相席相手</div>
            <Link to={`/visit/${v.id}/contact/new`} className="btn" style={{ fontSize: 12 }}>＋ 追加</Link>
          </div>
          {cs.length === 0 && <div className="sub">まだ登録がありません</div>}
          {cs.map((c) => (
            <Link key={c.id} to={`/visit/${v.id}/contact/${c.id}`} className="card-link" style={{ gap: 10, boxShadow: c.extraction === 'success' ? 'inset 3px 0 0 var(--green)' : undefined }}>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{c.name || '名前不明'} <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{c.group_order ? `· ${c.group_order}組目` : ''}{c.group_size ? ` · ${c.group_size}人組` : ''}</span></div>
                <span className="tag" style={{ color: EXT[c.extraction].color, borderColor: EXT[c.extraction].color }}>{EXT[c.extraction].label}</span>
              </div>
              <div className="grid3" style={{ fontSize: 12 }}>
                <Mini k="年齢" v={c.age ? `${c.age}前後` : '-'} /><Mini k="身長" v={c.height ? `${c.height}前後` : '-'} /><Mini k="エリア" v={c.area || '-'} />
                <Mini k="仕事" v={c.job || '-'} /><Mini k="趣味" v={c.hobby || '-'} /><Mini k="SNS交換" v={c.sns.length ? c.sns.join('・') : 'なし'} cyan={c.sns.length > 0} />
              </div>
              {c.features && <div style={{ fontSize: 12, color: 'var(--soft)' }}><span className="muted">特徴：</span>{c.features}</div>}
              {c.topics && <div style={{ fontSize: 12, color: 'var(--soft)' }}><span className="muted">話題：</span>{c.topics}</div>}
              {c.impression && <div style={{ fontSize: 12, color: 'var(--soft)' }}><span className="muted">感想：</span>{c.impression}</div>}
              <div className="row" style={{ justifyContent: 'space-between', borderTop: '1px dashed var(--line)', paddingTop: 8 }}>
                <span className="mono" style={{ color: 'var(--amber)', letterSpacing: 2 }}>{c.rating ? '■'.repeat(c.rating) + '□'.repeat(5 - c.rating) : '□□□□□'}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>その後：<span style={{ color: 'var(--text)' }}>{c.followup ?? '-'}</span></span>
              </div>
            </Link>
          ))}
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="sec-label">NODE ASSESSMENT</div>
            <div className="rank" style={{ width: 56, height: 56, fontSize: 30, borderColor: RANK_COLOR[rank], color: RANK_COLOR[rank], boxShadow: `0 0 14px ${RANK_COLOR[rank]}55` }}>{rank}</div>
          </div>
          {ratings.map(([k, n]) => (
            <div key={k} className="row" style={{ gap: 10, fontSize: 12 }}>
              <span style={{ width: 96, color: 'var(--soft)' }}>{k}</span>
              <div className="bar" style={{ flex: 1, height: 6 }}><div style={{ width: `${((n ?? 0) / 5) * 100}%`, background: (n ?? 0) >= 4 ? 'var(--cyan)' : 'var(--amber)', boxShadow: 'none' }} /></div>
              <span className="mono">{n ?? '-'}</span>
            </div>
          ))}
          <div className="sub">AVG {score?.toFixed(2) ?? '-'} → RANK {rank}（4.0以上 A / 3.0以上 B / 2.0以上 C / それ未満 D）</div>
        </section>

        {v.memo && <section style={{ fontSize: 12, color: 'var(--soft)', border: '1px dashed var(--line)', padding: 12, whiteSpace: 'pre-wrap' }}><span className="muted">MEMO：</span>{v.memo}</section>}
        {(v.created_by === userId || ms.some((m) => m.user_id === userId)) && <button className="btn danger" onClick={remove}>この記録を削除</button>}
      </main>
    </>
  )
}

function Info({ k, v, wide, big, mono }: { k: string; v: React.ReactNode; wide?: boolean; big?: boolean; mono?: boolean }) {
  return (
    <div style={{ gridColumn: wide ? 'span 2' : undefined, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{k}</div>
      <div className={mono ? 'mono' : ''} style={{ fontSize: big ? 16 : 14, fontWeight: big ? 700 : 400 }}>{v}</div>
    </div>
  )
}
function Mini({ k, v, cyan }: { k: string; v: string; cyan?: boolean }) {
  return <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}><div style={{ color: 'var(--muted)', fontSize: 10 }}>{k}</div><span style={{ color: cyan ? 'var(--cyan)' : undefined }}>{v}</span></div>
}
