const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { canEdit } = require('../middleware/rbac')
const { idSchema, pagesInfo } = require('./common')

const router = express.Router()

const tagsSchema = Joi.array().items(Joi.string().trim().lowercase().min(1).max(30)).max(10).unique()

const createSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required(),
  content: Joi.string().allow('', null).max(10000),
  published: Joi.boolean(),
  tags: tagsSchema,
})

const updateSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200),
  content: Joi.string().allow('', null).max(10000),
  published: Joi.boolean(),
  tags: tagsSchema,
}).min(1)

const listSchema = Joi.object({
  search: Joi.string().trim().max(100).allow(''),
  published: Joi.boolean(),
  authorId: Joi.number().integer().min(1),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
})

const include = {
  author: { select: { id: true, name: true, email: true } },
  tags: true,
}

function makeTags(tags) {
  return tags.map((name) => ({ where: { name: name }, create: { name: name } }))
}

// TODO: Сделай, чтобы USER видел только опубликованные и свои посты
function postsFilter(user) {
  if (user.role === 'USER') {
    return { OR: [{ published: true }, { authorId: user.id }] }
  }
  return {}
}

async function findPost(id, user) {
  return prisma.post.findFirst({
    where: { id: id, ...postsFilter(user) },
    include: include,
  })
}

router.use(authenticate)

router.get('/', validate(listSchema, 'query'), async (req, res) => {
  const q = req.data.query

  const where = postsFilter(req.user)
  if (q.search) {
    where.title = { contains: q.search, mode: 'insensitive' }
  }
  if (q.published !== undefined) {
    where.published = q.published
  }
  if (q.authorId) {
    where.authorId = q.authorId
  }

  const posts = await prisma.post.findMany({
    where: where,
    skip: (q.page - 1) * q.limit,
    take: q.limit,
    orderBy: { createdAt: 'desc' },
    include: include,
  })
  const total = await prisma.post.count({ where: where })

  res.json({ data: posts, meta: pagesInfo(total, q.page, q.limit) })
})

router.get('/:id', validate(idSchema, 'params'), async (req, res) => {
  const post = await findPost(req.data.params.id, req.user)
  if (!post) {
    return res.status(404).json({ error: 'Пост не найден' })
  }
  res.json(post)
})

router.post('/', validate(createSchema), async (req, res) => {
  const body = req.data.body
  const post = await prisma.post.create({
    data: {
      title: body.title,
      content: body.content,
      published: body.published,
      authorId: req.user.id,
      tags: { connectOrCreate: makeTags(body.tags || []) },
    },
    include: include,
  })
  res.status(201).json(post)
})

router.patch('/:id', validate(idSchema, 'params'), validate(updateSchema), async (req, res) => {
  const id = req.data.params.id
  const body = req.data.body

  const post = await findPost(id, req.user)
  if (!post) {
    return res.status(404).json({ error: 'Пост не найден' })
  }
  if (!canEdit(req.user, post.authorId)) {
    return res.status(403).json({ error: 'Можно изменять только свои посты' })
  }

  const data = {
    title: body.title,
    content: body.content,
    published: body.published,
  }
  if (body.tags) {
    data.tags = { set: [], connectOrCreate: makeTags(body.tags) }
  }

  const updated = await prisma.post.update({
    where: { id: id },
    data: data,
    include: include,
  })
  res.json(updated)
})

router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  const id = req.data.params.id

  const post = await findPost(id, req.user)
  if (!post) {
    return res.status(404).json({ error: 'Пост не найден' })
  }
  if (!canEdit(req.user, post.authorId)) {
    return res.status(403).json({ error: 'Можно удалять только свои посты' })
  }

  await prisma.post.delete({ where: { id: id } })
  res.status(204).end()
})

module.exports = router
