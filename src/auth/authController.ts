import { Request, ResponseToolkit } from "@hapi/hapi";
import Boom from '@hapi/boom';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as authModel from "./authModel.js";
import { getJwtSecret } from './jwtsecret.js';
import { getAuthCredentials } from './jwtAuth.js';

function createToken(user: {
    IDUsuario: number;
    email: string;
}) {
    return jwt.sign(
        { IDUsuario: user.IDUsuario, email: user.email },
        getJwtSecret(),
        { expiresIn: '8h', algorithm: 'HS256' },
    );
}

export async function register(request: Request, h: ResponseToolkit) {
    const payload = request.payload as authModel.UserRegistrationInput;

    const existingUser = await authModel.findByEmail(payload.email);
    if (existingUser) {
        throw Boom.conflict('El email ya está registrado');
    };

    const newUser = await authModel.create(payload);

    const token = createToken(newUser);

    return h.response({
        mensaje: 'Usuario registrado exitosamente',
        token,
        usuario: newUser
    }).code(201);
}


export async function login(request: Request, h: ResponseToolkit) {
    const { email, contrasenia } = request.payload as {
        email: string,
        contrasenia: string
    }

    const user = await authModel.findByEmail(email);
    if (!user) {
        throw Boom.unauthorized('Credenciales inválidas');
    }

    const isValid = await bcrypt.compare(contrasenia, user.contrasenia);
    if (!isValid) {
        throw Boom.unauthorized('Credenciales inválidas');
    }

    const token = createToken(user);

    return h.response({
        mensaje: 'Inicio de sesion exitoso',
        token,
        usuario: {
            IDUsuario: user.IDUsuario,
            nombre: user.nombre,
            apellido: user.apellido,
            email: user.email,
            rol: user.rol
        }
    }).code(200);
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