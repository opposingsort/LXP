const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { authorize } = require('../middleware/rbac')
const { pagesInfo } = require('../utils/http')
const { idSchema, pageSchema } = require('./common')

const router = express.Router()

const select = { id: true, email: true, name: true, role: true, createdAt: true }

const listSchema = Joi.object({
  search: Joi.string().trim().max(100).allow(''),
  role: Joi.string().valid('USER', 'ADMIN'),
  ...pageSchema,
})

const roleSchema = Joi.object({
  role: Joi.string().valid('USER', 'ADMIN').required(),
})

// весь роутер только для админа
router.use(authenticate, authorize('ADMIN'))

router.get('/', validate(listSchema, 'query'), async (req, res) => {
  const q = req.data.query

  const where = {}
  if (q.role) {
    where.role = q.role
  }
  if (q.search) {
    where.OR = [
      { name: { contains: q.search, mode: 'insensitive' } },
      { email: { contains: q.search, mode: 'insensitive' } },
    ]
  }

  const users = await prisma.user.findMany({
    where: where,
    select: select,
    orderBy: { id: 'asc' },
    skip: (q.page - 1) * q.limit,
    take: q.limit,
  })
  const total = await prisma.user.count({ where: where })

  res.json({ data: users, meta: pagesInfo(total, q.page, q.limit) })
})

router.patch('/:id/role', validate(idSchema, 'params'), validate(roleSchema), async (req, res) => {
  const user = await prisma.user.update({
    where: { id: req.data.params.id },
    data: { role: req.data.body.role },
    select: select,
  })
  res.json({ data: user })
})

module.exports = router
