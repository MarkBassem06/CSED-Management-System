import { PrismaClient } from './generated/prisma/index.js';

const prisma = new PrismaClient();

async function addDigitalLogicMaterials() {
  console.log('🌱 Adding materials for Digital Logic Design course...');

  try {
    // Find Digital Logic Design course
    const course = await prisma.course.findFirst({
      where: { code: 'CS102' }
    });

    if (!course) {
      console.error('❌ Digital Logic Design course not found!');
      return;
    }

    console.log(`✅ Found course: ${course.title} (${course.code})`);

    // Add Lectures
    const lectures = await prisma.lecture.createMany({
      data: [
        {
          courseIDs: course.id,
          title: 'Introduction to Digital Logic',
          slidesUrl: 'https://example.com/slides/lecture1.pdf',
          videoUrl: 'https://example.com/videos/lecture1.mp4',
          week: 1,
          duration: 90,
          status: 'completed'
        },
        {
          courseIDs: course.id,
          title: 'Boolean Algebra and Logic Gates',
          slidesUrl: 'https://example.com/slides/lecture2.pdf',
          videoUrl: 'https://example.com/videos/lecture2.mp4',
          week: 2,
          duration: 90,
          status: 'completed'
        },
        {
          courseIDs: course.id,
          title: 'Combinational Logic Circuits',
          slidesUrl: 'https://example.com/slides/lecture3.pdf',
          videoUrl: 'https://example.com/videos/lecture3.mp4',
          week: 3,
          duration: 90,
          status: 'current'
        },
        {
          courseIDs: course.id,
          title: 'Sequential Logic Circuits',
          slidesUrl: 'https://example.com/slides/lecture4.pdf',
          videoUrl: 'https://example.com/videos/lecture4.mp4',
          week: 4,
          duration: 90,
          status: 'locked'
        },
        {
          courseIDs: course.id,
          title: 'Flip-Flops and Registers',
          slidesUrl: 'https://example.com/slides/lecture5.pdf',
          videoUrl: 'https://example.com/videos/lecture5.mp4',
          week: 5,
          duration: 90,
          status: 'locked'
        }
      ]
    });
    console.log(`✅ Added ${lectures.count} lectures`);

    // Add Labs
    const labs = await prisma.labs.createMany({
      data: [
        {
          courseIDs: course.id,
          title: 'Lab 1: Basic Logic Gates',
          labUrl: 'https://example.com/labs/lab1.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Lab 2: Boolean Expressions',
          labUrl: 'https://example.com/labs/lab2.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Lab 3: Combinational Circuits',
          labUrl: 'https://example.com/labs/lab3.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Lab 4: Sequential Circuits',
          labUrl: 'https://example.com/labs/lab4.pdf'
        }
      ]
    });
    console.log(`✅ Added ${labs.count} labs`);

    // Add Problem Sheets
    const sheets = await prisma.sheets.createMany({
      data: [
        {
          courseIDs: course.id,
          title: 'Problem Sheet 1: Boolean Algebra',
          sheetUrl: 'https://example.com/sheets/sheet1.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Problem Sheet 2: Logic Gates',
          sheetUrl: 'https://example.com/sheets/sheet2.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Problem Sheet 3: K-Maps and Minimization',
          sheetUrl: 'https://example.com/sheets/sheet3.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Problem Sheet 4: Sequential Logic',
          sheetUrl: 'https://example.com/sheets/sheet4.pdf'
        }
      ]
    });
    console.log(`✅ Added ${sheets.count} problem sheets`);

    // Add Exams
    const exams = await prisma.exams.createMany({
      data: [
        {
          courseIDs: course.id,
          title: 'Midterm Exam',
          examUrl: 'https://example.com/exams/midterm.pdf',
          date: new Date('2025-03-15')
        },
        {
          courseIDs: course.id,
          title: 'Final Exam',
          examUrl: 'https://example.com/exams/final.pdf',
          date: new Date('2025-05-20')
        },
        {
          courseIDs: course.id,
          title: 'Quiz 1',
          examUrl: 'https://example.com/exams/quiz1.pdf',
          date: new Date('2025-02-10')
        }
      ]
    });
    console.log(`✅ Added ${exams.count} exams`);

    // Add References
    const references = await prisma.references.createMany({
      data: [
        {
          courseIDs: course.id,
          title: 'Digital Design by Morris Mano',
          description: 'Main textbook for the course',
          referenceurl: 'https://example.com/books/digital-design-mano.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Digital Logic and Computer Design',
          description: 'Reference book by M. Morris Mano',
          referenceurl: 'https://example.com/books/digital-logic.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Digital Fundamentals by Floyd',
          description: 'Additional reading material',
          referenceurl: 'https://example.com/books/digital-fundamentals.pdf'
        },
        {
          courseIDs: course.id,
          title: 'Online Logic Gate Simulator',
          description: 'Interactive tool for circuit simulation',
          referenceurl: 'https://logic.ly/demo/'
        }
      ]
    });
    console.log(`✅ Added ${references.count} references`);

    // Update course totalMaterials count
    const totalMaterials = lectures.count + labs.count + sheets.count + exams.count + references.count;
    await prisma.course.update({
      where: { id: course.id },
      data: { totalMaterials: totalMaterials }
    });
    console.log(`✅ Updated course totalMaterials to ${totalMaterials}`);

    console.log('🎉 Successfully added all materials for Digital Logic Design!');

  } catch (error) {
    console.error('❌ Error adding materials:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addDigitalLogicMaterials();
