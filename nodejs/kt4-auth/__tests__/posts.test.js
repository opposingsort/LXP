const request = require('supertest')
const app = require('../src/app')
const prisma = require('../src/db')

async function getToken(email) {
  await request(app).post('/auth/register').send({ email: email, name: 'Тест', password: 'qwerty123' })
  const res = await request(app).post('/auth/login').send({ email: email, password: 'qwerty123' })
  return res.body.accessToken
}

let ownerToken
let otherToken

beforeEach(async () => {
  await prisma.post.deleteMany()
  await prisma.user.deleteMany()
  ownerToken = await getToken('owner@mail.ru')
  otherToken = await getToken('other@mail.ru')
})

async function createPost(token) {
  const res = await request(app)
    .post('/api/posts')
    .set('Authorization', 'Bearer ' + token)
    .send({ title: 'Мой пост', published: true })
  return res.body
}

test('владелец удаляет свой пост', async () => {
  const post = await createPost(ownerToken)
  const res = await request(app)
    .delete('/api/posts/' + post.id)
    .set('Authorization', 'Bearer ' + ownerToken)
  expect(res.status).toBe(204)
})

test('чужой пост удалить нельзя', async () => {
  const post = await createPost(ownerToken)
  const res = await request(app)
    .delete('/api/posts/' + post.id)
    .set('Authorization', 'Bearer ' + otherToken)
  expect(res.status).toBe(403)
})

test('USER не видит список пользователей', async () => {
  const res = await request(app).get('/api/users').set('Authorization', 'Bearer ' + ownerToken)
  expect(res.status).toBe(403)
})
