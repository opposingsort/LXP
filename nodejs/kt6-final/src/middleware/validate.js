const messages = require('../config/joi-messages.json')

// результат кладу в req.data[where], req.query в express 5 менять нельзя
function validate(schema, where = 'body') {
  return (req, res, next) => {
    const result = schema.validate(req[where] || {}, {
      abortEarly: false,
      // лишние параметры в query просто выкидываем
      stripUnknown: where === 'query',
      messages: messages,
      errors: { wrap: { label: false } },
    })

    if (result.error) {
      const details = result.error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }))
      return res.status(400).json({ error: { message: 'Ошибка валидации', details: details } })
    }

    if (!req.data) req.data = {}
    req.data[where] = result.value
    next()
  }
}

module.exports = validate
