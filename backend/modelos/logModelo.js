import { sequelize } from '../config/bd.js';
import { DataTypes } from 'sequelize';

export const LogAcceso = sequelize.define('logs', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user: { type: DataTypes.STRING(50), allowNull: false },
  ip: { type: DataTypes.STRING(50), allowNull: false },
  event: { type: DataTypes.STRING(20), allowNull: false },
  browser: { type: DataTypes.STRING(100), allowNull: false },
  date: { type: DataTypes.STRING(30), allowNull: false }
});