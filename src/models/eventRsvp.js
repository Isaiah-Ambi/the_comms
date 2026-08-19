const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class EventRsvp extends Model {}

EventRsvp.init(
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
    eventId: {
      type: DataTypes.UUID,
      allowNull: false
    }
  },
  {
    sequelize,
    modelName: 'EventRsvp',
    tableName: 'event_rsvps',
    indexes: [{ unique: true, fields: ['userId', 'eventId'] }]
  }
);

module.exports = EventRsvp;