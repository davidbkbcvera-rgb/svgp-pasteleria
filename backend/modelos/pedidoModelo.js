import { sequelize } from '../config/bd.js';
import { DataTypes } from 'sequelize';

export const Pedido = sequelize.define('pedidos', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  customer: { type: DataTypes.STRING(100), allowNull: false },
  phone: { type: DataTypes.STRING(30), allowNull: false },
  product: { type: DataTypes.STRING(100), allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  deposit: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  deliveryDate: { type: DataTypes.STRING(20), allowNull: false },
  status: { type: DataTypes.STRING(30), defaultValue: 'Pendiente' },
  notes: { type: DataTypes.TEXT, allowNull: true }
});