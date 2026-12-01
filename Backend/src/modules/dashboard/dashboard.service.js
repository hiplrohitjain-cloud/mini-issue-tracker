
import prisma from "../../config/database.js";

export const getDashboardStats = async (userId) => {
  const now = new Date();

  const [
    total,
    completed,
    pending,
    inProgress,
    overdue
  ] = await Promise.all([
    prisma.task.count({
      where: { userId }
    }),

    prisma.task.count({
      where: {
        userId,
        status: "DONE"
      }
    }),

    prisma.task.count({
      where: {
        userId,
        status: "TODO"
      }
    }),

    prisma.task.count({
      where: {
        userId,
        status: "IN_PROGRESS"
      }
    }),

    prisma.task.count({
      where: {
        userId,
        status: { not: "DONE" },
        dueDate: { lt: now }
      }
    })
  ]);

  return {
    total,
    completed,
    pending,
    inProgress,
    overdue
  };
};
