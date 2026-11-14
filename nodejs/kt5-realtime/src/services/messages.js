const prisma = require('../db')
const config = require('../config')

const include = { author: { select: { id: true, name: true } } }

// room = null это общий чат
function saveMessage(text, room, authorId) {
  return prisma.message.create({
    data: { text: text, room: room, authorId: authorId },
    include: include,
  })
}

// последние сообщения, before - для подгрузки более старых
async function getHistory(room, before, limit) {
  const where = { room: room || null }
  if (before) {
    where.id = { lt: before }
  }
  const list = await prisma.message.findMany({
    where: where,
    orderBy: { id: 'desc' },
    take: limit || config.historyLimit,
    include: include,
  })
  // в ответе старые сверху
  return list.reverse()
}

module.exports = { saveMessage, getHistory }
