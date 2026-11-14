const path = require('path')
const dotenv = require('dotenv')

dotenv.config({ path: path.join(__dirname, '../../.env'), quiet: true })

const names = ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']
for (const name of names) {
  if (!process.env[name]) {
    throw new Error('В .env нет ' + name)
  }
}

module.exports = {
  port: process.env.PORT || 3000,
  env: process.env.NODE_ENV || 'development',
  accessSecret: process.env.JWT_ACCESS_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  bcryptRounds: 10,
  historyLimit: Number(process.env.CHAT_HISTORY_LIMIT) || 50,
  maxMessageLength: Number(process.env.CHAT_MESSAGE_MAX_LENGTH) || 1000,
}
