import { PrismaClient } from './generated/prisma/index.js';

const prisma = new PrismaClient();

async function main() {
  // Get a few sample courses to show the structure
  const samples = await prisma.course.findMany({
    where: {
      code: { in: ['CS220', 'CS330', 'CS410', 'MATH102'] }
    },
    select: {
      code: true,
      title: true,
      level: true,
      semester: true,
      prerequisites: true,
      credits: true,
      instructor: true
    },
    orderBy: { level: 'asc' }
  });

  console.log('\n📚 Sample Courses with Prerequisites:\n');
  console.log('='.repeat(80));
  
  samples.forEach(course => {
    console.log(`\n📖 ${course.code}: ${course.title}`);
    console.log(`   Level: ${course.level} | Semester: ${course.semester} | Credits: ${course.credits}`);
    console.log(`   Instructor: ${course.instructor}`);
    console.log(`   Prerequisites: ${course.prerequisites.length > 0 ? course.prerequisites.join(', ') : 'None'}`);
  });

  // Count courses by level
  console.log('\n\n📊 Courses by Level:\n');
  console.log('='.repeat(80));
  
  for (let level = 0; level <= 4; level++) {
    const count = await prisma.course.count({ where: { level } });
    const courses = await prisma.course.findMany({
      where: { level },
      select: { code: true, title: true }
    });
    console.log(`\nLevel ${level}: ${count} courses`);
    courses.forEach(c => console.log(`  - ${c.code}: ${c.title}`));
  }

  await prisma.$disconnect();
}

main().catch(console.error);
