export const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'API SVGP - Sistema de Ventas y Gestión para Pastelería',
    version: '1.0.0',
    description: 'Documentación oficial de endpoints RESTful con Express, Sequelize y MySQL.'
  },
  paths: {
    '/auth/login': {
      post: {
        tags: ['Autenticación'],
        summary: 'Iniciar sesión (bloqueo a los 3 intentos y log de ingreso)',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  username: { type: 'string', example: 'admin' },
                  password: { type: 'string', example: 'Admin123!' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Ingreso exitoso' },
          401: { description: 'Credenciales incorrectas' },
          423: { description: 'Cuenta bloqueada por 3 intentos fallidos' }
        }
      }
    },
    '/auth/registro': {
      post: {
        tags: ['Autenticación'],
        summary: 'Registrar nuevo usuario con contraseña encriptada y validación de fortaleza',
        responses: {
          201: { description: 'Usuario creado' },
          400: { description: 'Contraseña débil o datos inválidos' }
        }
      }
    },
    '/auth/logout': {
      post: {
        tags: ['Autenticación'],
        summary: 'Registrar salida del usuario en el log de accesos',
        responses: { 200: { description: 'Salida registrada' } }
      }
    },
    '/auth/olvide-password': {
      post: {
        tags: ['Autenticación'],
        summary: 'Solicitar código de recuperación de contraseña',
        responses: { 200: { description: 'Código generado' } }
      }
    },
    '/auth/restablecer-password': {
      post: {
        tags: ['Autenticación'],
        summary: 'Restablecer contraseña usando el código generado',
        responses: { 200: { description: 'Contraseña actualizada' } }
      }
    },
    '/productos': {
      get: {
        tags: ['Productos'],
        summary: 'Listar todos los productos',
        responses: { 200: { description: 'Lista de productos' } }
      },
      post: {
        tags: ['Productos'],
        summary: 'Crear un nuevo producto',
        responses: { 201: { description: 'Producto creado' } }
      }
    },
    '/productos/{id}': {
      get: {
        tags: ['Productos'],
        summary: 'Obtener un producto por ID',
        responses: { 200: { description: 'Detalle del producto' } }
      },
      patch: {
        tags: ['Productos'],
        summary: 'Actualizar datos de un producto',
        responses: { 200: { description: 'Producto actualizado' } }
      },
      delete: {
        tags: ['Productos'],
        summary: 'Eliminación lógica del producto (active = false)',
        responses: { 200: { description: 'Producto dado de baja' } }
      }
    },
    '/api/pedidos': {
      get: { tags: ['Pastelería'], summary: 'Listar pedidos personalizados', responses: { 200: { description: 'OK' } } },
      post: { tags: ['Pastelería'], summary: 'Registrar nuevo pedido', responses: { 201: { description: 'Creado' } } }
    },
    '/api/ventas': {
      get: { tags: ['Pastelería'], summary: 'Historial de ventas POS', responses: { 200: { description: 'OK' } } },
      post: { tags: ['Pastelería'], summary: 'Registrar venta y descontar stock', responses: { 201: { description: 'Registrada' } } }
    },
    '/api/inventario': {
      get: { tags: ['Pastelería'], summary: 'Listar insumos en inventario', responses: { 200: { description: 'OK' } } },
      post: { tags: ['Pastelería'], summary: 'Agregar insumo', responses: { 201: { description: 'Creado' } } }
    },
    '/api/mermas': {
      get: { tags: ['Pastelería'], summary: 'Listar pérdidas y mermas', responses: { 200: { description: 'OK' } } },
      post: { tags: ['Pastelería'], summary: 'Registrar merma', responses: { 201: { description: 'Registrada' } } }
    },
    '/api/logs': {
      get: { tags: ['Auditoría'], summary: 'Consultar log de ingresos y salidas', responses: { 200: { description: 'OK' } } }
    },
    '/api/configuracion': {
      get: { tags: ['Configuración'], summary: 'Obtener configuración de la pastelería', responses: { 200: { description: 'OK' } } },
      patch: { tags: ['Configuración'], summary: 'Actualizar configuración', responses: { 200: { description: 'Actualizada' } } }
    }
  }
};