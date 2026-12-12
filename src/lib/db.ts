import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  __solariSeeded?: Promise<void>;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export async function ensureSlotsSeeded(): Promise<void> {
  if (!globalForPrisma.__solariSeeded) {
    globalForPrisma.__solariSeeded = (async () => {
      const todayStr = new Date().toISOString().slice(0, 10);
      const count = await prisma.slot.count({
        where: { date: { gte: todayStr } },
      });
      if (count > 0) return;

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
            create: { date, time, capacity: 40 },
          });
        }
      }
    })().catch(err => {
      globalForPrisma.__solariSeeded = undefined;
      throw err;
    });
  }
  return globalForPrisma.__solariSeeded;
}
