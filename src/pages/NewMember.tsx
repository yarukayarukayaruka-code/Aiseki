import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { useData } from '../data'
import { Header } from '../components/Header'
import type { Gender } from '../types'

export const GENDERS: Gender[] = ['男性', '女性', 'その他']

export function NewMember() {
  const d = useData()
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [gender, setGender] = useState<Gender | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function create(e: React.FormEvent) {
    e.preventDefault()
    if (!gender) return setMsg('性別を選んでください')
    setBusy(true); setMsg('')
    const { data, error } = await supabase.from('profiles').insert({ display_name: name.trim(), gender }).select('id').single()
    setBusy(false)
    if (error) return setMsg(/unique|duplicate/.test(error.message) ? 'その名前はもう使われています' : error.message)
    await d.reload()
    nav(`/s/${data.id}`, { replace: true })
  }

  return (
    <div className="app">
      <Header title="メンバーを追加" back="/" />
      <form onSubmit={create} className="main">
        <label className="field"><span>名前</span>
          <input className="input" required maxLength={20} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <div className="field"><span>性別</span>
          <div className="chips">{GENDERS.map((g) => <button type="button" key={g} className={'chip' + (gender === g ? ' on' : '')} onClick={() => setGender(g)}>{g}</button>)}</div>
        </div>
        {msg && <div className="err">{msg}</div>}
        <button className="btn primary" disabled={busy}>{busy ? '追加中…' : '追加する'}</button>
      </form>
    </div>
  )
}
