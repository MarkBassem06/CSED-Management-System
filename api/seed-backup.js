import { PrismaClient } from './generated/prisma/index.js';
import bcrypt from 'bcrypt';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await prisma.taskUserMap.deleteMany({});
  await prisma.taskData.deleteMany({});
  await prisma.userCourse.deleteMany({});
  await prisma.lecture.deleteMany({});
  await prisma.labs.deleteMany({});
  await prisma.sheets.deleteMany({});
  await prisma.exams.deleteMany({});
  await prisma.announcement.deleteMany({});
  await prisma.references.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.course.deleteMany({});
  console.log('✅ Cleared existing data');

  // Load courses data from JSON file
  const coursesData = JSON.parse(fs.readFileSync(join(__dirname, 'coursesData.json'), 'utf-8'));
  
  // Create all courses
  console.log('📚 Creating courses...');
  const createdCourses = [];
  for (const courseData of coursesData) {
    const course = await prisma.course.create({
      data: {
        code: courseData.code,
        title: courseData.title,
        description: courseData.description,
        level: courseData.level,
        semester: courseData.semester,
        credits: courseData.credits,
        instructor: courseData.instructor,
        prerequisites: courseData.prerequisites,
        totalTasks: 0,
        totalMaterials: 0,
      },
    });
    createdCourses.push(course);
  }
  console.log(`✅ Created ${createdCourses.length} courses`);

  // Hash passwords
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create 2 Users
  const user1 = await prisma.user.create({
    data: {
      username: 'ahmed_student',
      email: 'ahmed@student.edu',
      password: hashedPassword,
      avatar: 'https://i.pravatar.cc/150?img=12',
      level: 3,
      currentLevelName: 'Computer Engineering',
      streak: 12,
      completedTasksCount: 42,
      overallProgress: 68,
      totalCreditsEarned: 59,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      username: 'sara_ahmed',
      email: 'sara@student.edu',
      password: hashedPassword,
      avatar: 'https://i.pravatar.cc/150?img=45',
      level: 2,
      currentLevelName: 'Intermediate Level',
      streak: 8,
      completedTasksCount: 28,
      overallProgress: 52,
      totalCreditsEarned: 36,
    },
  });

  console.log('✅ Created 2 users');

  // Create Tasks for each course
  const taskTemplates = [
    { suffix: 'Lab 1', type: 'Lab', priority: 'medium', days: 5 },
    { suffix: 'Assignment 1', type: 'Assignment', priority: 'high', days: 10 },
    { suffix: 'Quiz 1', type: 'Quiz', priority: 'medium', days: 7 },
    { suffix: 'Lab 2', type: 'Lab', priority: 'medium', days: 12 },
    { suffix: 'Project Milestone', type: 'Project', priority: 'high', days: 18 },
    { suffix: 'Lab 3', type: 'Lab', priority: 'low', days: 21 },
  ];

  const allTasks = [];
  
  for (const course of createdCourses) {
    const numTasks = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numTasks && i < taskTemplates.length; i++) {
      const template = taskTemplates[i];
      const task = await prisma.taskData.create({
        data: {
          title: `${course.code} - ${template.suffix}`,
          description: `${template.type} for ${course.title}. Complete all requirements and submit before deadline.`,
          courseID: course.id,
          deadline: new Date(Date.now() + template.days * 24 * 60 * 60 * 1000),
          priority: template.priority,
        },
      });
      allTasks.push(task);
    }
  }

  console.log(`✅ Created ${allTasks.length} tasks`);

  // Create sample lectures for each course (4-8 lectures per course)
  console.log('📖 Creating lectures...');
  for (const course of createdCourses) {
    const numLectures = 4 + Math.floor(Math.random() * 5); // 4-8 lectures
    for (let i = 1; i <= numLectures; i++) {
      const status = i <= 2 ? 'completed' : i === 3 ? 'current' : 'locked';
      await prisma.lecture.create({
        data: {
          title: `${course.title} - Lecture ${i}`,
          slidesUrl: `/slides/${course.code}/lecture-${i}.pdf`,
          videoUrl: i <= 3 ? `/videos/${course.code}/lecture-${i}.mp4` : null,
          courseIDs: course.id,
          week: i,
          duration: 45 + Math.floor(Math.random() * 15), // 45-60 minutes
          status,
        },
      });
    }
  }
  console.log('✅ Created lectures');

  // Create sample labs for each course (3-5 labs per course)
  console.log('🔬 Creating labs...');
  for (const course of createdCourses) {
    const numLabs = 3 + Math.floor(Math.random() * 3); // 3-5 labs
    for (let i = 1; i <= numLabs; i++) {
      await prisma.labs.create({
        data: {
          title: `${course.code} - Lab ${i}`,
          labUrl: `/labs/${course.code}/lab-${i}.pdf`,
          courseIDs: course.id,
        },
      });
    }
  }
  console.log('✅ Created labs');

  // Create problem sheets for each course (2-4 sheets per course)
  console.log('📝 Creating problem sheets...');
  for (const course of createdCourses) {
    const numSheets = 2 + Math.floor(Math.random() * 3); // 2-4 sheets
    for (let i = 1; i <= numSheets; i++) {
      await prisma.sheets.create({
        data: {
          title: `Problem Set ${i}`,
          sheetUrl: `/sheets/${course.code}/sheet-${i}.pdf`,
          courseIDs: course.id,
        },
      });
    }
  }
  console.log('✅ Created problem sheets');

  // Create exams for each course (Midterm and Final)
  console.log('📋 Creating exams...');
  for (const course of createdCourses) {
    await prisma.exams.create({
      data: {
        title: 'Midterm Exam',
        examUrl: `/exams/${course.code}/midterm.pdf`,
        date: new Date('2025-11-15'),
        courseIDs: course.id,
      },
    });
    await prisma.exams.create({
      data: {
        title: 'Final Exam',
        examUrl: `/exams/${course.code}/final.pdf`,
        date: new Date('2026-01-20'),
        courseIDs: course.id,
      },
    });
  }
  console.log('✅ Created exams');

  // Create announcements for each course (1-2 announcements)
  console.log('📢 Creating announcements...');
  for (const course of createdCourses) {
    await prisma.announcement.create({
      data: {
        title: `Welcome to ${course.title}`,
        content: `Welcome to ${course.code}! Please review the syllabus and prepare for our first lecture.`,
        courseIDs: course.id,
      },
    });
  }
  console.log('✅ Created announcements');

  // Create references for each course (2-3 references)
  console.log('📚 Creating references...');
  for (const course of createdCourses) {
    await prisma.references.create({
      data: {
        title: `${course.title} - Main Textbook`,
        description: 'Primary textbook for the course',
        referenceurl: `https://example.com/books/${course.code}-textbook`,
        courseIDs: course.id,
      },
    });
    await prisma.references.create({
      data: {
        title: `${course.title} - Online Resources`,
        description: 'Additional online learning materials',
        referenceurl: `https://example.com/resources/${course.code}`,
        courseIDs: course.id,
      },
    });
  }
  console.log('✅ Created references');

  // Enroll users in courses based on their level
  // User 1 (Ahmed) - Level 3 student: Enroll in level 2 completed courses and current level 3 courses
  // User 2 (Sara) - Level 2 student: Enroll in level 1 completed and current level 2 courses
  
  const level2Courses = createdCourses.filter(c => c.level === 2);
  const level3Courses = createdCourses.filter(c => c.level === 3);
  const level1Courses = createdCourses.filter(c => c.level === 1);
  
  const enrollmentData = [];
  
  // User 1 (Ahmed) - Level 3 student
  // Completed level 2 courses (first 2 level 2 courses)
  if (level2Courses.length >= 2) {
    enrollmentData.push({ [
      { title: 'Introduction to Computer Architecture', week: 1, duration: 45, status: 'completed' },
      { title: 'Data Representation', week: 2, duration: 50, status: 'completed' },
      { title: 'CPU Design and Organization', week: 3, duration: 48, status: 'completed' },
      { title: 'Memory Hierarchy', week: 4, duration: 52, status: 'current' },
      { title: 'Cache Memory Systems', week: 5, duration: 45, status: 'locked' },
      { title: 'I/O Systems', week: 6, duration: 50, status: 'locked' },
    ],
    'CSE302': [
      { title: 'Introduction to Operating Systems', week: 1, duration: 45, status: 'completed' },
      { title: 'Process Management', week: 2, duration: 50, status: 'completed' },
      { title: 'CPU Scheduling Algorithms', week: 3, duration: 48, status: 'current' },
      { title: 'Process Synchronization', week: 4, duration: 52, status: 'locked' },
      { title: 'Deadlocks', week: 5, duration: 45, status: 'locked' },
      { title: 'Memory Management', week: 6, duration: 50, status: 'locked' },
      { title: 'Virtual Memory', week: 7, duration: 55, status: 'locked' },
      { title: 'File Systems Interface', week: 8, duration: 48, status: 'locked' },
    ],
    'CSE303': [
      { title: 'Database Fundamentals', week: 1, duration: 45, status: 'completed' },
      { title: 'Relational Model', week: 2, duration: 50, status: 'completed' },
      { title: 'SQL Basics', week: 3, duration: 48, status: 'current' },
      { title: 'Advanced SQL', week: 4, duration: 52, status: 'locked' },
      { title: 'Database Design', week: 5, duration: 45, status: 'locked' },
      { title: 'Normalization', week: 6, duration: 50, status: 'locked' },
    ],
    'CSE304': [
      { title: 'Introduction to Networks', week: 1, duration: 45, status: 'completed' },
      { title: 'Network Protocols', week: 2, duration: 50, status: 'completed' },
      { title: 'TCP/IP Stack', week: 3, duration: 48, status: 'completed' },
      { title: 'Network Security', week: 4, duration: 52, status: 'current' },
      { title: 'Routing Algorithms', week: 5, duration: 45, status: 'locked' },
    ],
    'CSE201': [
      { title: 'Arrays and Linked Lists', week: 1, duration: 45, status: 'completed' },
      { title: 'Stacks and Queues', week: 2, duration: 50, status: 'completed' },
      { title: 'Trees and Binary Search Trees', week: 3, duration: 48, status: 'completed' },
      { title: 'Graph Algorithms', week: 4, duration: 52, status: 'completed' },
      { title: 'Sorting Algorithms', week: 5, duration: 45, status: 'completed' },
      { title: 'Hash Tables', week: 6, duration: 50, status: 'completed' },
    ],
    'CSE202': [
      { title: 'Introduction to Java', week: 1, duration: 45, status: 'completed' },
      { title: 'Classes and Objects', week: 2, duration: 50, status: 'completed' },
      { title: 'Inheritance', week: 3, duration: 48, status: 'completed' },
      { title: 'Polymorphism', week: 4, duration: 52, status: 'completed' },
      { title: 'Abstract Classes and Interfaces', week: 5, duration: 45, status: 'completed' },
      { title: 'Design Patterns', week: 6, duration: 50, status: 'completed' },
    ],
  };

  for (const course of createdCourses) {
    const lectures = lecturesByCode[course.code];
    if (lectures) {
      for (const lectureData of lectures) {
        await prisma.lecture.create({
          data: {
            ...lectureData,
            slidesUrl: `/materials/${course.code}/${lectureData.title.replace(/\s+/g, '-').toLowerCase()}.pdf`,
            videoUrl: `https://video.example.com/${course.code}/${lectureData.week}`,
            courseIDs: course.id,
          },
        });
      }
    }
  }

  console.log('✅ Created lecture materials');

  // Create Labs for all courses
  const labsByCode = {
    'CSE301': [
      { title: 'Lab 1: Binary Arithmetic', due: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Assembly Language Programming', due: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: CPU Simulation', due: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Cache Memory Analysis', due: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000) },
    ],
    'CSE302': [
      { title: 'Lab 1: Linux Commands and Shell Scripting', due: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Process Creation and Management', due: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: CPU Scheduling Simulation', due: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Synchronization Problems', due: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000) },
    ],
    'CSE303': [
      { title: 'Lab 1: SQL Basics', due: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Database Design', due: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: Advanced Queries', due: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Transaction Management', due: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000) },
    ],
    'CSE304': [
      { title: 'Lab 1: Network Configuration', due: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Socket Programming', due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: Network Security', due: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
    ],
    'CSE201': [
      { title: 'Lab 1: Linked List Implementation', due: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Stack and Queue', due: new Date(Date.now() - 23 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: Binary Search Tree', due: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Graph Traversal', due: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) },
    ],
    'CSE202': [
      { title: 'Lab 1: Java Basics', due: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Inheritance Practice', due: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: Polymorphism Examples', due: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Design Patterns', due: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
    ],
  };

  for (const course of createdCourses) {
    const labs = labsByCode[course.code];
    if (labs) {
      for (const labData of labs) {
        await prisma.labs.create({
          data: {
            title: labData.title,
            labUrl: `/labs/${course.code}/${labData.title.replace(/\s+/g, '-').toLowerCase()}.pdf`,
            createdAt: new Date(labData.due.getTime() - 14 * 24 * 60 * 60 * 1000),
            courseIDs: course.id,
          },
        });
      }
    }
  }

  console.log('✅ Created lab assignments');

  // Create Problem Sheets for all courses
  const sheetsByCode = {
    'CSE301': [
      { title: 'Problem Set 1: OS Fundamentals', questions: 10 },
      { title: 'Problem Set 2: Process Scheduling', questions: 12 },
      { title: 'Problem Set 3: Synchronization', questions: 15 },
      { title: 'Problem Set 4: Memory Management', questions: 14 },
    ],
    'CSE302': [
      { title: 'Problem Set 1: OS Fundamentals', questions: 10 },
      { title: 'Problem Set 2: Process Scheduling', questions: 12 },
      { title: 'Problem Set 3: Synchronization', questions: 15 },
      { title: 'Problem Set 4: Memory Management', questions: 14 },
    ],
    'CSE303': [
      { title: 'Problem Set 1: SQL Practice', questions: 20 },
      { title: 'Problem Set 2: Database Design', questions: 15 },
      { title: 'Problem Set 3: Normalization', questions: 18 },
    ],
    'CSE304': [
      { title: 'Problem Set 1: Network Basics', questions: 12 },
      { title: 'Problem Set 2: TCP/IP', questions: 15 },
      { title: 'Problem Set 3: Routing', questions: 13 },
    ],
    'CSE201': [
      { title: 'Problem Set 1: Arrays and Lists', questions: 20 },
      { title: 'Problem Set 2: Trees', questions: 18 },
      { title: 'Problem Set 3: Graphs', questions: 16 },
    ],
    'CSE202': [
      { title: 'Problem Set 1: OOP Basics', questions: 15 },
      { title: 'Problem Set 2: Inheritance', questions: 12 },
      { title: 'Problem Set 3: Design Patterns', questions: 14 },
    ],
  };

  for (const course of createdCourses) {
    const sheets = sheetsByCode[course.code];
    if (sheets) {
      for (const sheetData of sheets) {
        await prisma.sheets.create({
          data: {
            title: sheetData.title,
            sheetUrl: `/sheets/${course.code}/${sheetData.title.replace(/\s+/g, '-').toLowerCase()}.pdf`,
            courseIDs: course.id,
          },
        });
      }
    }
  }

  console.log('✅ Created problem sheets');

  // Create Exams for all courses
  const examsByCode = {
    'CSE301': [
      { title: 'Midterm Exam', date: new Date('2025-11-15') },
      { title: 'Final Exam', date: new Date('2026-01-20') },
    ],
    'CSE302': [
      { title: 'Midterm Exam', date: new Date('2025-11-18') },
      { title: 'Final Exam', date: new Date('2026-01-22') },
    ],
    'CSE303': [
      { title: 'Midterm Exam', date: new Date('2025-11-20') },
      { title: 'Final Exam', date: new Date('2026-01-25') },
    ],
    'CSE304': [
      { title: 'Midterm Exam', date: new Date('2025-11-22') },
      { title: 'Final Exam', date: new Date('2026-01-27') },
    ],
    'CSE201': [
      { title: 'Midterm Exam', date: new Date('2025-06-10') },
      { title: 'Final Exam', date: new Date('2025-08-15') },
    ],
    'CSE202': [
      { title: 'Midterm Exam', date: new Date('2025-06-12') },
      { title: 'Final Exam', date: new Date('2025-08-18') },
    ],
  };

  for (const course of createdCourses) {
    const exams = examsByCode[course.code];
    if (exams) {
      for (const examData of exams) {
        await prisma.exams.create({
          data: {
            title: examData.title,
            examUrl: `/exams/${course.code}/${examData.title.replace(/\s+/g, '-').toLowerCase()}.pdf`,
            date: examData.date,
            courseIDs: course.id,
          },
        });
      }
    }
  }

  console.log('✅ Created exams');

  // Create Announcements for all courses
  const announcementsByCode = {
    'CSE301': [
      { title: 'Welcome to Computer Architecture', content: 'Welcome to CSE301! Please review the syllabus and prepare for our first lecture.' },
      { title: 'Lab 2 Extended Deadline', content: 'The deadline for Lab 2 has been extended by 3 days due to technical issues.' },
    ],
    'CSE302': [
      { title: 'Course Introduction', content: 'Welcome to Operating Systems! This course will cover fundamental OS concepts.' },
      { title: 'Midterm Exam Announcement', content: 'The midterm exam will be held on November 18th. It will cover weeks 1-6 material.' },
    ],
    'CSE303': [
      { title: 'Database Systems Overview', content: 'Welcome! We will be using PostgreSQL for practical exercises.' },
    ],
    'CSE304': [
      { title: 'Networks Course Start', content: 'Welcome to Computer Networks! Please install Wireshark for network analysis labs.' },
    ],
    'CSE201': [
      { title: 'Data Structures - Course Complete', content: 'Congratulations on completing the course! Final grades will be posted soon.' },
    ],
    'CSE202': [
      { title: 'OOP Course Complete', content: 'Great work everyone! Check your final project grades in the portal.' },
    ],
  };

  for (const course of createdCourses) {
    const announcements = announcementsByCode[course.code];
    if (announcements) {
      for (const announcementData of announcements) {
        await prisma.announcement.create({
          data: {
            title: announcementData.title,
            content: announcementData.content,
            courseIDs: course.id,
          },
        });
      }
    }
  }

  console.log('✅ Created announcements');

  // Create References for all courses
  const referencesByCode = {
    'CSE301': [
      { title: 'Computer Organization and Design', description: 'Patterson & Hennessy - Classic textbook on computer architecture', url: 'https://www.example.com/ref1' },
      { title: 'Digital Design and Computer Architecture', description: 'Harris & Harris - Modern approach to digital design', url: 'https://www.example.com/ref2' },
    ],
    'CSE302': [
      { title: 'Operating System Concepts', description: 'Silberschatz, Galvin, Gagne - The dinosaur book', url: 'https://www.example.com/ref3' },
      { title: 'Modern Operating Systems', description: 'Tanenbaum - Comprehensive OS textbook', url: 'https://www.example.com/ref4' },
    ],
    'CSE303': [
      { title: 'Database System Concepts', description: 'Silberschatz, Korth, Sudarshan - Fundamental database concepts', url: 'https://www.example.com/ref5' },
      { title: 'SQL Tutorial', description: 'W3Schools SQL reference and tutorials', url: 'https://www.w3schools.com/sql/' },
    ],
    'CSE304': [
      { title: 'Computer Networks', description: 'Tanenbaum & Wetherall - Classic networks textbook', url: 'https://www.example.com/ref6' },
      { title: 'TCP/IP Illustrated', description: 'Stevens - Detailed TCP/IP protocol analysis', url: 'https://www.example.com/ref7' },
    ],
    'CSE201': [
      { title: 'Introduction to Algorithms', description: 'Cormen, Leiserson, Rivest, Stein - CLRS', url: 'https://www.example.com/ref8' },
      { title: 'Data Structures and Algorithms in Java', description: 'Goodrich & Tamassia - Java implementation', url: 'https://www.example.com/ref9' },
    ],
    'CSE202': [
      { title: 'Effective Java', description: 'Joshua Bloch - Best practices for Java programming', url: 'https://www.example.com/ref10' },
      { title: 'Design Patterns', description: 'Gang of Four - Classic design patterns book', url: 'https://www.example.com/ref11' },
    ],
  };

  for (const course of createdCourses) {
    const references = referencesByCode[course.code];
    if (references) {
      for (const refData of references) {
        await prisma.references.create({
          data: {
            title: refData.title,
            description: refData.description,
            referenceurl: refData.url,
            courseIDs: course.id,
          },
        });
      }
    }
  }

  console.log('✅ Created references');

  // Enroll users in courses based on their level
  // User 1 (Ahmed) - Level 3 student: Enroll in level 2 completed courses and current level 3 courses
  // User 2 (Sara) - Level 2 student: Enroll in level 1 completed and current level 2 courses
  
  const level2Courses = createdCourses.filter(c => c.level === 2);
  const level3Courses = createdCourses.filter(c => c.level === 3);
  const level1Courses = createdCourses.filter(c => c.level === 1);
  
  const enrollmentData = [];
  
  // User 1 (Ahmed) - Level 3 student
  // Completed level 2 courses (first 2 level 2 courses)
  if (level2Courses.length >= 2) {
    enrollmentData.push({ 
      userId: user1.id, 
      courseId: level2Courses[0].id, 
      progress: 100, 
      isCompleted: true, 
      completedAt: new Date('2025-06-15') 
    });
    enrollmentData.push({ 
      userId: user1.id, 
      courseId: level2Courses[1].id, 
      progress: 100, 
      isCompleted: true, 
      completedAt: new Date('2025-07-20') 
    });
  }
  
  // Current level 3 courses (in progress) - first 4 courses
  for (let i = 0; i < Math.min(4, level3Courses.length); i++) {
    enrollmentData.push({
      userId: user1.id,
      courseId: level3Courses[i].id,
      progress: 55 + Math.floor(Math.random() * 30), // 55-85% progress
      isCompleted: false
    });
  }
  
  // User 2 (Sara) - Level 2 student  
  // Completed level 1 courses (first 3 level 1 courses)
  for (let i = 0; i < Math.min(3, level1Courses.length); i++) {
    enrollmentData.push({
      userId: user2.id,
      courseId: level1Courses[i].id,
      progress: 100,
      isCompleted: true,
      completedAt: new Date(Date.now() - (90 - i * 20) * 24 * 60 * 60 * 1000)
    });
  }
  
  // Current level 2 courses (in progress) - first 4 courses
  for (let i = 0; i < Math.min(4, level2Courses.length); i++) {
    enrollmentData.push({
      userId: user2.id,
      courseId: level2Courses[i].id,
      progress: 40 + Math.floor(Math.random() * 35), // 40-75% progress
      isCompleted: false
    });
  }

  for (const enrollment of enrollmentData) {
    await prisma.userCourse.create({
      data: enrollment,
    });
  }

  console.log('✅ Created user course enrollments');

  // Create TaskUserMap entries - only for enrolled courses
  // Get enrolled course IDs for each user
  const user1EnrolledCourses = enrollmentData
    .filter(e => e.userId === user1.id)
    .map(e => e.courseId);
  const user2EnrolledCourses = enrollmentData
    .filter(e => e.userId === user2.id)
    .map(e => e.courseId);

  // Create task mappings for User 1 - 70% completion rate
  for (const courseId of user1EnrolledCourses) {
    const courseTasks = allTasks.filter(t => t.courseID === courseId);
    for (const task of courseTasks) {
      const isCompleted = Math.random() < 0.7; // 70% completion rate
      await prisma.taskUserMap.create({
        data: {
          userID: user1.id,
          taskDataID: task.id,
          isCompleted,
        },
      });
    }
  }

  // Create task mappings for User 2 - 55% completion rate
  for (const courseId of user2EnrolledCourses) {
    const courseTasks = allTasks.filter(t => t.courseID === courseId);
    for (const task of courseTasks) {
      const isCompleted = Math.random() < 0.55; // 55% completion rate
      await prisma.taskUserMap.create({
        data: {
          userID: user2.id,
          taskDataID: task.id,
          isCompleted,
        },
      });
    }
  }

  console.log('✅ Created task-user mappings');

  // Summary
  console.log('\n📊 Seeding Summary:');
  console.log('==================');
  console.log(`👥 Users: 2`);
  console.log(`📚 Total Courses: ${createdCourses.length} (across 4 academic levels)`);
  console.log(`📝 Tasks: ${allTasks.length}`);
  console.log(`🎓 Lectures: Created for all courses`);
  console.log(`🔬 Labs: Created for applicable courses`);
  console.log(`📄 Problem Sheets: Created for applicable courses`);
  console.log(`📝 Exams: Created for applicable courses`);
  console.log(`📢 Announcements: Created for applicable courses`);
  console.log(`📚 References: Created for applicable courses`);
  console.log(`🔗 User Enrollments: ${enrollmentData.length}`);
  console.log('\n🎯 Academic Levels:');
  console.log('Level 1 (Foundation): 8 courses');
  console.log('Level 2 (Intermediate): 8 courses');
  console.log('Level 3 (Advanced): 7 courses');
  console.log('Level 4 (Specialization): 8 courses');
  console.log('\n🎯 User Details:');
  console.log(`User 1 (Ahmed): Level ${user1.level}, ${user1.completedTasksCount} tasks completed, ${user1.overallProgress}% progress`);
  console.log(`User 2 (Sara): Level ${user2.level}, ${user2.completedTasksCount} tasks completed, ${user2.overallProgress}% progress`);
  console.log('\n✨ Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
