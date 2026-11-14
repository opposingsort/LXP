const express = require('express')
const config = require('./config')
const { notFound, errorHandler } = require('./middleware/errorHandler')
const usersRouter = require('./routes/users')
const postsRouter = require('./routes/posts')

const app = express()

app.use(express.json())

app.use('/api/users', usersRouter)
app.use('/api/posts', postsRouter)

app.use(notFound)
app.use(errorHandler)

app.listen(config.port, () => {
  console.log('Сервер запущен на http://localhost:' + config.port)
})
