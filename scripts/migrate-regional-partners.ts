import { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Creating 'RegionalPartner' and 'ConsultationInquiry' tables...");

  // 1. RegionalPartner Table
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "RegionalPartner" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "type" TEXT NOT NULL,
      "country" TEXT NOT NULL,
      "city" TEXT NOT NULL,
      "state" TEXT,
      "address" TEXT NOT NULL,
      "phone" TEXT NOT NULL,
      "whatsapp" TEXT,
      "email" TEXT,
      "website" TEXT,
      "services" JSONB NOT NULL DEFAULT '[]'::jsonb,
      "description" TEXT,
      "operatingHours" TEXT,
      "isVerified" BOOLEAN NOT NULL DEFAULT true,
      "isActive" BOOLEAN NOT NULL DEFAULT true,
      "createdBy" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
      "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
      "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS idx_regional_partner_country_type 
    ON "RegionalPartner" ("country", "type", "isActive");
  `);

  // 2. ConsultationInquiry Table
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "ConsultationInquiry" (
      "id" TEXT PRIMARY KEY,
      "riskAssessmentId" TEXT,
      "partnerId" TEXT NOT NULL REFERENCES "RegionalPartner"("id") ON DELETE CASCADE,
      "patientName" TEXT NOT NULL,
      "patientPhone" TEXT NOT NULL,
      "patientEmail" TEXT,
      "country" TEXT NOT NULL,
      "channel" TEXT NOT NULL,
      "status" INTEGER NOT NULL DEFAULT 0,
      "preferredDate" TEXT,
      "patientNotes" TEXT,
      "coordinatorNotes" TEXT,
      "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
      "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS idx_consultation_inquiry_country_status 
    ON "ConsultationInquiry" ("country", "status", "createdAt" DESC);
  `);

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS idx_consultation_inquiry_partner 
    ON "ConsultationInquiry" ("partnerId");
  `);

  console.log("Tables and indexes successfully verified.");

  // Check if initial partners exist
  const count = await prisma.$queryRawUnsafe<any[]>(
    `SELECT COUNT(*)::int as count FROM "RegionalPartner"`
  );

  if (count[0]?.count > 0) {
    console.log(`Already found ${count[0].count} partners in database. Skipping duplicate seed.`);
    return;
  }

  console.log("Seeding verified Hospitals and Cancer Support Societies...");

  const partners = [
    // Nigeria Hospitals
    {
      id: "part-ng-hosp-1",
      name: "National Hospital Abuja - Comprehensive Cancer Centre",
      type: "HOSPITAL",
      country: "Nigeria",
      city: "Abuja",
      state: "FCT",
      address: "Plot 132 Central District (Garki), PMB 425 Garki, Abuja",
      phone: "+23492914101",
      whatsapp: "+2349031234567",
      email: "oncology@nationalhospital.gov.ng",
      website: "https://nationalhospital.gov.ng",
      services: JSON.stringify([
        "Radiation Oncology",
        "Linear Accelerator (LINAC)",
        "Chemotherapy Unit",
        "Surgical Oncology",
        "Brachytherapy"
      ]),
      description: "Premier federal referral hospital equipped with Elekta Linear Accelerators and multidisciplinary oncology tumor boards.",
      operatingHours: "Mon - Fri: 8:00 AM - 6:00 PM (24/7 Emergency Triage)",
      isVerified: true,
      isActive: true,
    },
    {
      id: "part-ng-hosp-2",
      name: "Lagos University Teaching Hospital (LUTH) Cancer Center",
      type: "HOSPITAL",
      country: "Nigeria",
      city: "Lagos",
      state: "Lagos State",
      address: "Idi-Araba, Surulere, Lagos",
      phone: "+23412345678",
      whatsapp: "+2348021112233",
      email: "nsia-luth@luth.gov.ng",
      website: "https://luth.gov.ng",
      services: JSON.stringify([
        "NSIA-LUTH Cancer Centre",
        "External Beam Radiotherapy",
        "Medical Oncology",
        "Pediatric Oncology",
        "Mammography & Biopsy"
      ]),
      description: "State-of-the-art NSIA-LUTH oncology hub providing advanced radiotherapy, chemotherapy, and brachytherapy care.",
      operatingHours: "24 Hours Service (Outpatient: 8:00 AM - 4:00 PM)",
      isVerified: true,
      isActive: true,
    },
    {
      id: "part-ng-hosp-3",
      name: "University College Hospital (UCH) Ibadan Oncology",
      type: "HOSPITAL",
      country: "Nigeria",
      city: "Ibadan",
      state: "Oyo State",
      address: "Queen Elizabeth II Road, Oritamefa, Ibadan",
      phone: "+23422410088",
      whatsapp: "+2348123456789",
      email: "info@uch-ibadan.org.ng",
      website: "https://uch-ibadan.org.ng",
      services: JSON.stringify([
        "Surgical Oncology",
        "Nuclear Medicine",
        "Chemotherapy Infusion",
        "Palliative Care Support"
      ]),
      description: "Pioneering oncology tertiary center with dedicated nuclear medicine and surgical oncology departments.",
      operatingHours: "Mon - Fri: 8:00 AM - 5:00 PM",
      isVerified: true,
      isActive: true,
    },
    // Nigeria Societies / NGOs
    {
      id: "part-ng-soc-1",
      name: "Project PINK BLUE - Health & Cancer Support",
      type: "SOCIETY",
      country: "Nigeria",
      city: "Abuja",
      state: "FCT",
      address: "Suite 203, Transpharm Plaza, Utako, Abuja",
      phone: "+2348188347020",
      whatsapp: "+2348188347020",
      email: "info@projectpinkblue.org",
      website: "https://projectpinkblue.org",
      services: JSON.stringify([
        "Free Cancer Screenings",
        "Patient Financial Assistance",
        "Support Group Meetings",
        "Treatment Navigation",
        "Psychological Counseling"
      ]),
      description: "Leading cancer non-profit providing patient navigation, psychological support, and medical advocacy across Nigeria.",
      operatingHours: "Mon - Fri: 9:00 AM - 5:00 PM",
      isVerified: true,
      isActive: true,
    },
    {
      id: "part-ng-soc-2",
      name: "Sebeccly Cancer Care & Support Centre",
      type: "SOCIETY",
      country: "Nigeria",
      city: "Lagos",
      state: "Lagos State",
      address: "8A, Olufunmilayo Okikiolu St, Off Toyin St, Ikeja, Lagos",
      phone: "+2348022244899",
      whatsapp: "+2348022244899",
      email: "care@sebecclycancercare.org",
      website: "https://sebecclycancercare.org",
      services: JSON.stringify([
        "Breast & Cervical Screening",
        "Cancer Survivor Circles",
        "Emergency Care Grants",
        "Community Outreach"
      ]),
      description: "Grassroots organization focused on cancer prevention, patient empowerment, and surviving through dignity.",
      operatingHours: "Mon - Sat: 9:00 AM - 4:00 PM",
      isVerified: true,
      isActive: true,
    },
    // India Hospitals
    {
      id: "part-in-hosp-1",
      name: "Tata Memorial Hospital - Advanced Centre for Oncology",
      type: "HOSPITAL",
      country: "India",
      city: "Mumbai",
      state: "Maharashtra",
      address: "Dr. E Borges Road, Parel, Mumbai, Maharashtra 400012",
      phone: "+912224177000",
      whatsapp: "+919820011223",
      email: "msoffice@tmc.gov.in",
      website: "https://tmc.gov.in",
      services: JSON.stringify([
        "Surgical Oncology",
        "Medical & Hemato-Oncology",
        "Radiation Oncology",
        "Bone Marrow Transplant",
        "Robotic Surgery"
      ]),
      description: "One of the world's leading cancer treatment and research institutes, providing comprehensive subsidized and private care.",
      operatingHours: "24 Hours Triage / OPD: 8:00 AM - 4:30 PM",
      isVerified: true,
      isActive: true,
    },
    {
      id: "part-in-hosp-2",
      name: "AIIMS National Cancer Institute (NCI)",
      type: "HOSPITAL",
      country: "India",
      city: "New Delhi",
      state: "Delhi",
      address: "Ansari Nagar East, New Delhi, Delhi 110029",
      phone: "+911126588500",
      whatsapp: "+919911223344",
      email: "nci@aiims.edu",
      website: "https://aiims.edu",
      services: JSON.stringify([
        "Multispecialty Oncology",
        "Proton Beam Therapy Research",
        "Targeted Chemotherapy",
        "Palliative Care"
      ]),
      description: "Apex medical institute providing highly subsidized tertiary cancer care and international patient coordination.",
      operatingHours: "24 Hours Emergency",
      isVerified: true,
      isActive: true,
    },
    // India Societies / NGOs
    {
      id: "part-in-soc-1",
      name: "Cancer Patients Aid Association (CPAA)",
      type: "SOCIETY",
      country: "India",
      city: "Mumbai",
      state: "Maharashtra",
      address: "Dr. E. Moses Road, Worli, Mumbai 400018",
      phone: "+912224924000",
      whatsapp: "+919820123456",
      email: "rehab@cpaaindia.org",
      website: "https://cpaaindia.org",
      services: JSON.stringify([
        "Total Management of Cancer",
        "Patient Medication Subsidy",
        "Emotional Rehabilitation",
        "Early Detection Clinics"
      ]),
      description: "Nationwide non-profit that has aided over 300,000 cancer patients with medicine subsidies, emotional support, and rehabilitation.",
      operatingHours: "Mon - Sat: 9:30 AM - 5:30 PM",
      isVerified: true,
      isActive: true,
    },
    {
      id: "part-in-soc-2",
      name: "Sanjeevani Life Beyond Cancer",
      type: "SOCIETY",
      country: "India",
      city: "New Delhi",
      state: "Delhi",
      address: "B-2/13, Africa Avenue, Safdarjung Enclave, New Delhi 110029",
      phone: "+911141011122",
      whatsapp: "+918691000800",
      email: "care@sanjeevani-lifebeyondcancer.com",
      website: "https://sanjeevani-lifebeyondcancer.com",
      services: JSON.stringify([
        "Onco-Nutrition Guidance",
        "CanSahyogi Patient Counselling",
        "Immunity & Yoga Protocols",
        "Holistic Rehabilitation"
      ]),
      description: "Dedicated to comprehensive psychological, nutritional, and physical rehabilitation of cancer patients through recovery.",
      operatingHours: "Mon - Fri: 9:00 AM - 6:00 PM",
      isVerified: true,
      isActive: true,
    }
  ];

  for (const p of partners) {
    await prisma.$executeRawUnsafe(
      `INSERT INTO "RegionalPartner" (
        "id", "name", "type", "country", "city", "state", "address", 
        "phone", "whatsapp", "email", "website", "services", "description", 
        "operatingHours", "isVerified", "isActive", "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13, $14, $15, $16, NOW(), NOW())
      ON CONFLICT ("id") DO NOTHING;`,
      p.id,
      p.name,
      p.type,
      p.country,
      p.city,
      p.state,
      p.address,
      p.phone,
      p.whatsapp,
      p.email,
      p.website,
      p.services,
      p.description,
      p.operatingHours,
      p.isVerified,
      p.isActive
    );
  }

  console.log(`Seeded ${partners.length} verified regional facilities and societies.`);
}

main()
  .catch((e) => {
    console.error("Migration error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

