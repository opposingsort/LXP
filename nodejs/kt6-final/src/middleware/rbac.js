const { sendError } = require('../utils/http')

function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return sendError(res, 403, 'Недостаточно прав')
    }
    next()
  }
}

function isAdmin(user) {
  return user.role === 'ADMIN'
}

module.exports = { authorize, isAdmin }
