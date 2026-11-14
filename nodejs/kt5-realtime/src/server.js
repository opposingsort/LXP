const http = require('http')
const app = require('./app')
const config = require('./config')
const createSocketServer = require('./socket')

const server = http.createServer(app)
createSocketServer(server)

server.listen(config.port, () => {
  console.log('Сервер запущен на http://localhost:' + config.port)
  console.log('Чат: http://localhost:' + config.port + '/chat.html')
})
