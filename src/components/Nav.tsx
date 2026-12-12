import { NavLink } from 'react-router-dom'
import { IDash, IGlobe, ILive, ILog, IPlus } from './Icons'

export function Nav() {
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '')
  return (
    <nav className="nav">
      <NavLink to="/" end className={cls}><IDash />DASH</NavLink>
      <NavLink to="/log" className={cls}><ILog />LOG</NavLink>
      <NavLink to="/visit/new" className="add" aria-label="来店記録を追加"><IPlus /></NavLink>
      <NavLink to="/map" className={cls}><IGlobe />地図</NavLink>
      <NavLink to="/live" className={cls}><ILive />LIVE</NavLink>
    </nav>
  )
}
