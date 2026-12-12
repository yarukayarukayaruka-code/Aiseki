import { useState } from 'react'
import { useData } from '../data'
import { supabase } from '../supabase'
import { getLastTo, getMe, setLastTo, setMe } from '../me'
import { Avatar } from './Avatar'
import { ICheers } from './Icons'

export function ChangeSheet({ onClose }: { onClose: () => void }) {
  const d = useData()
  const [me, setMeState] = useState<string | null>(() => { const m = getMe(); return m && d.profiles.some((p) => p.id === m) ? m : null })
  const [to, setTo] = useState<string[]>(() => getLastTo().filter((id) => d.profiles.some((p) => p.id === id)))
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const [err, setErr] = useState('')
  const others = d.profiles.filter((p) => p.id !== me)
  const targets = to.filter((id) => id !== me)
  const allOn = others.length > 0 && others.every((p) => targets.includes(p.id))

  const pickMe = (id: string) => { setMeState(id); setMe(id) }
  const toggle = (id: string) => setTo((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]))

  async function send() {
    if (!me || targets.length === 0) return
    setBusy(true); setErr('')
    const { error } = await supabase.from('signals').insert({ sender_id: me, recipients: targets })
    setBusy(false)
    if (error) return setErr(error.message)
    setLastTo(targets)
    if ('vibrate' in navigator) navigator.vibrate(80)
    setDone(`${targets.length}人に送りました`)
    setTimeout(onClose, 1400)
  }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(27,29,26,0.35)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div role="dialog" aria-label="チェンジの合図を送る" onClick={(e) => e.stopPropagation()}
        style={{ width: '100%', maxWidth: 520, background: 'var(--bg)', borderRadius: '32px 32px 0 0', padding: '20px 20px calc(24px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', gap: 16, maxHeight: '88dvh', overflowY: 'auto' }}>
        <div style={{ width: 44, height: 5, borderRadius: 99, background: '#CFD3CA', alignSelf: 'center' }} />
        <div className="title" style={{ textAlign: 'center' }}>チェンジの合図</div>

        <div className="field"><span>あなたは？（次回から自動で選ばれます）</span>
          <div className="chips">{d.profiles.map((p) => <button key={p.id} type="button" className={'chip' + (me === p.id ? ' on' : '')} onClick={() => pickMe(p.id)}>{p.display_name}</button>)}</div>
        </div>

        {me && <div className="field">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 700 }}>誰に送る？</span>
            {others.length > 1 && <button type="button" className="chip" style={{ minHeight: 34, fontSize: 12 }} onClick={() => setTo(allOn ? [] : others.map((p) => p.id))}>{allOn ? '全員外す' : '全員'}</button>}
          </div>
          {others.length === 0 && <div className="sub">ほかのメンバーがいません</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {others.map((p) => {
              const on = targets.includes(p.id)
              return (
                <button key={p.id} type="button" onClick={() => toggle(p.id)} aria-pressed={on} className="row"
                  style={{ border: on ? '2px solid var(--lime-deep)' : '2px solid transparent', background: on ? '#F2FCE8' : 'var(--card)', borderRadius: 22, padding: 10, cursor: 'pointer', textAlign: 'left' }}>
                  <Avatar id={p.id} name={p.display_name} size={44} />
                  <b style={{ flex: 1, fontSize: 17 }}>{p.display_name}</b>
                  <span aria-hidden style={{ width: 28, height: 28, borderRadius: '50%', background: on ? 'var(--lime-deep)' : 'var(--card2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{on ? '✓' : ''}</span>
                </button>
              )
            })}
          </div>
        </div>}

        {err && <div className="err">{err}</div>}
        {done
          ? <div style={{ textAlign: 'center', fontWeight: 800, color: 'var(--ink)', fontSize: 18, padding: 18 }}>{done}</div>
          : <button className="btn lime" style={{ minHeight: 64, fontSize: 20 }} onClick={send} disabled={!me || targets.length === 0 || busy}>
              <ICheers size={26} />{busy ? '送信中…' : 'レモンサワーで'}
            </button>}
        <button className="btn" onClick={onClose}>閉じる</button>
      </div>
    </div>
  )
}
