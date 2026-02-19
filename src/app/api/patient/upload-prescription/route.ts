import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { extractTextFromImage } from '@/lib/ocr';
import { auth } from '@/auth';

export async function POST(req: Request) {
    try {
        const session = await auth();
        // For development/demo purposes, we might need a fallback if no session
        // But strictly, we should require authentication to link to a Patient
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
            prescriptionImageUrl
        } = body;

        if (!patientName || !age || !gender || !prescriptionImageUrl) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Find the Patient record
        const patient = await prisma.patient.findUnique({
            where: { email: userEmail }
        });

        if (!patient) {
            return NextResponse.json({ error: 'Patient account not found' }, { status: 404 });
        }

        // 1. Extract text using OCR
        console.log(`[Prescription Upload] Extracting text from: ${prescriptionImageUrl}`);
        let ocrText = '';
        try {
            ocrText = await extractTextFromImage(prescriptionImageUrl);
        } catch (error) {
            console.error('[Prescription Upload] OCR failed:', error);
            // Proceed even if OCR fails, as per typical resilience
        }

        // 2. Save/Update PatientHistory
        // We use upsert to create if not exists, or update if exists
        const historyData = {
            patientName,
            age: parseInt(age),
            gender,
            weight: weight ? parseFloat(weight) : null,
            knownDiseases,
            additionalNotes,
            prescriptionImageUrl,
            ocrRawExtractedText: ocrText,
            submissionType: 'prescription_upload' as const, // Force enum type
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
        console.error('[Prescription Upload] Error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
