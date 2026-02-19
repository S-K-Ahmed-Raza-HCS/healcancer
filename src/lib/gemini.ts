
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
}

const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
    apiVersion: "v1beta",
});


interface AnalysisResult {
    drugExtracts: string[];
    diagnosticProcedures: string[];
    surgicalRadiation: string[];
}

export async function analyzeMedicalDocuments(fileUrls: string[]): Promise<AnalysisResult> {
    try {
        const modelName = "gemini-2.0-flash";
        console.log("DEBUG [analyzeMedicalDocuments]: Using model:", modelName);

        // Fetch images/files content
        const imageParts: any[] = await Promise.all(
            fileUrls.map(async (url) => {
                console.log("DEBUG [analyzeMedicalDocuments]: Fetching URL:", url);
                try {
                    const response = await fetch(url);
                    if (!response.ok) {
                        console.error(`DEBUG [analyzeMedicalDocuments]: Failed to fetch ${url}: ${response.status} ${response.statusText}`);
                        throw new Error(`Failed to fetch image: ${response.statusText}`);
                    }
                    const arrayBuffer = await response.arrayBuffer();
                    const buffer = Buffer.from(arrayBuffer);
                    const base64Data = buffer.toString("base64");
                    console.log(`DEBUG [analyzeMedicalDocuments]: Fetched ${url}, size: ${buffer.length} bytes`);

                    // Simple mime type detection or defaulting
                    let mimeType = "image/jpeg";
                    if (url.endsWith(".png")) mimeType = "image/png";
                    if (url.endsWith(".pdf")) mimeType = "application/pdf";

                    return {
                        inlineData: {
                            data: base64Data,
                            mimeType,
                        }
                    };
                } catch (fetchError) {
                    console.error("DEBUG [analyzeMedicalDocuments]: Error fetching image:", fetchError);
                    throw fetchError;
                }
            })
        );

        const prompt = `
      Analyze the provided medical documents (prescriptions, reports, etc.).
      Extract and categorize the findings into these three specific categories:
      
      1. All Drug extract/ Chemo drugs (List all medication names found)
      2. Diagnostic procedures (List tests, scans, or diagnostic procedures mentioned)
      3. Radiation/surgical (List any radiation therapies or surgical procedures mentioned)
      
      Return the result ONLY as a VALID JSON object with the following structure:
      {
        "drugExtracts": ["drug1", "drug2"],
        "diagnosticProcedures": ["biopsy", "CT scan"],
        "surgicalRadiation": ["mastectomy", "radiation therapy"]
      }
      
      If a category has no findings, return an empty array for it. Do not include markdown code blocks or explanations, just the raw JSON string.
    `;

        console.log("DEBUG [analyzeMedicalDocuments]: Sending request to Gemini...");

        const response = await genAI.models.generateContent({
            model: modelName,
            contents: [
                {
                    role: "user",
                    parts: [
                        { text: prompt },
                        ...imageParts
                    ]
                }
            ]
        });

        const text = response.text || "";
        console.log("DEBUG [analyzeMedicalDocuments]: Raw Gemini response:", text);

        // Clean up markdown code blocks if Gemini includes them
        const cleanedText = text?.replace(/```json/g, "").replace(/```/g, "").trim() || "{}";

        return JSON.parse(cleanedText) as AnalysisResult;

    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        return {
            drugExtracts: [],
            diagnosticProcedures: [],
            surgicalRadiation: [],
        };
    }
}
