module.exports = {
  up: async ({ context: { sequelize } }) => {
    await sequelize.query(`
      ALTER TABLE "users"
        ADD COLUMN IF NOT EXISTS "admin" BOOLEAN DEFAULT FALSE,
        ADD COLUMN IF NOT EXISTS "disabled" BOOLEAN DEFAULT FALSE
    `)
  },
  down: async ({ context: { sequelize } }) => {
    await sequelize.query(`
      ALTER TABLE "users"
        DROP COLUMN "admin",
        DROP COLUMN "disabled"
    `)
  },
}
