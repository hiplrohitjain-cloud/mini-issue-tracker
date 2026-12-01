
import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";

import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  getTasksSchema
} from "./task.validator.js";

import {
  create,
  getAll,
  getOne,
  update,
  remove
} from "./task.controller.js";

const router = Router();

router.use(authMiddleware);

router.post(
  "/",
  validate(createTaskSchema),
  create
);

router.get(
  "/",
  validate(getTasksSchema),
  getAll
);

router.get(
  "/:id",
  validate(taskIdSchema),
  getOne
);

router.patch(
  "/:id",
  validate(updateTaskSchema),
  update
);

router.delete(
  "/:id",
  validate(taskIdSchema),
  remove
);

export default router;
