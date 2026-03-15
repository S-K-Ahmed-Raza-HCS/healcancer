
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Starting migration: Doctor -> User');
  
  const legacyDoctors = await prisma.doctor.findMany();
  console.log(`Found ${legacyDoctors.length} legacy doctors.`);
  
  for (const doctor of legacyDoctors) {
    console.log(`Migrating ${doctor.email}...`);
    
    // Split name into firstName and lastName
    const nameParts = doctor.name.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ');
    
    try {
      await prisma.user.upsert({
        where: { email: doctor.email },
        update: {
          firstName,
          lastName,
          password: doctor.password,
          role: 'DOCTOR',
          qualification: doctor.qualification,
          experience: doctor.experience,
          mustChangePassword: doctor.mustChangePassword,
        },
        create: {
          email: doctor.email,
          firstName,
          lastName,
          password: doctor.password,
          role: 'DOCTOR',
          qualification: doctor.qualification,
          experience: doctor.experience,
          mustChangePassword: doctor.mustChangePassword,
        }
      });
      console.log(`Successfully migrated ${doctor.email}`);
    } catch (err) {
      console.error(`Failed to migrate ${doctor.email}:`, err.message);
    }
  }
  
  console.log('Migration completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
