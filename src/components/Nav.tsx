import { NavLink } from 'react-router-dom'
import { IDash, IGlobe, ILive, ILog, IPlus } from './Icons'

export function Nav({ base, readOnly }: { base: string; readOnly: boolean }) {
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '')
  return (
    <nav className="nav">
      <div className="pill">
        <NavLink to={base} end className={cls}><IDash />ダッシュ</NavLink>
        <NavLink to={`${base}/log`} className={cls}><ILog />ログ</NavLink>
        <NavLink to={`${base}/map`} className={cls}><IGlobe />地図</NavLink>
        {!readOnly && <NavLink to={`${base}/live`} className={cls}><ILive />相席中</NavLink>}
      </div>
      {!readOnly && <NavLink to={`${base}/visit/new`} className="fab" aria-label="来店を記録"><IPlus /></NavLink>}
    </nav>
  )
}
