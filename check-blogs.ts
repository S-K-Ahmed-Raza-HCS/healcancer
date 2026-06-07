import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function main() {
  const reviewers = await prisma.reviewer.findMany()
  console.log(reviewers)
}
main().finally(() => prisma.$disconnect())
