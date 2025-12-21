import prisma from '../lib/prisma.js';

export const getAllLevels = async (req, res) => {
    try {
        const levels = await prisma.level.findMany({
            select: {
                id: true,
                level: true,
                title: true,
                createdAt: true,
            },
            orderBy: {
                level: 'asc',
            },
        });

        // Fetch courses for each level separately
        const levelsWithCourses = await Promise.all(
            levels.map(async (level) => {
                const courses = await prisma.course.findMany({
                    where: { level: level.level },
                    select: {
                        id: true,
                        code: true,
                        title: true,
                        description: true,
                        instructor: true,
                        credits: true,
                    },
                });
                return { ...level, courses };
            })
        );

        return res.status(200).json({ levels: levelsWithCourses });
    }
    catch (err) {
        console.error('getAllLevels error', err);
        return res.status(500).json({ error: 'failed to fetch levels' });
    }
}
export const getLevelById = async (req, res) => {
    const levelId = req.params.id; // Get level ID from route parameter
    try {
        const level = await prisma.level.findUnique({
            where: { id: levelId },
            select: {
                id: true,
                level: true,
                title: true,
                createdAt: true,
            },
        });
        
        if (!level) {
            return res.status(404).json({ message: 'Level not found' });
        }

        // Fetch courses for this level
        const courses = await prisma.course.findMany({
            where: { level: level.level },
            select: {
                id: true,
                code: true,
                title: true,
                description: true,
                instructor: true,
                credits: true,
            },
        });

        return res.status(200).json({ level: { ...level, courses } });
    } catch (err) {
        console.error('getLevelById error', err);
        return res.status(500).json({ error: 'failed to fetch level' });
    }
}