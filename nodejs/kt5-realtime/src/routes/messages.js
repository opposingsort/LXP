const express = require('express')
const Joi = require('joi')
const config = require('../config')
const validate = require('../middleware/validate')
const authenticate = require('../middleware/auth')
const { getHistory } = require('../services/messages')

const router = express.Router()

const historySchema = Joi.object({
  room: Joi.string().trim().pattern(/^[\p{L}\d_-]{1,30}$/u),
  before: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100).default(config.historyLimit),
})

router.get('/', authenticate, validate(historySchema, 'query'), async (req, res) => {
  const q = req.data.query
  const messages = await getHistory(q.room, q.before, q.limit)
  res.json({ data: messages })
})

module.exports = router
