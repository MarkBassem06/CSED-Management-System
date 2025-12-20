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

  // Academic Levels with all courses across 5 years (Level 0-4) based on department curriculum
  const academicLevels = [
    {
      level: 0,
      title: 'Preparatory Year',
      courses: [
        { code: 'MATH001', name: 'Mathematics 1', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'MECH001', name: 'Mechanics 1', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'PHYS001', name: 'Physics 1', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'DRAW001', name: 'Engineering Drawing 1', credits: 2, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'PROD001', name: 'Principles of Manufacturing Engineering', credits: 2, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'CS001', name: 'Computing and Programming', credits: 2, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'MATH002', name: 'Mathematics 2', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['MATH001'] },
        { code: 'MECH002', name: 'Mechanics 2', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['MECH001'] },
        { code: 'PHYS002', name: 'Physics 2', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['PHYS001'] },
        { code: 'DRAW002', name: 'Engineering Drawing 2', credits: 2, instructor: 'TBD', semester: 'Spring', prerequisites: ['DRAW001'] },
        { code: 'CHEM001', name: 'Engineering Chemistry', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: [] },
        { code: 'HIST001', name: 'History of Engineering and Technology', credits: 2, instructor: 'TBD', semester: 'Spring', prerequisites: [] }
      ]
    },
    {
      level: 1,
      title: 'First Year',
      courses: [
        { code: 'MATH101', name: 'Linear Algebra', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['MATH002'] },
        { code: 'MATH102', name: 'Probability Theory and Computer Applications', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['MATH002'] },
        { code: 'CS101', name: 'Programming 1', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS001'] },
        { code: 'CS102', name: 'Digital Logic Design', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['PHYS002'] },
        { code: 'EE101', name: 'Principles of Electrical Engineering', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['PHYS002'] },
        { code: 'HUM101', name: 'Computers and Society 1', credits: 2, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'MATH103', name: 'Differential Equations', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['MATH002', 'MATH101'] },
        { code: 'MATH104', name: 'Statistical Methods for Computing', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['MATH102'] },
        { code: 'CS103', name: 'Data Structures', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS101'] },
        { code: 'CS104', name: 'Digital Systems Design', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS102'] },
        { code: 'EE102', name: 'Electronic Devices and Circuits', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['EE101'] },
        { code: 'HUM102', name: 'Computers and Society 2', credits: 2, instructor: 'TBD', semester: 'Spring', prerequisites: ['HUM101'] }
      ]
    },
    {
      level: 2,
      title: 'Second Year',
      courses: [
        { code: 'CS201', name: 'Numerical Computing', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['MATH103'] },
        { code: 'CS202', name: 'Discrete Structures', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['MATH104'] },
        { code: 'CS203', name: 'Programming 2', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS103'] },
        { code: 'CS204', name: 'Computer Organization', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS104'] },
        { code: 'CS205', name: 'Human-Computer Interaction', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS101'] },
        { code: 'HUM201', name: 'General Culture (Elective)', credits: 2, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'CS206', name: 'Operations Research and Optimization Techniques', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS201'] },
        { code: 'CS207', name: 'Data Structures and Algorithms', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS202', 'CS203'] },
        { code: 'CS208', name: 'Programming Language Methodologies', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS203'] },
        { code: 'CS209', name: 'Fundamentals of Control Systems', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['MATH103', 'EE102'] },
        { code: 'CS210', name: 'Operating Systems', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS204'] },
        { code: 'HUM202', name: 'Technical Writing', credits: 2, instructor: 'TBD', semester: 'Spring', prerequisites: [] }
      ]
    },
    {
      level: 3,
      title: 'Third Year',
      courses: [
        { code: 'CS301', name: 'Design and Analysis of Algorithms', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS207'] },
        { code: 'CS302', name: 'Computer Networks', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS210'] },
        { code: 'CS303', name: 'Software Engineering', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS208', 'CS207'] },
        { code: 'CS304', name: 'Introduction to Artificial Intelligence', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS207', 'CS208'] },
        { code: 'CS305', name: 'Database Systems', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS207'] },
        { code: 'HUM301', name: 'Innovation and Entrepreneurship', credits: 2, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'CS306', name: 'Digital and Modern Control Systems', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS209'] },
        { code: 'CS307', name: 'Embedded Control Systems', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS209', 'CS204'] },
        { code: 'CS308', name: 'Computer Architecture', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS204'] },
        { code: 'ELEC301', name: 'Elective 1', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: [] },
        { code: 'ELEC302', name: 'Elective 2', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: [] },
        { code: 'HUM302', name: 'Critical Thinking', credits: 2, instructor: 'TBD', semester: 'Spring', prerequisites: [] }
      ]
    },
    {
      level: 4,
      title: 'Fourth Year',
      courses: [
        { code: 'CS401', name: 'Introduction to Compilers', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS303', 'CS301'] },
        { code: 'CS402', name: 'Parallel and Distributed Computing', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS308', 'CS302'] },
        { code: 'ELEC401', name: 'Elective 3', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'ELEC402', name: 'Elective 4', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'HUM401', name: 'Contemporary Issues (Elective)', credits: 2, instructor: 'TBD', semester: 'Fall', prerequisites: [] },
        { code: 'GP401', name: 'Graduation Project 1', credits: 3, instructor: 'TBD', semester: 'Fall', prerequisites: ['CS303'] },
        { code: 'CS403', name: 'Computer Systems Security', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS302', 'CS210'] },
        { code: 'CS404', name: 'Information Theory and Multimedia Processing', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['CS301', 'CS302'] },
        { code: 'ELEC403', name: 'Elective 5', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: [] },
        { code: 'ELEC404', name: 'Elective 6', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: [] },
        { code: 'HUM402', name: 'Law and Ethics in Engineering', credits: 2, instructor: 'TBD', semester: 'Spring', prerequisites: [] },
        { code: 'GP402', name: 'Graduation Project 2', credits: 3, instructor: 'TBD', semester: 'Spring', prerequisites: ['GP401'] }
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
        prerequisites: course.prerequisites || [],
        semester: course.semester || 'Fall',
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
    'CS308': [
      { title: 'Introduction to Computer Architecture', week: 1, duration: 45, status: 'completed' },
      { title: 'Data Representation', week: 2, duration: 50, status: 'completed' },
      { title: 'CPU Design and Organization', week: 3, duration: 48, status: 'completed' },
      { title: 'Memory Hierarchy', week: 4, duration: 52, status: 'current' },
      { title: 'Cache Memory Systems', week: 5, duration: 45, status: 'locked' },
      { title: 'I/O Systems', week: 6, duration: 50, status: 'locked' },
    ],
    'CS210': [
      { title: 'Introduction to Operating Systems', week: 1, duration: 45, status: 'completed' },
      { title: 'Process Management', week: 2, duration: 50, status: 'completed' },
      { title: 'CPU Scheduling Algorithms', week: 3, duration: 48, status: 'current' },
      { title: 'Process Synchronization', week: 4, duration: 52, status: 'locked' },
      { title: 'Deadlocks', week: 5, duration: 45, status: 'locked' },
      { title: 'Memory Management', week: 6, duration: 50, status: 'locked' },
      { title: 'Virtual Memory', week: 7, duration: 55, status: 'locked' },
      { title: 'File Systems Interface', week: 8, duration: 48, status: 'locked' },
    ],
    'CS305': [
      { title: 'Database Fundamentals', week: 1, duration: 45, status: 'completed' },
      { title: 'Relational Model', week: 2, duration: 50, status: 'completed' },
      { title: 'SQL Basics', week: 3, duration: 48, status: 'current' },
      { title: 'Advanced SQL', week: 4, duration: 52, status: 'locked' },
      { title: 'Database Design', week: 5, duration: 45, status: 'locked' },
      { title: 'Normalization', week: 6, duration: 50, status: 'locked' },
    ],
    'CS302': [
      { title: 'Introduction to Networks', week: 1, duration: 45, status: 'completed' },
      { title: 'Network Protocols', week: 2, duration: 50, status: 'completed' },
      { title: 'TCP/IP Stack', week: 3, duration: 48, status: 'completed' },
      { title: 'Network Security', week: 4, duration: 52, status: 'current' },
      { title: 'Routing Algorithms', week: 5, duration: 45, status: 'locked' },
    ],
    'CS103': [
      { title: 'Arrays and Linked Lists', week: 1, duration: 45, status: 'completed' },
      { title: 'Stacks and Queues', week: 2, duration: 50, status: 'completed' },
      { title: 'Trees and Binary Search Trees', week: 3, duration: 48, status: 'completed' },
      { title: 'Graph Algorithms', week: 4, duration: 52, status: 'completed' },
      { title: 'Sorting Algorithms', week: 5, duration: 45, status: 'completed' },
      { title: 'Hash Tables', week: 6, duration: 50, status: 'completed' },
    ],
    'CS203': [
      { title: 'Introduction to Programming 2', week: 1, duration: 45, status: 'completed' },
      { title: 'Advanced OOP Concepts', week: 2, duration: 50, status: 'completed' },
      { title: 'Inheritance and Polymorphism', week: 3, duration: 48, status: 'completed' },
      { title: 'Exception Handling', week: 4, duration: 52, status: 'completed' },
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
    'CS308': [
      { title: 'Lab 1: Binary Arithmetic', due: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Assembly Language Programming', due: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: CPU Simulation', due: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Cache Memory Analysis', due: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000) },
    ],
    'CS210': [
      { title: 'Lab 1: Linux Commands and Shell Scripting', due: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Process Creation and Management', due: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: CPU Scheduling Simulation', due: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Synchronization Problems', due: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000) },
    ],
    'CS305': [
      { title: 'Lab 1: SQL Basics', due: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Database Design', due: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: Advanced Queries', due: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Transaction Management', due: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000) },
    ],
    'CS302': [
      { title: 'Lab 1: Network Configuration', due: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Socket Programming', due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: Network Security', due: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
    ],
    'CS103': [
      { title: 'Lab 1: Linked List Implementation', due: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 2: Stack and Queue', due: new Date(Date.now() - 23 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 3: Binary Search Tree', due: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000) },
      { title: 'Lab 4: Graph Traversal', due: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) },
    ],
    'CS203': [
      { title: 'Lab 1: Programming 2 Basics', due: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000) },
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
    'CS308': [
      { title: 'Problem Set 1: Architecture Fundamentals', questions: 10 },
      { title: 'Problem Set 2: CPU Design', questions: 12 },
      { title: 'Problem Set 3: Memory Systems', questions: 15 },
      { title: 'Problem Set 4: Cache Analysis', questions: 14 },
    ],
    'CS210': [
      { title: 'Problem Set 1: OS Fundamentals', questions: 10 },
      { title: 'Problem Set 2: Process Scheduling', questions: 12 },
      { title: 'Problem Set 3: Synchronization', questions: 15 },
      { title: 'Problem Set 4: Memory Management', questions: 14 },
    ],
    'CS305': [
      { title: 'Problem Set 1: SQL Practice', questions: 20 },
      { title: 'Problem Set 2: Database Design', questions: 15 },
      { title: 'Problem Set 3: Normalization', questions: 18 },
    ],
    'CS302': [
      { title: 'Problem Set 1: Network Basics', questions: 12 },
      { title: 'Problem Set 2: TCP/IP', questions: 15 },
      { title: 'Problem Set 3: Routing', questions: 13 },
    ],
    'CS103': [
      { title: 'Problem Set 1: Arrays and Lists', questions: 20 },
      { title: 'Problem Set 2: Trees', questions: 18 },
      { title: 'Problem Set 3: Graphs', questions: 16 },
    ],
    'CS203': [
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
    'CS308': [
      { title: 'Midterm Exam', date: new Date('2025-11-15') },
      { title: 'Final Exam', date: new Date('2026-01-20') },
    ],
    'CS210': [
      { title: 'Midterm Exam', date: new Date('2025-11-18') },
      { title: 'Final Exam', date: new Date('2026-01-22') },
    ],
    'CS305': [
      { title: 'Midterm Exam', date: new Date('2025-11-20') },
      { title: 'Final Exam', date: new Date('2026-01-25') },
    ],
    'CS302': [
      { title: 'Midterm Exam', date: new Date('2025-11-22') },
      { title: 'Final Exam', date: new Date('2026-01-27') },
    ],
    'CS103': [
      { title: 'Midterm Exam', date: new Date('2025-06-10') },
      { title: 'Final Exam', date: new Date('2025-08-15') },
    ],
    'CS203': [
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
    'CS308': [
      { title: 'Welcome to Computer Architecture', content: 'Welcome to CS308! Please review the syllabus and prepare for our first lecture.' },
      { title: 'Lab 2 Extended Deadline', content: 'The deadline for Lab 2 has been extended by 3 days due to technical issues.' },
    ],
    'CS210': [
      { title: 'Course Introduction', content: 'Welcome to Operating Systems! This course will cover fundamental OS concepts.' },
      { title: 'Midterm Exam Announcement', content: 'The midterm exam will be held on November 18th. It will cover weeks 1-6 material.' },
    ],
    'CS305': [
      { title: 'Database Systems Overview', content: 'Welcome! We will be using PostgreSQL for practical exercises.' },
    ],
    'CS302': [
      { title: 'Networks Course Start', content: 'Welcome to Computer Networks! Please install Wireshark for network analysis labs.' },
    ],
    'CS103': [
      { title: 'Data Structures - Course Complete', content: 'Congratulations on completing the course! Final grades will be posted soon.' },
    ],
    'CS203': [
      { title: 'Programming 2 Course Complete', content: 'Great work everyone! Check your final project grades in the portal.' },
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
    'CS308': [
      { title: 'Computer Organization and Design', description: 'Patterson & Hennessy - Classic textbook on computer architecture', url: 'https://www.example.com/ref1' },
      { title: 'Digital Design and Computer Architecture', description: 'Harris & Harris - Modern approach to digital design', url: 'https://www.example.com/ref2' },
    ],
    'CS210': [
      { title: 'Operating System Concepts', description: 'Silberschatz, Galvin, Gagne - The dinosaur book', url: 'https://www.example.com/ref3' },
      { title: 'Modern Operating Systems', description: 'Tanenbaum - Comprehensive OS textbook', url: 'https://www.example.com/ref4' },
    ],
    'CS305': [
      { title: 'Database System Concepts', description: 'Silberschatz, Korth, Sudarshan - Fundamental database concepts', url: 'https://www.example.com/ref5' },
      { title: 'SQL Tutorial', description: 'W3Schools SQL reference and tutorials', url: 'https://www.w3schools.com/sql/' },
    ],
    'CS302': [
      { title: 'Computer Networks', description: 'Tanenbaum & Wetherall - Classic networks textbook', url: 'https://www.example.com/ref6' },
      { title: 'TCP/IP Illustrated', description: 'Stevens - Detailed TCP/IP protocol analysis', url: 'https://www.example.com/ref7' },
    ],
    'CS103': [
      { title: 'Introduction to Algorithms', description: 'Cormen, Leiserson, Rivest, Stein - CLRS', url: 'https://www.example.com/ref8' },
      { title: 'Data Structures and Algorithms in Java', description: 'Goodrich & Tamassia - Java implementation', url: 'https://www.example.com/ref9' },
    ],
    'CS203': [
      { title: 'Effective Programming', description: 'Best practices for programming', url: 'https://www.example.com/ref10' },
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
  console.log(`📚 Total Courses: ${createdCourses.length} (across 5 academic levels)`);
  console.log(`📝 Tasks: ${allTasks.length}`);
  console.log(`🎓 Lectures: Created for all courses`);
  console.log(`🔬 Labs: Created for applicable courses`);
  console.log(`📄 Problem Sheets: Created for applicable courses`);
  console.log(`📝 Exams: Created for applicable courses`);
  console.log(`📢 Announcements: Created for applicable courses`);
  console.log(`📚 References: Created for applicable courses`);
  console.log(`🔗 User Enrollments: ${enrollmentData.length}`);
  console.log('\n🎯 Academic Levels:');
  console.log('Level 0 (Preparatory Year): 12 courses');
  console.log('Level 1 (First Year): 12 courses');
  console.log('Level 2 (Second Year): 12 courses');
  console.log('Level 3 (Third Year): 12 courses');
  console.log('Level 4 (Fourth Year): 12 courses');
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
