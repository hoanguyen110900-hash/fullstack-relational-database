const { DatabaseError, UniqueConstraintError, ValidationError } = require('sequelize')

const jwt = require('jsonwebtoken')
const { SECRET } = require('./config')
const { User, Session } = require('../models')

const tokenExtractor = async (req, res, next) => {
  const authorization = req.get('authorization')
  if (!authorization?.toLowerCase().startsWith('bearer ')) {
    return res.status(401).json({ error: 'token missing' })
  }

  const token = authorization.substring(7)
  let decodedToken
  try {
    decodedToken = jwt.verify(token, SECRET, { algorithms: ['HS256'] })
  } catch {
    return res.status(401).json({ error: 'token invalid' })
  }
  if (!Number.isInteger(decodedToken.id) || decodedToken.id < 1 || decodedToken.id > 2147483647) {
    return res.status(401).json({ error: 'token invalid' })
  }

  const session = await Session.findOne({
    where: { tokenHash: Session.hashToken(token), userId: decodedToken.id },
    include: { model: User, required: true },
  })
  if (!session || session.user.disabled) {
    return res.status(401).json({ error: 'session invalid or account disabled' })
  }

  req.session = session
  req.authUser = session.user
  next()
}

const isAdmin = (req, res, next) => {
  const user = req.authUser
  if (!user?.admin) {
    return res.status(401).json({ error: 'operation not allowed' })
  }
  next()
}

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

module.exports = { errorHandler, tokenExtractor, isAdmin }
