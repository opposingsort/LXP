const request = require('supertest')
const app = require('../src/app')
const { createUser } = require('./helpers')

test('без токена проект не создать', async () => {
  const res = await request(app).post('/api/projects').send({ title: 'Сайт' })
  expect(res.status).toBe(401)
})

test('создание и список с пагинацией', async () => {
  const owner = await createUser('owner@mail.ru')
  for (const title of ['Сайт', 'Бот', 'Лендинг']) {
    const res = await request(app).post('/api/projects').set('Authorization', owner.token).send({ title: title })
    expect(res.status).toBe(201)
  }

  const res = await request(app).get('/api/projects?page=2&limit=2').set('Authorization', owner.token)
  expect(res.status).toBe(200)
  expect(res.body.data.length).toBe(1)
  expect(res.body.meta.total).toBe(3)
  expect(res.body.meta.pages).toBe(2)
})

test('чужой проект удалить нельзя, свой можно', async () => {
  const owner = await createUser('owner@mail.ru')
  const other = await createUser('other@mail.ru')
  const project = await request(app).post('/api/projects').set('Authorization', owner.token).send({ title: 'Сайт' })
  const id = project.body.data.id

  const res1 = await request(app).delete('/api/projects/' + id).set('Authorization', other.token)
  expect(res1.status).toBe(403)

  const res2 = await request(app).delete('/api/projects/' + id).set('Authorization', owner.token)
  expect(res2.status).toBe(204)
})

test('USER не видит список пользователей, ADMIN видит', async () => {
  const user = await createUser('user@mail.ru')
  const admin = await createUser('admin@mail.ru', 'ADMIN')

  const res1 = await request(app).get('/api/users').set('Authorization', user.token)
  expect(res1.status).toBe(403)

  const res2 = await request(app).get('/api/users').set('Authorization', admin.token)
  expect(res2.status).toBe(200)
})
