import { sequelize } from "../config/bd.js";
import { DataTypes } from "sequelize";

export const Producto = sequelize.define("productos", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  category: { type: DataTypes.STRING(50), allowNull: false },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  recipe: { type: DataTypes.TEXT, allowNull: true },
  image: {
    type: DataTypes.TEXT("long"),
    allowNull: true,
  },
  active: { type: DataTypes.BOOLEAN, defaultValue: true },
});
