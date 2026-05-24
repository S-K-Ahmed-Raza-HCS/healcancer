import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function main() {
  const blogs = await prisma.blog.findMany({
    orderBy: [
        { isFeatured: 'desc' },
        { createdAt: 'desc' },
    ],
    select: { slug: true, isFeatured: true }
  })
  console.log(blogs)
}
main().finally(() => prisma.$disconnect())
