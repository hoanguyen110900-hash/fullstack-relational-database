const Blog = require('./blog')
const User = require('./user')

User.hasMany(Blog, { as: 'blogs' })
Blog.belongsTo(User)

const syncModels = async () => {
  await User.sync()
  // Existing users predate timestamps, so backfill them when adding the columns.
  await User.sequelize.query(`
    ALTER TABLE "users"
      ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
      ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
  `)
  await Blog.sync({ alter: { drop: false } })
}

module.exports = { Blog, User, syncModels }
