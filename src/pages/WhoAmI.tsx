import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import type { Gender, Profile } from '../types'

export const GENDERS: Gender[] = ['男性', '女性', 'その他']

export function WhoAmI({ onPick }: { onPick: (id: string) => void }) {
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [gender, setGender] = useState<Gender | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.from('profiles').select('id,display_name,gender').order('created_at').then(({ data }) => {
      setProfiles((data ?? []) as Profile[])
      if (!data?.length) setCreating(true)
    })
  }, [])

  async function create(e: React.FormEvent) {
    e.preventDefault()
    if (!gender) return setMsg('性別を選んでください')
    setBusy(true); setMsg('')
    const { data, error } = await supabase.from('profiles').insert({ display_name: name.trim(), gender }).select('id').single()
    setBusy(false)
    if (error) return setMsg(/unique|duplicate/.test(error.message) ? 'その名前はもう使われています' : error.message)
    onPick(data.id)
  }

  return (
    <div className="app" style={{ justifyContent: 'center' }}>
      <div className="main" style={{ justifyContent: 'center', paddingBottom: 40 }}>
        <div className="title" style={{ textAlign: 'center' }}>IDENTIFY OPERATOR</div>
        <div className="sub" style={{ textAlign: 'center' }}>あなたは誰？（この端末に記憶されます）</div>
        {profiles && profiles.length > 0 && !creating && (
          <>
            <div className="chips" style={{ justifyContent: 'center' }}>
              {profiles.map((p) => <button key={p.id} className="chip" style={{ minHeight: 48, fontSize: 16 }} onClick={() => onPick(p.id)}>{p.display_name}</button>)}
            </div>
            <button className="btn amber" onClick={() => setCreating(true)}>＋ 新しく登録する</button>
          </>
        )}
        {creating && (
          <form onSubmit={create} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <label className="field"><span>名前（仲間に見える名前）</span>
              <input className="input" required maxLength={20} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <div className="field"><span>性別</span>
              <div className="chips">{GENDERS.map((g) => <button type="button" key={g} className={'chip' + (gender === g ? ' on' : '')} onClick={() => setGender(g)}>{g}</button>)}</div>
            </div>
            {msg && <div className="err">{msg}</div>}
            <button className="btn primary" disabled={busy}>{busy ? '登録中…' : 'REGISTER'}</button>
            {profiles && profiles.length > 0 && <button type="button" className="btn" onClick={() => setCreating(false)}>登録済みの名前から選ぶ</button>}
          </form>
        )}
        <button className="btn" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }} onClick={() => supabase.auth.signOut()}>ログアウト</button>
      </div>
    </div>
  )
}
