export interface UserRegistrationInput {
  nombre: string;
  apellido: string;
  email: string;
  contrasenia: string;
}

export interface LoginInput {
  email: string;
  contrasenia: string;
}