import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function main() {
  const blogs = await prisma.blog.findMany({ select: { slug: true, isFeatured: true, createdAt: true, updatedAt: true } })
  console.log(blogs)
}
main().finally(() => prisma.$disconnect())
