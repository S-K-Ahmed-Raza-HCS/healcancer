import { NextRequest, NextResponse } from "next/server";
import { computeRiskWomen } from "@/lib/risk/womenScoring";
import { riskConfig } from "@/lib/risk/riskConfig";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, age, phone, answers } = body;

        if (!name || !age || !phone || !answers) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        const { score, bucket, reasons, triggerQuestionIds } = computeRiskWomen({ age, answers });
        const recommendedAction = riskConfig.recommendedActions[bucket];

        // Save to database
        await prisma.riskAssessment.create({
            data: {
                name,
                age,
                phone,
                gender: "WOMEN",
                answers,
                bucket,
                score,
                reasons,
                triggerQuestionIds,
                recommendedAction,
            },
        });

        return NextResponse.json({
            bucket,
            score,
            reasons,
            triggerQuestionIds,
            recommendedAction,
        });
    } catch (error) {
        console.error("Risk assessment error (Women):", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
