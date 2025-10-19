import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create test users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@test.com' },
    update: {},
    create: {
      email: 'organizer@test.com',
      name: 'Test Organizer',
      password: hashedPassword,
      role: Role.ORGANIZER,
    },
  });

  const participant1 = await prisma.user.upsert({
    where: { email: 'participant1@test.com' },
    update: {},
    create: {
      email: 'participant1@test.com',
      name: 'Test Participant 1',
      password: hashedPassword,
      role: Role.PARTICIPANT,
    },
  });

  const participant2 = await prisma.user.upsert({
    where: { email: 'participant2@test.com' },
    update: {},
    create: {
      email: 'participant2@test.com',
      name: 'Test Participant 2',
      password: hashedPassword,
      role: Role.PARTICIPANT,
    },
  });

  // Create test competitions
  const competition1 = await prisma.competition.upsert({
    where: { id: 'test-competition-1' },
    update: {},
    create: {
      id: 'test-competition-1',
      title: 'Coding Challenge 2024',
      description: 'A competitive programming challenge for developers',
      tags: ['programming', 'algorithms', 'competitive'],
      capacity: 50,
      regDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      organizerId: organizer.id,
    },
  });

  const competition2 = await prisma.competition.upsert({
    where: { id: 'test-competition-2' },
    update: {},
    create: {
      id: 'test-competition-2',
      title: 'Design Contest',
      description: 'UI/UX design competition',
      tags: ['design', 'ui', 'ux'],
      capacity: 25,
      regDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      organizerId: organizer.id,
    },
  });

  console.log('Database seeded successfully!');
  console.log('Test users created:');
  console.log('- Organizer: organizer@test.com / password123');
  console.log('- Participant 1: participant1@test.com / password123');
  console.log('- Participant 2: participant2@test.com / password123');
  console.log('Test competitions created:', { competition1, competition2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });