import { PrismaClient } from "@prisma/client";
import * as argon2 from "argon2";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  const email = "coordinator.nigeria@healcancer.org";
  const rawPassword = "Regional@2026!Secure";

  const hashedPassword = await argon2.hash(rawPassword, {
    type: argon2.argon2id,
    memoryCost: 64 * 1024,
    timeCost: 3,
    parallelism: 4,
  });

  const existing = await prisma.$queryRawUnsafe<any[]>(
    `SELECT "id" FROM "User" WHERE "email" = $1`,
    email
  );

  if (existing && existing.length > 0) {
    await prisma.$executeRawUnsafe(
      `UPDATE "User" SET "password" = $1, "role" = 'FOREIGN_ADMIN'::"Role", "firstName" = 'Dr. Amara', "lastName" = 'Okafor', "mustChangePassword" = false, "updatedAt" = NOW() WHERE "email" = $2`,
      hashedPassword,
      email
    );
    console.log("Updated existing User to FOREIGN_ADMIN:", email);
  } else {
    const id = crypto.randomUUID();
    await prisma.$executeRawUnsafe(
      `INSERT INTO "User" ("id", "email", "password", "role", "firstName", "lastName", "mustChangePassword", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, 'FOREIGN_ADMIN'::"Role", 'Dr. Amara', 'Okafor', false, NOW(), NOW())`,
      id,
      email,
      hashedPassword
    );
    console.log("Created new FOREIGN_ADMIN User:", email, "ID:", id);
  }

  // Also verify India Coordinator account
  const indiaEmail = "coordinator.india@healcancer.org";
  const indiaPassword = await argon2.hash(rawPassword, {
    type: argon2.argon2id,
    memoryCost: 64 * 1024,
    timeCost: 3,
    parallelism: 4,
  });

  const existingIndia = await prisma.$queryRawUnsafe<any[]>(
    `SELECT "id" FROM "User" WHERE "email" = $1`,
    indiaEmail
  );

  if (existingIndia && existingIndia.length > 0) {
    await prisma.$executeRawUnsafe(
      `UPDATE "User" SET "password" = $1, "role" = 'FOREIGN_ADMIN'::"Role", "firstName" = 'Dr. Rajesh', "lastName" = 'Sharma', "mustChangePassword" = false, "updatedAt" = NOW() WHERE "email" = $2`,
      indiaPassword,
      indiaEmail
    );
    console.log("Updated India Coordinator:", indiaEmail);
  } else {
    const id = crypto.randomUUID();
    await prisma.$executeRawUnsafe(
      `INSERT INTO "User" ("id", "email", "password", "role", "firstName", "lastName", "mustChangePassword", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, 'FOREIGN_ADMIN'::"Role", 'Dr. Rajesh', 'Sharma', false, NOW(), NOW())`,
      id,
      indiaEmail,
      indiaPassword
    );
    console.log("Created India Coordinator:", indiaEmail, "ID:", id);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
