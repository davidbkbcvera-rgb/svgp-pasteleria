import { Sequelize } from 'sequelize';

export const sequelize = new Sequelize(
  process.env.DB_NAME || 'svgp_pasteleria',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    define: {
      timestamps: false
    },
    logging: false,
    ...(process.env.DB_SSL === 'true' && {
      dialectOptions: {
        ssl: { rejectUnauthorized: false }
      }
    })
  }
);

export const conectaDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Conectado con MySQL');
    await sequelize.sync({ alter: true });
    console.log('Modelos sincronizados');
  } catch (error) {
    console.error('Error de conexión:', error);
    process.exit(1);
  }
};