import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data'
import { useSpace } from '../space'
import { Header } from '../components/Header'
import { supabase } from '../supabase'
import { GENDERS } from './NewMember'
import type { Gender } from '../types'
import { setMe } from '../me'
import { currentSubscription, disablePush, enablePush, isStandalone, pushConfigured, pushSupported } from '../push'

export function Settings() {
  const d = useData()
  const { userId, base } = useSpace()
  const nav = useNavigate()
  const me = d.profiles.find((p) => p.id === userId)
  const [name, setName] = useState('')
  const [gender, setGender] = useState<Gender | null>(null)
  const [msg, setMsg] = useState('')
  const [pushOn, setPushOn] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (me) { setName(me.display_name); setGender(me.gender) } }, [me])
  useEffect(() => {
    currentSubscription().then(async (s) => {
      if (!s) return setPushOn(false)
      const { data } = await supabase.from('push_subscriptions').select('user_id').eq('endpoint', s.endpoint).maybeSingle()
      setPushOn(data?.user_id === userId)
    }).catch(() => {})
  }, [userId])

  async function save() {
    const { error } = await supabase.from('profiles').update({ display_name: name.trim(), gender }).eq('id', userId)
    setMsg(error ? (/unique|duplicate/.test(error.message) ? 'その名前は使われています' : error.message) : '保存しました')
    d.reload()
  }
  async function togglePush() {
    setBusy(true); setMsg('')
    try {
      if (pushOn) { await disablePush(); setPushOn(false); setMsg('通知をオフにしました') } else { await enablePush(userId); setMe(userId); setPushOn(true); setMsg('このスマホで通知を受け取ります') }
    } catch (e) { setMsg((e as Error).message) }
    setBusy(false)
  }
  async function remove() {
    if (!confirm(`${me?.display_name}をメンバーから削除しますか？（本人が参加した記録からも外れます）`)) return
    await supabase.from('profiles').delete().eq('id', userId)
    await d.reload()
    nav('/', { replace: true })
  }

  return (
    <>
      <Header back={base} title="設定" sub={me?.display_name} />
      <main className="main">
        <label className="field"><span>名前</span><input className="input" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <div className="field"><span>性別</span>
          <div className="chips">{GENDERS.map((g) => <button type="button" key={g} className={'chip' + (gender === g ? ' on' : '')} onClick={() => setGender(g)}>{g}</button>)}</div>
        </div>
        <button className="btn" onClick={save}>保存</button>

        <div className="h2">「レモンサワーで」の通知</div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14, color: 'var(--soft)', lineHeight: 1.7 }}>
          {!pushConfigured() ? <div>通知は準備中です。</div>
            : !pushSupported() || !isStandalone() ? <div>通知を受け取るには、Safariの共有ボタン →「ホーム画面に追加」で追加して、ホーム画面のアイコンから開いてください。</div>
            : <>
              <div>{me?.display_name}本人のスマホでオンにしてください。一緒に来た人が押すと、このスマホに届きます。</div>
              <button className={'btn ' + (pushOn ? '' : 'lime')} onClick={togglePush} disabled={busy}>{pushOn ? '通知をオフにする' : 'このスマホで通知を受け取る'}</button>
            </>}
        </div>

        {msg && <div style={{ color: 'var(--ink)', fontWeight: 700, fontSize: 14 }}>{msg}</div>}
        <button className="btn danger" onClick={remove} style={{ marginTop: 20 }}>このメンバーを削除</button>
      </main>
    </>
  )
}
