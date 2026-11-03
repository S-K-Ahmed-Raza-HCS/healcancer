import prisma from '../src/lib/prisma';

async function main() {
    console.log("Cleaning Go project staging database blogs, comments, authors, and reviewers...");
    
    const comments = await prisma.comment.deleteMany({});
    console.log(`Deleted ${comments.count} comments.`);

    const blogs = await prisma.blog.deleteMany({});
    console.log(`Deleted ${blogs.count} blogs.`);

    const authors = await prisma.author.deleteMany({});
    console.log(`Deleted ${authors.count} authors.`);

    const reviewers = await prisma.reviewer.deleteMany({});
    console.log(`Deleted ${reviewers.count} reviewers.`);

    console.log("Go staging database successfully cleaned and is now empty!");
}

main()
    .catch((e) => {
        console.error("Failed to clean database:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

