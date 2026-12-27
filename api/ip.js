const { isIP } = require('node:net')

module.exports = function (request, response) {
  const ip = String(request.headers['x-vercel-forwarded-for'] || request.headers['x-forwarded-for'] || '').split(',')[0].trim()
  response.setHeader('Cache-Control', 'private, no-store, max-age=0')
  response.setHeader('Vercel-CDN-Cache-Control', 'no-store')
  response.setHeader('Content-Type', 'text/html; charset=utf-8')
  response.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'")
  response.end('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Внешний IP · FoturVPN</title><style>body{margin:0 auto;padding:12vh 7vw;max-width:640px;background:#10131d;color:#eef0fb;font:17px/1.6 system-ui}strong{color:#74e9c8}h1{font-size:clamp(22px,6vw,42px);overflow-wrap:anywhere}p{color:#bfc3d2}a{color:#acbdff}</style><strong>FoturVPN · Внешний IP</strong><h1>' +
    (isIP(ip) ? ip : 'Адрес не определён') +
    '</h1><p>Этот адрес видит сайт. В профиле DEFAULT запрос идёт через VPN. Сравните адрес с выходным IP вашего сервера. По одному адресу нельзя проверить все маршруты.</p><p>На 2ip.ru вы можете видеть IP провайдера, поскольку этот сайт открывается напрямую.</p><a href="https://fotur.gitbook.io/fotur-vpn/marshrutizaciya">Как работает маршрутизация</a></html>')
}
