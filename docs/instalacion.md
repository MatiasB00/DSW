# Guía de Instalación y Ejecución

Instrucciones paso a paso para instalar y ejecutar **DupliK8** desde cero sin conocimientos previos del desarrollo.

---

## 1. Requisitos previos

* **Node.js** versión 20 o superior (incluye `npm`).
* Acceso a un servidor **MySQL 8.0+** (local o servicio externo en la nube como Aiven).

---

## 2. Instalación

1. Clonar el repositorio e ingresar al directorio del proyecto:
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd DSW
   ```

2. Instalar todas las dependencias (backend y frontend):
   ```bash
   npm install
   ```

3. Crear el archivo de variables de entorno copiando la plantilla `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *(En Windows PowerShell: `Copy-Item .env.example .env`)*.

4. Editar `.env` con tus datos:
   * `PORT`: puerto donde escuchará el servidor (por defecto `3000`).
   * `HOST`: host de escucha (`0.0.0.0` o `localhost`).
   * `DATABASE_URL`: cadena de conexión MySQL. Ejemplo local:
     ```env
     DATABASE_URL="mysql://root:1234@localhost:3306/imprenta_mayorista"
     ```
     Ejemplo Aiven (con SSL):
     ```env
     DATABASE_URL="mysql://usuario:password@host:puerto/defaultdb?ssl-mode=REQUIRED"
     ```
   * `JWT_SECRET`: cadena secreta aleatoria. Puede generarse con:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   * `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` *(opcional)*: credenciales de Brevo para envío de confirmaciones por mail. Si no se configuran, la aplicación funciona normalmente omitiendo el envío del correo.

5. Crear las tablas en la base de datos y generar el cliente de Prisma:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
   *(De manera alternativa, si se utiliza MySQL local sin `prisma db push`, puede ejecutarse el esquema inicial de [database/schema.sql](../database/schema.sql)).*

---

## 3. Ejecución

### Modo Desarrollo (Backend y Frontend separados con recarga automática)
* **Terminal 1 — API Backend (`http://localhost:3000`):**
  ```bash
  npm run dev
  ```
* **Terminal 2 — Frontend React/Vite (`http://localhost:5173`):**
  ```bash
  npm run front
  ```
  El servidor de Vite redirige automáticamente las llamadas `/api/*` hacia `http://localhost:3000`.

### Modo Producción (Servidor unificado)
1. Compilar Prisma, Frontend (en `dist/public`) y Backend TypeScript (en `dist/`):
   ```bash
   npm run build
   ```
2. Iniciar el servidor:
   ```bash
   npm start
   ```
   Acceder desde el navegador a `http://localhost:3000`.

---

## 4. Crear usuario administrador inicial

1. Registrarse normalmente desde `/register` en la interfaz web (se crea con rol `cliente`).
2. Ejecutar en MySQL sobre la base configurada:
   ```sql
   UPDATE usuario SET rol = 'admin' WHERE email = 'tu_email@ejemplo.com';
   ```
3. Volver a iniciar sesión para acceder a `/admin`.

---

## 5. Ejecución de tests automatizados

* **Tests unitarios (sin base de datos):** `npm test`
* **Test de integración (requiere base `_test` y `.env.test`):** `npm run test:integration`
* **Test End-to-End (Playwright):** `npm run test:e2e`

Ver detalle de configuración, requisitos y evidencia en [Documentación y evidencia de tests](testing.md).
