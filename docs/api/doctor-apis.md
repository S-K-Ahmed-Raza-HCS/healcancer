# Doctor Clinical APIs

These endpoints and server actions support the clinical decision-making and prescription workflow.

## 1. Digital Prescription Finalization
Generates a PDF, uploads it to Cloudinary along with any audio, and saves a database record.

- **Action**: `generatePrescription`
- **Location**: `src/actions/doctor/generate-prescription.ts`
- **Auth Required**: `DOCTOR`
- **Validation**: Zod schema for tests, notes, and audio base64.

### Workflow
1. Renders HTML template using Puppeteer.
2. Generates PDF buffer.
3. Uploads PDF to `prescriptions/pdf`.
4. Uploads Audio to `prescriptions/audio`.
5. Creates a `PrescriptionRecord`.

## 2. API Endpoint: Clinical Prescription Finalize
REST endpoint for multi-part clinical finalization.

- **Endpoint**: `/api/doctor/prescription`
- **Method**: `POST`
- **Auth**: NextAuth JWT Verification.

### Payload (FormData)
- `riskAssessmentId`: string
- `tests`: JSON string
- `notes`: string
- `audioFile`: binary (webm)

### Response
```json
{
  "success": true,
  "pdfUrl": "https://...",
  "audioUrl": "https://...",
  "recordId": "cuid"
}
```
