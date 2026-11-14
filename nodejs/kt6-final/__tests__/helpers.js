const bcrypt = require('bcrypt')
const prisma = require('../src/db')
const { signAccessToken } = require('../src/utils/jwt')

// через /api/auth/login нельзя, там лимит 10 запросов
async function createUser(email, role = 'USER') {
  const user = await prisma.user.create({
    data: { email: email, name: 'Тест', role: role, password: await bcrypt.hash('qwerty123', 4) },
  })
  return { id: user.id, token: 'Bearer ' + signAccessToken(user) }
}

module.exports = { createUser }
