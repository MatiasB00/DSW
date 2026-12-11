# DupliK8 — Portal de Imprenta Mayorista

Aplicación web full stack para la gestión y compra mayorista de insumos de imprenta y solicitud de pedidos de impresión en PDF.

- **Backend:** Node.js, TypeScript, Hapi (`@hapi/hapi`, `@hapi/inert`, `@hapi/boom`), Joi, Prisma ORM 7 y MySQL.
- **Frontend:** React 19, React Router, Vite, PDF.js y CSS puro (*mobile-first*).
- **Correos transaccionales:** API HTTP de Brevo (`src/services/emailService.ts`).
- **Documentación del proyecto:** [docs/README.md](docs/README.md)

---

## Puesta en marcha

### Requisitos previos
- **Node.js** 20 o superior y **npm**.
- Acceso a una base de datos **MySQL 8.0+** (local o en la nube, por ejemplo Aiven).

### Instalación y configuración

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Copiar `.env.example` a `.env` y completar los valores reales:
   ```bash
   cp .env.example .env
   ```
   - `DATABASE_URL`: cadena de conexión MySQL.
   - `JWT_SECRET`: clave secreta aleatoria para firmar tokens. Podés generar una con:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` y `BREVO_SENDER_NAME` *(opcional en local)*: credenciales de Brevo para enviar correos de confirmación al registrar pedidos.

3. **Crear tablas y generar el cliente de Prisma:**
   ```bash
   npx prisma db push
   npx prisma generate
   ```
   *(También se incluye el script SQL de referencia en [database/schema.sql](database/schema.sql)).*

### Ejecución

- **Modo desarrollo (Frontend + Backend por separado):**
  - Terminal 1 (API en `http://localhost:3000`): `npm run dev`
  - Terminal 2 (Frontend Vite en `http://localhost:5173`): `npm run front`

- **Modo producción (Servidor unificado):**
  ```bash
  npm run build
  npm start
  ```

---

## Tests automatizados

Toda la documentación detallada y evidencia de ejecución está en [docs/testing.md](docs/testing.md).

### Tests unitarios (`npm test`)
```bash
npm test
```
Ejecuta los tests de `tests/unit/` sin levantar la API ni conectarse a MySQL:
- **Backend:** `tests/unit/printingPrice.test.ts` verifica el cálculo del subtotal de impresión (`printSubtotalCents`) en blanco y negro, la selección del precio color y el redondeo hacia arriba de fracciones de centavo.
- **Frontend:** `tests/unit/ConfirmModal.test.tsx` verifica el renderizado y los eventos (`onConfirm`, `onCancel` y tecla `Escape`) de `ConfirmModal`.

### Test de integración (`npm run test:integration`)
El test `tests/integration/orderModel.integration.test.ts` integra `orderModel`, Prisma y MySQL. Crea un usuario, un producto con stock `5` y un precio de `$10.00`; comprueba que un pedido de `2` unidades guarde un total y subtotal de `$20.00` y deje el stock en `3`, y al finalizar elimina los registros creados.

Requiere una base de datos separada con el esquema del proyecto y nombre terminado en `_test` (nunca producción):
1. Copiá `.env.test.example` a `.env.test`.
2. Configurá `DATABASE_URL` apuntando a esa base exclusiva de pruebas.
3. Inicializá las tablas con el esquema del proyecto.
4. Ejecutá `npm run test:integration`.

### Test End-to-End (`npm run test:e2e`)
```bash
npm run build
npm run test:e2e
```
Ejecuta `tests/e2e/catalog-cart.spec.ts` con Playwright sobre Chromium verificando la navegación al catálogo (`/productos`), apertura del modal de detalle, agregado al carrito, navegación a `/carrito` y actualización de cantidad.

---

## Usuarios, roles y acceso

Los campos monetarios usan `DECIMAL(12,2)`. Los roles válidos son `cliente` y `admin`; el registro público (`/register` o `POST /api/auth/register`) siempre crea usuarios con rol `cliente`.

Para promover un usuario a administrador desde la base de datos:
```sql
UPDATE usuario SET rol = 'admin' WHERE email = 'correo@ejemplo.com';
```

> Nunca subas los archivos `.env` o `.env.test`, ni compartas `JWT_SECRET` o `BREVO_API_KEY` en el repositorio.

---

## API REST

Todos los endpoints están bajo `/api` (detalle completo en [docs/api.md](docs/api.md)).

| Recurso | Operaciones |
| --- | --- |
| `/auth/register`, `/auth/login` | Registro e inicio de sesión públicos |
| `/auth/me` | `GET` usuario de la sesión actual (requiere token) |
| `/usuarios` | Operaciones administrativas (requieren rol `admin`) |
| `/productos` | `GET` público; `POST`, `PUT` y `DELETE` requieren rol `admin` |
| `/proveedores` | Operaciones administrativas (requieren rol `admin`) |
| `/categorias` | `GET` público; `POST`, `PUT` y `DELETE` requieren rol `admin` |
| `/productos/{id}/precios` | `GET` historial y `POST` precio (requieren rol `admin`) |
| `/precios-impresiones` | `GET` público; `POST` requiere rol `admin` |
| `/precios-impresiones/{tamanio}/{fechaDesde}` | `PUT` requiere rol `admin`; `fechaDesde` identifica el registro y no se modifica. No existe `DELETE` |
| Tamaños de impresión | Solo se permiten `A1`, `A2`, `A3`, `A4`, `A5` y `A6` en precios y pedidos |
| `/pedidos` | `GET` pedidos propios para clientes o todos para admins; `POST` requiere sesión |
| `/pedidos/impresion` | `POST` multipart, requiere sesión; acepta PDF de hasta 20 MB |
| `/pedidos/{id}` | `GET` solo para el dueño del pedido o un admin |
| `/pedidos/{id}/estado` | `PATCH` de estado, solo para admins |

### Reglas de negocio y seguridad de la API

- **Autenticación:** Las solicitudes protegidas deben incluir `Authorization: Bearer <token>`. Los tokens vencen a las 8 horas. Una solicitud sin token válido recibe `401`; un usuario autenticado sin permisos recibe `403`.
- **Pedidos de insumos:** Se envían como JSON a `POST /api/pedidos` (`{ "tipo": "insumo", "items": [{ "IDProducto": 1, "cantidad": 20 }] }`). El descuento de stock y el cálculo de subtotales/total se ejecutan de forma transaccional en el servidor.
- **Pedidos de impresión:** Se envían como `multipart/form-data` a `POST /api/pedidos/impresion`, incluyendo `archivo` (PDF, máx. 20 MB), `tamanio`, `tipoColor`, `faz` y `cantCopias`; `observacion` es opcional. El PDF se valida en la solicitud (extensión y firma `%PDF-`) y no se conserva en disco ni en la base de datos. La cantidad de hojas se calcula en el navegador con PDF.js multiplicando por la cantidad de copias solicitadas, y el subtotal lo vuelve a calcular el servidor con el precio vigente más reciente.
- **Integridad de pedidos:** El `IDUsuario` del cliente se obtiene del JWT validado en el servidor (nunca del body). Los pedidos comienzan en estado `en preparacion` (estados permitidos: `en preparacion`, `entregado`, `cancelado`) y no se pueden editar ni eliminar; solo un admin puede actualizar su estado. El borrado de un usuario con pedidos o de un producto incluido en pedidos se rechaza por integridad referencial.
