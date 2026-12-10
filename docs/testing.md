# Documentación y Evidencia de Tests Automatizados

Todos los tests del proyecto están centralizados en el directorio [`tests/`](../tests) divididos por tipo: `unit/`, `integration/` y `e2e/`.

---

## 1. Tests Unitarios (`npm test`)

Configurados en [`vitest.config.ts`](../vitest.config.ts) con dos proyectos (`backend` en entorno Node y `frontend` en entorno `jsdom` con `@testing-library/react`). No requieren servidor levantado ni conexión a base de datos.

* **Backend — [`tests/unit/printingPrice.test.ts`](../tests/unit/printingPrice.test.ts):**
  * Prueba la función pura `printSubtotalCents` ([`src/shared/printingPrice.ts`](../src/shared/printingPrice.ts)).
  * Casos verificados (2):
    1. Calcula correctamente el total en centavos para copias en blanco y negro aplicando `factorGanancia`.
    2. Selecciona `precioColor` cuando corresponde y redondea hacia arriba fracciones de centavo (`Math.ceil`).

* **Frontend — [`tests/unit/ConfirmModal.test.tsx`](../tests/unit/ConfirmModal.test.tsx):**
  * Prueba el componente React `ConfirmModal` ([`src/views/components/ConfirmModal.tsx`](../src/views/components/ConfirmModal.tsx)).
  * Casos verificados (4):
    1. No renderiza contenido cuando `isOpen` es `false`.
    2. Muestra título, mensaje y botones personalizados cuando `isOpen` es `true`, aplicando la clase `btn-modal-danger` en acciones destructivas.
    3. Invoca `onConfirm` al hacer clic en el botón de confirmar.
    4. Invoca `onCancel` al hacer clic en cancelar o presionar la tecla `Escape`.

---

## 2. Test de Integración (`npm run test:integration`)

Configurado en [`vitest.integration.config.ts`](../vitest.integration.config.ts) y separado de `npm test`. Integra el modelo [`orderModel`](../src/models/orderModel.ts), **Prisma ORM** y una base de datos **MySQL** real.

* **Setup de seguridad — [`tests/integration/integration.setup.ts`](../tests/integration/integration.setup.ts):**
  * Carga `.env.test` con `override: true`.
  * Valida que exista `DATABASE_URL` y exige que el nombre de la base termine en `_test` para evitar ejecutar pruebas sobre desarrollo o producción.
* **Suite — [`tests/integration/orderModel.integration.test.ts`](../tests/integration/orderModel.integration.test.ts):**
  * En `beforeAll` crea un usuario, un producto con `stock = 5` y un precio vigente de `$10.00`.
  * Ejecuta `orderModel.create` para un pedido de tipo `insumo` de 2 unidades.
  * Verifica en MySQL que el `total` del pedido y el `subtotal` del ítem sean `'20.00'` y que el `stock` del producto baje de `5` a `3`.
  * En `afterAll` elimina los registros creados y cierra la conexión (`prisma.$disconnect()`).

### Cómo ejecutarlo
1. Crear una base MySQL exclusiva cuyo nombre termine en `_test` (por ejemplo `imprenta_mayorista_test`) e inicializar sus tablas (`npx prisma db push` o ejecutando `database/schema.sql`).
2. Copiar `.env.test.example` a `.env.test` con la `DATABASE_URL` apuntando a esa base `_test`.
3. Ejecutar:
   ```bash
   npm run test:integration
   ```

---

## 3. Test End-to-End / E2E (`npm run test:e2e`)

Configurado en [`playwright.config.ts`](../playwright.config.ts). Levanta/reutiliza la aplicación compilada (`npm start` en `http://localhost:3000`, o `E2E_BASE_URL` si se define) y automatiza un navegador real Chromium con **Playwright**.

* **Spec — [`tests/e2e/catalog-cart.spec.ts`](../tests/e2e/catalog-cart.spec.ts):**
  1. Navega a `/productos` y espera la carga de las tarjetas del catálogo (`.catalog-card`).
  2. Abre el modal de detalle del primer producto (`Ver detalles`) y comprueba el título.
  3. Lo agrega al carrito (`Agregar al Carrito`) y verifica la confirmación (`¡Agregado!`).
  4. Cierra el modal (`Seguir Explorando`), navega a `/carrito`, comprueba el producto con cantidad `1`, incrementa a `2` (`Aumentar cantidad`) y verifica que el botón `Confirmar Pedido` esté visible.

### Cómo ejecutarlo
```bash
npm run build
npm run test:e2e
```
*(Con navegador visible: `npm run test:e2e:headed`).*

---

## 4. Evidencia de Ejecución

### Unitarios (`npm test`)
```text
> imprenta-mayorista-api@1.0.0 test
> vitest run

 RUN  v5.1.2 C:/Desarrollo/Imprenta2

 ✓  backend  tests/unit/printingPrice.test.ts (2 tests) 3ms
 ✓  frontend  tests/unit/ConfirmModal.test.tsx (4 tests) 178ms

 Test Files  2 passed (2)
      Tests  6 passed (6)
   Duration  2.70s
```

### Integración (`npm run test:integration`)
```text
> imprenta-mayorista-api@1.0.0 test:integration
> vitest run --config vitest.integration.config.ts

 RUN  v5.1.2 C:/Desarrollo/Imprenta2

stderr | tests/integration/orderModel.integration.test.ts
◇ injected env (1) from .env.test

 ✓ tests/integration/orderModel.integration.test.ts (1 test) 244ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  704ms
```

### End-to-End (`npm run test:e2e`)
```text
> imprenta-mayorista-api@1.0.0 test:e2e
> playwright test

Running 1 test using 1 worker

  ok 1 tests\e2e\catalog-cart.spec.ts:3:1 › navega al catálogo, abre el detalle de un producto y lo gestiona en el carrito (6.1s)
  [WebServer] Error en GET /productos: Not Found

  1 passed (10.8s)
```
