import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data'
import { Header } from '../components/Header'
import { Stars } from '../components/Stars'
import { supabase } from '../supabase'
import { useSpace } from '../space'
import type { Contact, Extraction } from '../types'

type Form = Omit<Contact, 'id' | 'visit_id' | 'age' | 'height' | 'group_order' | 'group_size'> & { age: string; height: string; group_order: string; group_size: string }
const EMPTY: Form = { name: '', age: '', height: '', features: '', area: '', job: '', hobby: '', sns: [], extraction: 'none', rating: null, impression: '', group_order: '', group_size: '', topics: '', followup: null }
const SNS = ['LINE', 'Instagram', 'X', 'TikTok', 'その他']
const num = (s: string) => (s.trim() ? Number(s) : null)

export function ContactForm() {
  const { userId, base } = useSpace()
  const { id, cid } = useParams()
  const d = useData()
  const nav = useNavigate()
  const existing = d.contacts.find((c) => c.id === cid)
  const [f, setF] = useState<Form>(EMPTY)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (loaded) return
    if (existing) {
      setF({ ...EMPTY, ...Object.fromEntries(Object.entries(existing).map(([k, v]) => [k, v ?? (k === 'rating' || k === 'followup' ? null : '')])),
        age: existing.age?.toString() ?? '', height: existing.height?.toString() ?? '', group_order: existing.group_order?.toString() ?? '', group_size: existing.group_size?.toString() ?? '' } as Form)
      setLoaded(true)
    } else if (!cid) {
      const n = d.contacts.filter((c) => c.visit_id === id).reduce((a, c) => Math.max(a, c.group_order ?? 0), 0)
      setF((x) => ({ ...x, group_order: String(n ? n + 1 : 1) }))
      setLoaded(true)
    }
  }, [existing, cid, id, loaded, d.contacts])

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }))
  const txt = (k: 'name' | 'features' | 'area' | 'job' | 'hobby' | 'impression' | 'topics', label: string, ph = '', area = false) => (
    <label className="field"><span>{label}</span>
      {area ? <textarea className="input" value={f[k] ?? ''} placeholder={ph} onChange={(e) => set(k, e.target.value)} />
        : <input className="input" value={f[k] ?? ''} placeholder={ph} onChange={(e) => set(k, e.target.value)} />}
    </label>
  )
  const numIn = (k: 'age' | 'height' | 'group_order' | 'group_size', label: string) => (
    <label className="field"><span>{label}</span><input className="input num" inputMode="numeric" value={f[k]} onChange={(e) => set(k, e.target.value.replace(/[^0-9]/g, ''))} /></label>
  )

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setErr('')
    const clean = (s: string | null) => (s && s.trim() ? s.trim() : null)
    const row = {
      visit_id: id, name: clean(f.name), age: num(f.age), height: num(f.height), features: clean(f.features), area: clean(f.area), job: clean(f.job), hobby: clean(f.hobby),
      sns: f.sns, extraction: f.extraction, rating: f.rating, impression: clean(f.impression), group_order: num(f.group_order), group_size: num(f.group_size), topics: clean(f.topics), followup: f.followup
    }
    const { error } = cid ? await supabase.from('contacts').update(row).eq('id', cid) : await supabase.from('contacts').insert({ ...row, created_by: userId })
    setBusy(false)
    if (error) return setErr(error.message)
    await d.reload()
    nav(`${base}/visit/${id}`, { replace: true })
  }

  async function remove() {
    if (!cid || !confirm('この相席相手の記録を削除しますか？')) return
    await supabase.from('contacts').delete().eq('id', cid)
    await d.reload()
    nav(`${base}/visit/${id}`, { replace: true })
  }

  const ext: [Extraction, string][] = [['success', '成功'], ['fail', '失敗'], ['none', '打診せず']]
  return (
    <>
      <Header title={cid ? '相席した人を編集' : '相席した人を追加'} back />
      <form className="main" onSubmit={save}>
        {txt('name', '名前（ニックネーム可）')}
        <div className="grid2">{numIn('group_order', '何組目')}{numIn('group_size', '相手は何人組')}</div>
        <div className="grid2">{numIn('age', '年齢（だいたい）')}{numIn('height', '身長cm（だいたい）')}</div>
        {txt('features', '顔の特徴', '例：黒髪ボブ、えくぼ')}
        <div className="grid2">{txt('area', '住んでいる場所', '例：目黒')}{txt('job', '仕事')}</div>
        {txt('hobby', '趣味')}
        <div className="field"><span>SNS交換（何を交換したか）</span>
          <div className="chips">{SNS.map((s) => <button type="button" key={s} className={'chip' + (f.sns.includes(s) ? ' on' : '')} onClick={() => set('sns', f.sns.includes(s) ? f.sns.filter((x) => x !== s) : [...f.sns, s])}>{s}</button>)}</div>
          {f.sns.length === 0 && <span className="sub">未選択 = 交換なし</span>}
        </div>
        <div className="field"><span>連れ出し</span>
          <div className="chips">{ext.map(([k, l]) => <button type="button" key={k} className={'chip' + (f.extraction === k ? ' on' : '')} onClick={() => set('extraction', k)}>{l}</button>)}</div>
        </div>
        <Stars label="評価" value={f.rating} onChange={(n) => set('rating', n)} />
        {txt('topics', '盛り上がった話題', '', true)}
        {txt('impression', '感想', '', true)}
        <div className="field"><span>その後</span>
          <div className="chips">{['連絡中', 'デートした', '音信不通'].map((s) => <button type="button" key={s} className={'chip' + (f.followup === s ? ' on' : '')} onClick={() => set('followup', f.followup === s ? null : s)}>{s}</button>)}</div>
        </div>
        {err && <div className="err">{err}</div>}
        <button className="btn primary" disabled={busy}>{busy ? '保存中…' : '保存する'}</button>
        {cid && <button type="button" className="btn danger" onClick={remove}>削除</button>}
      </form>
    </>
  )
}
