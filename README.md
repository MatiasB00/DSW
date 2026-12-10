# Wholesale Printing API

REST backend built with Node.js, TypeScript, Hapi, Joi, and MySQL. HTTP logic lives in `controllers`, data queries and transactions in `models`, and routes and input schemas in `routes`.

## Getting started

1. Create the database schema by running `database/schema.sql` with MySQL 8.0.16 or later.
2. Copy `.env.example` to `.env`, provide the MySQL credentials, and replace `JWT_SECRET` with a random secret. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. Run `npm install`.
4. Run `npm run dev` for development, or `npm run build` followed by `npm start`.

By default, the server listens on `http://localhost:3000`. Monetary values use `DECIMAL(12,2)`. Valid roles are `cliente` and `admin`; public registration always creates customers. To assign an administrator, update the `Usuario.rol` field directly in the database. Do not share or commit the JWT secret.

## Unit tests

Run the automated tests with:

```bash
npm test
```

The tests in `tests/unit/printingPrice.test.ts` verify black-and-white printing
subtotals, color-price selection, and rounding of fractional cents.
`tests/unit/ConfirmModal.test.tsx` verifies the frontend confirmation modal's
rendering and events. These are unit tests: they do not start the API or require
a database connection.

## Integration test

The test `tests/integration/orderModel.integration.test.ts` integrates
`orderModel`, Prisma, and MySQL. It creates a user, a product with stock 5, and
a `$10.00` price, then verifies that ordering 2 units stores a `$20.00` order
total and item subtotal and leaves the stock at 3. It removes the created
records when finished.

This test requires a separate database with the project schema and a name ending
in `_test`; it must never point to production. Once the test database is
available:

1. Copy `.env.test.example` to `.env.test`.
2. Set `DATABASE_URL` to the dedicated test database credentials.
3. Initialize the database with the current project schema.
4. Run `npm run test:integration`.

The setup verifies that `.env.test` exists and that the database name ends in
`_test` before importing the Prisma client. This test is kept separate from
`npm test`, which runs only unit tests and does not require a database.

## API

All endpoints are under `/api`.

| Recurso | Operaciones |
| --- | --- |
| `/auth/register`, `/auth/login` | Public registration and login |
| `/auth/me` | GET the current session user (token required) |
| `/usuarios` | Administrative operations (requires the `admin` role) |
| `/productos` | Public GET; POST, PUT, and DELETE require the `admin` role |
| `/proveedores` | Administrative operations (requires the `admin` role) |
| `/categorias` | Public GET; POST, PUT, and DELETE require the `admin` role |
| `/productos/{id}/precios` | GET price history and POST a price (requires the `admin` role) |
| `/precios-impresiones` | Public GET; POST requires the `admin` role |
| `/precios-impresiones/{tamanio}/{fechaDesde}` | PUT requires the `admin` role; `fechaDesde` identifies the record and cannot be changed. DELETE is not available |
| Printing sizes | Only `A1`, `A2`, `A3`, `A4`, `A5`, and `A6` are allowed for prices and orders |
| `/pedidos` | GET the customer's own orders or all orders for admins; POST requires a session |
| `/pedidos/impresion` | Multipart POST, requires a session; accepts PDFs up to 20 MB |
| `/pedidos/{id}` | GET only for the order owner or an admin |
| `/pedidos/{id}/estado` | PATCH order status, admins only |

PDFs are validated during the request and are not stored on disk or in the
database. The number of sheets is estimated in the browser by reading PDF pages
with PDF.js; for double-sided printing, the page count is divided by two and
rounded up. The administrator cannot download the file after the order is
registered. The server recalculates the amount using the latest price for the
selected size.

If the database already exists, update it to include the fields and constraints
defined in `database/schema.sql`.

Protected requests must include `Authorization: Bearer <token>`. Tokens expire
after 8 hours. A request without a valid token receives `401`; an authenticated
user without permission receives `403`. The customer ID for an order is taken
from the session, not from the browser request body. Orders cannot be deleted
or edited; only an admin can change their status.

Example of an order for supplies:

```json
{
  "tipo": "insumo",
  "items": [{ "IDProducto": 1, "cantidad": 20 }]
}
```

Printing orders are sent as `multipart/form-data` to `/api/pedidos/impresion`,
including `archivo` (PDF), `tamanio`, `tipoColor`, `faz`, and `cantCopias`;
`observacion` is optional. The server calculates the subtotal; it is not
accepted from the client.

The database maintains foreign keys and local constraints. The API enforces the
total and disjoint specialization rule (exactly one subtype per order) during
transactional creation because MySQL does not support deferred constraints
across tables.

IDs are auto-incrementing. Orders start in the `en preparacion` state; allowed
states are `en preparacion`, `entregado`, and `cancelado`. Deleting a user with
orders or a product referenced by an order is rejected by referential integrity.
