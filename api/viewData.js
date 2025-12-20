import { PrismaClient } from './generated/prisma/index.js';

const prisma = new PrismaClient();

async function viewData() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('📊 CSED MANAGEMENT SYSTEM - DATABASE OVERVIEW');
  console.log('═══════════════════════════════════════════════════════════\n');

  // Get all users with their enrollments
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

  for (const user of users) {
    console.log(`👤 USER: ${user.username} (${user.email})`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Level: ${user.level} - ${user.currentLevelName}`);
    console.log(`   Progress: ${user.overallProgress}%`);
    console.log(`   Study Streak: ${user.streak} days`);
    console.log(`   Completed Tasks: ${user.completedTasksCount}`);
    console.log(`   Total Credits: ${user.totalCreditsEarned}`);
    console.log(`\n   📚 ENROLLED COURSES (${user.userCourses.length}):`);
    
    for (const enrollment of user.userCourses) {
      const status = enrollment.isCompleted ? '✅ Completed' : '🔄 In Progress';
      console.log(`      • ${enrollment.course.code} - ${enrollment.course.title}`);
      console.log(`        Status: ${status} | Progress: ${enrollment.progress}%`);
      if (enrollment.completedAt) {
        console.log(`        Completed on: ${enrollment.completedAt.toLocaleDateString()}`);
      }
    }

    // Get pending tasks
    const pendingTasks = user.MyTasks.filter(t => !t.isCompleted);
    const completedTasks = user.MyTasks.filter(t => t.isCompleted);
    
    console.log(`\n   📝 TASK SUMMARY:`);
    console.log(`      Total Tasks: ${user.MyTasks.length}`);
    console.log(`      Completed: ${completedTasks.length}`);
    console.log(`      Pending: ${pendingTasks.length}`);
    
    if (pendingTasks.length > 0) {
      console.log(`\n   ⏰ UPCOMING TASKS:`);
      const sortedPending = pendingTasks
        .sort((a, b) => new Date(a.taskData.deadline) - new Date(b.taskData.deadline))
        .slice(0, 5);
      
      for (const task of sortedPending) {
        const daysUntil = Math.ceil((new Date(task.taskData.deadline) - new Date()) / (1000 * 60 * 60 * 24));
        const priorityIcon = task.taskData.priority === 'high' ? '🔴' : task.taskData.priority === 'medium' ? '🟡' : '🟢';
        console.log(`      ${priorityIcon} ${task.taskData.title}`);
        console.log(`         Course: ${task.taskData.course.code} | Deadline: ${task.taskData.deadline.toLocaleDateString()} (${daysUntil} days)`);
      }
    }
    
    console.log('\n───────────────────────────────────────────────────────────\n');
  }

  // Display all courses
  const courses = await prisma.course.findMany({
    include: {
      tasks: true,
      lectures: true,
      userCourses: true,
    },
  });

  console.log('\n📚 ALL COURSES:\n');
  for (const course of courses) {
    console.log(`   ${course.code} - ${course.title}`);
    console.log(`   Level: ${course.level} | Credits: ${course.credits} | Instructor: ${course.instructor}`);
    console.log(`   Description: ${course.description}`);
    console.log(`   Tasks: ${course.tasks.length} | Materials: ${course.totalMaterials} | Lectures: ${course.lectures.length}`);
    console.log(`   Enrolled Students: ${course.userCourses.length}`);
    console.log('');
  }

  // Display task details
  const allTasks = await prisma.taskData.findMany({
    include: {
      course: true,
      taskUserMaps: true,
    },
  });

  console.log('\n📝 ALL TASKS:\n');
  for (const task of allTasks) {
    console.log(`   ${task.title}`);
    console.log(`   Course: ${task.course.code} | Priority: ${task.priority} | Deadline: ${task.deadline.toLocaleDateString()}`);
    console.log(`   Completion: ${task.taskUserMaps.filter(t => t.isCompleted).length}/${task.taskUserMaps.length} students`);
    console.log('');
  }

  // Display lectures for Operating Systems
  const osLectures = await prisma.lecture.findMany({
    include: {
      course: true,
    },
    orderBy: {
      week: 'asc',
    },
  });

  if (osLectures.length > 0) {
    console.log('\n🎓 LECTURE MATERIALS (Operating Systems):\n');
    for (const lecture of osLectures) {
      const statusIcon = lecture.status === 'completed' ? '✅' : lecture.status === 'current' ? '▶️' : '🔒';
      console.log(`   ${statusIcon} Week ${lecture.week}: ${lecture.title} (${lecture.duration} min)`);
      console.log(`      Slides: ${lecture.slidesUrl}`);
      if (lecture.videoUrl) {
        console.log(`      Video: ${lecture.videoUrl}`);
      }
    }
  }

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('✨ Data Overview Complete!');
  console.log('═══════════════════════════════════════════════════════════\n');

  // Export data to JSON for easy frontend integration
  const exportData = {
    users: users.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      level: u.level,
      currentLevelName: u.currentLevelName,
      overallProgress: u.overallProgress,
      streak: u.streak,
      completedTasksCount: u.completedTasksCount,
      totalCreditsEarned: u.totalCreditsEarned,
      enrolledCoursesCount: u.userCourses.length,
    })),
    courses: courses.map(c => ({
      id: c.id,
      code: c.code,
      title: c.title,
      description: c.description,
      instructor: c.instructor,
      level: c.level,
      credits: c.credits,
      totalTasks: c.tasks.length,
      totalMaterials: c.totalMaterials,
      enrolledStudents: c.userCourses.length,
    })),
    taskCount: allTasks.length,
    lectureCount: osLectures.length,
  };

  console.log('\n📄 QUICK REFERENCE DATA FOR FRONTEND:\n');
  console.log('Login Credentials:');
  console.log('  User 1: ahmed@student.edu / password123');
  console.log('  User 2: sara@student.edu / password123');
  console.log('');
  console.log('User IDs for API calls:');
  users.forEach(u => {
    console.log(`  ${u.username}: ${u.id}`);
  });
  console.log('');
  console.log('Course IDs:');
  courses.forEach(c => {
    console.log(`  ${c.code}: ${c.id}`);
  });
  console.log('\n');
}

viewData()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
