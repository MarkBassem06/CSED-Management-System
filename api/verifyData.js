import { PrismaClient } from './generated/prisma/index.js';

const prisma = new PrismaClient();

async function verifyData() {
  console.log('🔍 Verifying Digital Logic Design course data...\n');

  try {
    // Find Digital Logic Design course
    const course = await prisma.course.findFirst({
      where: { code: 'CS102' },
      include: {
        lectures: true,
        labs: true,
        sheets: true,
        exams: true,
        references: true,
        tasks: true
      }
    });

    if (!course) {
      console.error('❌ Digital Logic Design course not found!');
      return;
    }

    console.log(`✅ Course: ${course.title} (${course.code})`);
    console.log(`   Total Materials: ${course.totalMaterials}\n`);

    console.log(`📚 Lectures: ${course.lectures.length}`);
    course.lectures.forEach((l, i) => {
      console.log(`   ${i + 1}. ${l.title} (Week ${l.week})`);
    });

    console.log(`\n🧪 Labs: ${course.labs.length}`);
    course.labs.forEach((l, i) => {
      console.log(`   ${i + 1}. ${l.title}`);
    });

    console.log(`\n📝 Problem Sheets: ${course.sheets.length}`);
    course.sheets.forEach((s, i) => {
      console.log(`   ${i + 1}. ${s.title}`);
    });

    console.log(`\n📊 Exams: ${course.exams.length}`);
    course.exams.forEach((e, i) => {
      console.log(`   ${i + 1}. ${e.title} - ${new Date(e.date).toLocaleDateString()}`);
    });

    console.log(`\n📖 References: ${course.references.length}`);
    course.references.forEach((r, i) => {
      console.log(`   ${i + 1}. ${r.title}`);
    });

    console.log(`\n✅ Tasks: ${course.tasks.length}`);
    course.tasks.forEach((t, i) => {
      console.log(`   ${i + 1}. ${t.title} - Priority: ${t.priority}`);
    });

    console.log('\n🎉 All data verified successfully!');

  } catch (error) {
    console.error('❌ Error verifying data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyData();
