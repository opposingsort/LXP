const prisma = require('../db')
const { verifyAccessToken } = require('../utils/jwt')

// токен приходит в io(url, { auth: { token } })
async function socketAuth(socket, next) {
  const token = socket.handshake.auth.token
  if (!token) {
    return next(new Error('Нужна авторизация'))
  }

  let payload
  try {
    payload = verifyAccessToken(token)
  } catch (e) {
    return next(new Error('Токен недействителен или истёк'))
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, role: true },
  })
  if (!user) {
    return next(new Error('Пользователь не найден'))
  }

  socket.data.user = user
  next()
}

module.exports = socketAuth
