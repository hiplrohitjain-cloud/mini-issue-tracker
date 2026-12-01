
import { z } from "zod";

const taskStatus = z.enum([
  "TODO",
  "IN_PROGRESS",
  "DONE"
]);

const taskPriority = z.enum([
  "LOW",
  "MEDIUM",
  "HIGH"
]);

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().max(5000).optional().nullable(),
    status: taskStatus.optional(),
    priority: taskPriority.optional(),
    dueDate: z.string().datetime().optional().nullable(),
    position: z.number().int().min(1).optional()
  })
});

export const updateTaskSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  }),
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().max(5000).optional().nullable(),
    status: taskStatus.optional(),
    priority: taskPriority.optional(),
    dueDate: z.string().datetime().optional().nullable(),
    position: z.number().int().min(1).optional()
  }).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required"
  })
});

export const taskIdSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  })
});

export const getTasksSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    status: taskStatus.optional(),
    priority: taskPriority.optional(),
    sortBy: z.enum([
      "createdAt",
      "updatedAt",
      "dueDate",
      "title",
      "priority"
    ]).default("createdAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10)
  })
});
