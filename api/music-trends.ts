export default function handler(_req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store')
  return res.status(410).json({ error: 'Handmatig bijwerken is uitgeschakeld. Muziektrends worden automatisch bijgewerkt.' })
}
