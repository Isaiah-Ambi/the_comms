const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class Membership extends Model {}

Membership.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    communityId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('owner', 'admin', 'member'),
      allowNull: false,
      defaultValue: 'member'
    }
  },
  {
    sequelize,
    modelName: 'Membership',
    tableName: 'memberships',
    indexes: [
      {
        unique: true,
        fields: ['userId', 'communityId']
      }
    ]
  }
);

module.exports = Membership;