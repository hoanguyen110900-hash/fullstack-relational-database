require('dotenv').config()

const TESTING = process.env.TESTING === 'true'
const DATABASE_URL = TESTING ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL

if (TESTING && (!DATABASE_URL?.trim() || DATABASE_URL === process.env.DATABASE_URL)) {
  throw new Error('TESTING=true requires a separate TEST_DATABASE_URL')
}
const PORT = process.env.PORT || 3001
const SECRET = process.env.SECRET

module.exports = { DATABASE_URL, PORT, SECRET, TESTING }
