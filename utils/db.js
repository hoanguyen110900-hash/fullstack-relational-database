const { Sequelize } = require('sequelize')
const { resolve } = require('node:path')
const { DATABASE_URL, TESTING } = require('./config')

const { Umzug, SequelizeStorage } = require('umzug')

if (!DATABASE_URL) {
  throw new Error('Database URL is missing')
}

const { hostname } = new URL(DATABASE_URL)
const isLocalDatabase = ['localhost', '127.0.0.1', '[::1]'].includes(hostname)

const sequelize = new Sequelize(DATABASE_URL, isLocalDatabase ? {} : {
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
})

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

const migrationConf = {
  migrations: {
    glob: ['*.js', { cwd: resolve(__dirname, '../migrations') }],
    resolve: ({ name, path }) => ({ name, ...require(path) }),
  },
  storage: new SequelizeStorage({ sequelize, tableName: 'migrations' }),
  context: sequelize.getQueryInterface(),
  logger: console,
}

const runMigrations = async () => {
  const migrator = new Umzug(migrationConf)
  const migrations = await migrator.up()
  console.log('Migrations up to date', {
    files: migrations.map((mig) => mig.name),
  })
}
const rollbackMigration = async () => {
  await sequelize.authenticate()
  const migrator = new Umzug(migrationConf)
  await migrator.down()
}

module.exports = { connectToDatabase, sequelize, runMigrations, rollbackMigration }
