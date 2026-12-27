// Vercel Node.js. The path is fixed so query parameters cannot select a source.
const fallback = require('../fallback.json')
const source = 'https://raw.githubusercontent.com/Woonze/foturvpn-routing/main/HAPP/DEFAULT.JSON'
function valid(data) {
  return data?.Name === 'FoturVPN' && data.GlobalProxy === 'true' &&
    data.RouteOrder === 'block-proxy-direct' &&
    /^\d{10}$/.test(data.LastUpdated) &&
    Number(data.LastUpdated) >= Number(fallback.LastUpdated) &&
    /^https:\/\/cdn\.jsdelivr\.net\/gh\/hydraponique\/roscomvpn-geoip@\d{12}\/release\/geoip\.dat$/.test(data.Geoipurl) &&
    /^https:\/\/cdn\.jsdelivr\.net\/gh\/hydraponique\/roscomvpn-geosite@\d{12}\/release\/geosite\.dat$/.test(data.Geositeurl) &&
    data.ProxySites?.includes('geosite:youtube') && data.DirectIp?.includes('geoip:direct') &&
    data.BlockSites?.includes('geosite:category-ads')
}

module.exports = async function (request, response) {
  let profile = fallback
  let origin = 'fallback'
  try {
    const remote = await fetch(source, { signal: AbortSignal.timeout(5500), redirect: 'error' })
    if (!remote.ok) throw new Error('HTTP ' + remote.status)
    const raw = await remote.text()
    if (raw.length > 64000) throw new Error('Превышен размер файла')
    const data = JSON.parse(raw)
    if (!valid(data)) throw new Error('Неверный формат профиля')
    profile = data
    origin = 'main'
  } catch (error) {
    console.error('Резервная версия FoturVPN', error.message)
  }
  response.setHeader('X-Fotur-Source', origin)
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
  response.setHeader('Vercel-CDN-Cache-Control', origin === 'main'
    ? 'public, s-maxage=180, stale-while-revalidate=30, stale-if-error=86400'
    : 'public, s-maxage=15')
  response.setHeader('X-Fotur-Version', String(profile.LastUpdated))
  response.end(JSON.stringify(profile, null, 2) + '\n')
}
