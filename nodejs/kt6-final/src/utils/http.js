// все ошибки отдаем в одном виде: { error: { message } }
function sendError(res, status, message) {
  return res.status(status).json({ error: { message: message } })
}

function pagesInfo(total, page, limit) {
  return { total: total, page: page, limit: limit, pages: Math.ceil(total / limit) }
}

module.exports = { sendError, pagesInfo }
