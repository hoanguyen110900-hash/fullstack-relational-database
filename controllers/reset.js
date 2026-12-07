const { Router } = require('express')
const { Blog, User, UserReadingList, Session } = require('../models')
const { sequelize } = require('../utils/db')

const router = Router()

router.post('/', async (req, res) => {
  await sequelize.transaction(async transaction => {
    await Session.destroy({ where: {}, transaction })
    await UserReadingList.destroy({ where: {}, transaction })
    await Blog.destroy({ where: {}, transaction })
    await User.destroy({ where: {}, transaction })
  })

  res.status(204).end()
})

module.exports = router
