import { config } from 'dotenv';
import { resolve } from 'node:path';

const envPath = resolve(process.cwd(), '.env.test');
const env = config({ path: envPath, override: true });

if (env.error) {
  throw new Error(
    'No se pudo cargar .env.test. Cópialo desde .env.test.example y configúralo para la base de pruebas.',
  );
}

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL debe configurarse en .env.test.');
}

let databaseName: string;
try {
  databaseName = decodeURIComponent(new URL(process.env.DATABASE_URL).pathname)
    .replace(/^\/+/, '');
} catch {
  throw new Error('DATABASE_URL en .env.test no es una URL válida.');
}

if (!databaseName.endsWith('_test')) {
  throw new Error(
    'El test de integración solo se ejecuta si la base de DATABASE_URL termina en _test.',
  );
}
