const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { isAdmin } = require('../middleware/rbac')
const { sendError, pagesInfo } = require('../utils/http')
const { idSchema, pageSchema, userPreview } = require('./common')

const router = express.Router()

const createSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(2000).allow('', null),
})

const updateSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().max(2000).allow('', null),
}).min(1)

const listSchema = Joi.object({
  search: Joi.string().trim().max(100).allow(''),
  ownerId: Joi.number().integer().min(1),
  mine: Joi.boolean(),
  ...pageSchema,
})

const include = {
  owner: userPreview,
  _count: { select: { tasks: true } },
}

router.use(authenticate)

router.get('/', validate(listSchema, 'query'), async (req, res) => {
  const q = req.data.query

  const where = {}
  if (q.search) {
    where.title = { contains: q.search, mode: 'insensitive' }
  }
  if (q.ownerId) {
    where.ownerId = q.ownerId
  }
  if (q.mine) {
    where.ownerId = req.user.id
  }

  const projects = await prisma.project.findMany({
    where: where,
    include: include,
    orderBy: { createdAt: 'desc' },
    skip: (q.page - 1) * q.limit,
    take: q.limit,
  })
  const total = await prisma.project.count({ where: where })

  res.json({ data: projects, meta: pagesInfo(total, q.page, q.limit) })
})

router.get('/:id', validate(idSchema, 'params'), async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.data.params.id }, include: include })
  if (!project) {
    return sendError(res, 404, 'Проект не найден')
  }

  // сколько задач в каждом статусе
  const tasks = await prisma.task.findMany({
    where: { projectId: project.id },
    select: { status: true },
  })
  const stats = { TODO: 0, IN_PROGRESS: 0, DONE: 0 }
  for (const t of tasks) {
    stats[t.status]++
  }

  res.json({ data: { ...project, stats: stats } })
})

router.post('/', validate(createSchema), async (req, res) => {
  const body = req.data.body
  const project = await prisma.project.create({
    data: { title: body.title, description: body.description, ownerId: req.user.id },
    include: include,
  })
  res.status(201).json({ data: project })
})

router.patch('/:id', validate(idSchema, 'params'), validate(updateSchema), async (req, res) => {
  const id = req.data.params.id
  const project = await prisma.project.findUnique({ where: { id: id } })
  if (!project) {
    return sendError(res, 404, 'Проект не найден')
  }
  if (project.ownerId !== req.user.id && !isAdmin(req.user)) {
    return sendError(res, 403, 'Изменять проект может только владелец или администратор')
  }

  const updated = await prisma.project.update({
    where: { id: id },
    data: req.data.body,
    include: include,
  })
  res.json({ data: updated })
})

router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  const id = req.data.params.id
  const project = await prisma.project.findUnique({ where: { id: id } })
  if (!project) {
    return sendError(res, 404, 'Проект не найден')
  }
  if (project.ownerId !== req.user.id && !isAdmin(req.user)) {
    return sendError(res, 403, 'Удалить проект может только владелец или администратор')
  }

  await prisma.project.delete({ where: { id: id } })
  res.status(204).end()
})

module.exports = router
