const { Router } = require('express')
const { ForeignKeyConstraintError } = require('sequelize')
const { UserReadingList } = require('../models')
const { tokenExtractor } = require('../utils/middleware')

const router = Router()

router.post('/', async (req, res) => {
  const { blogId, userId } = req.body ?? {}
  if (!Number.isInteger(blogId) || blogId < 1 || blogId > 2147483647) {
    return res.status(400).json({ error: 'blogId must be a positive integer' })
  }
  if (!Number.isInteger(userId) || userId < 1 || userId > 2147483647) {
    return res.status(400).json({ error: 'userId must be a positive integer' })
  }

  try {
    const [entry, created] = await UserReadingList.findOrCreate({
      where: { userId, blogId },
    })
    if (!created) {
      return res.status(400).json({ error: 'Blog is already in this reading list' })
    }
    return res.status(201).json(entry)
  } catch (error) {
    if (error instanceof ForeignKeyConstraintError) {
      if (error.index === 'user_reading_list_user_id_fkey') {
        return res.status(404).json({ error: 'No user found for the given userId' })
      }
      if (error.index === 'user_reading_list_blog_id_fkey') {
        return res.status(404).json({ error: 'No blog found for the given blogId' })
      }
    }
    throw error
  }
})

router.put('/:id', tokenExtractor, async (req, res) => {
  const id = Number(req.params.id)
  if (!/^\d+$/.test(req.params.id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'id must be a positive integer' })
  }

  const read = req.body?.read
  if (typeof read !== 'boolean') {
    return res.status(400).json({ error: 'read must be a boolean' })
  }

  const [, [entry]] = await UserReadingList.update(
    { read },
    { where: { id, userId: req.authUser.id }, returning: true },
  )
  if (!entry) {
    const existingEntry = await UserReadingList.findByPk(id, { attributes: ['userId'] })
    if (existingEntry && existingEntry.userId !== req.authUser.id) {
      return res.status(401).json({ error: 'You can only update your own reading list entries' })
    }
    return res.status(404).end()
  }

  res.json(entry)
})

module.exports = router
