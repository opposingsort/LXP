const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { authorize } = require('../middleware/rbac')
const { idSchema, pagesInfo } = require('./common')

const router = express.Router()

const select = { id: true, email: true, name: true, role: true, createdAt: true }

const updateSchema = Joi.object({
  email: Joi.string().trim().lowercase().email(),
  name: Joi.string().trim().min(2).max(50),
}).min(1)

const listSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
})

router.use(authenticate)

router.get('/', authorize('MODERATOR', 'ADMIN'), validate(listSchema, 'query'), async (req, res) => {
  const page = req.data.query.page
  const limit = req.data.query.limit

  const users = await prisma.user.findMany({
    select: { ...select, _count: { select: { posts: true } } },
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { id: 'asc' },
  })
  const total = await prisma.user.count()

  res.json({ data: users, meta: pagesInfo(total, page, limit) })
})

router.get('/:id', validate(idSchema, 'params'), async (req, res) => {
  const id = req.data.params.id

  // черновики показываем только самому пользователю
  let postsWhere = { published: true }
  if (req.user.id === id) {
    postsWhere = {}
  }

  const user = await prisma.user.findUnique({
    where: { id: id },
    select: {
      ...select,
      posts: { where: postsWhere, orderBy: { createdAt: 'desc' }, include: { tags: true } },
    },
  })
  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден' })
  }
  res.json(user)
})

router.patch('/:id', validate(idSchema, 'params'), validate(updateSchema), async (req, res) => {
  const id = req.data.params.id
  if (req.user.id !== id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Можно менять только свой профиль' })
  }

  const user = await prisma.user.update({
    where: { id: id },
    data: req.data.body,
    select: select,
  })
  res.json(user)
})

router.delete('/:id', authorize('ADMIN'), validate(idSchema, 'params'), async (req, res) => {
  const id = req.data.params.id
  await prisma.post.deleteMany({ where: { authorId: id } })
  await prisma.user.delete({ where: { id: id } })
  res.status(204).end()
})

module.exports = router
