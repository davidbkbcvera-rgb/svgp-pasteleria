# SVGP · Frontend

Interfaz de demostración para ventas y gestión de una pastelería. Está construida con React, Vite, Tailwind CSS, React Icons y Chart.js. No requiere servidor: los cambios se guardan en `localStorage` del navegador.

## Estructura

```text
src/
├── components/
│   ├── auth/          # Login, registro, CAPTCHA y recuperación
│   ├── layout/        # Navegación lateral y cabecera
│   └── ui/            # Componentes visuales compartidos
├── modules/
│   ├── access/        # Log de accesos
│   ├── dashboard/     # Resumen y gráfico de ventas
│   ├── inventory/     # Existencias, vencimientos y mermas
│   ├── orders/        # Pedidos personalizados
│   ├── pos/           # Punto de venta y cambio
│   ├── products/      # Catálogo, recetas y eliminación lógica
│   ├── reports/       # Reporte imprimible / PDF
│   └── settings/      # Datos del negocio, masas y rellenos
└── services/
    └── localData.js   # Datos de demostración y persistencia local
```

## Ejecutar

```sh
npm install
npm run dev
```

## Accesos de demostración

| Usuario | Contraseña | Rol |
| --- | --- | --- |
| `admin` | `admin123` | Administrador |
| `caja` | `caja123` | Cajero |
| `horno` | `horno123` | Pastelero / Repostero |

El CAPTCHA, el bloqueo de acceso y la gestión de cuentas solo simulan comportamiento de interfaz. No guardes información real ni uses estas funciones como seguridad de producción. Para conectar un backend, reemplaza la persistencia de `src/services/localData.js` por llamadas a una API y mueve autenticación, permisos, CAPTCHA, recuperación y auditoría al servidor.
