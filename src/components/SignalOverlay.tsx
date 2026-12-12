import { useData } from '../data'
import type { Signal } from '../types'
import { ILemon } from './Icons'

export function SignalOverlay({ signal, onClose }: { signal: Signal; onClose: () => void }) {
  const { profiles } = useData()
  const who = profiles.find((p) => p.id === signal.sender_id)?.display_name ?? '仲間'
  return (
    <div className="overlay" role="alertdialog" aria-label="レモンサワーで" onClick={onClose}>
      <div className="lemon-btn pulse" style={{ cursor: 'default' }}><ILemon /><span>レモンサワーで</span></div>
      <div style={{ fontSize: 16 }}>{who}</div>
      <button className="btn amber" onClick={onClose}>了解</button>
    </div>
  )
}
