import Boom from '@hapi/boom';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../auth/jwtsecret.js';
import { LoginInput, UserRegistrationInput } from '../entities/authEntity.js';
import * as userRepository from '../repositories/userRepository.js';
import { RepositoryConstraintError } from '../repositories/repositoryErrors.js';

function createToken(user: { IDUsuario: number; email: string }) {
    return jwt.sign(
        { IDUsuario: user.IDUsuario, email: user.email },
        getJwtSecret(),
        { expiresIn: '8h', algorithm: 'HS256' },
    );
}

export async function register(payload: UserRegistrationInput) {
    const existingUser = await userRepository.findByEmail(payload.email);
    if (existingUser) {
        throw Boom.conflict('El email ya está registrado');
    }

    const passwordHash = await bcrypt.hash(payload.contrasenia, 10);
    let userId: number;
    try {
        userId = await userRepository.create({
            nombre: payload.nombre,
            apellido: payload.apellido,
            email: payload.email,
            contraseniaHash: passwordHash,
        });
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'unique') {
            throw Boom.conflict('El email ya está registrado');
        }
        throw error;
    }

    const newUser = await userRepository.findOne(userId);
    if (!newUser) {
        throw Boom.internal('No se pudo recuperar el usuario creado.');
    }

    const token = createToken(newUser);
    return {
        mensaje: 'Usuario registrado exitosamente',
        token,
        usuario: newUser,
    };
}

export async function login(payload: LoginInput) {
    const user = await userRepository.findByEmail(payload.email);
    if (!user) {
        throw Boom.unauthorized('Credenciales inválidas');
    }

    const isValid = await bcrypt.compare(payload.contrasenia, user.contrasenia);
    if (!isValid) {
        throw Boom.unauthorized('Credenciales inválidas');
    }

    const token = createToken(user);
    return {
        mensaje: 'Inicio de sesion exitoso',
        token,
        usuario: {
            IDUsuario: user.IDUsuario,
            nombre: user.nombre,
            apellido: user.apellido,
            email: user.email,
            rol: user.rol,
        },
    };
}