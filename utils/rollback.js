const { rollbackMigration, sequelize } = require('./db')

rollbackMigration()
  .finally(() => sequelize.close())
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
