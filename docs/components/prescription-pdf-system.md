# Prescription PDF System

This system automates the creation, archival, and distribution of oncology prescriptions by converting digital builder data into formal PDF documents.

## Workflow Overview

1. **Generation**: When a doctor clicks "Finalize", the `generatePrescription` server action captures the current state of the [Prescription Builder](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/components/digital-prescription-builder.md).
2. **PDF Conversion**: The system uses **Puppeteer** server-side to render a clinical HTML template into an A4 PDF buffer.
3. **Storage**: Both the generated PDF and the recorded audio message are uploaded to Cloudinary.
4. **Archiving**: Metadata (URLs and clinical findings) are stored in the `PrescriptionRecord` database table.

## Components

### PDF Generator Helper
- **Location**: `src/lib/pdf-generator.ts`
- **Logic**: Uses `getPrescriptionHTML` to build the document structure and `generatePrescriptionPDFBuffer` to perform the conversion.
- **Styling**: Tailored with inline CSS to ensure consistent PDF rendering.

### Cloudinary Storage
- **Location**: `src/lib/cloudinary.ts`
- **Folders**:
    - `prescriptions/pdf`: Stores clinical document archives.
    - `prescriptions/audio`: Stores doctor voice instructions (WebM).

## Database Architecture

The `PrescriptionRecord` model stores the final clinical output:

```prisma
model PrescriptionRecord {
  id               String   @id @default(cuid())
  riskAssessmentId String
  pdfUrl           String
  audioUrl         String
  tests            Json
  notes            String?
  createdAt        DateTime @default(now())
}
```

## Security

- **Role Gate**: Only accounts with the `DOCTOR` role can initiate PDF generation.
- **Server-Side Generation**: PDF logic is completely encapsulated in server actions to prevent clients from tampering with medical records.
