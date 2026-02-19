import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export async function POST(req: Request) {
    try {
        const session = await auth();
        const userEmail = session?.user?.email;

        if (!userEmail) {
            return NextResponse.json({ error: 'Unauthorized: Please sign in' }, { status: 401 });
        }

        const body = await req.json();
        const {
            patientName,
            age,
            gender,
            weight,
            knownDiseases,
            additionalNotes
        } = body;

        // Basic validation
        if (!patientName || !age || !gender) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const patient = await prisma.patient.findUnique({
            where: { email: userEmail }
        });

        if (!patient) {
            return NextResponse.json({ error: 'Patient account not found' }, { status: 404 });
        }

        const historyData = {
            patientName,
            age: parseInt(age),
            gender,
            weight: weight ? parseFloat(weight) : null,
            knownDiseases,
            additionalNotes,
            consultationRequested: true,
            submissionType: 'consultation' as const,
            status: 'pending' as const
        };

        const history = await prisma.patientHistory.upsert({
            where: {
                patientId: patient.id
            },
            update: historyData,
            create: {
                ...historyData,
                patientId: patient.id
            }
        });

        return NextResponse.json({ success: true, historyId: history.id });

    } catch (error: any) {
        console.error('[Contact Team] Error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
