// In-memory user store — replace with a real DB (Prisma, MongoDB, etc.)
import { Role } from "./auth";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

// Simulated DB
const users: User[] = [];

export function findUserByEmail(email: string): User | undefined {
  return users.find((u) => u.email === email);
}

export function createUser(user: User): User {
  users.push(user);
  return user;
}
