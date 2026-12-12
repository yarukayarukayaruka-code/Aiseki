import { avatarBg } from '../stats'

export function Avatar({ id, name, size = 60 }: { id: string; name: string; size?: number }) {
  return <div className="avatar" aria-hidden style={{ width: size, height: size, background: avatarBg(id), fontSize: size * 0.4 }}>{name.slice(0, 1)}</div>
}
