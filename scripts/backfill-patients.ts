import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function backfill() {
    const patients = await prisma.patient.findMany({
        where: { patientId: null },
        orderBy: { createdAt: 'asc' }
    });

    console.log(`Found ${patients.length} patients to backfill.`);

    for (const patient of patients) {
        // Count how many patients already have a patientId to determine the next one
        const countWithId = await prisma.patient.count({
            where: {
                NOT: {
                    patientId: null
                }
            }
        });
        
        const xxxx = Math.floor(countWithId / 99) + 1;
        const yy = (countWithId % 99) + 1;
        
        const paddedXXXX = xxxx.toString().padStart(4, '0');
        const paddedYY = yy.toString().padStart(2, '0');
        const patientId = `HCS-${paddedXXXX}-${paddedYY}`;

        await prisma.patient.update({
            where: { id: patient.id },
            data: { patientId }
        });
        
        console.log(`Updated patient ${patient.email} with ID ${patientId}`);
    }

    console.log("Backfill completed.");
}

backfill()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
