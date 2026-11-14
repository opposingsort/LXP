const bcrypt = require('bcrypt')
const prisma = require('../src/db')
const seed = require('./seed-data.json')

async function main() {
  await prisma.post.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.user.deleteMany()

  // у всех один пароль из seed-data.json
  const hash = await bcrypt.hash(seed.password, 10)

  const ids = {}
  for (const u of seed.users) {
    const user = await prisma.user.create({
      data: { email: u.email, name: u.name, role: u.role, password: hash },
    })
    ids[u.email] = user.id
  }

  for (const p of seed.posts) {
    const tags = p.tags.map((name) => ({ where: { name: name }, create: { name: name } }))
    await prisma.post.create({
      data: {
        title: p.title,
        content: p.content,
        published: p.published,
        authorId: ids[p.author],
        tags: { connectOrCreate: tags },
      },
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
