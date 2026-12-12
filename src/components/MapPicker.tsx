import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'

export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
export const DEFAULT_CENTER: [number, number] = [35.6467, 139.7101] // 恵比寿周辺

export const pickIcon = L.divIcon({
  className: '',
  html: '<div class="pin" style="width:28px;height:28px;border-color:#FFB547;color:#FFB547;box-shadow:0 0 14px #FFB547;font-size:12px">◆</div>',
  iconSize: [28, 28], iconAnchor: [14, 14]
})

function Clicker({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) })
  return null
}
function Recenter({ pos }: { pos: [number, number] | null }) {
  const map = useMap()
  useEffect(() => { if (pos) map.setView(pos, Math.max(map.getZoom(), 16)) }, [pos, map])
  return null
}

export function MapPicker({ pos, onPick }: { pos: [number, number] | null; onPick: (lat: number, lng: number) => void }) {
  return (
    <div style={{ height: 240, border: '1px solid var(--line)' }}>
      <MapContainer center={pos ?? DEFAULT_CENTER} zoom={pos ? 16 : 13} style={{ height: '100%' }}>
        <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
        <Clicker onPick={onPick} />
        <Recenter pos={pos} />
        {pos && <Marker position={pos} icon={pickIcon} />}
      </MapContainer>
    </div>
  )
}

export function getCurrentPosition(): Promise<[number, number]> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('位置情報が使えません'))
    navigator.geolocation.getCurrentPosition((p) => resolve([p.coords.latitude, p.coords.longitude]), () => reject(new Error('位置情報を取得できませんでした。設定で許可してください。')), { enableHighAccuracy: true, timeout: 10000 })
  })
}
