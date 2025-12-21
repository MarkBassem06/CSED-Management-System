import { PrismaClient } from './generated/prisma/index.js';
const prisma = new PrismaClient();

async function testLevels() {
  try {
    console.log('Testing levels query...');
    
    const levels = await prisma.level.findMany({
      select: {
        id: true,
        level: true,
        title: true,
        createdAt: true,
      },
      orderBy: {
        level: 'asc',
      },
    });

    console.log('Levels found:', levels.length);
    console.log('Levels:', JSON.stringify(levels, null, 2));

    // Test fetching courses for each level
    for (const level of levels) {
      console.log(`\nFetching courses for level ${level.level}...`);
      const courses = await prisma.course.findMany({
        where: { level: level.level },
        select: {
          id: true,
          code: true,
          title: true,
        },
      });
      console.log(`Found ${courses.length} courses for level ${level.level}`);
    }

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

testLevels();
