let token = null
let me = null
let socket = null

// '' - общий чат, остальное - комнаты. В каждой храним список сообщений
let rooms = { '': [] }
let current = ''
let online = []

async function api(url, method, body) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers.Authorization = 'Bearer ' + token
  }
  const res = await fetch(url, {
    method: method || 'GET',
    headers: headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || 'Ошибка ' + res.status)
  }
  return data
}

// при перезагрузке страницы пробуем войти по refresh cookie
async function refresh() {
  const data = await api('/auth/refresh', 'POST')
  token = data.accessToken
  me = data.user
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

function showError(text) {
  document.getElementById('chat-error').textContent = text || ''
}

function renderTabs() {
  const tabs = document.getElementById('tabs')
  tabs.innerHTML = ''
  for (const room in rooms) {
    const btn = document.createElement('button')
    btn.textContent = room === '' ? 'общий' : '#' + room
    if (room === current) btn.className = 'active'
    btn.onclick = () => {
      current = room
      renderTabs()
      renderMessages()
    }
    if (room !== '') {
      btn.title = 'двойной клик чтобы выйти'
      btn.ondblclick = () => leaveRoom(room)
    }
    tabs.appendChild(btn)
  }
}

function renderMessages() {
  const list = document.getElementById('messages')
  list.innerHTML = ''
  for (const m of rooms[current]) {
    const li = document.createElement('li')
    if (m.system) {
      li.className = 'system'
      li.textContent = m.system
    } else {
      // TODO: Сделай вывод текста через textContent, а не innerHTML
      const time = document.createElement('span')
      time.className = 'time'
      time.textContent = formatTime(m.createdAt) + ' '
      const name = document.createElement('b')
      name.textContent = m.author.name + ': '
      li.appendChild(time)
      li.appendChild(name)
      li.appendChild(document.createTextNode(m.text))
    }
    list.appendChild(li)
  }
  list.scrollTop = list.scrollHeight
}

function renderOnline() {
  const list = document.getElementById('online')
  list.innerHTML = ''
  for (const u of online) {
    const li = document.createElement('li')
    li.textContent = u.id === me.id ? u.name + ' (вы)' : u.name
    list.appendChild(li)
  }
}

function addMessage(room, m) {
  if (!rooms[room]) return
  rooms[room].push(m)
  if (room === current) renderMessages()
}

function connect() {
  socket = io({ auth: { token: token } })

  socket.on('connect', () => {
    document.getElementById('status').textContent = 'в сети'
    // после переподключения заходим обратно в свои комнаты
    for (const room in rooms) {
      if (room !== '') socket.emit('room:join', { room: room })
    }
  })

  socket.on('disconnect', () => {
    document.getElementById('status').textContent = 'нет соединения'
  })

  // access токен живет 15 минут, если протух - обновляем и переподключаемся
  socket.on('connect_error', async (err) => {
    document.getElementById('status').textContent = err.message
    try {
      await refresh()
      socket.auth.token = token
      socket.connect()
    } catch (e) {
      logout()
    }
  })

  socket.on('users:list', (users) => {
    online = users
    renderOnline()
  })

  socket.on('user:online', (user) => {
    online = online.filter((u) => u.id !== user.id)
    online.push(user)
    renderOnline()
    addMessage('', { system: user.name + ' в сети' })
  })

  socket.on('user:offline', (user) => {
    online = online.filter((u) => u.id !== user.id)
    renderOnline()
    addMessage('', { system: user.name + ' вышел из сети' })
  })

  socket.on('message:new', (m) => addMessage('', m))
  socket.on('room:message', (m) => addMessage(m.room, m))
  socket.on('room:joined', (data) => addMessage(data.room, { system: data.user.name + ' зашел в комнату' }))
  socket.on('room:left', (data) => addMessage(data.room, { system: data.user.name + ' вышел из комнаты' }))
}

async function start() {
  document.getElementById('login').hidden = true
  document.getElementById('chat').hidden = false
  document.getElementById('me').textContent = me.name

  const res = await api('/api/messages')
  rooms[''] = res.data
  renderTabs()
  renderMessages()
  connect()
}

function leaveRoom(room) {
  socket.emit('room:leave', { room: room }, () => {
    delete rooms[room]
    if (current === room) current = ''
    renderTabs()
    renderMessages()
  })
}

async function logout() {
  if (socket) socket.disconnect()
  try {
    await api('/auth/logout', 'POST')
  } catch (e) {}
  location.reload()
}

document.getElementById('login').addEventListener('submit', async (e) => {
  e.preventDefault()
  const email = e.target.elements.email.value
  const password = e.target.elements.password.value
  try {
    const data = await api('/auth/login', 'POST', { email: email, password: password })
    token = data.accessToken
    me = data.user
    await start()
  } catch (err) {
    document.getElementById('login-error').textContent = err.message
  }
})

document.getElementById('send').addEventListener('submit', (e) => {
  e.preventDefault()
  const input = e.target.elements.text
  const text = input.value.trim()
  if (!text) return

  const callback = (res) => {
    if (res.ok) {
      input.value = ''
      showError('')
    } else {
      showError(res.error)
    }
  }

  if (current === '') {
    socket.emit('message:send', { text: text }, callback)
  } else {
    socket.emit('room:message', { room: current, text: text }, callback)
  }
})

document.getElementById('join').addEventListener('submit', (e) => {
  e.preventDefault()
  const input = e.target.elements.room
  const room = input.value.trim()
  if (!room) return

  socket.emit('room:join', { room: room }, (res) => {
    if (!res.ok) return showError(res.error)
    showError('')
    rooms[res.room] = res.history
    current = res.room
    input.value = ''
    renderTabs()
    renderMessages()
  })
})

document.getElementById('logout').addEventListener('click', logout)

refresh()
  .then(start)
  .catch(() => {})
