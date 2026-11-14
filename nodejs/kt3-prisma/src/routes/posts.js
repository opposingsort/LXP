const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const { idSchema, pagesInfo } = require('./common')

const router = express.Router()

const tagsSchema = Joi.array().items(Joi.string().trim().lowercase().min(1).max(30)).max(10).unique()

const createSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required(),
  content: Joi.string().allow('', null).max(10000),
  published: Joi.boolean(),
  authorId: Joi.number().integer().min(1).required(),
  tags: tagsSchema,
})

const updateSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200),
  content: Joi.string().allow('', null).max(10000),
  published: Joi.boolean(),
  authorId: Joi.number().integer().min(1),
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

// если тега нет - создаем, если есть - привязываем
function makeTags(tags) {
  return tags.map((name) => ({ where: { name: name }, create: { name: name } }))
}

async function authorExists(id) {
  const user = await prisma.user.findUnique({ where: { id: id } })
  return user !== null
}

router.get('/', validate(listSchema, 'query'), async (req, res) => {
  const q = req.data.query

  const where = {}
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
  const post = await prisma.post.findUnique({
    where: { id: req.data.params.id },
    include: include,
  })
  if (!post) {
    return res.status(404).json({ error: 'Пост не найден' })
  }
  res.json(post)
})

router.post('/', validate(createSchema), async (req, res) => {
  const body = req.data.body
  if (!(await authorExists(body.authorId))) {
    return res.status(400).json({ error: 'Автор с id ' + body.authorId + ' не найден' })
  }

  const post = await prisma.post.create({
    data: {
      title: body.title,
      content: body.content,
      published: body.published,
      authorId: body.authorId,
      tags: { connectOrCreate: makeTags(body.tags || []) },
    },
    include: include,
  })
  res.status(201).json(post)
})

router.patch('/:id', validate(idSchema, 'params'), validate(updateSchema), async (req, res) => {
  const body = req.data.body
  if (body.authorId && !(await authorExists(body.authorId))) {
    return res.status(400).json({ error: 'Автор с id ' + body.authorId + ' не найден' })
  }

  const data = {
    title: body.title,
    content: body.content,
    published: body.published,
    authorId: body.authorId,
  }
  // TODO: Сделай сброс старых тегов при обновлении (set: [])
  if (body.tags) {
    data.tags = { set: [], connectOrCreate: makeTags(body.tags) }
  }

  const post = await prisma.post.update({
    where: { id: req.data.params.id },
    data: data,
    include: include,
  })
  res.json(post)
})

router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  await prisma.post.delete({ where: { id: req.data.params.id } })
  res.status(204).end()
})

module.exports = router
