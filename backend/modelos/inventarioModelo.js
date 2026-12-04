import { sequelize } from '../config/bd.js';
import { DataTypes } from 'sequelize';

export const Inventario = sequelize.define('inventario', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  unit: { type: DataTypes.STRING(20), allowNull: false },
  quantity: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  minimum: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  expiry: { type: DataTypes.STRING(20), allowNull: false }
});