import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useData } from '../data'
import { Header } from '../components/Header'
import { ITarget } from '../components/Icons'
import { DEFAULT_CENTER, TILE_ATTR, TILE_URL, getCurrentPosition } from '../components/MapPicker'
import { RANK_COLOR, fmtDate, pct, scopedVisits, storeStats, yen, type Scope } from '../stats'

function pinIcon(rank: string, color: string, area: string, on: boolean) {
  const s = on ? 34 : 26
  const label = area.replace(/[<>&"]/g, '')
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;transform:translateX(-50%);position:absolute;left:0;top:-${s / 2}px">
      <div class="pin" style="width:${s}px;height:${s}px;border-color:${color};color:${color};font-size:${on ? 16 : 13}px;box-shadow:0 0 ${on ? 18 : 6}px ${color}">${rank}</div>
      <div style="font-size:10px;color:#E6EEF7;background:rgba(7,11,18,.85);padding:1px 5px;white-space:nowrap">${label}</div></div>`,
    iconSize: [0, 0]
  })
}

function FitAll({ pts, skip }: { pts: [number, number][]; skip: boolean }) {
  const map = useMap()
  const key = pts.map((p) => p.join(',')).join('|')
  useEffect(() => {
    if (skip || pts.length < 2) return
    map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 16 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, skip, map])
  return null
}

function Fly({ to }: { to: [number, number] | null }) {
  const map = useMap()
  useEffect(() => { if (to) map.flyTo(to, Math.max(map.getZoom(), 15), { duration: 0.6 }) }, [to, map])
  return null
}

export function MapPage({ userId }: { userId: string }) {
  const d = useData()
  const [qs, setQs] = useSearchParams()
  const [scope, setScope] = useState<Scope>('squad')
  const [fly, setFly] = useState<[number, number] | null>(null)
  const vs = scopedVisits(d.visits, d.members, scope, userId)
  const placed = d.stores.filter((s) => s.lat !== null && s.lng !== null)
  const stats = useMemo(() => new Map(d.stores.map((s) => [s.id, storeStats(s, vs, d.members, d.contacts, scope, userId)])), [d.stores, vs, d.members, d.contacts, scope, userId])
  const visible = placed.filter((s) => (stats.get(s.id)?.visits.length ?? 0) > 0 || scope === 'squad')
  const selId = qs.get('store') ?? visible[0]?.id
  const sel = d.stores.find((s) => s.id === selId)
  const st = sel ? stats.get(sel.id) : undefined
  const center: [number, number] = sel?.lat != null && sel.lng != null ? [sel.lat, sel.lng] : visible[0] ? [visible[0].lat!, visible[0].lng!] : DEFAULT_CENTER
  const unplaced = d.stores.length - placed.length

  async function here() { try { setFly(await getCurrentPosition()) } catch { /* ignore */ } }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', paddingBottom: 'calc(68px + env(safe-area-inset-bottom))' }}>
      <Header title="TACTICAL MAP" sub={`NODES ${visible.length} · 僕たちだけの相席屋地図`} right={<button className="icon-btn" aria-label="現在地" onClick={here}><ITarget /></button>} />
      <div style={{ padding: '8px 20px' }}>
        <div className="seg">
          <button className={scope === 'self' ? 'on' : ''} onClick={() => setScope('self')}>自分 / SELF</button>
          <button className={scope === 'squad' ? 'on' : ''} onClick={() => setScope('squad')}>全員 / SQUAD</button>
        </div>
      </div>
      <div className="map-wrap">
        <MapContainer center={center} zoom={14} style={{ position: 'absolute', inset: 0 }} zoomControl={false}>
          <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
          <Fly to={fly} />
          <FitAll pts={visible.map((s) => [s.lat!, s.lng!] as [number, number])} skip={!!qs.get('store')} />
          {visible.map((s) => {
            const r = stats.get(s.id)!
            return <Marker key={s.id} position={[s.lat!, s.lng!]} icon={pinIcon(r.rank, RANK_COLOR[r.rank], s.area || s.name, s.id === selId)}
              eventHandlers={{ click: () => { setQs({ store: s.id }, { replace: true }); setFly([s.lat!, s.lng!]) } }} />
          })}
        </MapContainer>
        {visible.length === 0 && <div className="sub" style={{ position: 'absolute', left: 16, right: 16, top: 16, zIndex: 500, background: 'rgba(7,11,18,.9)', padding: 10, border: '1px solid var(--line)' }}>
          ピンはまだありません。来店記録で新しい店を登録するときに位置を設定すると、ここに表示されます。</div>}
      </div>
      {sel && st && (
        <section className="sheet" style={{ borderTopColor: RANK_COLOR[st.rank] }}>
          <div className="row">
            <div className="rank" style={{ width: 48, height: 48, borderColor: RANK_COLOR[st.rank], color: RANK_COLOR[st.rank] }}>{st.rank}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{sel.name}</div>
              <div className="sub">来店 {st.visits.length} · 連れ出し率 {pct(st.extracted, st.contacts).toFixed(0)}% · {yen(st.costPerContact)}/人</div>
            </div>
            <Link to={`/visit/new?store=${sel.id}`} className="btn amber" style={{ fontSize: 12, padding: '0 10px' }}>＋記録</Link>
          </div>
          <div className="sec-label" style={{ fontSize: 11 }}>この店の過去記録</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 150, overflowY: 'auto' }}>
            {st.visits.length === 0 && <div className="sub">記録なし</div>}
            {st.visits.map((v) => {
              const ex = d.contacts.some((c) => c.visit_id === v.id && c.extraction === 'success')
              const who = d.members.filter((m) => m.visit_id === v.id).map((m) => d.profiles.find((p) => p.id === m.user_id)?.display_name).join('・')
              return (
                <Link key={v.id} to={`/visit/${v.id}`} className="row" style={{ textDecoration: 'none', color: 'var(--text)', border: '1px solid var(--line)', padding: '8px 10px', justifyContent: 'space-between', fontSize: 12 }}>
                  <span><span className="mono" style={{ color: 'var(--cyan)' }}>{fmtDate(v.entered_at)}</span> {who}</span>
                  <span className="mono" style={{ fontSize: 11, color: ex ? 'var(--green)' : 'var(--muted)' }}>{ex ? 'EXTRACTED' : 'NO EXTRACT'}</span>
                </Link>
              )
            })}
          </div>
        </section>
      )}
      {unplaced > 0 && <div className="sub" style={{ padding: '4px 20px' }}>位置未設定の店：{unplaced}件（店の記録の編集から設定できます）</div>}
    </div>
  )
}
