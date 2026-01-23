
import { auth } from "@/auth";
import { analyzeMedicalDocuments } from "@/lib/gemini";
import { NextResponse } from "next/server";
import { z } from "zod";

const analyzeSchema = z.object({
    url: z.string().url(),
});

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const result = analyzeSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: "Invalid URL", details: result.error.format() },
                { status: 400 }
            );
        }

        const { url } = result.data;

        console.log("DEBUG [analyze route]: Received URL:", url);

        // Call Gemini analysis
        const analysisResult = await analyzeMedicalDocuments([url]);

        console.log("DEBUG [analyze route]: Result:", JSON.stringify(analysisResult, null, 2));

        return NextResponse.json(analysisResult);
    } catch (error) {
        console.error("Analysis Error:", error);
        return NextResponse.json(
            { error: "Failed to analyze document" },
            { status: 500 }
        );
    }
}
