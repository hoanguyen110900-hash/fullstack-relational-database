const { createHash } = require('node:crypto')
const { Model, DataTypes } = require('sequelize')
const { sequelize } = require('../utils/db')

class Session extends Model {
  static hashToken(token) {
    return createHash('sha256').update(token).digest('hex')
  }
}

Session.init(
  {
    tokenHash: {
      type: DataTypes.STRING(64),
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    underscored: true,
    timestamps: false,
    tableName: 'sessions',
    modelName: 'session',
  },
)

module.exports = Session
