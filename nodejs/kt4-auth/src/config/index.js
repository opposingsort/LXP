const path = require('path')
const dotenv = require('dotenv')

// для тестов отдельный файл и отдельная база
let envFile = '.env'
if (process.env.NODE_ENV === 'test') {
  envFile = '.env.test'
}
dotenv.config({ path: path.join(__dirname, '../..', envFile), quiet: true })

const names = ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']
for (const name of names) {
  if (!process.env[name]) {
    throw new Error('В ' + envFile + ' нет ' + name)
  }
}

module.exports = {
  port: process.env.PORT || 3000,
  env: process.env.NODE_ENV || 'development',
  accessSecret: process.env.JWT_ACCESS_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  // в тестах хешируем быстрее
  bcryptRounds: process.env.NODE_ENV === 'test' ? 4 : 10,
}
