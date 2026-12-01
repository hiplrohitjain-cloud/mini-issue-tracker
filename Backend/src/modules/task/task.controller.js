
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
} from "./task.service.js";

export const create = async (req, res) => {
  try {
    const result = await createTask(
      req.user.id,
      req.validatedBody
    );

    if (result.error) {
      return res.status(result.statusCode || 400).json({
        success: false,
        message: result.error
      });
    }

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: { task: result.task }
    });
  } catch (error) {
    console.error("Create task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create task"
    });
  }
};

export const getAll = async (req, res) => {
  try {
    const result = await getTasks(
      req.user.id,
      req.validatedQuery
    );

    return res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: result
    });
  } catch (error) {
    console.error("Get tasks error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch tasks"
    });
  }
};

export const getOne = async (req, res) => {
  try {
    const task = await getTaskById(
      req.user.id,
      req.validatedParams.id
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task fetched successfully",
      data: { task }
    });
  } catch (error) {
    console.error("Get task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch task"
    });
  }
};

export const update = async (req, res) => {
  try {
    const result = await updateTask(
      req.user.id,
      req.validatedParams.id,
      req.validatedBody
    );

    if (result.error) {
      return res.status(result.statusCode || 400).json({
        success: false,
        message: result.error
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: { task: result.task }
    });
  } catch (error) {
    console.error("Update task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update task"
    });
  }
};

export const remove = async (req, res) => {
  try {
    const deleted = await deleteTask(
      req.user.id,
      req.validatedParams.id
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });
  } catch (error) {
    console.error("Delete task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete task"
    });
  }
};
