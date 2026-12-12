// 「レモンサワーで」を同行メンバーに Web Push で送る
import webpush from 'npm:web-push@3.6.7'
import postgres from 'npm:postgres@3.4.5'

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false })

Deno.serve(async (req) => {
  try {
    const { signal_id } = await req.json()
    // 1回だけ・作成から60秒以内の合図だけを処理する
    const [sig] = await sql`
      update public.signals set pushed_at = now()
      where id = ${signal_id} and pushed_at is null and created_at > now() - interval '60 seconds'
      returning id, visit_id, sender_id`
    if (!sig) return new Response('skip')

    const keys = Object.fromEntries((await sql`select key, value from public.app_private`).map((r) => [r.key, r.value]))
    webpush.setVapidDetails(keys.vapid_subject, keys.vapid_public, keys.vapid_private)

    const [sender] = await sql`select display_name from public.profiles where id = ${sig.sender_id}`
    const subs = await sql`
      select s.endpoint, s.p256dh, s.auth from public.push_subscriptions s
      join public.visit_members m on m.user_id = s.user_id
      where m.visit_id = ${sig.visit_id} and s.user_id <> ${sig.sender_id}`

    const payload = JSON.stringify({ title: sender?.display_name ?? '仲間', body: 'レモンサワーで' })
    await Promise.all(subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 120, urgency: 'high' })
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode
        if (code === 404 || code === 410) await sql`delete from public.push_subscriptions where endpoint = ${s.endpoint}`
      }
    }))
    return new Response(`sent ${subs.length}`)
  } catch (e) {
    return new Response(String(e), { status: 500 })
  }
})
