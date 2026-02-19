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
            additionalNotes,
            isAlreadyDiagnosed,
            cancerStage
        } = body;

        // Basic validation
        if (!patientName || !age || !gender || isAlreadyDiagnosed === undefined) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Validate cancer stage if diagnosed
        if (isAlreadyDiagnosed && !cancerStage) {
            return NextResponse.json({ error: 'Cancer stage is required when diagnosed' }, { status: 400 });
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
            isAlreadyDiagnosed,
            cancerStage: isAlreadyDiagnosed ? cancerStage : null,
            submissionType: 'diagnosed' as const,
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
        console.error('[Already Diagnosed] Error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
