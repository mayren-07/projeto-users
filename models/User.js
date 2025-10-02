const { DataTypes } = require('sequelize');
const db = require('../db/conn');

const User = db.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  occupation: { type: DataTypes.STRING(150), allowNull: true },
  newsletter: { type: DataTypes.BOOLEAN, defaultValue: false, allowNull: false }
}, { tableName: 'users' });

module.exports = User;
