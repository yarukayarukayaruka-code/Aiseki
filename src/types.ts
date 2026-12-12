export type Gender = '男性' | '女性' | 'その他'
export type Profile = { id: string; display_name: string; gender: Gender | null }
export type Store = { id: string; name: string; area: string | null; lat: number | null; lng: number | null }
export type Visit = {
  id: string
  store_id: string
  entered_at: string
  left_at: string | null
  crowd: string | null
  plan: string | null
  memo: string | null
  rate_clean: number | null
  rate_quality: number | null
  rate_staff: number | null
  rate_value: number | null
  created_by: string | null
  created_at?: string
}
export type VisitMember = { visit_id: string; user_id: string; spent: number }
export type Extraction = 'success' | 'fail' | 'none'
export type Contact = {
  id: string
  visit_id: string
  name: string | null
  age: number | null
  height: number | null
  features: string | null
  area: string | null
  job: string | null
  hobby: string | null
  sns: string[]
  extraction: Extraction
  rating: number | null
  impression: string | null
  group_order: number | null
  group_size: number | null
  topics: string | null
  followup: string | null
}
export type Signal = { id: string; visit_id: string | null; sender_id: string; recipients: string[] | null; created_at: string }
