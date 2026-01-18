
const { Pool, neonConfig } = require('@neondatabase/serverless');
const { PrismaNeon } = require('@prisma/adapter-neon');
const { PrismaClient } = require('@prisma/client');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

async function main() {
    const connectionString = process.env.DATABASE_URL;
    console.log("Using Connection String:", connectionString);

    if (!connectionString) {
        throw new Error("DATABASE_URL is not defined");
    }

    try {
        const pool = new Pool({ connectionString });
        const adapter = new PrismaNeon(pool);
        const prisma = new PrismaClient({ adapter });

        console.log("Connecting...");
        await prisma.$connect();
        console.log("Connected.");
        
        console.log("Running query...");
        const result = await prisma.user.count(); // Simple query
        console.log("Count:", result);

        await prisma.$disconnect();
    } catch (e) {
        console.error("Error:", e);
    }
}

main();
