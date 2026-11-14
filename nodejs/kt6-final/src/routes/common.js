const Joi = require('joi')

const idSchema = Joi.object({
  id: Joi.number().integer().min(1).required(),
})

const pageSchema = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
}

// какие поля пользователя показываем в связях
const userPreview = { select: { id: true, name: true, email: true } }

module.exports = { idSchema, pageSchema, userPreview }
