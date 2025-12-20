import { PrismaClient } from './generated/prisma/index.js';

const prisma = new PrismaClient();

async function viewDetailedCourses() {
  console.log('\n📚 Detailed Course Information with Prerequisites:\n');
  console.log('='.repeat(80));

  // Get sample courses from each level with prerequisites
  const sampleCourses = [
    'MATH002', // Level 0 - has prereq MATH001
    'CS103',   // Level 1 - has prereq CS101
    'CS207',   // Level 2 - has prereqs CS202, CS203
    'CS303',   // Level 3 - has prereqs CS208, CS207
    'CS401',   // Level 4 - has prereqs CS303, CS301
    'GP402'    // Level 4 - has prereq GP401
  ];

  for (const code of sampleCourses) {
    const course = await prisma.course.findFirst({
      where: { code }
    });

    if (course) {
      console.log(`\n📖 ${course.code}: ${course.title}`);
      console.log(`   Level: ${course.level} | Semester: ${course.semester} | Credits: ${course.credits}`);
      console.log(`   Instructor: ${course.instructor}`);
      if (course.prerequisites && course.prerequisites.length > 0) {
        console.log(`   Prerequisites: ${course.prerequisites.join(', ')}`);
      } else {
        console.log(`   Prerequisites: None`);
      }
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('\n✅ Verification complete!\n');

  await prisma.$disconnect();
}

viewDetailedCourses().catch(console.error);
