const express = require('express')
const Joi = require('joi')
const bcrypt = require('bcrypt')
const rateLimit = require('express-rate-limit')
const prisma = require('../db')
const config = require('../config')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt')

const router = express.Router()

const registerSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  name: Joi.string().trim().min(2).max(50).required(),
  password: Joi.string().min(6).max(72).required(),
})

const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required(),
})

// не больше 10 попыток входа за 15 минут
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: 'Слишком много попыток входа, попробуйте через 15 минут' },
})

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: config.env === 'production',
  path: '/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

// без пароля и tokenVersion
function userInfo(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  }
}

function giveTokens(res, user) {
  res.cookie('refreshToken', signRefreshToken(user), cookieOptions)
  res.json({ accessToken: signAccessToken(user), user: userInfo(user) })
}

router.post('/register', validate(registerSchema), async (req, res) => {
  const body = req.data.body

  const exists = await prisma.user.findUnique({ where: { email: body.email } })
  if (exists) {
    return res.status(409).json({ error: 'Пользователь с таким email уже есть' })
  }

  const hash = await bcrypt.hash(body.password, config.bcryptRounds)
  const user = await prisma.user.create({
    data: { email: body.email, name: body.name, password: hash },
  })
  res.status(201).json(userInfo(user))
})

router.post('/login', loginLimiter, validate(loginSchema), async (req, res) => {
  const body = req.data.body

  const user = await prisma.user.findUnique({ where: { email: body.email } })
  if (!user) {
    return res.status(401).json({ error: 'Неверный email или пароль' })
  }
  const ok = await bcrypt.compare(body.password, user.password)
  if (!ok) {
    return res.status(401).json({ error: 'Неверный email или пароль' })
  }

  giveTokens(res, user)
})

router.post('/refresh', async (req, res) => {
  const token = req.cookies.refreshToken
  if (!token) {
    return res.status(401).json({ error: 'Нет refresh токена' })
  }

  let payload
  try {
    payload = verifyRefreshToken(token)
  } catch (e) {
    return res.status(401).json({ error: 'Refresh токен недействителен' })
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } })
  if (!user || user.tokenVersion !== payload.ver) {
    return res.status(401).json({ error: 'Refresh токен отозван' })
  }

  giveTokens(res, user)
})

// TODO: Сделай отзыв refresh токена при logout
router.post('/logout', async (req, res) => {
  const token = req.cookies.refreshToken
  if (token) {
    try {
      const payload = verifyRefreshToken(token)
      await prisma.user.update({
        where: { id: payload.sub },
        data: { tokenVersion: { increment: 1 } },
      })
    } catch (e) {
      // токен битый - просто чистим cookie
    }
  }

  res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'strict', secure: config.env === 'production', path: '/auth' })
  res.status(204).end()
})

router.get('/me', authenticate, (req, res) => {
  res.json(req.user)
})

module.exports = router
