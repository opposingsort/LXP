const Joi = require('joi')
const config = require('../config')
const messages = require('../config/joi-messages.json')
const { saveMessage, getHistory } = require('../services/messages')
const presence = require('./presence')

const roomSchema = Joi.string()
  .trim()
  .pattern(/^[\p{L}\d_-]{1,30}$/u)
  .required()
  .messages({ 'string.pattern.base': 'название комнаты: до 30 букв, цифр, - или _' })
const textSchema = Joi.string().trim().min(1).max(config.maxMessageLength).required()

const sendSchema = Joi.object({ text: textSchema })
const joinSchema = Joi.object({ room: roomSchema })
const roomMessageSchema = Joi.object({ room: roomSchema, text: textSchema })

function check(schema, data) {
  return schema.validate(data || {}, { messages: messages, errors: { wrap: { label: false } } })
}

function registerChat(io, socket) {
  const user = socket.data.user

  if (presence.addConnection(user)) {
    socket.broadcast.emit('user:online', user)
  }
  socket.emit('users:list', presence.onlineUsers())

  // TODO: Сделай проверку callback и обработку ошибок базы
  socket.on('message:send', async (data, ack) => {
    if (typeof ack !== 'function') ack = () => {}
    const result = check(sendSchema, data)
    if (result.error) {
      return ack({ ok: false, error: result.error.details[0].message })
    }
    try {
      const message = await saveMessage(result.value.text, null, user.id)
      io.emit('message:new', message)
      ack({ ok: true, message: message })
    } catch (e) {
      console.error(e)
      ack({ ok: false, error: 'Ошибка сервера' })
    }
  })

  socket.on('room:join', async (data, ack) => {
    if (typeof ack !== 'function') ack = () => {}
    const result = check(joinSchema, data)
    if (result.error) {
      return ack({ ok: false, error: result.error.details[0].message })
    }
    const room = result.value.room
    try {
      await socket.join('room:' + room)
      socket.to('room:' + room).emit('room:joined', { room: room, user: user })
      const history = await getHistory(room)
      ack({ ok: true, room: room, history: history })
    } catch (e) {
      console.error(e)
      ack({ ok: false, error: 'Ошибка сервера' })
    }
  })

  socket.on('room:leave', async (data, ack) => {
    if (typeof ack !== 'function') ack = () => {}
    const result = check(joinSchema, data)
    if (result.error) {
      return ack({ ok: false, error: result.error.details[0].message })
    }
    const room = result.value.room
    await socket.leave('room:' + room)
    socket.to('room:' + room).emit('room:left', { room: room, user: user })
    ack({ ok: true, room: room })
  })

  socket.on('room:message', async (data, ack) => {
    if (typeof ack !== 'function') ack = () => {}
    const result = check(roomMessageSchema, data)
    if (result.error) {
      return ack({ ok: false, error: result.error.details[0].message })
    }
    const room = result.value.room
    if (!socket.rooms.has('room:' + room)) {
      return ack({ ok: false, error: 'Сначала нужно войти в комнату' })
    }
    try {
      const message = await saveMessage(result.value.text, room, user.id)
      io.to('room:' + room).emit('room:message', message)
      ack({ ok: true, message: message })
    } catch (e) {
      console.error(e)
      ack({ ok: false, error: 'Ошибка сервера' })
    }
  })

  socket.on('disconnect', () => {
    if (presence.removeConnection(user)) {
      io.emit('user:offline', user)
    }
  })
}

module.exports = registerChat
