const path = require('path')
const dotenv = require('dotenv')

dotenv.config({ path: path.join(__dirname, '../../.env'), quiet: true })

if (!process.env.DATABASE_URL) {
  throw new Error('В .env нет DATABASE_URL')
}

module.exports = {
  port: process.env.PORT || 3000,
  env: process.env.NODE_ENV || 'development',
}
