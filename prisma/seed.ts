import { PrismaClient } from '../generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@test.com',
      password: passwordHash,
      role: 'ADMIN',
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user1@test.com' },
    update: {},
    create: {
      name: 'Estudiante',
      email: 'user1@test.com',
      password: passwordHash,
      role: 'USER',
    },
  });

  const space1 = await prisma.space.create({
    data: {
      name: 'Sala Ada Lovelace',
      location: 'Piso 2',
      capacity: 6,
      type: 'SALA',
    },
  });

  const space2 = await prisma.space.create({
    data: {
      name: 'Escritorio 3B',
      location: 'Piso 1',
      capacity: 1,
      type: 'ESCRITORIO',
    },
  });

  console.log({ admin: admin.email, user: user.email, space1: space1.name, space2: space2.name });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });