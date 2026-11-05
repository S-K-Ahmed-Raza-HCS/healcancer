import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const cols = await prisma.$queryRawUnsafe<any[]>(
    `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'User' ORDER BY ordinal_position`
  );
  console.log("User table columns:", cols);
}

main().finally(() => prisma.$disconnect());

