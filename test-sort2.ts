import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  for (let i = 0; i < 3; i++) {
    try {
      const blogs = await prisma.blog.findMany({
        orderBy: [
            { isFeatured: 'desc' },
            { updatedAt: 'desc' },
        ],
        select: { slug: true, isFeatured: true, updatedAt: true, title: true }
      })
      console.log("SUCCESS")
      console.log(JSON.stringify(blogs, null, 2))
      break;
    } catch (e) {
      console.error("Attempt", i+1, "failed")
      await new Promise(res => setTimeout(res, 2000))
    }
  }
}
main().finally(() => prisma.$disconnect())
