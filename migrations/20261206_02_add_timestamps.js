module.exports = {
  up: async ({ context: { sequelize } }) => {
    await sequelize.transaction(async transaction => {
      for (const table of ['users', 'blogs']) {
        await sequelize.query(`
          ALTER TABLE "${table}"
            ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
            ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        `, { transaction })
      }
    })
  },
  down: async ({ context: { sequelize } }) => {
    await sequelize.transaction(async transaction => {
      for (const table of ['users', 'blogs']) {
        await sequelize.query(`
          ALTER TABLE "${table}"
            DROP COLUMN "created_at",
            DROP COLUMN "updated_at"
        `, { transaction })
      }
    })
  },
}
