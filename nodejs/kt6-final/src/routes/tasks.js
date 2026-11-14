const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { isAdmin } = require('../middleware/rbac')
const { sendError, pagesInfo } = require('../utils/http')
const { idSchema, pageSchema, userPreview } = require('./common')

const router = express.Router()

const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH']

const createSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).required(),
  description: Joi.string().trim().max(5000).allow('', null),
  status: Joi.string().valid(...STATUSES),
  priority: Joi.string().valid(...PRIORITIES),
  dueDate: Joi.date().iso().allow(null),
  assigneeId: Joi.number().integer().min(1).allow(null),
  projectId: Joi.number().integer().min(1).required(),
})

const updateSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200),
  description: Joi.string().trim().max(5000).allow('', null),
  status: Joi.string().valid(...STATUSES),
  priority: Joi.string().valid(...PRIORITIES),
  dueDate: Joi.date().iso().allow(null),
  assigneeId: Joi.number().integer().min(1).allow(null),
}).min(1)

const listSchema = Joi.object({
  projectId: Joi.number().integer().min(1),
  status: Joi.string().valid(...STATUSES),
  priority: Joi.string().valid(...PRIORITIES),
  assigneeId: Joi.number().integer().min(1),
  search: Joi.string().trim().max(100).allow(''),
  overdue: Joi.boolean(),
  sort: Joi.string().valid('createdAt', 'dueDate', 'priority').default('createdAt'),
  order: Joi.string().valid('asc', 'desc').default('desc'),
  ...pageSchema,
})

const commentSchema = Joi.object({
  text: Joi.string().trim().min(1).max(2000).required(),
})

const include = {
  project: { select: { id: true, title: true, ownerId: true } },
  author: userPreview,
  assignee: userPreview,
  _count: { select: { comments: true } },
}

async function userExists(id) {
  const user = await prisma.user.findUnique({ where: { id: id } })
  return user !== null
}

// менять и удалять задачу может автор, владелец проекта или админ
function canManage(user, task) {
  return isAdmin(user) || user.id === task.authorId || user.id === task.project.ownerId
}

router.use(authenticate)

router.get('/', validate(listSchema, 'query'), async (req, res) => {
  const q = req.data.query

  const where = {}
  if (q.projectId) where.projectId = q.projectId
  if (q.status) where.status = q.status
  if (q.priority) where.priority = q.priority
  if (q.assigneeId) where.assigneeId = q.assigneeId
  if (q.search) {
    where.title = { contains: q.search, mode: 'insensitive' }
  }
  // просроченные: срок прошел, а задача не сделана
  if (q.overdue) {
    where.dueDate = { lt: new Date() }
    where.status = { not: 'DONE' }
  }

  // TODO: Сделай задачи без срока в конце сортировки
  let orderBy
  if (q.sort === 'dueDate') {
    orderBy = [{ dueDate: { sort: q.order, nulls: 'last' } }, { id: 'asc' }]
  } else {
    orderBy = [{ [q.sort]: q.order }, { id: 'asc' }]
  }

  const tasks = await prisma.task.findMany({
    where: where,
    include: include,
    orderBy: orderBy,
    skip: (q.page - 1) * q.limit,
    take: q.limit,
  })
  const total = await prisma.task.count({ where: where })

  res.json({ data: tasks, meta: pagesInfo(total, q.page, q.limit) })
})

router.get('/:id', validate(idSchema, 'params'), async (req, res) => {
  const task = await prisma.task.findUnique({
    where: { id: req.data.params.id },
    include: {
      ...include,
      comments: { include: { author: userPreview }, orderBy: { createdAt: 'asc' } },
    },
  })
  if (!task) {
    return sendError(res, 404, 'Задача не найдена')
  }
  res.json({ data: task })
})

router.post('/', validate(createSchema), async (req, res) => {
  const body = req.data.body

  const project = await prisma.project.findUnique({ where: { id: body.projectId } })
  if (!project) {
    return sendError(res, 400, 'Проект с id ' + body.projectId + ' не найден')
  }
  if (body.assigneeId && !(await userExists(body.assigneeId))) {
    return sendError(res, 400, 'Пользователь с id ' + body.assigneeId + ' не найден')
  }

  const task = await prisma.task.create({
    data: { ...body, authorId: req.user.id },
    include: include,
  })
  res.status(201).json({ data: task })
})

// TODO: Сделай так, чтобы исполнитель менял только статус
router.patch('/:id', validate(idSchema, 'params'), validate(updateSchema), async (req, res) => {
  const id = req.data.params.id
  const body = req.data.body

  const task = await prisma.task.findUnique({ where: { id: id }, include: include })
  if (!task) {
    return sendError(res, 404, 'Задача не найдена')
  }

  if (!canManage(req.user, task)) {
    const keys = Object.keys(body)
    const onlyStatus = keys.length === 1 && keys[0] === 'status'
    if (task.assigneeId !== req.user.id || !onlyStatus) {
      return sendError(res, 403, 'Исполнитель может менять только статус задачи')
    }
  }

  if (body.assigneeId && !(await userExists(body.assigneeId))) {
    return sendError(res, 400, 'Пользователь с id ' + body.assigneeId + ' не найден')
  }

  const updated = await prisma.task.update({ where: { id: id }, data: body, include: include })
  res.json({ data: updated })
})

router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  const id = req.data.params.id
  const task = await prisma.task.findUnique({ where: { id: id }, include: include })
  if (!task) {
    return sendError(res, 404, 'Задача не найдена')
  }
  if (!canManage(req.user, task)) {
    return sendError(res, 403, 'Удалить задачу может автор, владелец проекта или администратор')
  }

  await prisma.task.delete({ where: { id: id } })
  res.status(204).end()
})

router.get('/:id/comments', validate(idSchema, 'params'), validate(Joi.object(pageSchema), 'query'), async (req, res) => {
  const id = req.data.params.id
  const q = req.data.query

  const task = await prisma.task.findUnique({ where: { id: id } })
  if (!task) {
    return sendError(res, 404, 'Задача не найдена')
  }

  const comments = await prisma.comment.findMany({
    where: { taskId: id },
    include: { author: userPreview },
    orderBy: { createdAt: 'asc' },
    skip: (q.page - 1) * q.limit,
    take: q.limit,
  })
  const total = await prisma.comment.count({ where: { taskId: id } })

  res.json({ data: comments, meta: pagesInfo(total, q.page, q.limit) })
})

router.post('/:id/comments', validate(idSchema, 'params'), validate(commentSchema), async (req, res) => {
  const id = req.data.params.id

  const task = await prisma.task.findUnique({ where: { id: id } })
  if (!task) {
    return sendError(res, 404, 'Задача не найдена')
  }

  const comment = await prisma.comment.create({
    data: { text: req.data.body.text, taskId: id, authorId: req.user.id },
    include: { author: userPreview },
  })
  res.status(201).json({ data: comment })
})

module.exports = router
