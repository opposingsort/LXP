const jwt = require('jsonwebtoken')
const config = require('../config')

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.accessSecret, { expiresIn: config.accessExpires })
}

// ver нужен чтобы после logout старый refresh больше не работал
function signRefreshToken(user) {
  return jwt.sign({ sub: user.id, ver: user.tokenVersion }, config.refreshSecret, { expiresIn: config.refreshExpires })
}

function verifyAccessToken(token) {
  return jwt.verify(token, config.accessSecret)
}

function verifyRefreshToken(token) {
  return jwt.verify(token, config.refreshSecret)
}

module.exports = { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken }
