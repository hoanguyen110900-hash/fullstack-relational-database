const router = require('express').Router()

const { User } = require('../models')

router.get('/', async (req, res) => {
  const users = await User.findAll({
    include: {
      association: 'blogs',
      attributes: { exclude: ['userId'] },
    },
  })
  res.json(users)
})

router.post('/', async (req, res) => {
  const { name, username } = req.body ?? {}
  const user = await User.create({ name, username })
  res.status(201).json(user)
})

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!/^\d+$/.test(req.params.id) || id < 1 || id > 2147483647) {
    throw Object.assign(new Error('id must be a positive integer'), {
      status: 400,
    })
  }

  const user = await User.findByPk(id)
  if (user) {
    res.json(user)
  } else {
    res.status(404).end()
  }
})

router.put('/:username', async (req, res) => {
  const user = await User.findOne({ where: { username: req.params.username } })
  if (!user) {
    return res.status(404).end()
  }

  user.name = req.body?.name ?? null
  await user.save()
  res.json(user)
})

module.exports = router
