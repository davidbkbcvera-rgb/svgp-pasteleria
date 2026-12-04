import { sequelize } from '../config/bd.js';
import { DataTypes } from 'sequelize';

export const Venta = sequelize.define('ventas', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  date: { type: DataTypes.STRING(20), allowNull: false },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  items: { type: DataTypes.INTEGER, allowNull: false },
  payment: { type: DataTypes.STRING(30), allowNull: false }
});