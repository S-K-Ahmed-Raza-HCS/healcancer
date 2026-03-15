# Digital Cancer Prescription Builder

The Digital Cancer Prescription Builder is a sophisticated clinical workspace that allows oncologists to create structured diagnostic prescriptions using a drag-and-drop interface.

## Key Features

### 1. Drag-and-Drop Test Library
Doctors can search and filter through a categorized library of cancer diagnostic tests, including:
- **Imaging**: CT Scans, Ultrasounds, MRIs.
- **Blood Tests**: FBC, Tumor Markers.
- **Biopsy**: Needle Biopsy, FNA.
- **Genetic Tests**: BRCA Mutation, Biomarkers.

### 2. A4 Clinical Template
A realistic digital prescription paper designed to mimic hospital letterheads, featuring:
- Organization branding and Doctor credentials.
- Automatic Patient Risk Summary from triage data.
- Structured "Rx" area for diagnostic recommendations.
- Digital signature placeholder.

### 3. Audio Instructions
integrated `AudioRecorder` component allows doctors to record up to 1 minute of voice instructions for the patient, which are stored alongside the prescription.

## Technical Implementation
### 4. Finalization & Archiving
When the doctor clicks **"Finalize Prescription"**, the system:
- Converts the current view into a formal PDF using [Puppeteer](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/components/prescription-pdf-system.md).
- Uploads the PDF and recorded audio to Cloudinary.
- Displays a success state with a PDF download link and audio player.

### Components
- `PrescriptionBuilderClient.tsx`: Main workspace orchestrator.
- `DigitalPrescriptionPaper.tsx`: The A4-styled clinical template.
- `DragDropTestBoard.tsx`: The searchable test library sidebar.
- `CancerTestCard.tsx`: Draggable data cards for individual tests.
- `AudioRecorder.tsx`: Web MediaRecorder implementation for voice capture.

### Server Action
`createPrescription` (in `src/actions/doctor/create-prescription.ts`):
- Validates clinical data using Zod.
- Links the prescription to the `RiskAssessment` and the `Doctor`.
- Supports JSON storage for diagnostic tests and medications.

## Database Model
```prisma
model Prescription {
  id               String   @id @default(cuid())
  riskAssessmentId String
  riskAssessment   RiskAssessment @relation(fields: [riskAssessmentId], references: [id])
  doctorId         String
  doctor           User     @relation(fields: [doctorId], references: [id])
  tests            Json     // Array of { name, category, description }
  medications      Json?    // Optional: Array of { name, dosage, frequency, duration }
  notes            String
  audioUrl         String?
  createdAt        DateTime @default(now())
}
```
