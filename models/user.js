const { Model, DataTypes } = require('sequelize')
const { sequelize } = require('../utils/db')

class User extends Model {}

function nonEmptyString(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error('must be a non-empty string')
  }
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    username: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      validate: {
        notNull: { msg: 'Username is required' },
        isEmail: { msg: 'Username must be a valid email address' },
      },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { nonEmptyString },
    },
    admin: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    disabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    underscored: true,
    modelName: 'user',
    timestamps: true,
  },
)

module.exports = User
