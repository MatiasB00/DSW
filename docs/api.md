# REST API Documentation

All endpoints are served under the `/api` prefix using JSON, except
`/api/pedidos/impresion`, which uses `multipart/form-data`.

## Authentication and authorization

* Protected endpoints require this header:
  ```http
  Authorization: Bearer <token>
  ```
* JWT tokens are valid for **8 hours** (`HS256`).
* **Common error codes:**
  * `400 Bad Request`: Joi validation error or business rule violation (for example, insufficient stock).
  * `401 Unauthorized`: missing, expired, or invalid token; or invalid login credentials.
  * `403 Forbidden`: authenticated user does not have the `admin` role required by an administrative route.
  * `404 Not Found`: resource does not exist or the user is not allowed to view it.
  * `409 Conflict`: uniqueness violation (duplicate email, CUIT, or category) or referential integrity violation.

---

## 1. Authentication (`/api/auth`)

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Registers a user with the `cliente` role and returns `{ mensaje, token, usuario }`. |
| `POST` | `/api/auth/login` | Public | Validates credentials and returns `{ mensaje, token, usuario }`. |
| `GET` | `/api/auth/me` | JWT (`cliente` / `admin`) | Returns the authenticated user's data (`IDUsuario`, `nombre`, `apellido`, `email`, `rol`). |

* **`POST /api/auth/register` body:**
  ```json
  {
    "nombre": "Juan",
    "apellido": "Pérez",
    "email": "juan@ejemplo.com",
    "contrasenia": "secreto123"
  }
  ```
* **`POST /api/auth/login` body:**
  ```json
  {
    "email": "juan@ejemplo.com",
    "contrasenia": "secreto123"
  }
  ```

---

## 2. Users (`/api/usuarios`)

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/usuarios` | `admin` | Lists all users without exposing passwords. |
| `GET` | `/api/usuarios/{id}` | `admin` | Retrieves a user by ID. |
| `POST` | `/api/usuarios` | `admin` | Creates a user (`nombre`, `apellido`, `email`, `contraseniaHash`). |
| `PUT` | `/api/usuarios/{id}` | `admin` | Updates an existing user. |
| `DELETE` | `/api/usuarios/{id}` | `admin` | Deletes a user (returns `409` if the user has associated orders). |

---

## 3. Providers (`/api/proveedores`)

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/proveedores` | `admin` | Lists all registered providers. |
| `GET` | `/api/proveedores/{id}` | `admin` | Retrieves a provider by ID. |
| `POST` | `/api/proveedores` | `admin` | Creates a provider (`cuit`, `razonSocial`, `email`, `telefono?`, `direccion?`). |
| `PUT` | `/api/proveedores/{id}` | `admin` | Updates provider data. |
| `DELETE` | `/api/proveedores/{id}` | `admin` | Deletes a provider (`ON DELETE SET NULL` for associated products). |

---

## 4. Categories (`/api/categorias`)

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categorias` | Public | Lists all categories in alphabetical order. |
| `GET` | `/api/categorias/{id}` | Public | Retrieves a category by ID. |
| `POST` | `/api/categorias` | `admin` | Creates a category (`nombre` up to 30 characters). |
| `PUT` | `/api/categorias/{id}` | `admin` | Updates a category name. |
| `DELETE` | `/api/categorias/{id}` | `admin` | Deletes a category (`ON DELETE SET NULL` for associated products). |

---

## 5. Products and product prices (`/api/productos`)

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/productos` | Public | Lists products with their category, provider, and latest current price. |
| `GET` | `/api/productos/{id}` | Public | Retrieves a product with its latest current price. |
| `POST` | `/api/productos` | `admin` | Creates a product (`nombre`, `descripcion`, `stock?`, `IDProveedor?`, `IDCategoria?`). |
| `PUT` | `/api/productos/{id}` | `admin` | Updates an existing product. |
| `DELETE` | `/api/productos/{id}` | `admin` | Deletes a product (returns `409` if it appears in an order). |
| `GET` | `/api/productos/{id}/precios` | `admin` | Lists a product's price history from newest to oldest. |
| `POST` | `/api/productos/{id}/precios` | `admin` | Registers a new current price (`{ "valor": 12500.00 }`). |

---

## 6. Printing prices (`/api/precios-impresiones`)

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/precios-impresiones` | Public | Lists current prices by size (`A1`, `A2`, `A3`, `A4`, `A5`, `A6`). |
| `POST` | `/api/precios-impresiones` | `admin` | Registers a new price for a size (`tamanio`, `precioTamanio`, `precioByN`, `precioColor`, `factorGanancia`). |
| `PUT` | `/api/precios-impresiones/{tamanio}/{fechaDesde}` | `admin` | Updates an existing price identified by size and ISO date (`fechaDesde`). `DELETE` is not available. |

---

## 7. Orders (`/api/pedidos`)

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/pedidos` | JWT | Lists the customer's own orders, or all orders for an `admin`. |
| `GET` | `/api/pedidos/{id}` | JWT | Retrieves the full order details (supply items or printing parameters). Only the owner or an `admin` may view it. |
| `POST` | `/api/pedidos` | JWT | Creates a supply order, decrements stock transactionally, calculates the total on the server, and sends a summary email. |
| `POST` | `/api/pedidos/impresion` | JWT | Creates a printing order (`multipart/form-data` with a PDF <= 20 MB), calculates the subtotal on the server, and sends a summary email. |
| `PATCH` | `/api/pedidos/{id}/estado` | `admin` | Updates the order status (`en preparacion`, `entregado`, `cancelado`). |

* **Example `POST /api/pedidos`:**
  ```json
  {
    "tipo": "insumo",
    "items": [
      { "IDProducto": 1, "cantidad": 2 },
      { "IDProducto": 4, "cantidad": 1 }
    ]
  }
  ```

* **`POST /api/pedidos/impresion` fields (`multipart/form-data`):**
  * `archivo`: valid `.pdf` file (max 20 MB, validated by extension and `%PDF-` header; not stored on the server).
  * `tamanio`: `"A1"` | `"A2"` | `"A3"` | `"A4"` | `"A5"` | `"A6"`.
  * `tipoColor`: `"blanco y negro"` | `"color"`.
  * `faz`: `"simple"` | `"doble"`.
  * `cantCopias`: integer `>= 1` (total physical sheets to print).
  * `observacion`: optional text (up to 2000 characters).
