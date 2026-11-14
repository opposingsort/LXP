const express = require('express')
const Joi = require('joi')
const bcrypt = require('bcrypt')
const rateLimit = require('express-rate-limit')
const prisma = require('../db')
const config = require('../config')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { sendError } = require('../utils/http')
const jwt = require('../utils/jwt')

const router = express.Router()

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: config.isProduction,
  path: '/api/auth',
}

const registerSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(100).required(),
  name: Joi.string().trim().min(2).max(50).required(),
  password: Joi.string().min(6).max(72).required(),
})

const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required(),
})

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  handler: (req, res) => {
    sendError(res, 429, 'Слишком много попыток входа, попробуйте позже')
  },
})

function userInfo(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  }
}

async function giveTokens(res, user) {
  const refresh = await jwt.issueRefreshToken(user)
  res.cookie('refreshToken', refresh, { ...cookieOptions, maxAge: jwt.refreshTtl * 1000 })
  res.json({ data: { accessToken: jwt.signAccessToken(user), user: userInfo(user) } })
}

router.post('/register', validate(registerSchema), async (req, res) => {
  const body = req.data.body

  const exists = await prisma.user.findUnique({ where: { email: body.email } })
  if (exists) {
    return sendError(res, 409, 'Пользователь с таким email уже зарегистрирован')
  }

  const hash = await bcrypt.hash(body.password, config.bcryptRounds)
  const user = await prisma.user.create({
    data: { email: body.email, name: body.name, password: hash },
  })
  res.status(201).json({ data: userInfo(user) })
})

router.post('/login', loginLimiter, validate(loginSchema), async (req, res) => {
  const body = req.data.body
  const user = await prisma.user.findUnique({ where: { email: body.email } })

  if (!user || !(await bcrypt.compare(body.password, user.password))) {
    return sendError(res, 401, 'Неверный email или пароль')
  }

  await giveTokens(res, user)
})

router.post('/refresh', async (req, res) => {
  const token = req.cookies.refreshToken
  if (!token) {
    return sendError(res, 401, 'Нет refresh токена')
  }

  let payload
  try {
    payload = await jwt.consumeRefreshToken(token)
  } catch (e) {
    res.clearCookie('refreshToken', cookieOptions)
    return sendError(res, 401, 'Refresh токен недействителен')
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } })
  if (!user) {
    return sendError(res, 401, 'Пользователь не найден')
  }

  await giveTokens(res, user)
})

router.post('/logout', async (req, res) => {
  if (req.cookies.refreshToken) {
    await jwt.revokeRefreshToken(req.cookies.refreshToken)
  }
  res.clearCookie('refreshToken', cookieOptions)
  res.status(204).end()
})

router.get('/me', authenticate, (req, res) => {
  res.json({ data: req.user })
})

module.exports = router
