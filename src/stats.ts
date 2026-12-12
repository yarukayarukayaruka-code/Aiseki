import type { Contact, Store, Visit, VisitMember } from './types'

export type Rank = 'A' | 'B' | 'C' | 'D' | '-'
export const RANK_COLOR: Record<Rank, string> = { A: '#2F6B12', B: '#1F6FB2', C: '#B5400D', D: '#C92A2A', '-': '#6B7068' }
export const RANK_BG: Record<Rank, string> = { A: '#B4F07C', B: '#D6E8F7', C: '#FFE1CF', D: '#FADADA', '-': '#E9ECE5' }

export function visitScore(v: Visit): number | null {
  const xs = [v.rate_clean, v.rate_quality, v.rate_staff, v.rate_value].filter((x): x is number => typeof x === 'number')
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null
}

export function toRank(score: number | null): Rank {
  if (score === null) return '-'
  if (score >= 4) return 'A'
  if (score >= 3) return 'B'
  if (score >= 2) return 'C'
  return 'D'
}

export function yen(n: number) { return '¥' + Math.round(n).toLocaleString('ja-JP') }
export function pct(a: number, b: number) { return b ? (a / b) * 100 : 0 }

export type Scope = 'self' | 'squad'

export function scopedVisits(visits: Visit[], members: VisitMember[], scope: Scope, userId: string) {
  if (scope === 'squad') return visits
  const mine = new Set(members.filter((m) => m.user_id === userId).map((m) => m.visit_id))
  return visits.filter((v) => mine.has(v.id))
}

export function summarize(visits: Visit[], members: VisitMember[], contacts: Contact[], scope: Scope, userId: string) {
  const ids = new Set(visits.map((v) => v.id))
  const spent = members
    .filter((m) => ids.has(m.visit_id) && (scope === 'squad' || m.user_id === userId))
    .reduce((a, m) => a + m.spent, 0)
  const cs = contacts.filter((c) => ids.has(c.visit_id))
  const extracted = cs.filter((c) => c.extraction === 'success').length
  const sns = cs.filter((c) => c.sns.length > 0).length
  return {
    missions: visits.length,
    spent,
    contacts: cs.length,
    extracted,
    extractRate: pct(extracted, cs.length),
    snsRate: pct(sns, cs.length),
    costPerContact: cs.length ? spent / cs.length : 0,
    avgPerMission: visits.length ? spent / visits.length : 0
  }
}

export function storeStats(store: Store, visits: Visit[], members: VisitMember[], contacts: Contact[], scope: Scope, userId: string) {
  const vs = visits.filter((v) => v.store_id === store.id)
  const s = summarize(vs, members, contacts, scope, userId)
  const scores = vs.map(visitScore).filter((x): x is number => x !== null)
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null
  return { ...s, visits: vs, score: avg, rank: toRank(avg) }
}

export function monthly(visits: Visit[], year: number) {
  const arr = new Array(12).fill(0) as number[]
  for (const v of visits) {
    const d = new Date(v.entered_at)
    if (d.getFullYear() === year) arr[d.getMonth()]++
  }
  return arr
}

export function duration(v: Visit) {
  if (!v.left_at) return null
  const min = Math.round((new Date(v.left_at).getTime() - new Date(v.entered_at).getTime()) / 60000)
  if (min < 0) return null
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}m`
}

const WD = ['日', '月', '火', '水', '木', '金', '土']
export function fmtDate(iso: string) {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()}(${WD[d.getDay()]})`
}
export function fmtTime(iso: string | null) {
  if (!iso) return '--:--'
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
export function missionNo(visits: Visit[], v: Visit) {
  const sorted = [...visits].sort((a, b) => a.entered_at.localeCompare(b.entered_at))
  return '#' + String(sorted.findIndex((x) => x.id === v.id) + 1).padStart(4, '0')
}

export function ago(iso: string | null) {
  if (!iso) return ''
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 1) return 'たった今'
  if (m < 60) return `${m}分前`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}時間前`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}日前`
  return `${Math.floor(d / 30)}か月前`
}
const AV = ['#FFE3D6', '#DCEBFF', '#FFF2C2', '#E6DCFF', '#D7F5E3', '#FFD9E6', '#E0F4F7', '#F3E6D3']
export function avatarBg(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return AV[h % AV.length]
}
