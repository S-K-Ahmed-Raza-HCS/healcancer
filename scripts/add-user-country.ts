import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("Adding country column to User table...");
  await prisma.$executeRawUnsafe(
    `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "country" TEXT;`
  );
  console.log("Column 'country' ensured on 'User' table.");

  // Update existing coordinators
  await prisma.$executeRawUnsafe(
    `UPDATE "User" SET "country" = 'Nigeria' WHERE "email" = 'coordinator.nigeria@healcancer.org';`
  );
  console.log("Assigned 'Nigeria' to coordinator.nigeria@healcancer.org");

  await prisma.$executeRawUnsafe(
    `UPDATE "User" SET "country" = 'India' WHERE "email" = 'coordinator.india@healcancer.org';`
  );
  console.log("Assigned 'India' to coordinator.india@healcancer.org");

  const users = await prisma.$queryRawUnsafe<any[]>(
    `SELECT "id", "email", "role", "country", "firstName", "lastName" FROM "User" WHERE "role" = 'FOREIGN_ADMIN'::"Role"`
  );
  console.log("Regional Coordinators with countries:", users);
}

main().finally(() => prisma.$disconnect());

