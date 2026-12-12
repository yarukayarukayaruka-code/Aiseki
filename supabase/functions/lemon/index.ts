import webpush from 'npm:web-push@3.6.7'
import postgres from 'npm:postgres@3.4.5'

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false })

Deno.serve(async (req) => {
  try {
    const { signal_id } = await req.json()
    const [sig] = await sql`
      update public.signals set pushed_at = now()
      where id = ${signal_id} and pushed_at is null and created_at > now() - interval '60 seconds'
      returning id`
    if (!sig) return new Response('skip')

    const keys = Object.fromEntries((await sql`select key, value from public.app_private`).map((r) => [r.key, r.value]))
    webpush.setVapidDetails(keys.vapid_subject, keys.vapid_public, keys.vapid_private)

    const targets = await sql`select * from public.signal_push_targets(${sig.id})`
    await Promise.all(targets.map(async (t) => {
      const payload = JSON.stringify({ title: t.sender_name ?? '仲間', body: 'レモンサワーで' })
      try {
        await webpush.sendNotification({ endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } }, payload, { TTL: 120, urgency: 'high' })
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode
        if (code === 404 || code === 410) await sql`delete from public.push_subscriptions where endpoint = ${t.endpoint}`
      }
    }))
    return new Response(`sent ${targets.length}`)
  } catch (e) {
    return new Response(String(e), { status: 500 })
  }
})
