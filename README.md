# 僕たちの相席

相席屋の来店記録・相席相手メモ・店評価を仲間（招待制）で共有するPWA。

- フロント: Vite + React + TypeScript（GitHub Pages で公開）
- データ: Supabase（認証・DB・リアルタイム）
- 地図: Leaflet + OpenStreetMap / CARTO

## 開発
```
npm install
npm run dev
```

DBの定義は `supabase/migrations/` にあります。
