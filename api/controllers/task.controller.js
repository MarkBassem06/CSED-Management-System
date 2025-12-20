import prisma from '../lib/prisma.js';

export const finishTask = async (req, res) => {
    const { userId, taskId } = req.body;
    try {
      const updatedTask = await prisma.taskUserMap.updateMany({
        where: {
          userID: userId,
          taskDataID: taskId,
        },
        data: {
          isCompleted: true,
        },
      });
      return res.status(200).json({ updatedTask });
    } catch (err) {
        console.error('finishTask error', err);
        return res.status(500).json({ error: 'failed to finish task' });
    } 
}