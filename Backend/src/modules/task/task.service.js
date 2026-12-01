
import prisma from "../../config/database.js";

export const createTask = async (userId, data) => {
  const now = new Date();
  let parsedDueDate = null;

  if (data.dueDate) {
    parsedDueDate = new Date(data.dueDate);
    if (parsedDueDate < now) {
      return {
        error: "Due date cannot be earlier than the current date and time",
        statusCode: 400
      };
    }
  }

  const targetStatus = data.status || "TODO";

  return prisma.$transaction(async (tx) => {
    const existingTitle = await tx.task.findFirst({
      where: {
        userId,
        title: { equals: data.title, mode: "insensitive" }
      },
      select: { id: true }
    });

    if (existingTitle) {
      return {
        error: "A task with this title already exists",
        statusCode: 409
      };
    }

    const lastTask = await tx.task.findFirst({
      where: {
        userId,
        status: targetStatus
      },
      orderBy: {
        position: "desc"
      },
      select: {
        position: true
      }
    });

    const nextPosition = lastTask ? lastTask.position + 1 : 1;
    const targetPosition =
      data.position === undefined
        ? nextPosition
        : Math.min(data.position, nextPosition);

    if (targetPosition < nextPosition) {
      await tx.task.updateMany({
        where: {
          userId,
          status: targetStatus,
          position: { gte: targetPosition }
        },
        data: {
          position: { increment: 1 }
        }
      });
    }

    const task = await tx.task.create({
      data: {
        title: data.title,
        description: data.description ?? null,
        status: targetStatus,
        priority: data.priority || "MEDIUM",
        dueDate: parsedDueDate,
        position: targetPosition,
        userId,
        createdAt: now
      }
    });

    return { task };
  });
};

export const getTasks = async (userId, filters) => {
  const {
    search,
    status,
    priority,
    sortBy,
    order,
    page,
    limit
  } = filters;

  const where = {
    userId,
    ...(status && { status }),
    ...(priority && { priority }),
    ...(search && {
      OR: [
        {
          title: {
            contains: search,
            mode: "insensitive"
          }
        },
        {
          description: {
            contains: search,
            mode: "insensitive"
          }
        }
      ]
    })
  };

  const [tasks, total] = await prisma.$transaction([
    prisma.task.findMany({
      where,
      orderBy: [
        { [sortBy]: order },
        { id: "asc" }
      ],
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.task.count({ where })
  ]);

  return {
    tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const getTaskById = async (userId, taskId) => {
  return prisma.task.findFirst({
    where: {
      id: taskId,
      userId
    }
  });
};

export const updateTask = async (userId, taskId, data) => {
  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId
    }
  });

  if (!existingTask) {
    return {
      error: "Task not found",
      statusCode: 404
    };
  }

  const updateData = { ...data };

  if (Object.hasOwn(updateData, "dueDate")) {
    if (updateData.dueDate) {
      const parsedDueDate = new Date(updateData.dueDate);
      if (parsedDueDate < existingTask.createdAt) {
        return {
          error: "Due date cannot be earlier than the task creation date",
          statusCode: 400
        };
      }
      updateData.dueDate = parsedDueDate;
    } else {
      updateData.dueDate = null;
    }
  }

  const oldStatus = existingTask.status;
  const oldPosition = existingTask.position;
  const newStatus = updateData.status ?? oldStatus;

  return prisma.$transaction(async (tx) => {
    if (updateData.title !== undefined) {
      const existingTitle = await tx.task.findFirst({
        where: {
          userId,
          id: { not: taskId },
          title: { equals: updateData.title, mode: "insensitive" }
        },
        select: { id: true }
      });

      if (existingTitle) {
        return {
          error: "A task with this title already exists",
          statusCode: 409
        };
      }
    }

    if (newStatus !== oldStatus) {
      await tx.task.updateMany({
        where: {
          userId,
          status: oldStatus,
          position: { gt: oldPosition }
        },
        data: {
          position: { decrement: 1 }
        }
      });

      const lastTask = await tx.task.findFirst({
        where: {
          userId,
          status: newStatus
        },
        orderBy: {
          position: "desc"
        },
        select: {
          position: true
        }
      });

      const nextPosition = lastTask ? lastTask.position + 1 : 1;
      updateData.position =
        updateData.position === undefined
          ? nextPosition
          : Math.min(updateData.position, nextPosition);

      if (updateData.position < nextPosition) {
        await tx.task.updateMany({
          where: {
            userId,
            status: newStatus,
            position: { gte: updateData.position }
          },
          data: {
            position: { increment: 1 }
          }
        });
      }
    } else if (updateData.position !== undefined) {
      const lastOtherTask = await tx.task.findFirst({
        where: {
          userId,
          status: oldStatus,
          id: { not: taskId }
        },
        orderBy: {
          position: "desc"
        },
        select: {
          position: true
        }
      });

      const maxPosition = lastOtherTask
        ? Math.max(oldPosition, lastOtherTask.position)
        : 1;
      const targetPosition = Math.min(updateData.position, maxPosition);
      updateData.position = targetPosition;

      if (targetPosition < oldPosition) {
        await tx.task.updateMany({
          where: {
            userId,
            status: oldStatus,
            id: { not: taskId },
            position: {
              gte: targetPosition,
              lt: oldPosition
            }
          },
          data: {
            position: { increment: 1 }
          }
        });
      } else if (targetPosition > oldPosition) {
        await tx.task.updateMany({
          where: {
            userId,
            status: oldStatus,
            id: { not: taskId },
            position: {
              gt: oldPosition,
              lte: targetPosition
            }
          },
          data: {
            position: { decrement: 1 }
          }
        });
      }
    }

    const task = await tx.task.update({
      where: { id: taskId },
      data: updateData
    });

    return { task };
  });
};

export const deleteTask = async (userId, taskId) => {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId
    }
  });

  if (!task) {
    return false;
  }

  await prisma.$transaction([
    prisma.task.delete({
      where: { id: taskId }
    }),
    prisma.task.updateMany({
      where: {
        userId,
        status: task.status,
        position: { gt: task.position }
      },
      data: {
        position: { decrement: 1 }
      }
    })
  ]);

  return true;
};
