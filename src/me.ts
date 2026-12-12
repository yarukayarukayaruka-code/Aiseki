// この端末の持ち主（チェンジの送信者・受信者の判定に使う）
const ME = 'aiseki.me'
const TO = 'aiseki.to'
export const getMe = () => localStorage.getItem(ME)
export const setMe = (id: string) => localStorage.setItem(ME, id)
export const getLastTo = (): string[] => { try { return JSON.parse(localStorage.getItem(TO) ?? '[]') } catch { return [] } }
export const setLastTo = (ids: string[]) => localStorage.setItem(TO, JSON.stringify(ids))
