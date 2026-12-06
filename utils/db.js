const { Sequelize } = require('sequelize')
const { DATABASE_URL, TESTING } = require('./config')

if (!DATABASE_URL) {
  throw new Error('Database URL is missing')
}

const sequelize = new Sequelize(DATABASE_URL)

const connectToDatabase = async () => {
  try {
    await sequelize.authenticate()
    console.log('Connected to the database')
    console.log(`Testing mode: ${TESTING}`)
  } catch (err) {
    console.log('Failed to connect to the database')
    console.log(err)
    process.exit(1)
  }

  return null
}

module.exports = { connectToDatabase, sequelize }
