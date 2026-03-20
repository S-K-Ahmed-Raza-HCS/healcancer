import prisma from "./prisma";

/**
 * Generates a new patientId in the format HCS-XXXX-YY
 * XXXX: 4-digit counter (starts from 0001)
 * YY: 2-digit counter (01-99)
 * XXXX increments whenever YY reaches 99.
 */
export async function generatePatientId(): Promise<string> {
    const count = await prisma.patient.count();
    
    const xxxx = Math.floor(count / 99) + 1;
    const yy = (count % 99) + 1;
    
    const paddedXXXX = xxxx.toString().padStart(4, '0');
    const paddedYY = yy.toString().padStart(2, '0');
    
    return `HCS-${paddedXXXX}-${paddedYY}`;
}
