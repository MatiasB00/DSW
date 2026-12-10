# Automated Test Documentation and Execution Evidence

All project tests are organized in the [`tests/`](../tests) directory by type:
`unit/`, `integration/`, and `e2e/`.

---

## 1. Unit tests (`npm test`)

Configured in [`vitest.config.ts`](../vitest.config.ts) with two projects
(`backend` in the Node environment and `frontend` in the `jsdom` environment
with `@testing-library/react`). They do not require a running server or a
database connection.

* **Backend — [`tests/unit/printingPrice.test.ts`](../tests/unit/printingPrice.test.ts):**
  * Tests the pure `printSubtotalCents` function
    ([`src/shared/printingPrice.ts`](../src/shared/printingPrice.ts)).
  * Verified cases (2):
    1. Correctly calculates the subtotal in cents for black-and-white copies, applying `factorGanancia`.
    2. Selects `precioColor` when appropriate and rounds fractional cents up (`Math.ceil`).

* **Frontend — [`tests/unit/ConfirmModal.test.tsx`](../tests/unit/ConfirmModal.test.tsx):**
  * Tests the React `ConfirmModal` component
    ([`src/views/components/ConfirmModal.tsx`](../src/views/components/ConfirmModal.tsx)).
  * Verified cases (4):
    1. Renders no content when `isOpen` is `false`.
    2. Displays the title, message, and custom buttons when `isOpen` is `true`, applying the `btn-modal-danger` class to destructive actions.
    3. Calls `onConfirm` when the confirm button is clicked.
    4. Calls `onCancel` when cancel is clicked or the `Escape` key is pressed.

---

## 2. Integration test (`npm run test:integration`)

Configured in [`vitest.integration.config.ts`](../vitest.integration.config.ts)
and separate from `npm test`. It integrates the
[`orderModel`](../src/models/orderModel.ts), **Prisma ORM**, and a real **MySQL**
database.

* **Safety setup — [`tests/integration/integration.setup.ts`](../tests/integration/integration.setup.ts):**
  * Loads `.env.test` with `override: true`.
  * Verifies that `DATABASE_URL` is set and requires the database name to end in `_test` to prevent running tests against development or production databases.
* **Suite — [`tests/integration/orderModel.integration.test.ts`](../tests/integration/orderModel.integration.test.ts):**
  * In `beforeAll`, creates a user, a product with `stock = 5`, and a current price of `$10.00`.
  * Calls `orderModel.create` to create an `insumo` order for 2 units.
  * Verifies in MySQL that the order `total` and item `subtotal` are `'20.00'` and that the product `stock` decreases from `5` to `3`.
  * In `afterAll`, deletes the created records and closes the connection (`prisma.$disconnect()`).

### How to run

1. Create a dedicated MySQL database whose name ends in `_test` (for example, `imprenta_mayorista_test`) and initialize its tables (`npx prisma db push` or by running `database/schema.sql`).
2. Copy `.env.test.example` to `.env.test` and set `DATABASE_URL` to point to that `_test` database.
3. Run:
   ```bash
   npm run test:integration
   ```

---

## 3. End-to-End test (`npm run test:e2e`)

Configured in [`playwright.config.ts`](../playwright.config.ts). It starts or
reuses the built application (`npm start` at `http://localhost:3000`, or
`E2E_BASE_URL` if set) and automates a real Chromium browser with **Playwright**.

* **Spec — [`tests/e2e/catalog-cart.spec.ts`](../tests/e2e/catalog-cart.spec.ts):**
  1. Navigates to `/productos` and waits for the catalog cards (`.catalog-card`).
  2. Opens the first product's details modal (`Ver detalles`) and checks the title.
  3. Adds the product to the cart (`Agregar al Carrito`) and verifies the confirmation (`¡Agregado!`).
  4. Closes the modal (`Seguir Explorando`), navigates to `/carrito`, checks that the product quantity is `1`, increments it to `2` (`Aumentar cantidad`), and verifies that the `Confirmar Pedido` button is visible.

### How to run

```bash
npm run build
npm run test:e2e
```

*(To run with a visible browser: `npm run test:e2e:headed`.)*

---

## 4. Execution evidence

### Unit tests (`npm test`)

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

### Integration (`npm run test:integration`)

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

  ok 1 tests\e2e\catalog-cart.spec.ts:3:1 › navigates the catalog, opens product details, and manages the cart (6.1s)
  [WebServer] Error en GET /productos: Not Found

  1 passed (10.8s)
```
