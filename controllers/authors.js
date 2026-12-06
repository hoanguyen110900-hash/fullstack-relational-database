const { Router } = require('express')
const { col, fn } = require('sequelize')
const { Blog } = require('../models')

const router = Router()

router.get('/', async (req, res) => {
  const authors = await Blog.findAll({
    attributes: [
      'author',
      [fn('COUNT', col('id')), 'blogs'],
      [fn('COALESCE', fn('SUM', col('likes')), 0), 'likes'],
    ],
    group: ['author'],
    order: [[col('likes'), 'DESC']],
    raw: true,
  })
  res.json(authors)
})

module.exports = router
