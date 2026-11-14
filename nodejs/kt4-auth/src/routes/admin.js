const express = require('express')
const Joi = require('joi')
const prisma = require('../db')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { authorize } = require('../middleware/rbac')
const { idSchema } = require('./common')

const router = express.Router()

const roleSchema = Joi.object({
  role: Joi.string().valid('USER', 'MODERATOR', 'ADMIN').required(),
})

router.use(authenticate, authorize('ADMIN'))

router.patch('/users/:id/role', validate(idSchema, 'params'), validate(roleSchema), async (req, res) => {
  const user = await prisma.user.update({
    where: { id: req.data.params.id },
    data: { role: req.data.body.role },
    select: { id: true, email: true, name: true, role: true },
  })
  res.json(user)
})

module.exports = router
