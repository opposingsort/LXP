TaskFlow API

Итоговый проект по ноде - бэкенд для менеджера задач. Можно создавать проекты, добавлять в них задачи, назначать исполнителя и писать комментарии. Сделано на Express + Prisma + PostgreSQL, Redis для refresh токенов, вход по JWT.

Модели: User, Project, Task, Comment. Роли две: USER и ADMIN.

Запуск

Через докер:
cp .env.example .env
docker compose up --build
docker compose exec app node prisma/seed.js

Без докера (база и redis все равно в докере):
npm install
cp .env.example .env
docker compose up -d db redis
npm run db:deploy
npm run db:seed
npm run dev

Тесты: cp .env.test.example .env.test и npm test (база и redis должны быть запущены)

Пользователи после сида: admin@example.com, ivan@example.com, olga@example.com, пароль password123

Документация API: http://localhost:3000/api/docs

Эндпоинты

Везде кроме /api/auth, /health и /api/docs нужен заголовок Authorization: Bearer токен

POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
GET /api/auth/me
GET /api/users - только админ, есть search, role, page, limit
PATCH /api/users/:id/role - только админ
GET /api/projects - search, ownerId, mine, page, limit
GET /api/projects/:id
POST /api/projects
PATCH /api/projects/:id - владелец или админ
DELETE /api/projects/:id - владелец или админ
GET /api/tasks - projectId, status, priority, assigneeId, search, overdue, sort, order, page, limit
GET /api/tasks/:id
POST /api/tasks
PATCH /api/tasks/:id
DELETE /api/tasks/:id
GET /api/tasks/:id/comments
POST /api/tasks/:id/comments
PATCH /api/comments/:id - автор или админ
DELETE /api/comments/:id - автор или админ

Деплой

Деплоил на Render через render.yaml (Blueprint).

Ссылка:
