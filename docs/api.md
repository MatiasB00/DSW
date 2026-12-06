# Documentación de la API REST

Todos los endpoints se exponen bajo el prefijo `/api` en formato JSON (excepto `/api/pedidos/impresion`, que utiliza `multipart/form-data`).

## Autenticación y Autorización

* Los endpoints protegidos requieren el header:
  ```http
  Authorization: Bearer <token>
  ```
* El token JWT tiene una vigencia de **8 horas** (`HS256`).
* **Códigos de error comunes:**
  * `400 Bad Request`: error de validación Joi o regla de negocio (por ej. stock insuficiente).
  * `401 Unauthorized`: token faltante, expirado o inválido; o credenciales incorrectas en login.
  * `403 Forbidden`: usuario autenticado sin rol `admin` en una ruta administrativa.
  * `404 Not Found`: recurso inexistente o sin permisos para visualizarlo.
  * `409 Conflict`: violación de unicidad (email/CUIT/categoría duplicada) o integridad referencial.

---

## 1. Autenticación (`/api/auth`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Público | Registra un usuario con rol `cliente` y devuelve `{ mensaje, token, usuario }`. |
| `POST` | `/api/auth/login` | Público | Valida credenciales y devuelve `{ mensaje, token, usuario }`. |
| `GET` | `/api/auth/me` | JWT (`cliente` / `admin`) | Devuelve los datos del usuario autenticado (`IDUsuario`, `nombre`, `apellido`, `email`, `rol`). |

* **Body `POST /api/auth/register`:**
  ```json
  {
    "nombre": "Juan",
    "apellido": "Pérez",
    "email": "juan@ejemplo.com",
    "contrasenia": "secreto123"
  }
  ```
* **Body `POST /api/auth/login`:**
  ```json
  {
    "email": "juan@ejemplo.com",
    "contrasenia": "secreto123"
  }
  ```

---

## 2. Usuarios (`/api/usuarios`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/usuarios` | `admin` | Lista todos los usuarios sin exponer contraseñas. |
| `GET` | `/api/usuarios/{id}` | `admin` | Obtiene un usuario por ID. |
| `POST` | `/api/usuarios` | `admin` | Crea un usuario (`nombre`, `apellido`, `email`, `contraseniaHash`). |
| `PUT` | `/api/usuarios/{id}` | `admin` | Actualiza un usuario existente. |
| `DELETE` | `/api/usuarios/{id}` | `admin` | Elimina un usuario (rechaza con `409` si posee pedidos asociados). |

---

## 3. Proveedores (`/api/proveedores`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/proveedores` | `admin` | Lista todos los proveedores registrados. |
| `GET` | `/api/proveedores/{id}` | `admin` | Obtiene un proveedor por ID. |
| `POST` | `/api/proveedores` | `admin` | Crea un proveedor (`cuit`, `razonSocial`, `email`, `telefono?`, `direccion?`). |
| `PUT` | `/api/proveedores/{id}` | `admin` | Actualiza los datos de un proveedor. |
| `DELETE` | `/api/proveedores/{id}` | `admin` | Elimina un proveedor (`ON DELETE SET NULL` en productos asociados). |

---

## 4. Categorías (`/api/categorias`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categorias` | Público | Lista todas las categorías ordenadas alfabéticamente. |
| `GET` | `/api/categorias/{id}` | Público | Obtiene una categoría por ID. |
| `POST` | `/api/categorias` | `admin` | Crea una categoría (`nombre` hasta 30 caracteres). |
| `PUT` | `/api/categorias/{id}` | `admin` | Actualiza el nombre de una categoría. |
| `DELETE` | `/api/categorias/{id}` | `admin` | Elimina una categoría (`ON DELETE SET NULL` en productos asociados). |

---

## 5. Productos y Precios de Productos (`/api/productos`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/productos` | Público | Lista productos con su categoría, proveedor y precio vigente más reciente. |
| `GET` | `/api/productos/{id}` | Público | Obtiene un producto con su precio vigente más reciente. |
| `POST` | `/api/productos` | `admin` | Crea un producto (`nombre`, `descripcion`, `stock?`, `IDProveedor?`, `IDCategoria?`). |
| `PUT` | `/api/productos/{id}` | `admin` | Actualiza un producto existente. |
| `DELETE` | `/api/productos/{id}` | `admin` | Elimina un producto (rechaza con `409` si figura en algún pedido). |
| `GET` | `/api/productos/{id}/precios` | `admin` | Lista el historial de precios de un producto ordenados del más reciente al más antiguo. |
| `POST` | `/api/productos/{id}/precios` | `admin` | Registra un nuevo precio vigente (`{ "valor": 12500.00 }`). |

---

## 6. Precios de Impresiones (`/api/precios-impresiones`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/precios-impresiones` | Público | Lista los precios vigentes por tamaño (`A1`, `A2`, `A3`, `A4`, `A5`, `A6`). |
| `POST` | `/api/precios-impresiones` | `admin` | Registra una nueva tarifa para un tamaño (`tamanio`, `precioTamanio`, `precioByN`, `precioColor`, `factorGanancia`). |
| `PUT` | `/api/precios-impresiones/{tamanio}/{fechaDesde}` | `admin` | Modifica una tarifa existente identificada por tamaño y fecha ISO (`fechaDesde`). No existe `DELETE`. |

---

## 7. Pedidos (`/api/pedidos`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/pedidos` | JWT | Lista los pedidos propios si el rol es `cliente`, o todos los pedidos si es `admin`. |
| `GET` | `/api/pedidos/{id}` | JWT | Obtiene el detalle completo de un pedido (ítems de insumos o parámetros de impresión). Solo dueño o `admin`. |
| `POST` | `/api/pedidos` | JWT | Crea un pedido de insumos desde el carrito, descuenta stock en transacción, calcula total en servidor y envía mail resumen. |
| `POST` | `/api/pedidos/impresion` | JWT | Crea un pedido de impresión (`multipart/form-data` con PDF <= 20 MB), calcula subtotal en servidor y envía mail resumen. |
| `PATCH` | `/api/pedidos/{id}/estado` | `admin` | Actualiza el estado del pedido (`en preparacion`, `entregado`, `cancelado`). |

* **Ejemplo `POST /api/pedidos`:**
  ```json
  {
    "tipo": "insumo",
    "items": [
      { "IDProducto": 1, "cantidad": 2 },
      { "IDProducto": 4, "cantidad": 1 }
    ]
  }
  ```

* **Campos `POST /api/pedidos/impresion` (`multipart/form-data`):**
  * `archivo`: archivo `.pdf` válido (máx. 20 MB, validado por extensión y cabecera `%PDF-`; no se almacena en servidor).
  * `tamanio`: `"A1"` | `"A2"` | `"A3"` | `"A4"` | `"A5"` | `"A6"`.
  * `tipoColor`: `"blanco y negro"` | `"color"`.
  * `faz`: `"simple"` | `"doble"`.
  * `cantCopias`: entero `>= 1` (total de hojas físicas a imprimir).
  * `observacion`: texto opcional (máx. 2000 caracteres).
