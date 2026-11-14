const multer = require('multer')
const config = require('../config')

function notFound(req, res) {
  res.status(404).json({ error: 'Маршрут ' + req.method + ' ' + req.originalUrl + ' не найден' })
}

function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Файл больше ' + config.maxFileSize / 1024 / 1024 + ' МБ' })
    }
    return res.status(400).json({ error: 'Ошибка загрузки файла: ' + err.message })
  }

  // кривой json в body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON' })
  }

  const status = err.status || 500
  if (status === 500) {
    console.error(err)
    const body = { error: 'Внутренняя ошибка сервера' }
    if (config.env === 'development') {
      body.stack = err.stack
    }
    return res.status(500).json(body)
  }

  res.status(status).json({ error: err.message })
}

module.exports = { notFound, errorHandler }
