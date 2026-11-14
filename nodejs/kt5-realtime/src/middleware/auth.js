const prisma = require('../db')
const { verifyAccessToken } = require('../utils/jwt')

async function authenticate(req, res, next) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Нужна авторизация' })
  }
  const token = header.slice(7)

  let payload
  try {
    payload = verifyAccessToken(token)
  } catch (e) {
    return res.status(401).json({ error: 'Токен недействителен или истек' })
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, role: true },
  })
  if (!user) {
    return res.status(401).json({ error: 'Пользователь не найден' })
  }

  req.user = user
  next()
}

module.exports = authenticate
