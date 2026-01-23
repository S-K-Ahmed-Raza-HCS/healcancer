
import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

interface AnalysisResult {
    drugExtracts: string[];
    diagnosticProcedures: string[];
    surgicalRadiation: string[];
}

export async function analyzeMedicalDocuments(fileUrls: string[]): Promise<AnalysisResult> {
    try {
        const modelName = "gemini-1.5-flash-001";
        console.log("DEBUG [analyzeMedicalDocuments]: Using model:", modelName);
        const model = genAI.getGenerativeModel({ model: modelName });

        // Fetch images/files content
        // Note: Gemini 1.5 Flash supports image inputs directly if we pass the bytes or proper parts
        // For simplicity, if these are images, we might need to fetch them.
        // However, specifically for cloudinary URLs, fetching server-side and passing base64 is safer.

        // For this specific iteration, assuming the URLs point to images (jpg, png, etc.)
        // We will attempt to fetch the image data.

        const imageParts = await Promise.all(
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
                        },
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
        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        const text = response.text();
        console.log("DEBUG [analyzeMedicalDocuments]: Raw Gemini response:", text);

        // Clean up markdown code blocks if Gemini includes them
        const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();

        return JSON.parse(cleanedText) as AnalysisResult;

    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        // Return empty structure on failure to avoid breaking the flow completely, or throw?
        // Let's return empty to be safe but log error
        return {
            drugExtracts: [],
            diagnosticProcedures: [],
            surgicalRadiation: [],
        };
    }
}
