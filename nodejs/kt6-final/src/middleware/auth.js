const prisma = require('../db')
const { sendError } = require('../utils/http')
const { verifyAccessToken } = require('../utils/jwt')

async function authenticate(req, res, next) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) {
    return sendError(res, 401, 'Нужна авторизация')
  }

  let payload
  try {
    payload = verifyAccessToken(header.slice(7))
  } catch (e) {
    return sendError(res, 401, 'Токен недействителен или истек')
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, role: true },
  })
  if (!user) {
    return sendError(res, 401, 'Пользователь не найден')
  }

  req.user = user
  next()
}

module.exports = authenticate
