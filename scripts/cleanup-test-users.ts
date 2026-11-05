import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const result = await prisma.$executeRawUnsafe(
    `DELETE FROM "User" WHERE "email" LIKE 'coordinator.test.%' OR "email" LIKE 'coord.ng.%'`
  );
  console.log("Cleaned test user rows:", result);
}

main().finally(() => prisma.$disconnect());

