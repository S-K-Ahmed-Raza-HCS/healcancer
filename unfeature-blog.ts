import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function main() {
  await prisma.blog.update({
    where: { slug: 'does-sugar-feed-cancer' },
    data: { 
        isFeatured: false,
        createdAt: new Date('2026-05-01T00:00:00Z')
    }
  })
  console.log("Updated Sugar blog to not be featured and older createdAt date.")
}
main().finally(() => prisma.$disconnect())
