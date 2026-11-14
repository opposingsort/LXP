const config = require('../config')

function notFound(req, res) {
  res.status(404).json({ error: 'Маршрут ' + req.method + ' ' + req.originalUrl + ' не найден' })
}

function errorHandler(err, req, res, next) {
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Такое значение уже занято: ' + err.meta.target })
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Запись не найдена' })
  }
  if (err.code === 'P2003') {
    return res.status(400).json({ error: 'Связанная запись не найдена' })
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON' })
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Тело запроса больше 10 КБ' })
  }

  const status = err.status || 500
  if (status === 500) {
    if (config.env !== 'test') console.error(err)
    // TODO: Сделай, чтобы в проде stack не отдавался
    const body = { error: 'Внутренняя ошибка сервера' }
    if (config.env !== 'production') {
      body.stack = err.stack
    }
    return res.status(500).json(body)
  }

  res.status(status).json({ error: err.message })
}

module.exports = { notFound, errorHandler }
