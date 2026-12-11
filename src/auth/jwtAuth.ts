import Boom from '@hapi/boom';
import Hapi from '@hapi/hapi';
import jwt, { JwtPayload } from 'jsonwebtoken';
import * as userRepository from '../repositories/userRepository.js';
import { getJwtSecret } from './jwtsecret.js';

export interface AuthCredentials {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: 'cliente' | 'admin';
  scope: string[];
}

export function getAuthCredentials(value: unknown): AuthCredentials {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('userId' in value) ||
    !('firstName' in value) ||
    !('lastName' in value) ||
    !('email' in value) ||
    !('role' in value) ||
    !('scope' in value)
  ) {
    throw Boom.unauthorized('No se pudo identificar al usuario autenticado.');
  }

  const { userId, firstName, lastName, email, role, scope } = value;
  if (
    typeof userId !== 'number' ||
    typeof firstName !== 'string' ||
    typeof lastName !== 'string' ||
    typeof email !== 'string' ||
    (role !== 'cliente' && role !== 'admin') ||
    !Array.isArray(scope) ||
    !scope.every((entry) => typeof entry === 'string')
  ) {
    throw Boom.unauthorized('Las credenciales del usuario no son válidas.');
  }

  return { userId, firstName, lastName, email, role, scope };
}

export function registerJwtAuth(server: Hapi.Server): void {
  const secret = getJwtSecret();

  server.auth.scheme('jwt', () => ({
    authenticate: async (request, h) => {
      const authorization = request.headers.authorization;
      const match = typeof authorization === 'string'
        ? /^Bearer\s+(.+)$/i.exec(authorization)
        : null;

      const token = match?.[1];
      if (!token) {
        throw Boom.unauthorized('Se requiere un token Bearer.');
      }

      let payload: string | JwtPayload;
      try {
        payload = jwt.verify(token, secret, {
          algorithms: ['HS256'],
        });
      } catch {
        throw Boom.unauthorized('El token no es válido o venció.');
      }

      if (
        typeof payload === 'string' ||
        typeof payload.IDUsuario !== 'number' ||
        !Number.isInteger(payload.IDUsuario)
      ) {
        throw Boom.unauthorized('El token no contiene un usuario válido.');
      }

      const user = await userRepository.findOne(payload.IDUsuario);
      if (!user) {
        throw Boom.unauthorized('La cuenta asociada al token ya no existe.');
      }
      if (user.rol !== 'cliente' && user.rol !== 'admin') {
        throw Boom.forbidden('La cuenta tiene un rol no válido.');
      }

      const credentials: AuthCredentials = {
        userId: user.IDUsuario,
        firstName: user.nombre,
        lastName: user.apellido,
        email: user.email,
        role: user.rol,
        scope: [user.rol],
      };

      return h.authenticated({ credentials });
    },
  }));

  server.auth.strategy('jwt', 'jwt');
}