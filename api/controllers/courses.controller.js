import prisma from '../lib/prisma.js';

export const getAllCourses = async (req, res) => {
    try {
        const courses = await prisma.course.findMany({
            select: {
                id: true,
                title: true,
                code: true,
                description: true,
                instructor: true,
                credits: true,
                level: true,
                createdAt: true,
            },
        });
        return res.status(200).json({ courses });
    }
    catch (err) {
        console.error('getAllCourses error', err);
        return res.status(500).json({ error: 'failed to fetch courses' });
    }
}

export const getCourseById = async (req, res) => {
    const courseId = req.params.id; // Get course ID from route parameter
    try {
        const course = await prisma.course.findUnique({
            where: { id: courseId },
            select: {
                id: true,
                title: true,
                code: true,
                description: true,
                instructor: true,
                credits: true,
                level: true,
                totalTasks: true,
                totalMaterials: true,
                createdAt: true,
                tasks: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        deadline: true,
                        priority: true,
                    },
                },
                lectures: {
                    select: {
                        id: true,
                        title: true,
                        slidesUrl: true,
                        videoUrl: true,
                        week: true,
                        duration: true,
                        status: true,
                    },
                },
            },
        });
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        return res.status(200).json({ course });
    } catch (err) {
        console.error('getCourseById error', err);
        return res.status(500).json({ error: 'failed to fetch course' });
    }
}