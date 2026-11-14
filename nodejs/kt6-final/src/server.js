const app = require('./app')
const config = require('./config')
const prisma = require('./db')
const { redis, connectRedis } = require('./utils/redis')

async function start() {
  await connectRedis()
  await prisma.$connect()

  const server = app.listen(config.port, () => {
    console.log('TaskFlow API: http://localhost:' + config.port + ', документация /api/docs')
  })

  // docker при остановке шлет SIGTERM, закрываем соединения
  async function stop() {
    server.close()
    await prisma.$disconnect()
    await redis.quit()
    process.exit(0)
  }
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
}

start().catch((err) => {
  console.error('Не удалось запустить сервер:', err.message)
  process.exit(1)
})
