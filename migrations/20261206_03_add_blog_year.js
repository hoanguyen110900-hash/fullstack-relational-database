module.exports = {
  up: async ({ context: { sequelize } }) => {
    await sequelize.query(`
      ALTER TABLE "blogs"
        ADD COLUMN "year" INTEGER,
        ADD CONSTRAINT "blogs_year_range" CHECK (
          "year" >= 1991 AND "year" <= EXTRACT(YEAR FROM CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        )
    `)
  },
  down: async ({ context: queryInterface }) => {
    await queryInterface.removeColumn('blogs', 'year')
  },
}
