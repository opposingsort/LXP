function logger(req, res, next) {
  const start = Date.now()

  res.on('finish', () => {
    const time = new Date().toLocaleTimeString('ru-RU')
    const ms = Date.now() - start
    console.log('[' + time + '] ' + req.method + ' ' + req.originalUrl + ' ' + res.statusCode + ' ' + ms + 'ms')
  })

  next()
}

module.exports = logger
