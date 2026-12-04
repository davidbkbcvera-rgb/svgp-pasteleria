import { sequelize } from '../config/bd.js';
import { DataTypes } from 'sequelize';

export const Merma = sequelize.define('mermas', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  quantity: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  reason: { type: DataTypes.STRING(255), allowNull: false },
  date: { type: DataTypes.STRING(30), allowNull: false }
});