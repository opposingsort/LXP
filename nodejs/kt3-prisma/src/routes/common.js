const Joi = require('joi')

const idSchema = Joi.object({
  id: Joi.number().integer().min(1).required(),
})

function pagesInfo(total, page, limit) {
  return { total: total, page: page, limit: limit, pages: Math.ceil(total / limit) }
}

module.exports = { idSchema, pagesInfo }
