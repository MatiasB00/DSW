import Hapi from '@hapi/hapi';
import { prisma } from '../lib/prisma.js';
import { routes } from './routes.js';
import { registerJwtAuth } from './auth/jwtAuth.js';

export async function createServer(): Promise<Hapi.Server> {
  const server = Hapi.server({
    port: Number(process.env.PORT ?? 3000),
    host: process.env.HOST ?? '0.0.0.0',
    routes: {
      validate: { options: { abortEarly: false, convert: true } },
    },
  });
  registerJwtAuth(server);
  server.route(routes);
  server.events.on('request', (request, event) => {
    if (event.error) {
      console.error(
        `Error en ${request.method.toUpperCase()} ${request.path}: ${
          event.error instanceof Error ? event.error.message : String(event.error)
        }`,
      );
    }
  });
  server.ext('onPostStop', async () => prisma.$disconnect());
  return server;
}
