function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Недостаточно прав' })
    }
    next()
  }
}

// менять пост может автор, модератор или админ
function canEdit(user, ownerId) {
  return user.id === ownerId || user.role === 'MODERATOR' || user.role === 'ADMIN'
}

module.exports = { authorize, canEdit }
