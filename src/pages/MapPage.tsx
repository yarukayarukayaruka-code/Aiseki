import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useData } from '../data'
import { useSpace } from '../space'
import { Header } from '../components/Header'
import { ITarget } from '../components/Icons'
import { DEFAULT_CENTER, TILE_ATTR, TILE_URL, getCurrentPosition } from '../components/MapPicker'
import { RANK_BG, RANK_COLOR, fmtDate, pct, scopedVisits, storeStats, yen } from '../stats'

function pinIcon(rank: string, fg: string, bg: string, label: string, on: boolean) {
  const s = on ? 40 : 32
  const safe = label.replace(/[<>&"]/g, '')
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;transform:translateX(-50%);position:absolute;left:0;top:-${s / 2}px">
      <div class="pin" style="width:${s}px;height:${s}px;background:${bg};color:${fg};font-size:${on ? 20 : 15}px;border:3px solid #fff${on ? ';box-shadow:0 0 0 4px rgba(180,240,124,.6),0 6px 16px rgba(0,0,0,.25)' : ''}">${rank}</div>
      <div style="font-size:11px;font-weight:700;color:#1B1D1A;background:#fff;border-radius:99px;padding:2px 8px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.12)">${safe}</div></div>`,
    iconSize: [0, 0]
  })
}

function FitAll({ pts, skip }: { pts: [number, number][]; skip: boolean }) {
  const map = useMap()
  const key = pts.map((p) => p.join(',')).join('|')
  useEffect(() => {
    if (skip || pts.length < 2) return
    map.fitBounds(L.latLngBounds(pts), { padding: [50, 50], maxZoom: 16 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, skip, map])
  return null
}
function Fly({ to }: { to: [number, number] | null }) {
  const map = useMap()
  useEffect(() => { if (to) map.flyTo(to, Math.max(map.getZoom(), 15), { duration: 0.6 }) }, [to, map])
  return null
}

export function MapPage() {
  const d = useData()
  const sp = useSpace()
  const [qs, setQs] = useSearchParams()
  const [fly, setFly] = useState<[number, number] | null>(null)
  const vs = scopedVisits(d.visits, d.members, sp.scope, sp.userId)
  const stats = useMemo(() => new Map(d.stores.map((s) => [s.id, storeStats(s, vs, d.members, d.contacts, sp.scope, sp.userId)])), [d.stores, vs, d.members, d.contacts, sp.scope, sp.userId])
  const visible = d.stores.filter((s) => s.lat !== null && s.lng !== null && (stats.get(s.id)?.visits.length ?? 0) > 0)
  const selId = qs.get('store') ?? visible[0]?.id
  const sel = d.stores.find((s) => s.id === selId)
  const st = sel ? stats.get(sel.id) : undefined
  const center: [number, number] = sel?.lat != null && sel.lng != null ? [sel.lat, sel.lng] : visible[0] ? [visible[0].lat!, visible[0].lng!] : DEFAULT_CENTER

  async function here() { try { setFly(await getCurrentPosition()) } catch { /* ignore */ } }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', paddingBottom: 'calc(96px + env(safe-area-inset-bottom))' }}>
      <Header back={sp.base} title="地図" sub={`${sp.name}の相席屋マップ · ${visible.length}店`} right={<button className="icon-btn" aria-label="現在地" onClick={here}><ITarget /></button>} />
      <div className="map-wrap">
        <MapContainer center={center} zoom={14} style={{ position: 'absolute', inset: 0 }} zoomControl={false}>
          <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
          <Fly to={fly} />
          <FitAll pts={visible.map((s) => [s.lat!, s.lng!] as [number, number])} skip={!!qs.get('store')} />
          {visible.map((s) => {
            const r = stats.get(s.id)!
            return <Marker key={s.id} position={[s.lat!, s.lng!]} icon={pinIcon(r.rank, RANK_COLOR[r.rank], RANK_BG[r.rank], s.area || s.name, s.id === selId)}
              eventHandlers={{ click: () => { setQs({ store: s.id }, { replace: true }); setFly([s.lat!, s.lng!]) } }} />
          })}
        </MapContainer>
        {visible.length === 0 && <div className="sub" style={{ position: 'absolute', left: 12, right: 12, top: 12, zIndex: 500, background: '#fff', borderRadius: 16, padding: 12 }}>
          まだピンがありません。来店を記録するときにお店の位置を設定すると、ここに表示されます。</div>}
      </div>
      {sel && st && (
        <section className="sheet">
          <div className="row">
            <div className="rank" style={{ background: RANK_BG[st.rank], color: RANK_COLOR[st.rank] }}>{st.rank}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 17 }}>{sel.name}</div>
              <div className="sub">来店 {st.visits.length} · 連れ出し率 {pct(st.extracted, st.contacts).toFixed(0)}% · {yen(st.costPerContact)}/人</div>
            </div>
            {!sp.readOnly && <Link to={`${sp.base}/visit/new?store=${sel.id}`} className="btn lime small">＋記録</Link>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 130, overflowY: 'auto' }}>
            {st.visits.map((v) => {
              const ex = d.contacts.some((c) => c.visit_id === v.id && c.extraction === 'success')
              const who = d.members.filter((m) => m.visit_id === v.id).map((m) => d.profiles.find((p) => p.id === m.user_id)?.display_name).join('・')
              return (
                <Link key={v.id} to={`${sp.base}/visit/${v.id}`} className="row" style={{ textDecoration: 'none', color: 'var(--text)', background: 'var(--bg)', borderRadius: 14, padding: '10px 12px', justifyContent: 'space-between', fontSize: 13 }}>
                  <span><b>{fmtDate(v.entered_at)}</b>　{who}</span>
                  <span className="tag" style={{ background: ex ? 'var(--lime)' : 'var(--card2)', color: ex ? 'var(--ink)' : 'var(--muted)' }}>{ex ? '連れ出し' : 'なし'}</span>
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
