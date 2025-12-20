import prisma from '../lib/prisma.js';

export const getAllLevels = async (req, res) => {
    try {
        const levels = await prisma.level.findMany({
            select: {
                id: true,
                level: true,
                title: true,
                createdAt: true,
                courses: {
                    select: {
                        id: true,
                        code: true,
                        title: true,
                        description: true,
                        instructor: true,
                        credits: true,
                    },
                },
            },
            orderBy: {
                level: 'asc',
            },
        });
        return res.status(200).json({ levels });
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
                courses: {
                    select: {
                        id: true,
                        code: true,
                        title: true,
                        description: true,
                        instructor: true,
                        credits: true,
                    },
                },
            },
        });
        if (!level) {
            return res.status(404).json({ message: 'Level not found' });
        }
        return res.status(200).json({ level });
    } catch (err) {
        console.error('getLevelById error', err);
        return res.status(500).json({ error: 'failed to fetch level' });
    }
}