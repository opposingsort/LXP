const bcrypt = require('bcrypt')
const prisma = require('../src/db')
const seed = require('./seed-data.json')

const DAY = 24 * 60 * 60 * 1000

async function main() {
  await prisma.comment.deleteMany()
  await prisma.task.deleteMany()
  await prisma.project.deleteMany()
  await prisma.user.deleteMany()

  const hash = await bcrypt.hash(seed.password, 10)

  // в seed-data связи записаны по email / названию, тут перевожу их в id
  const userIds = {}
  for (const u of seed.users) {
    const user = await prisma.user.create({
      data: { email: u.email, name: u.name, role: u.role, password: hash },
    })
    userIds[u.email] = user.id
  }

  const projectIds = {}
  for (const p of seed.projects) {
    const project = await prisma.project.create({
      data: { title: p.title, description: p.description, ownerId: userIds[p.owner] },
    })
    projectIds[p.title] = project.id
  }

  const taskIds = {}
  for (const t of seed.tasks) {
    let dueDate = null
    if (t.dueInDays !== undefined) {
      dueDate = new Date(Date.now() + t.dueInDays * DAY)
    }
    const task = await prisma.task.create({
      data: {
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        dueDate: dueDate,
        projectId: projectIds[t.project],
        authorId: userIds[t.author],
        assigneeId: t.assignee ? userIds[t.assignee] : null,
      },
    })
    taskIds[t.title] = task.id
  }

  for (const c of seed.comments) {
    await prisma.comment.create({
      data: { text: c.text, taskId: taskIds[c.task], authorId: userIds[c.author] },
    })
  }

  console.log('Тестовые данные добавлены, пароль у всех: ' + seed.password)
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
