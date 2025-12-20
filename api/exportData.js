import { PrismaClient } from './generated/prisma/index.js';
import fs from 'fs';

const prisma = new PrismaClient();

async function exportData() {
  console.log('🚀 Starting database export...');

  // Fetch all data with relations
  const users = await prisma.user.findMany({
    include: {
      userCourses: {
        include: {
          course: true,
        },
      },
      MyTasks: {
        include: {
          taskData: {
            include: {
              course: true,
            },
          },
        },
      },
    },
  });

  const courses = await prisma.course.findMany({
    include: {
      tasks: true,
      lectures: true,
      labs: true,
      sheets: true,
      exams: true,
      announcements: true,
      references: true,
      userCourses: true,
    },
  });

  const allTasks = await prisma.taskData.findMany({
    include: {
      course: true,
      taskUserMaps: true,
    },
  });

  const taskUserMaps = await prisma.taskUserMap.findMany();

  // Academic Levels structure
  const academicLevels = [
    {
      level: 1,
      title: 'Foundation Year',
      description: 'Introduction to core engineering and programming concepts',
      totalCredits: 28,
      courses: [
        { code: 'CSE101', name: 'Introduction to Programming' },
        { code: 'CSE102', name: 'Digital Logic Design' },
        { code: 'MATH101', name: 'Calculus I' },
        { code: 'PHYS101', name: 'Physics I' },
        { code: 'ENG101', name: 'English Communication' },
        { code: 'CSE103', name: 'Computer Organization' },
        { code: 'MATH102', name: 'Linear Algebra' },
        { code: 'HUM101', name: 'Engineering Ethics' },
      ],
    },
    {
      level: 2,
      title: 'Intermediate Level',
      description: 'Building on fundamentals with data structures and software engineering',
      totalCredits: 26,
      courses: [
        { code: 'CSE201', name: 'Data Structures' },
        { code: 'CSE202', name: 'Object-Oriented Programming' },
        { code: 'CSE203', name: 'Algorithms' },
        { code: 'CSE204', name: 'Discrete Mathematics' },
        { code: 'MATH201', name: 'Probability & Statistics' },
        { code: 'CSE205', name: 'Web Development' },
        { code: 'ENG201', name: 'Technical Writing' },
        { code: 'PHYS201', name: 'Electronics' },
      ],
    },
    {
      level: 3,
      title: 'Advanced Level',
      description: 'Advanced topics in systems, databases, and networks',
      totalCredits: 28,
      courses: [
        { code: 'CSE301', name: 'Computer Architecture' },
        { code: 'CSE302', name: 'Operating Systems' },
        { code: 'CSE303', name: 'Database Systems' },
        { code: 'CSE304', name: 'Computer Networks' },
        { code: 'CSE305', name: 'Software Engineering' },
        { code: 'CSE306', name: 'Theory of Computation' },
        { code: 'MATH301', name: 'Numerical Analysis' },
      ],
    },
    {
      level: 4,
      title: 'Specialization Year',
      description: 'Advanced specialization courses and graduation project',
      totalCredits: 30,
      courses: [
        { code: 'CSE401', name: 'Artificial Intelligence' },
        { code: 'CSE402', name: 'Compiler Design' },
        { code: 'CSE403', name: 'Machine Learning' },
        { code: 'CSE404', name: 'Cybersecurity' },
        { code: 'CSE405', name: 'Cloud Computing' },
        { code: 'CSE406', name: 'IoT Systems' },
        { code: 'CSE499', name: 'Graduation Project' },
        { code: 'MGMT401', name: 'Project Management' },
      ],
    },
  ];

  // Format the data
  const exportObj = {
    metadata: {
      exportDate: new Date().toISOString(),
      description: 'CSED Management System - Complete Database Export',
      totalUsers: users.length,
      totalCourses: courses.length,
      totalTasks: allTasks.length,
      totalLectures: courses.reduce((sum, c) => sum + c.lectures.length, 0),
      totalLabs: courses.reduce((sum, c) => sum + c.labs.length, 0),
      totalSheets: courses.reduce((sum, c) => sum + c.sheets.length, 0),
      totalExams: courses.reduce((sum, c) => sum + c.exams.length, 0),
      totalAnnouncements: courses.reduce((sum, c) => sum + c.announcements.length, 0),
      totalReferences: courses.reduce((sum, c) => sum + c.references.length, 0),
      totalEnrollments: users.reduce((sum, u) => sum + u.userCourses.length, 0),
      totalTaskAssignments: taskUserMaps.length,
    },
    academicLevels,
    users: users.map((user) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      password: user.password,
      avatar: user.avatar,
      level: user.level,
      currentLevelName: user.currentLevelName,
      overallProgress: user.overallProgress,
      streak: user.streak,
      completedTasksCount: user.completedTasksCount,
      totalCreditsEarned: user.totalCreditsEarned,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt,
      enrolledCourses: user.userCourses.map((uc) => ({
        courseId: uc.courseId,
        courseCode: uc.course.code,
        courseName: uc.course.title,
        progress: uc.progress,
        isCompleted: uc.isCompleted,
        enrolledAt: uc.enrolledAt,
        completedAt: uc.completedAt,
      })),
      tasks: user.MyTasks.map((task) => ({
        taskMapId: task.id,
        taskDataId: task.taskDataID,
        taskTitle: task.taskData.title,
        courseCode: task.taskData.course.code,
        isCompleted: task.isCompleted,
        deadline: task.taskData.deadline,
        priority: task.taskData.priority,
      })),
    })),
    courses: courses.map((course) => ({
      id: course.id,
      code: course.code,
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      level: course.level,
      credits: course.credits,
      totalMaterials: course.totalMaterials,
      totalTasks: course.totalTasks,
      createdAt: course.createdAt,
      lectures: course.lectures.map((l) => ({
        id: l.id,
        title: l.title,
        week: l.week,
        duration: l.duration,
        status: l.status,
        slidesUrl: l.slidesUrl,
        videoUrl: l.videoUrl,
        createdAt: l.createdAt,
      })),
      labs: course.labs.map((l) => ({
        id: l.id,
        title: l.title,
        labUrl: l.labUrl,
        createdAt: l.createdAt,
      })),
      sheets: course.sheets.map((s) => ({
        id: s.id,
        title: s.title,
        sheetUrl: s.sheetUrl,
        createdAt: s.createdAt,
      })),
      exams: course.exams.map((e) => ({
        id: e.id,
        title: e.title,
        examUrl: e.examUrl,
        date: e.date,
      })),
      announcements: course.announcements.map((a) => ({
        id: a.id,
        title: a.title,
        content: a.content,
        createdAt: a.createdAt,
      })),
      references: course.references.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        referenceurl: r.referenceurl,
      })),
      enrolledStudents: course.userCourses.map((uc) => ({
        userId: uc.userId,
        progress: uc.progress,
        isCompleted: uc.isCompleted,
      })),
    })),
    tasks: allTasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      courseId: task.courseID,
      courseCode: task.course.code,
      deadline: task.deadline,
      priority: task.priority,
      createdAt: task.createdAt,
      completionRate: task.taskUserMaps.length
        ? Math.round((task.taskUserMaps.filter((t) => t.isCompleted).length / task.taskUserMaps.length) * 100)
        : 0,
    })),
  };

  // Write to file
  fs.writeFileSync('user-data.json', JSON.stringify(exportObj, null, 2));

  console.log('✅ Data exported successfully to user-data.json!');
  console.log('\n📊 Export Summary:');
  console.log(`   Users: ${exportObj.metadata.totalUsers}`);
  console.log(`   Courses: ${exportObj.metadata.totalCourses}`);
  console.log(`   Tasks: ${exportObj.metadata.totalTasks}`);
  console.log(`   Lectures: ${exportObj.metadata.totalLectures}`);
  console.log(`   Labs: ${exportObj.metadata.totalLabs}`);
  console.log(`   Sheets: ${exportObj.metadata.totalSheets}`);
  console.log(`   Exams: ${exportObj.metadata.totalExams}`);
  console.log(`   Announcements: ${exportObj.metadata.totalAnnouncements}`);
  console.log(`   References: ${exportObj.metadata.totalReferences}`);
  console.log(`   Enrollments: ${exportObj.metadata.totalEnrollments}`);
  console.log(`   Task Assignments: ${exportObj.metadata.totalTaskAssignments}`);
}

exportData()
  .catch((e) => {
    console.error('❌ Error exporting data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
