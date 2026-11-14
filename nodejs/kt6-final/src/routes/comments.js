const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { isAdmin } = require('../middleware/rbac')
const { sendError } = require('../utils/http')
const { idSchema, userPreview } = require('./common')

const router = express.Router()

const updateSchema = Joi.object({
  text: Joi.string().trim().min(1).max(2000).required(),
})

router.use(authenticate)

router.patch('/:id', validate(idSchema, 'params'), validate(updateSchema), async (req, res) => {
  const id = req.data.params.id
  const comment = await prisma.comment.findUnique({ where: { id: id } })
  if (!comment) {
    return sendError(res, 404, 'Комментарий не найден')
  }
  if (comment.authorId !== req.user.id && !isAdmin(req.user)) {
    return sendError(res, 403, 'Можно менять только свои комментарии')
  }

  const updated = await prisma.comment.update({
    where: { id: id },
    data: { text: req.data.body.text },
    include: { author: userPreview },
  })
  res.json({ data: updated })
})

router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  const id = req.data.params.id
  const comment = await prisma.comment.findUnique({ where: { id: id } })
  if (!comment) {
    return sendError(res, 404, 'Комментарий не найден')
  }
  if (comment.authorId !== req.user.id && !isAdmin(req.user)) {
    return sendError(res, 403, 'Можно удалять только свои комментарии')
  }

  await prisma.comment.delete({ where: { id: id } })
  res.status(204).end()
})

module.exports = router
