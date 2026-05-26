import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Find a user or create a dummy one
  let user = await prisma.user.findFirst({ where: { role: 'SUPERADMIN' } })
  if (!user) {
    user = await prisma.user.findFirst()
  }

  if (!user) {
    console.log("Creating dummy user")
    user = await prisma.user.create({
      data: {
        email: "dummy@example.com",
        clerkId: "dummy_clerk_id_" + Date.now(),
        firstName: "System",
        lastName: "Admin"
      }
    })
  }

  const blog = await prisma.blog.upsert({
    where: { slug: 'does-sugar-feed-cancer' },
    update: {
        status: 'PUBLISHED',
        isFeatured: true
    },
    create: {
      title: '"Sugar Feeds Cancer" — What Science Actually Says',
      slug: 'does-sugar-feed-cancer',
      content: "This is a static blog. Edit the content in the codebase: src/app/[locale]/(site)/blogs/does-sugar-feed-cancer/page.tsx",
      status: 'PUBLISHED',
      isFeatured: true,
      featuredImage: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=800&auto=format&fit=crop',
      authorId: user.clerkId || 'dummy_author',
    }
  })
  
  console.log("Upserted blog:", blog)
}

main().catch(console.error).finally(() => prisma.$disconnect())
