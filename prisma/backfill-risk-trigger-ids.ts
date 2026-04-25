import prisma from "@/lib/prisma";
import { calculateMenRisk } from "@/lib/risk/menScoring";
import { computeRiskWomen } from "@/lib/risk/womenScoring";

type AssessmentRow = {
  id: string;
  age: number;
  gender: string;
  answers: unknown;
  triggerQuestionIds: unknown;
  bucket: string;
};

const toAnswerRecord = (value: unknown): Record<string, any> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, any>;
};

const hasExistingTriggers = (value: unknown): boolean => {
  return Array.isArray(value) && value.length > 0;
};

async function main() {
  const rows = (await prisma.riskAssessment.findMany({
    where: { bucket: "HIGH" },
    select: {
      id: true,
      age: true,
      gender: true,
      answers: true,
      triggerQuestionIds: true,
      bucket: true,
    },
  })) as AssessmentRow[];

  let processed = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    processed += 1;
    if (hasExistingTriggers(row.triggerQuestionIds)) {
      skipped += 1;
      continue;
    }

    const answers = toAnswerRecord(row.answers);
    const scoring =
      row.gender === "MEN"
        ? calculateMenRisk({ age: row.age, answers })
        : computeRiskWomen({ age: row.age, answers });

    await prisma.riskAssessment.update({
      where: { id: row.id },
      data: {
        triggerQuestionIds: scoring.triggerQuestionIds,
      },
    });

    updated += 1;
  }

  console.log(
    `Backfill complete. Processed: ${processed}, Updated: ${updated}, Skipped (already had triggers): ${skipped}`
  );
}

main()
  .catch((error) => {
    console.error("Failed to backfill triggerQuestionIds:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
