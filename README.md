# DupliK8 — Portal de Imprenta Mayorista

Aplicación web full stack para la gestión y compra mayorista de insumos de imprenta y solicitud de pedidos de impresión en PDF.

- **Backend:** Node.js, TypeScript, Hapi (`@hapi/hapi`, `@hapi/inert`, `@hapi/boom`), Joi, Prisma ORM 7 y MySQL.
- **Frontend:** React 19, React Router, Vite, PDF.js y CSS puro (*mobile-first*).
- **Correos transaccionales:** API HTTP de Brevo (`src/services/emailService.ts`).
- **Documentación del proyecto:** [docs/README.md](docs/README.md)

---

## Puesta en marcha (local sin conocimientos previos)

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
   - `DATABASE_URL`: cadena de conexión MySQL (por ejemplo la URI de Aiven con `?ssl-mode=REQUIRED`).
   - `JWT_SECRET`: clave secreta aleatoria para firmar tokens. Podés generar una con:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` y `BREVO_SENDER_NAME` *(opcional en local)*: credenciales de Brevo para enviar correos de confirmación al registrar pedidos. Si no se completan, los pedidos se registran igual y se omite el envío del mail.

3. **Crear tablas y generar el cliente de Prisma:**
   ```bash
   npx prisma db push
   npx prisma generate
   ```
   *(También se incluye el script SQL de referencia original en [database/schema.sql](database/schema.sql)).*

### Ejecución

- **Modo desarrollo (Frontend + Backend por separado):**
  - Terminal 1 (API en `http://localhost:3000`):
    ```bash
    npm run dev
    ```
  - Terminal 2 (Frontend Vite en `http://localhost:5173`, con proxy automático hacia `/api`):
    ```bash
    npm run front
    ```

- **Modo producción (Servidor unificado):**
  ```bash
  npm run build
  npm start
  ```
  `npm run build` genera el cliente de Prisma, compila el frontend en `dist/public` y compila TypeScript en `dist/`. Luego `npm start` levanta Hapi sirviendo tanto `/api/*` como la aplicación React en `http://0.0.0.0:3000` (o el `PORT` configurado).

---

## Usuarios, roles y acceso

Los campos monetarios usan `DECIMAL(12,2)`. Los roles válidos son `cliente` y `admin`; el registro público (`/register` o `POST /api/auth/register`) siempre crea usuarios con rol `cliente`.

Para promover un usuario a administrador desde la base de datos:
```sql
UPDATE usuario SET rol = 'admin' WHERE email = 'correo@ejemplo.com';
```

> Nunca subas el archivo `.env` ni compartas `JWT_SECRET` o `BREVO_API_KEY` en el repositorio.

---

## API REST

Todos los endpoints están bajo `/api`.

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
