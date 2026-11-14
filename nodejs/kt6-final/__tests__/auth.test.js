const request = require('supertest')
const app = require('../src/app')

const user = { email: 'test@mail.ru', name: 'Тест', password: 'qwerty123' }

test('регистрация', async () => {
  const res = await request(app).post('/api/auth/register').send(user)
  expect(res.status).toBe(201)
  expect(res.body.data.email).toBe(user.email)
  expect(res.body.data.password).toBeUndefined()
})

test('регистрация с занятым email', async () => {
  await request(app).post('/api/auth/register').send(user)
  const res = await request(app).post('/api/auth/register').send(user)
  expect(res.status).toBe(409)
})

test('логин', async () => {
  await request(app).post('/api/auth/register').send(user)
  const res = await request(app).post('/api/auth/login').send({ email: user.email, password: user.password })
  expect(res.status).toBe(200)
  expect(res.body.data.accessToken).toBeDefined()
  expect(res.headers['set-cookie'][0]).toContain('HttpOnly')
})

test('логин с неверным паролем', async () => {
  await request(app).post('/api/auth/register').send(user)
  const res = await request(app).post('/api/auth/login').send({ email: user.email, password: 'wrong123' })
  expect(res.status).toBe(401)
})

test('refresh выдает новый access token', async () => {
  await request(app).post('/api/auth/register').send(user)
  const login = await request(app).post('/api/auth/login').send({ email: user.email, password: user.password })
  const cookie = login.headers['set-cookie'][0].split(';')[0]
  const res = await request(app).post('/api/auth/refresh').set('Cookie', cookie)
  expect(res.status).toBe(200)
  expect(res.body.data.accessToken).toBeDefined()
})

test('/api/auth/me без токена', async () => {
  const res = await request(app).get('/api/auth/me')
  expect(res.status).toBe(401)
})
