const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const { idSchema, pagesInfo } = require('./common')

const router = express.Router()

const createSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  name: Joi.string().trim().min(2).max(50).required(),
  role: Joi.string().valid('USER', 'ADMIN'),
})

const updateSchema = Joi.object({
  email: Joi.string().trim().lowercase().email(),
  name: Joi.string().trim().min(2).max(50),
  role: Joi.string().valid('USER', 'ADMIN'),
}).min(1)

const listSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
})

router.get('/', validate(listSchema, 'query'), async (req, res) => {
  const page = req.data.query.page
  const limit = req.data.query.limit

  const users = await prisma.user.findMany({
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { id: 'asc' },
    include: { _count: { select: { posts: true } } },
  })
  const total = await prisma.user.count()

  res.json({ data: users, meta: pagesInfo(total, page, limit) })
})

router.get('/:id', validate(idSchema, 'params'), async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.data.params.id },
    include: {
      posts: { orderBy: { createdAt: 'desc' }, include: { tags: true } },
    },
  })
  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден' })
  }
  res.json(user)
})

router.post('/', validate(createSchema), async (req, res) => {
  const user = await prisma.user.create({ data: req.data.body })
  res.status(201).json(user)
})

router.patch('/:id', validate(idSchema, 'params'), validate(updateSchema), async (req, res) => {
  const user = await prisma.user.update({
    where: { id: req.data.params.id },
    data: req.data.body,
  })
  res.json(user)
})

// TODO: Сделай удаление постов перед удалением пользователя
router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  const id = req.data.params.id
  await prisma.post.deleteMany({ where: { authorId: id } })
  await prisma.user.delete({ where: { id: id } })
  res.status(204).end()
})

module.exports = router
