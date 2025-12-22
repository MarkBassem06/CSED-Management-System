import prisma from './lib/prisma.js';

async function syncUserTasks() {
  try {
    console.log('Starting task sync for all enrolled users...');
    
    // Get all user enrollments
    const enrollments = await prisma.userCourse.findMany({
      select: {
        userId: true,
        courseId: true,
        user: {
          select: { username: true }
        },
        course: {
          select: { code: true, title: true }
        }
      }
    });

    console.log(`Found ${enrollments.length} enrollments to process`);
    let totalTasksAssigned = 0;

    for (const enrollment of enrollments) {
      // Get all tasks for this course
      const courseTasks = await prisma.taskData.findMany({
        where: { courseID: enrollment.courseId },
        select: { id: true, title: true }
      });

      if (courseTasks.length === 0) {
        console.log(`  No tasks found for ${enrollment.course.code} - ${enrollment.course.title}`);
        continue;
      }

      // Create task assignments for this user
      let assignedCount = 0;
      for (const task of courseTasks) {
        try {
          await prisma.taskUserMap.create({
            data: {
              userID: enrollment.userId,
              taskDataID: task.id,
              isCompleted: false,
            }
          });
          assignedCount++;
        } catch (error) {
          // Skip if already exists (unique constraint error)
          if (!error.code || error.code !== 'P2002') {
            console.error(`    Error assigning task ${task.title}:`, error.message);
          }
        }
      }
      const result = { count: assignedCount };

      if (result.count > 0) {
        console.log(`  ✓ Assigned ${result.count} tasks from ${enrollment.course.code} to ${enrollment.user.username}`);
        totalTasksAssigned += result.count;
      }
    }

    console.log(`\n✅ Task sync complete! Total tasks assigned: ${totalTasksAssigned}`);
    
  } catch (error) {
    console.error('Error syncing tasks:', error);
  } finally {
    await prisma.$disconnect();
  }
}

syncUserTasks();
