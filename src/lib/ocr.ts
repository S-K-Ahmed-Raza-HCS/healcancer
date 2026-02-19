import vision from '@google-cloud/vision';

// Instantiate a client.
// The client will use GOOGLE_APPLICATION_CREDENTIALS environment variable
// OR explicit credentials from environment variables for Vercel/Production
interface GoogleCredentials {
    client_email?: string;
    private_key?: string;
    project_id?: string;
}

const getClientOptions = () => {
    if (process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
        return {
            credentials: {
                client_email: process.env.GOOGLE_CLIENT_EMAIL,
                private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                project_id: process.env.GOOGLE_PROJECT_ID,
            },
        };
    }
    return {}; // Fallback to auto-discovery (GOOGLE_APPLICATION_CREDENTIALS file)
};

const client = new vision.ImageAnnotatorClient(getClientOptions());

/**
 * Extracts text from an image URL using Google Cloud Vision API.
 * @param imageUrl - The public URL of the image.
 * @returns The extracted text.
 */
export async function extractTextFromImage(imageUrl: string): Promise<string> {
    try {
        console.log(`[OCR Service] Fetching image from: ${imageUrl}`);

        const response = await fetch(imageUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch image from URL: ${response.statusText}`);
        }

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Send the buffer to Google Cloud Vision
        const [result] = await client.textDetection(buffer);
        const detections = result.textAnnotations;

        if (!detections || detections.length === 0) {
            console.log('[OCR Service] No text detected.');
            return '';
        }

        // The first annotation is the entire text detected in the image.
        const text = detections[0].description || '';
        console.log(`[OCR Service] Extracted ${text.length} characters.`);
        return text;

    } catch (error) {
        console.error('[OCR Service] Error:', error);
        throw error;
    }
}
