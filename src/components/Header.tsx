import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { IBack } from './Icons'

export function Header({ title, sub, back, right }: { title: ReactNode; sub?: ReactNode; back?: boolean | string; right?: ReactNode }) {
  const nav = useNavigate()
  return (
    <header className="hdr">
      {back && <button className="icon-btn" aria-label="戻る" onClick={() => (typeof back === 'string' ? nav(back) : history.length > 1 ? nav(-1) : nav('/'))}><IBack /></button>}
      <div className="grow">
        <div className="title">{title}</div>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {right}
    </header>
  )
}
