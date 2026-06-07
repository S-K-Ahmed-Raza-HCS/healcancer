import { randomInt } from "crypto";

/**
 * Generates a new patientId in the format HCS-XXXXXXXX
 * XXXXXXXX: 8-digit random secure number (10000000 to 99999999)
 */
export async function generatePatientId(): Promise<string> {
    const number = randomInt(10000000, 100000000);
    return `HCS-${number}`;
}
