const request = require('supertest')
const app = require('../src/app')
const prisma = require('../src/db')

const user = { email: 'test@mail.ru', name: 'Тест', password: 'qwerty123' }

// TODO: Сделай очистку базы перед каждым тестом, а то тесты зависят друг от друга
beforeEach(async () => {
  await prisma.post.deleteMany()
  await prisma.user.deleteMany()
})

test('регистрация', async () => {
  const res = await request(app).post('/auth/register').send(user)
  expect(res.status).toBe(201)
  expect(res.body.email).toBe(user.email)
  expect(res.body.password).toBeUndefined()
})

test('регистрация с занятым email', async () => {
  await request(app).post('/auth/register').send(user)
  const res = await request(app).post('/auth/register').send(user)
  expect(res.status).toBe(409)
})

test('логин', async () => {
  await request(app).post('/auth/register').send(user)
  const res = await request(app).post('/auth/login').send({ email: user.email, password: user.password })
  expect(res.status).toBe(200)
  expect(res.body.accessToken).toBeDefined()
  expect(res.headers['set-cookie'][0]).toContain('HttpOnly')
})

test('логин с неверным паролем', async () => {
  await request(app).post('/auth/register').send(user)
  const res = await request(app).post('/auth/login').send({ email: user.email, password: 'wrong123' })
  expect(res.status).toBe(401)
})

test('/auth/me с токеном', async () => {
  await request(app).post('/auth/register').send(user)
  const login = await request(app).post('/auth/login').send({ email: user.email, password: user.password })
  const res = await request(app).get('/auth/me').set('Authorization', 'Bearer ' + login.body.accessToken)
  expect(res.status).toBe(200)
  expect(res.body.email).toBe(user.email)
})

test('/auth/me без токена', async () => {
  const res = await request(app).get('/auth/me')
  expect(res.status).toBe(401)
})

test('helmet заголовки', async () => {
  const res = await request(app).get('/auth/me')
  expect(res.headers['x-frame-options']).toBeDefined()
  expect(res.headers['x-content-type-options']).toBe('nosniff')
})
