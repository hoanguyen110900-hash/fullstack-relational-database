const { DataTypes } = require('sequelize')

module.exports = {
  up: async ({ context: queryInterface }) => {
    await queryInterface.createTable('users', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      username: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    })
    await queryInterface.createTable(
      'blogs',
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        author: {
          type: DataTypes.TEXT,
        },
        url: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        title: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        likes: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        userId: {
          type: DataTypes.INTEGER,
          references: { model: 'users', key: 'id' },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        },
      },
    )
    // A database initialized from commands.sql may already have a blogs table.
    await queryInterface.sequelize.query(`
      ALTER TABLE "blogs"
        ADD COLUMN IF NOT EXISTS "userId" INTEGER
        REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
    `)
  },
  down: async ({ context: queryInterface }) => {
    await queryInterface.sequelize.transaction(async transaction => {
      await queryInterface.dropTable('blogs', { transaction })
      await queryInterface.dropTable('users', { transaction })
    })
  },
}
