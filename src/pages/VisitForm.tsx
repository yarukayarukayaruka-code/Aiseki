import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useData } from '../data'
import { Header } from '../components/Header'
import { Stars } from '../components/Stars'
import { MapPicker, getCurrentPosition } from '../components/MapPicker'
import { supabase } from '../supabase'

const pad = (n: number) => String(n).padStart(2, '0')
const toDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const toTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

export function VisitForm({ userId }: { userId: string }) {
  const { id } = useParams()
  const [qs] = useSearchParams()
  const d = useData()
  const nav = useNavigate()
  const editing = d.visits.find((v) => v.id === id)
  const now = new Date()

  const [storeId, setStoreId] = useState<string>(qs.get('store') ?? '')
  const [newStore, setNewStore] = useState(false)
  const [sName, setSName] = useState('')
  const [sArea, setSArea] = useState('')
  const [pos, setPos] = useState<[number, number] | null>(null)
  const [date, setDate] = useState(toDate(now))
  const [tIn, setTIn] = useState(toTime(now))
  const [tOut, setTOut] = useState('')
  const [members, setMembers] = useState<Record<string, string>>({ [userId]: '' })
  const [crowd, setCrowd] = useState<string | null>(null)
  const [plan, setPlan] = useState('')
  const [memo, setMemo] = useState('')
  const [rates, setRates] = useState<(number | null)[]>([null, null, null, null])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (loaded || !id || !editing) return
    const ein = new Date(editing.entered_at)
    setStoreId(editing.store_id); setDate(toDate(ein)); setTIn(toTime(ein))
    setTOut(editing.left_at ? toTime(new Date(editing.left_at)) : '')
    const m: Record<string, string> = {}
    d.members.filter((x) => x.visit_id === editing.id).forEach((x) => { m[x.user_id] = x.spent ? String(x.spent) : '' })
    setMembers(m); setCrowd(editing.crowd); setPlan(editing.plan ?? ''); setMemo(editing.memo ?? '')
    setRates([editing.rate_clean, editing.rate_quality, editing.rate_staff, editing.rate_value])
    setLoaded(true)
  }, [id, editing, loaded, d.members])

  useEffect(() => { if (d.stores.length === 0 && !d.loading) setNewStore(true) }, [d.stores.length, d.loading])

  const selStore = d.stores.find((s) => s.id === storeId)

  async function locate() {
    try { setPos(await getCurrentPosition()) } catch (e) { setErr((e as Error).message) }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setErr('')
    if (!newStore && !storeId) return setErr('店を選んでください')
    if (newStore && !sName.trim()) return setErr('店名を入力してください')
    if (Object.keys(members).length === 0) return setErr('メンバーを1人以上選んでください')
    setBusy(true)
    try {
      let sid = storeId
      if (newStore) {
        const { data, error } = await supabase.from('stores').insert({ created_by: userId, name: sName.trim(), area: sArea.trim() || null, lat: pos?.[0] ?? null, lng: pos?.[1] ?? null }).select('id').single()
        if (error) throw error
        sid = data.id
      } else if (pos && selStore && selStore.lat === null) {
        await supabase.from('stores').update({ lat: pos[0], lng: pos[1] }).eq('id', selStore.id)
      }
      const enter = new Date(`${date}T${tIn}`)
      let leave: Date | null = tOut ? new Date(`${date}T${tOut}`) : null
      if (leave && leave < enter) leave = new Date(leave.getTime() + 86400000)
      const row = {
        store_id: sid, entered_at: enter.toISOString(), left_at: leave?.toISOString() ?? null, crowd, plan: plan.trim() || null, memo: memo.trim() || null,
        rate_clean: rates[0], rate_quality: rates[1], rate_staff: rates[2], rate_value: rates[3]
      }
      let vid = id
      if (id) {
        const { error } = await supabase.from('visits').update(row).eq('id', id)
        if (error) throw error
        await supabase.from('visit_members').delete().eq('visit_id', id)
      } else {
        const { data, error } = await supabase.from('visits').insert({ ...row, created_by: userId }).select('id').single()
        if (error) throw error
        vid = data.id
      }
      const { error: me } = await supabase.from('visit_members').insert(Object.entries(members).map(([uid, sp]) => ({ visit_id: vid, user_id: uid, spent: Number(sp) || 0 })))
      if (me) throw me
      await d.reload()
      nav(`/visit/${vid}`, { replace: true })
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const toggle = (uid: string) => setMembers((m) => { const n = { ...m }; if (uid in n) delete n[uid]; else n[uid] = ''; return n })
  const rateLabels = ['店内の清潔さ', '相手の質', '店員の対応', 'コスパ']

  return (
    <>
      <Header title={id ? 'EDIT MISSION' : 'NEW MISSION'} sub="来店記録" back />
      <form className="main" onSubmit={save}>
        <div className="sec-label">NODE / 店舗</div>
        {!newStore ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <select className="input" value={storeId} onChange={(e) => setStoreId(e.target.value)} style={{ flex: 1 }}>
              <option value="">店を選ぶ…</option>
              {d.stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <button type="button" className="btn amber" onClick={() => setNewStore(true)}>＋ 新しい店</button>
          </div>
        ) : null}
        {!newStore && selStore && selStore.lat === null && (
          <div className="panel field">
            <span>この店はまだ地図の位置がありません。地図をタップすると、保存時に位置を登録します。</span>
            <MapPicker pos={pos} onPick={(a, b) => setPos([a, b])} />
            <button type="button" className="btn" onClick={locate}>現在地を使う</button>
          </div>
        )}
        {newStore && (
          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label className="field"><span>店名</span><input className="input" value={sName} onChange={(e) => setSName(e.target.value)} placeholder="例：〇〇 恵比寿店" /></label>
            <label className="field"><span>エリア</span><input className="input" value={sArea} onChange={(e) => setSArea(e.target.value)} placeholder="例：恵比寿" /></label>
            <div className="field"><span>地図の位置（地図をタップ、または現在地）</span>
              <MapPicker pos={pos} onPick={(a, b) => setPos([a, b])} />
              <button type="button" className="btn" onClick={locate}>現在地を使う</button>
            </div>
            {d.stores.length > 0 && <button type="button" className="btn" onClick={() => setNewStore(false)}>登録済みの店から選ぶ</button>}
          </div>
        )}

        <div className="sec-label">TIME / 日時</div>
        <label className="field"><span>日付</span><input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <div className="grid2">
          <label className="field"><span>入店</span><input className="input" type="time" required value={tIn} onChange={(e) => setTIn(e.target.value)} /></label>
          <label className="field"><span>退店</span><input className="input" type="time" value={tOut} onChange={(e) => setTOut(e.target.value)} /></label>
        </div>

        <div className="sec-label">SQUAD / 同行メンバーと支出</div>
        <div className="chips">
          {d.profiles.map((p) => <button type="button" key={p.id} className={'chip' + (p.id in members ? ' on' : '')} onClick={() => toggle(p.id)}>{p.display_name}</button>)}
        </div>
        {Object.keys(members).map((uid) => (
          <label key={uid} className="row" style={{ gap: 10 }}>
            <span style={{ width: 96, fontSize: 14 }}>{d.profiles.find((p) => p.id === uid)?.display_name}</span>
            <input className="input mono" inputMode="numeric" placeholder="使った金額（円）" value={members[uid]} onChange={(e) => setMembers((m) => ({ ...m, [uid]: e.target.value.replace(/[^0-9]/g, '') }))} />
          </label>
        ))}

        <div className="sec-label">CONDITION</div>
        <div className="field"><span>混み具合</span>
          <div className="chips">{['空いていた', '普通', '待ちがあった'].map((c) => <button type="button" key={c} className={'chip' + (crowd === c ? ' on' : '')} onClick={() => setCrowd(crowd === c ? null : c)}>{c}</button>)}</div>
        </div>
        <label className="field"><span>料金プラン</span><input className="input" value={plan} onChange={(e) => setPlan(e.target.value)} placeholder="例：時間制・飲み放題" /></label>

        <div className="sec-label">NODE ASSESSMENT / 店の評価</div>
        {rateLabels.map((l, i) => <Stars key={l} label={l} value={rates[i]} onChange={(n) => setRates((r) => r.map((x, j) => (j === i ? n : x)))} />)}

        <label className="field"><span>メモ</span><textarea className="input" value={memo} onChange={(e) => setMemo(e.target.value)} /></label>
        {err && <div className="err">{err}</div>}
        <button className="btn primary" disabled={busy}>{busy ? '保存中…' : '保存する'}</button>
      </form>
    </>
  )
}
