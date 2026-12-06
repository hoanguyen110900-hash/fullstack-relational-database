const { Router } = require('express')
const { Op } = require('sequelize')
const { Blog, User } = require('../models')
const jwt = require('jsonwebtoken')
const { SECRET } = require('../utils/config')

const router = Router()

const blogFinder = async (req, res, next) => {
  req.blog = await Blog.findByPk(req.params.id)
  if (!req.blog) {
    return res.status(404).end()
  }
  next()
}

const tokenExtractor = (req, res, next) => {
  const authorization = req.get('authorization')
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    try {
      const decodedToken = jwt.verify(authorization.substring(7), SECRET, {
        algorithms: ['HS256'],
      })
      if (
        !Number.isInteger(decodedToken.id) ||
        decodedToken.id < 1 ||
        decodedToken.id > 2147483647
      ) {
        return res.status(401).json({ error: 'token invalid' })
      }
      req.decodedToken = decodedToken
    } catch {
      return res.status(401).json({ error: 'token invalid' })
    }
  } else {
    return res.status(401).json({ error: 'token missing' })
  }
  next()
}

router.get('/', async (req, res) => {
  const where = {}
  const { search } = req.query
  if (typeof search === 'string' && search.length > 0) {
    const escapedSearch = search.replace(/[\\%_]/g, '\\$&')
    const pattern = `%${escapedSearch}%`
    where[Op.or] = [
      { title: { [Op.iLike]: pattern } },
      { author: { [Op.iLike]: pattern } },
    ]
  }
  const blogs = await Blog.findAll({
    attributes: { exclude: ['userId'] },
    include: {
      model: User,
      attributes: ['name'],
    },
    where,
    order: [['likes', 'DESC NULLS LAST']],
  })
  res.json(blogs)
})

router.get('/:id', blogFinder, async (req, res) => {
  res.json(req.blog)
})

router.post('/', tokenExtractor, async (req, res) => {
  const user = await User.findByPk(req.decodedToken.id)
  if (!user) {
    return res.status(401).json({ error: 'token user no longer exists' })
  }

  const { author, url, title, likes } = req.body ?? {}
  const blog = await Blog.create({ author, url, title, likes, userId: user.id })
  res.status(201).json(blog)
})

router.put('/:id', blogFinder, async (req, res) => {
  const likes = req.body?.likes
  if (!Number.isInteger(likes)) {
    throw Object.assign(new Error('likes must be an integer'), { status: 400 })
  }

  req.blog.likes = likes
  await req.blog.save()
  res.json(req.blog)
})

router.delete('/:id', tokenExtractor, blogFinder, async (req, res) => {
  if (req.blog.userId !== req.decodedToken.id) {
    return res.status(403).json({ error: 'Only the blog owner can delete it' })
  }

  await req.blog.destroy()
  res.status(204).end()
})

module.exports = router
