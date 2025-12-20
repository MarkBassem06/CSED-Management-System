import { PrismaClient } from './generated/prisma/index.js';
import bcrypt from 'bcrypt';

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
  await prisma.level.deleteMany({});
  console.log('✅ Cleared existing data');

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

  // Create Academic Levels
  await prisma.level.createMany({
    data: [
      { level: 1, title: 'Foundation Year' },
      { level: 2, title: 'Intermediate Level' },
      { level: 3, title: 'Advanced Level' },
      { level: 4, title: 'Specialization Year' }
    ]
  });
  console.log('✅ Created 4 academic levels');

  // Academic Levels with all courses across 4 years
  const academicLevels = [
    {
      level: 1,
      title: 'Foundation Year',
      courses: [
        { code: 'CSE101', name: 'Introduction to Programming', credits: 4, instructor: 'Dr. Ahmed Hassan' },
        { code: 'CSE102', name: 'Digital Logic Design', credits: 3, instructor: 'Dr. Sarah Mohamed' },
        { code: 'MATH101', name: 'Calculus I', credits: 4, instructor: 'Dr. Mahmoud Ali' },
        { code: 'PHYS101', name: 'Physics I', credits: 3, instructor: 'Dr. Fatma Ibrahim' },
        { code: 'ENG101', name: 'English Communication', credits: 3, instructor: 'Dr. Laila Youssef' },
        { code: 'CSE103', name: 'Computer Organization', credits: 4, instructor: 'Dr. Omar Khaled' },
        { code: 'MATH102', name: 'Linear Algebra', credits: 4, instructor: 'Dr. Hoda Mahmoud' },
        { code: 'HUM101', name: 'Engineering Ethics', credits: 3, instructor: 'Dr. Nadia Said' }
      ]
    },
    {
      level: 2,
      title: 'Intermediate Level',
      courses: [
        { code: 'CSE201', name: 'Data Structures', credits: 3, instructor: 'Dr. Laila Mahmoud' },
        { code: 'CSE202', name: 'Object-Oriented Programming', credits: 4, instructor: 'Dr. Omar Youssef' },
        { code: 'CSE203', name: 'Algorithms', credits: 3, instructor: 'Dr. Khaled Ahmed' },
        { code: 'CSE204', name: 'Discrete Mathematics', credits: 3, instructor: 'Dr. Hany Mohamed' },
        { code: 'MATH201', name: 'Probability & Statistics', credits: 3, instructor: 'Dr. Mona Hassan' },
        { code: 'CSE205', name: 'Web Development', credits: 3, instructor: 'Dr. Youssef Ali' },
        { code: 'ENG201', name: 'Technical Writing', credits: 3, instructor: 'Dr. Rania Ibrahim' },
        { code: 'PHYS201', name: 'Electronics', credits: 4, instructor: 'Dr. Sherif Mahmoud' }
      ]
    },
    {
      level: 3,
      title: 'Advanced Level',
      courses: [
        { code: 'CSE301', name: 'Computer Architecture', credits: 4, instructor: 'Dr. Sarah Ahmed' },
        { code: 'CSE302', name: 'Operating Systems', credits: 4, instructor: 'Dr. Mohamed Hassan' },
        { code: 'CSE303', name: 'Database Systems', credits: 3, instructor: 'Dr. Fatma Ali' },
        { code: 'CSE304', name: 'Computer Networks', credits: 3, instructor: 'Dr. Khaled Ibrahim' },
        { code: 'CSE305', name: 'Software Engineering', credits: 4, instructor: 'Dr. Amr Youssef' },
        { code: 'CSE306', name: 'Theory of Computation', credits: 3, instructor: 'Dr. Nabil Ahmed' },
        { code: 'MATH301', name: 'Numerical Analysis', credits: 3, instructor: 'Dr. Hoda Said' }
      ]
    },
    {
      level: 4,
      title: 'Specialization Year',
      courses: [
        { code: 'CSE401', name: 'Artificial Intelligence', credits: 4, instructor: 'Dr. Ahmed Farouk' },
        { code: 'CSE402', name: 'Compiler Design', credits: 3, instructor: 'Dr. Hossam Ali' },
        { code: 'CSE403', name: 'Machine Learning', credits: 4, instructor: 'Dr. Sara Hassan' },
        { code: 'CSE404', name: 'Cybersecurity', credits: 3, instructor: 'Dr. Tarek Mohamed' },
        { code: 'CSE405', name: 'Cloud Computing', credits: 3, instructor: 'Dr. Yasser Ibrahim' },
        { code: 'CSE406', name: 'IoT Systems', credits: 3, instructor: 'Dr. Marwa Ahmed' },
        { code: 'CSE499', name: 'Graduation Project', credits: 6, instructor: 'Various Supervisors' },
        { code: 'MGMT401', name: 'Project Management', credits: 4, instructor: 'Dr. Noha Mahmoud' }
      ]
    }
  ];

  // Flatten all courses from all levels
  const courses = [];
  for (const levelData of academicLevels) {
    for (const course of levelData.courses) {
      courses.push({
        title: course.name,
        code: course.code,
        description: `${course.name} - ${levelData.title} course covering essential topics and practical applications.`,
        instructor: course.instructor,
        level: levelData.level,
        credits: course.credits,
        totalMaterials: 30 + Math.floor(Math.random() * 20),
        totalTasks: 4 + Math.floor(Math.random() * 3),
      });
    }
  }

  const createdCourses = [];
  for (const courseData of courses) {
    const course = await prisma.course.create({
      data: courseData,
    });
    createdCourses.push(course);
  }

  console.log(`✅ Created ${createdCourses.length} courses across all academic levels`);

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
    const numTasks = course.totalTasks;
    for (let i = 0; i < numTasks; i++) {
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

  // Create Lectures for all courses
  const lecturesByCode = {
    'CSE301': [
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
