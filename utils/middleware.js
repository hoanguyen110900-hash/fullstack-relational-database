const { DatabaseError, UniqueConstraintError, ValidationError } = require('sequelize')

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  if (error instanceof UniqueConstraintError && Object.hasOwn(error.fields, 'username')) {
    return res.status(409).json({ error: 'This email address is already in use' })
  }

  if (error instanceof ValidationError) {
    const messages = error.errors.map(item => item.message)
    return res.status(400).json({ error: messages.join('; ') || error.message })
  }

  if (error.status === 400) {
    return res.status(400).json({ error: error.message })
  }

  if (error instanceof DatabaseError) {
    if (error.parent.code === '22003') {
      return res.status(400).json({ error: 'Integer value is out of range' })
    }
    if (error.parent.code === '22P02') {
      return res.status(400).json({ error: 'Invalid input value' })
    }
    if (error.parent.code === '22001') {
      return res.status(400).json({ error: 'Input value is too long' })
    }
  }

  if (error.expose && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: error.message })
  }

  console.error(error)
  return res.status(500).json({ error: 'Internal server error' })
}

module.exports = { errorHandler }
