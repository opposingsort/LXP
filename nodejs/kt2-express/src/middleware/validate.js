// TODO: Сделай тексты ошибок в отдельном json, а не в коде
const messages = require('../config/joi-messages.json')

// проверяет req.body / req.query / req.params по схеме
// результат кладу в req.data
function validate(schema, where = 'body') {
  return (req, res, next) => {
    const result = schema.validate(req[where], {
      abortEarly: false,
      messages: messages,
      errors: { wrap: { label: false } },
    })

    if (result.error) {
      const details = result.error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }))
      return res.status(400).json({ error: 'Ошибка валидации', details: details })
    }

    if (!req.data) req.data = {}
    req.data[where] = result.value
    next()
  }
}

module.exports = validate
