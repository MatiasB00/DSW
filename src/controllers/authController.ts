import { Request, ResponseToolkit } from '@hapi/hapi';
import { getAuthCredentials } from '../auth/jwtAuth.js';
import { LoginInput, UserRegistrationInput } from '../entities/authEntity.js';
import * as authService from '../services/authService.js';

export async function register(request: Request, h: ResponseToolkit) {
    const result = await authService.register(request.payload as UserRegistrationInput);
    return h.response(result).code(201);
}

export async function login(request: Request, h: ResponseToolkit) {
    const result = await authService.login(request.payload as LoginInput);
    return h.response(result).code(200);
}

export async function me(request: Request, h: ResponseToolkit) {
    const { userId, firstName, lastName, email, role } =
        getAuthCredentials(request.auth.credentials);

    return h.response({
        IDUsuario: userId,
        nombre: firstName,
        apellido: lastName,
        email,
        rol: role,
    }).code(200);
}