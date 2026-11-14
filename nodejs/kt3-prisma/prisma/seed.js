const prisma = require('../src/db')
const seed = require('./seed-data.json')

async function main() {
  await prisma.post.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.user.deleteMany()

  // запоминаю id по email, чтобы потом привязать посты
  const ids = {}
  for (const u of seed.users) {
    const user = await prisma.user.create({ data: u })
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

  console.log('Тестовые данные добавлены')
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
