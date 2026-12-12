import { useEffect } from 'react'
import { useData } from '../data'
import type { Signal } from '../types'
import { ICheers } from './Icons'

export function SignalOverlay({ signal, onClose }: { signal: Signal; onClose: () => void }) {
  const { profiles } = useData()
  const who = profiles.find((p) => p.id === signal.sender_id)?.display_name ?? '仲間'
  useEffect(() => { if ('vibrate' in navigator) navigator.vibrate([300, 150, 300, 150, 600]) }, [signal.id])
  return (
    <div className="overlay" role="alertdialog" aria-label="レモンサワーで" onClick={onClose}>
      <div className="lemon-btn pulse" style={{ cursor: 'default' }}><ICheers size={48} /><span>レモンサワーで</span></div>
      <div style={{ fontSize: 18, fontWeight: 800 }}>{who}</div>
      <button className="btn primary" onClick={onClose}>OK</button>
    </div>
  )
}
