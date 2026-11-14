// кто сейчас онлайн: id -> { user, count }
// count - сколько вкладок открыто, чтобы не писать offline когда закрыли только одну
const online = {}

function addConnection(user) {
  if (online[user.id]) {
    online[user.id].count++
    return false
  }
  online[user.id] = { user: user, count: 1 }
  return true
}

function removeConnection(user) {
  if (!online[user.id]) return false
  online[user.id].count--
  if (online[user.id].count > 0) return false
  delete online[user.id]
  return true
}

function onlineUsers() {
  return Object.values(online).map((x) => x.user)
}

module.exports = { addConnection, removeConnection, onlineUsers }
