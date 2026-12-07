const { randomUUID } = require('node:crypto')
const jwt = require('jsonwebtoken')
const router = require('express').Router()

const { SECRET } = require('../utils/config')
const { User, Session } = require('../models')

router.post('/', async (request, response) => {
  if (!SECRET) {
    return response.status(503).json({
      error: 'Login is unavailable because token signing is not configured',
    })
  }

  const username = request.body?.username
  if (typeof username !== 'string' || username.trim().length === 0) {
    return response.status(401).json({ error: 'invalid username' })
  }

  const user = await User.findOne({
    where: {
      username,
    },
  })

  if (!user) {
    return response.status(401).json({
      error: 'invalid username',
    })
  }

  if (user.disabled) {
    return response.status(401).json({
      error: 'account disabled, please contact admin',
    })
  }

  const userForToken = {
    username: user.username,
    id: user.id,
  }

  const token = jwt.sign(userForToken, SECRET, {
    algorithm: 'HS256',
    expiresIn: '1h',
    jwtid: randomUUID(),
  })

  await Session.create({ tokenHash: Session.hashToken(token), userId: user.id })

  response.status(200).send({ token, username: user.username, name: user.name })
})

module.exports = router
