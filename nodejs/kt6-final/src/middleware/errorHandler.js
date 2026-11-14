const config = require('../config')
const { sendError } = require('../utils/http')

function notFound(req, res) {
  sendError(res, 404, 'Маршрут ' + req.method + ' ' + req.path + ' не найден')
}

function errorHandler(err, req, res, next) {
  // ошибки призмы
  if (err.code === 'P2002') return sendError(res, 409, 'Запись с такими данными уже существует')
  if (err.code === 'P2003') return sendError(res, 400, 'Связанная запись не найдена')
  if (err.code === 'P2025') return sendError(res, 404, 'Запись не найдена')

  if (err.type === 'entity.parse.failed') return sendError(res, 400, 'Некорректный JSON')
  if (err.type === 'entity.too.large') return sendError(res, 413, 'Тело запроса слишком большое')

  if (config.env !== 'test') console.error(err)

  const body = { error: { message: 'Внутренняя ошибка сервера' } }
  if (!config.isProduction) {
    body.error.stack = err.stack
  }
  res.status(500).json(body)
}

module.exports = { notFound, errorHandler }
