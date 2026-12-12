import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const today = new Date();
  const times = ['10:00', '15:00', '16:00'];

  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const date = d.toISOString().slice(0, 10);

    for (const time of times) {
      await prisma.slot.upsert({
        where: { date_time: { date, time } },
        update: {},
        create: {
          date,
          time,
          capacity: 40,
        },
      });
    }
  }

  console.log('Seeded 30 days of Solari Sea Safari check-in slots.');
}

main()
  .catch(err => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
