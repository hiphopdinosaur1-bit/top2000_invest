const token = process.env.MUSIC_TRENDS_CRON_TOKEN || ''
const scheduleCron = process.env.SCHEDULE_CRON || ''
const host = (process.env.VERCEL_PRODUCTION_URL || 'top2000-beleggingsspel.vercel.app').replace(/^https?:\/\//, '').replace(/\/$/, '')
if (!token) throw new Error('GitHub secret MUSIC_TRENDS_CRON_TOKEN ontbreekt.')
if (!['15 6 * * *', '15 13 * * *', '15 20 * * *'].includes(scheduleCron)) throw new Error(`Onbekend schema: ${scheduleCron}`)
const response = await fetch(`https://${host}/api/music-trends-cron`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'x-schedule-cron': scheduleCron,
  },
  signal: AbortSignal.timeout(8 * 60 * 1000),
})
const body = await response.text()
console.log(`HTTP ${response.status}: ${body.slice(0, 1500)}`)
if (!response.ok) process.exitCode = 1
