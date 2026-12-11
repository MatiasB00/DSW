import Hapi from '@hapi/hapi';
import Inert from '@hapi/inert';
import path from 'path';
import { fileURLToPath } from 'url';
import { prisma } from '../lib/prisma.js';
import { RepositoryFailureError } from './repositories/repositoryErrors.js';
import { routes } from './routes.js';
import { registerJwtAuth } from './auth/jwtAuth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createServer(): Promise<Hapi.Server> {
  const server = Hapi.server({
    port: Number(process.env.PORT ?? 3000),
    host: process.env.HOST ?? '0.0.0.0',
    routes: {
      validate: { options: { abortEarly: false, convert: true } },
      files: {
        relativeTo: path.join(__dirname, '../public'),
      },
    },
  });

  await server.register(Inert);
  registerJwtAuth(server);
  server.route(routes);

  server.route({
    method: 'GET',
    path: '/{param*}',
    handler: {
      directory: {
        path: '.',
        redirectToSlash: true,
        index: true,
      },
    },
  });

  server.ext('onPreResponse', (request, h) => {
    const response = request.response;
    if (
      response &&
      'isBoom' in response &&
      response.isBoom &&
      response.output.statusCode === 404 &&
      !request.path.startsWith('/api')
    ) {
      return (h as any).file('index.html');
    }
    return h.continue;
  });

  server.events.on('request', (request, event) => {
    if (event.error) {
      const errorMessage = event.error instanceof Error
        ? event.error.message
        : String(event.error);
      console.error(
        `Error en ${request.method.toUpperCase()} ${request.path}: ${errorMessage}`,
      );
      if (event.error instanceof RepositoryFailureError) {
        console.error('Error original de la base de datos:', event.error.originalError);
      }
    }
  });

  server.ext('onPostStop', async () => prisma.$disconnect());
  return server;
}

export const initServer = createServer;
