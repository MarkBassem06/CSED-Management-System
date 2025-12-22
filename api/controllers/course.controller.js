import prisma from "../lib/prisma.js";

export const enrollInCourse = async (req, res) => {
  const { userId, courseId } = req.body;
  try {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        code: true,
        title: true,
        prerequisites: true,
        level: true,
      },
    });

    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    const existingEnrollment = await prisma.userCourse.findFirst({
      where: {
        userId: userId,
        courseId: courseId,
      },
    });

    if (existingEnrollment) {
      return res.status(400).json({ error: "Already enrolled in this course" });
    }

    if (course.prerequisites && course.prerequisites.length > 0) {
      const completedCoursesData = await prisma.userCourse.findMany({
        where: {
          userId: userId,
          isCompleted: true,
        },
        select: {
          course: {
            select: { code: true },
          },
        },
      });
      
      // Extract just the course codes from the nested structure
      const completedCoursesCodes = completedCoursesData.map(uc => uc.course.code);
      
      // Check which prerequisites are missing
      const missingPrereqs = course.prerequisites.filter(
        (prereq) => !completedCoursesCodes.includes(prereq)
      );

      if (missingPrereqs.length > 0) {
        return res.status(400).json({
          error: "Prerequisites not met",
          missingPrerequisites: missingPrereqs,
          message: `You must complete the following courses first: ${missingPrereqs.join(
            ", "
          )}`,
        });
      }
    }
    const enrollment = await prisma.userCourse.create({
      data: {
        userId: userId,
        courseId: courseId,
        progress: 0,
        isCompleted: false,
        enrolledAt: new Date(),
        completedAt: null,
      },
      include: {
        course: {
          select: {
            code: true,
            title: true,
            credits: true,
            instructor: true,
            level: true,
          },
        },
      },
    });

    // Automatically assign all course tasks to the user
    const courseTasks = await prisma.taskData.findMany({
      where: { courseID: courseId },
      select: { id: true },
    });

    let assignedCount = 0;
    if (courseTasks.length > 0) {
      for (const task of courseTasks) {
        try {
          await prisma.taskUserMap.create({
            data: {
              userID: userId,
              taskDataID: task.id,
              isCompleted: false,
            }
          });
          assignedCount++;
        } catch (error) {
          // Skip if already exists
          if (!error.code || error.code !== 'P2002') {
            console.error('Error assigning task:', error);
          }
        }
      }
    }

    return res.status(200).json({
      message: "Successfully enrolled in course",
      enrollment,
      tasksAssigned: assignedCount,
    });
  } catch (err) {
    console.error("enrollInCourse error", err);
    return res.status(500).json({ error: "Failed to enroll in course" });
  }
};
