import { conflict } from '@hapi/boom';
import bcrypt from 'bcryptjs';
import { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import * as userModel from '../models/userModel.js';

export interface UserRegistrationInput {
  nombre: string;
  apellido: string;
  email: string;
  contrasenia: string;
}

function isPrismaError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

export async function findByEmail(email: string) {
  return prisma.usuario.findUnique({
    where: { email },
    select: {
      IDUsuario: true,
      nombre: true,
      apellido: true,
      email: true,
      contrasenia: true,
      rol: true,
    },
  });
}

export async function findById(id: number) {
  return prisma.usuario.findUnique({
    where: { IDUsuario: id },
    select: {
      IDUsuario: true,
      nombre: true,
      apellido: true,
      email: true,
      rol: true,
    },
  });
}

export async function create(registrationData: UserRegistrationInput) {
  const passwordHash = await bcrypt.hash(registrationData.contrasenia, 10);

  try {
    const userId = await userModel.create({
      nombre: registrationData.nombre,
      apellido: registrationData.apellido,
      email: registrationData.email,
      contraseniaHash: passwordHash,
    });

    return prisma.usuario.findUniqueOrThrow({
      where: { IDUsuario: userId },
      select: {
        IDUsuario: true,
        nombre: true,
        apellido: true,
        email: true,
        rol: true,
      },
    });
  } catch (error) {
    if (isPrismaError(error) && error.code === 'P2002') {
      throw conflict('El email ya está registrado.');
    }
    throw error;
  }
}
