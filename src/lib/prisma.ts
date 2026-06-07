import { Pool, neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '@prisma/client';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;

const prismaClientSingleton = () => {
    let connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error("DATABASE_URL is not defined in environment variables");
    }

    // Fix for potential quotes in environment variable
    if (connectionString.startsWith('"') && connectionString.endsWith('"')) {
        connectionString = connectionString.slice(1, -1);
    }

    // If using a local database, connect directly without the Neon serverless adapter
    if (connectionString.includes('localhost') || !connectionString.includes('neon.tech')) {
        console.log("Initializing standard Prisma Client with:", connectionString.replace(/:[^:]*@/, ':****@'));
        return new PrismaClient({
            datasources: {
                db: { url: connectionString }
            }
        });
    }

    console.log("Initializing Neon Pool with:", connectionString.replace(/:[^:]*@/, ':****@')); // Log masked URL

    const pool = new Pool({ connectionString });
    const adapter = new PrismaNeon(pool);

    return new PrismaClient({ adapter });
};

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>;

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClientSingleton | undefined;
};

const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
