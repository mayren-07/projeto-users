const { DataTypes } = require('sequelize');
const db = require('../db/conn');
const User = require('./User');

const Address = db.define('Address', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  street: { type: DataTypes.STRING(200), allowNull: false },
  number: { type: DataTypes.STRING(20), allowNull: true },
  city: { type: DataTypes.STRING(100), allowNull: false }
}, { tableName: 'addresses' });

Address.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Address, { foreignKey: 'userId', as: 'addresses' });

module.exports = Address;
