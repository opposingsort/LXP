const path = require('path')
const dotenv = require('dotenv')

let envFile = '.env'
if (process.env.NODE_ENV === 'test') {
  envFile = '.env.test'
}
dotenv.config({ path: path.join(__dirname, '../..', envFile), quiet: true })

const names = ['DATABASE_URL', 'REDIS_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']
for (const name of names) {
  if (!process.env[name]) {
    throw new Error('Не задана переменная окружения ' + name)
  }
}

const env = process.env.NODE_ENV || 'development'

module.exports = {
  env: env,
  isProduction: env === 'production',
  port: process.env.PORT || 3000,
  redisUrl: process.env.REDIS_URL,
  accessSecret: process.env.JWT_ACCESS_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  refreshDays: Number(process.env.JWT_REFRESH_EXPIRES_DAYS) || 7,
  bcryptRounds: env === 'test' ? 4 : 10,
}
