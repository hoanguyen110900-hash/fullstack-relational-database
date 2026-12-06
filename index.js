const express = require('express')
const { PORT, TESTING } = require('./utils/config')
const { connectToDatabase } = require('./utils/db')
const { syncModels } = require('./models')
const { errorHandler } = require('./utils/middleware')
const blogsRouter = require('./controllers/blogs')
const authorsRouter = require('./controllers/authors')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const resetRouter = require('./controllers/reset')

const app = express()

app.use(express.json())
app.use('/api/blogs', blogsRouter)
app.use('/api/authors', authorsRouter)
app.use('/api/users', usersRouter)
app.use('/api/login', loginRouter)
app.get('/', (req, res) => {
  res.status(200).send('OK')
})

if (TESTING) {
  app.use('/api/reset', resetRouter)
}
app.use(errorHandler)

const start = async () => {
  try {
    await connectToDatabase()
    await syncModels()

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Unable to initialize database:', error)
    process.exit(1)
  }
}

start()
