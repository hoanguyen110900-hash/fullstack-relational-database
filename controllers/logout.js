const router = require('express').Router()
const { tokenExtractor } = require('../utils/middleware')

router.delete('/', tokenExtractor, async (req, res) => {
  await req.session.destroy()
  res.status(204).end()
})

module.exports = router
