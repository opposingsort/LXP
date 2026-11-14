const request = require('supertest')
const app = require('../src/app')
const { createUser } = require('./helpers')

let owner
let projectId

beforeEach(async () => {
  owner = await createUser('owner@mail.ru')
  const res = await request(app).post('/api/projects').set('Authorization', owner.token).send({ title: 'Сайт' })
  projectId = res.body.data.id
})

function createTask(body) {
  return request(app)
    .post('/api/tasks')
    .set('Authorization', owner.token)
    .send({ projectId: projectId, ...body })
}

test('создание задачи', async () => {
  const res = await createTask({ title: 'Сверстать шапку', priority: 'HIGH' })
  expect(res.status).toBe(201)
  expect(res.body.data.status).toBe('TODO')
})

test('неверный статус - 400', async () => {
  const res = await createTask({ title: 'Задача', status: 'LATER' })
  expect(res.status).toBe(400)
})

test('фильтр по статусу', async () => {
  await createTask({ title: 'Первая', status: 'TODO' })
  await createTask({ title: 'Вторая', status: 'DONE' })
  const res = await request(app).get('/api/tasks?status=DONE').set('Authorization', owner.token)
  expect(res.body.data.length).toBe(1)
  expect(res.body.data[0].title).toBe('Вторая')
})

test('посторонний не может удалить задачу', async () => {
  const other = await createUser('other@mail.ru')
  const task = await createTask({ title: 'Задача' })
  const res = await request(app)
    .delete('/api/tasks/' + task.body.data.id)
    .set('Authorization', other.token)
  expect(res.status).toBe(403)
})

test('комментарий к задаче', async () => {
  const task = await createTask({ title: 'Задача' })
  const res = await request(app)
    .post('/api/tasks/' + task.body.data.id + '/comments')
    .set('Authorization', owner.token)
    .send({ text: 'Готово' })
  expect(res.status).toBe(201)
})
