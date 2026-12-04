import { sequelize } from '../config/bd.js';
import { DataTypes } from 'sequelize';

export const Configuracion = sequelize.define('configuracion', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  business: { type: DataTypes.STRING(100), allowNull: false },
  currency: { type: DataTypes.STRING(10), allowNull: false },
  categories: { type: DataTypes.TEXT, allowNull: false },
  doughs: { type: DataTypes.TEXT, allowNull: false },
  fillings: { type: DataTypes.TEXT, allowNull: false }
});