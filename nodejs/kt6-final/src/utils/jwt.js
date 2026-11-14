const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const config = require('../config')
const { redis } = require('./redis')

// в секундах
const refreshTtl = config.refreshDays * 24 * 60 * 60

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.accessSecret, { expiresIn: config.accessExpires })
}

function verifyAccessToken(token) {
  return jwt.verify(token, config.accessSecret)
}

// у каждого refresh токена свой id (jti), храним его в redis.
// если ключа в redis нет - токен уже использован или отозван
async function issueRefreshToken(user) {
  const jti = crypto.randomUUID()
  await redis.set('refresh:' + jti, String(user.id), { EX: refreshTtl })
  return jwt.sign({ sub: user.id, jti: jti }, config.refreshSecret, { expiresIn: refreshTtl })
}

// TODO: Сделай refresh одноразовым (удаляй старый из redis)
async function consumeRefreshToken(token) {
  const payload = jwt.verify(token, config.refreshSecret)
  const stored = await redis.getDel('refresh:' + payload.jti)
  if (stored !== String(payload.sub)) {
    throw new Error('refresh token отозван')
  }
  return payload
}

async function revokeRefreshToken(token) {
  const payload = jwt.decode(token)
  if (payload && payload.jti) {
    await redis.del('refresh:' + payload.jti)
  }
}

module.exports = {
  refreshTtl,
  signAccessToken,
  verifyAccessToken,
  issueRefreshToken,
  consumeRefreshToken,
  revokeRefreshToken,
}
