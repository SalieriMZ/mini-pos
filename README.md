# Mini-POS

Sistema de punto de venta (POS) construido como proyecto de portafolio. Demuestra una arquitectura full-stack moderna con TypeScript end-to-end, API REST, base de datos SQLite embebida y una interfaz web responsive con soporte para IVA chileno (19 %).

> **Nota:** Este proyecto es una demo de portafolio. No está destinado a uso en producción sin adaptaciones adicionales (autenticación, HTTPS, respaldo de BD, etc.).

---

## Capturas de pantalla

| Dashboard | Catálogo | Venta | Historial |
|-----------|----------|-------|-----------|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Productos](docs/screenshots/products.png) | ![Checkout](docs/screenshots/checkout.png) | ![Historial](docs/screenshots/sales.png) |

---

## Funcionalidades

- **Catálogo de productos** — CRUD completo: nombre, precio CLP, stock, categoría y SKU.
- **Punto de venta** — carrito interactivo, búsqueda por nombre/SKU, cálculo automático de IVA (19 %).
- **Historial de ventas** — lista paginada con detalle de ítems expandible.
- **Dashboard** — ventas del día, top 5 productos más vendidos, alertas de stock bajo.
- **Seed automático** — 12 productos de ejemplo en 5 categorías (abarrotes, lácteos, panadería, bebidas, snacks).

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + Vite 8 + TypeScript |
| Estilos | Tailwind CSS v3 |
| Routing | React Router v7 |
| Backend | Node.js + Express 4 + TypeScript |
| Base de datos | SQLite (via `node-sqlite3-wasm` — sin dependencias nativas) |
| Monorepo | `/client` + `/server` con `package.json` independientes |

---

## Estructura del proyecto

```
mini-pos/
├── client/                 # Frontend React + Vite
│   ├── src/
│   │   ├── api/            # Capa de acceso a la API REST
│   │   ├── components/     # Componentes reutilizables (Layout, Spinner, etc.)
│   │   ├── lib/            # Utilidades (format.ts: CLP, fechas)
│   │   ├── pages/          # Páginas: Dashboard, Productos, Venta, Historial
│   │   └── types.ts        # Tipos TypeScript del dominio
│   └── vite.config.ts
├── server/                 # Backend Express
│   ├── src/
│   │   ├── db/             # database.ts (wrapper SQLite), seed.ts
│   │   ├── routes/         # categories.ts, products.ts, sales.ts, dashboard.ts
│   │   ├── types.ts        # Tipos del dominio (espejo del cliente)
│   │   └── index.ts        # Entry point Express
│   └── tsconfig.json
├── .gitignore
└── README.md
```

---

## Cómo correr

### Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior
- npm v9 o superior

### 1. Servidor (backend)

```bash
cd server
npm install
npm run build
npm start
# → API disponible en http://localhost:3001
# → La base de datos se inicializa y carga con datos de ejemplo automáticamente
```

Para desarrollo con hot-reload:

```bash
npm run dev
```

### 2. Cliente (frontend)

En otra terminal:

```bash
cd client
npm install
npm run dev
# → App disponible en http://localhost:5173
```

Para construir la versión de producción:

```bash
npm run build
npm run preview
```

---

## API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/health` | Estado del servidor |
| `GET` | `/api/categories` | Listar categorías |
| `POST` | `/api/categories` | Crear categoría |
| `DELETE` | `/api/categories/:id` | Eliminar categoría |
| `GET` | `/api/products` | Listar productos activos (`?category_id=&active=`) |
| `GET` | `/api/products/:id` | Obtener producto por ID |
| `POST` | `/api/products` | Crear producto |
| `PATCH` | `/api/products/:id` | Actualizar producto |
| `DELETE` | `/api/products/:id` | Desactivar producto (soft delete) |
| `GET` | `/api/sales` | Listar ventas (`?limit=&offset=`) |
| `GET` | `/api/sales/:id` | Obtener venta con detalle de ítems |
| `POST` | `/api/sales` | Registrar nueva venta (decrementa stock) |
| `GET` | `/api/dashboard` | Métricas del día, top productos, stock bajo |

### Ejemplo: registrar una venta

```bash
curl -X POST http://localhost:3001/api/sales \
  -H "Content-Type: application/json" \
  -d '{"items":[{"product_id":1,"quantity":2},{"product_id":7,"quantity":5}]}'
```

Respuesta:
```json
{
  "id": 1,
  "subtotal": 3930,
  "iva_amount": 747,
  "total": 4677,
  "created_at": "2026-06-04 21:44:54"
}
```

---

## Variables de entorno

| Variable | Valor por defecto | Descripción |
|----------|------------------|-------------|
| `PORT` | `3001` | Puerto del servidor Express |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Origen permitido por CORS |
| `VITE_API_URL` | `/api` (proxy Vite) | URL base de la API en el cliente |

---

## Autor

**Sebastián Andrés Álvarez Cabello**  
Desarrollador Full-Stack — Chile  
[GitHub](https://github.com/sebahdhd) · [Email](mailto:sebastian.alvarez@chambeadores.cl)

---

*Proyecto de portafolio — código open source, sin garantías de producción.*
