const Blog = require('./blog')
const User = require('./user')
const Session = require('./session')
const UserReadingList = require('./userReadingList')

User.hasMany(Blog, { as: 'blogs' })
Blog.belongsTo(User)
Session.belongsTo(User, { foreignKey: 'userId' })

User.belongsToMany(Blog, {
  through: UserReadingList,
  as: 'readings',
  foreignKey: 'userId',
  otherKey: 'blogId',
})
Blog.belongsToMany(User, {
  through: UserReadingList,
  as: 'readers',
  foreignKey: 'blogId',
  otherKey: 'userId',
})

module.exports = { Blog, User, UserReadingList, Session }
