import env from "./env.js";

const errorResponseSchema = {
  type: "object",
  properties: {
    success: { type: "boolean", example: false },
    message: { type: "string", example: "Error message" }
  }
};

const validationErrorResponseSchema = {
  type: "object",
  properties: {
    success: { type: "boolean", example: false },
    message: { type: "string", example: "Validation failed" },
    errors: {
      type: "array",
      items: {
        type: "object",
        properties: {
          field: { type: "string", example: "body.email" },
          message: { type: "string", example: "Please enter a valid email address" }
        }
      }
    }
  }
};

const userSchema = {
  type: "object",
  properties: {
    id: { type: "string", format: "uuid" },
    name: { type: "string", example: "Rohit Jain" },
    email: { type: "string", format: "email", example: "rohit@example.com" },
    phone: { type: "string", nullable: true, example: "+91 9876543210" },
    profileImage: {
      type: "string",
      nullable: true,
      example: "/uploads/profile-images/profile-1733036000000.png"
    },
    isEmailVerified: { type: "boolean", example: true },
    emailVerifiedAt: { type: "string", format: "date-time", nullable: true },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" }
  }
};

const taskSchema = {
  type: "object",
  properties: {
    id: { type: "string", format: "uuid" },
    title: { type: "string", example: "Implement Swagger docs" },
    description: { type: "string", nullable: true, example: "Document all APIs" },
    status: { type: "string", enum: ["TODO", "IN_PROGRESS", "DONE"], example: "TODO" },
    priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"], example: "MEDIUM" },
    dueDate: { type: "string", format: "date-time", nullable: true },
    position: { type: "integer", minimum: 1, example: 1 },
    userId: { type: "string", format: "uuid" },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" }
  }
};

const standardErrorResponses = {
  400: {
    description: "Validation failed or bad request",
    content: {
      "application/json": {
        schema: {
          oneOf: [
            { $ref: "#/components/schemas/ValidationErrorResponse" },
            { $ref: "#/components/schemas/ErrorResponse" }
          ]
        }
      }
    }
  },
  401: {
    description: "Unauthorized — missing, invalid, or expired access token",
    content: {
      "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
    }
  },
  403: {
    description: "Forbidden — email address not verified",
    content: {
      "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
    }
  },
  500: {
    description: "Internal server error",
    content: {
      "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
    }
  }
};

const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "Mini Issue Tracker API",
    version: "1.0.0",
    description:
      "REST API documentation for the Mini Issue Tracker Backend (Auth, User Profile & Multer Uploads, Tasks Kanban CRUD, and Dashboard Statistics)."
  },
  servers: [
    {
      url: "/",
      description: "Current Server"
    },
    {
      url: `http://localhost:${env.PORT}`,
      description: "Local Backend Server"
    }
  ],
  tags: [
    { name: "Health", description: "API health check" },
    { name: "Auth", description: "Authentication, email verification, and password reset" },
    { name: "Users", description: "Authenticated user profile, avatar, and password management" },
    { name: "Tasks", description: "Task CRUD and Kanban column ordering" },
    { name: "Dashboard", description: "Aggregated task statistics" }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      },
      refreshTokenCookie: {
        type: "apiKey",
        in: "cookie",
        name: "refreshToken"
      }
    },
    schemas: {
      User: userSchema,
      Task: taskSchema,
      ErrorResponse: errorResponseSchema,
      ValidationErrorResponse: validationErrorResponseSchema
    }
  },
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        responses: {
          200: {
            description: "API is running",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Mini Issue Tracker API is running" }
                  }
                }
              }
            }
          }
        }
      }
    },

    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        description:
          "Creates a new user account, optionally uploads a profileImage via Multer (JPEG/PNG/WEBP/GIF, max 5MB), and sends an email verification link.",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["name", "email", "password", "phone"],
                properties: {
                  name: { type: "string", minLength: 2, maxLength: 100, example: "Rohit Jain" },
                  email: { type: "string", format: "email", example: "rohit@example.com" },
                  password: { type: "string", minLength: 8, maxLength: 72, example: "Password@123" },
                  phone: { type: "string", minLength: 7, maxLength: 20, example: "+91 9876543210" },
                  profileImage: { type: "string", format: "binary", description: "Optional avatar image" }
                }
              }
            },
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password", "phone"],
                properties: {
                  name: { type: "string", minLength: 2, maxLength: 100, example: "Rohit Jain" },
                  email: { type: "string", format: "email", example: "rohit@example.com" },
                  password: { type: "string", minLength: 8, maxLength: 72, example: "Password@123" },
                  phone: { type: "string", minLength: 7, maxLength: 20, example: "+91 9876543210" }
                }
              }
            }
          }
        },
        responses: {
          201: {
            description: "Registration successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: {
                      type: "object",
                      properties: {
                        user: { $ref: "#/components/schemas/User" },
                        emailSent: { type: "boolean", example: true }
                      }
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          409: {
            description: "An account with this email already exists",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          429: { description: "Too many authentication attempts" },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in with email and password",
        description:
          "Returns a JWT accessToken and sets an httpOnly refreshToken cookie (path: /api/auth).",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "rohit@example.com" },
                  password: { type: "string", example: "Password@123" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Login successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Login successful" },
                    data: {
                      type: "object",
                      properties: {
                        user: { $ref: "#/components/schemas/User" },
                        accessToken: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          401: {
            description: "Invalid email or password",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          403: standardErrorResponses[403],
          429: { description: "Too many authentication attempts" },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Log out and revoke refresh token",
        security: [{ refreshTokenCookie: [] }],
        responses: {
          200: {
            description: "Logout successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Logout successful" }
                  }
                }
              }
            }
          },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/auth/refresh-token": {
      post: {
        tags: ["Auth"],
        summary: "Rotate refresh token cookie and issue a new access token",
        security: [{ refreshTokenCookie: [] }],
        responses: {
          200: {
            description: "Token refreshed successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Token refreshed successfully" },
                    data: {
                      type: "object",
                      properties: {
                        accessToken: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          },
          401: {
            description: "Missing, invalid, expired, or reused refresh token",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/auth/verify-email": {
      get: {
        tags: ["Auth"],
        summary: "Verify user email using token",
        parameters: [
          {
            name: "token",
            in: "query",
            required: true,
            schema: { type: "string" },
            description: "Email verification token"
          }
        ],
        responses: {
          200: {
            description: "Email verified successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Email verified successfully. You can now log in."
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/auth/resend-verification": {
      post: {
        tags: ["Auth"],
        summary: "Resend email verification link",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: {
                  email: { type: "string", format: "email", example: "rohit@example.com" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Generic confirmation response",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "If the account needs verification, an email has been sent."
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          429: { description: "Too many authentication attempts" },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/auth/forgot-password": {
      post: {
        tags: ["Auth"],
        summary: "Request a password reset email",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: {
                  email: { type: "string", format: "email", example: "rohit@example.com" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Generic password reset response",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example:
                        "If an account exists with this email, a password reset link has been sent."
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          429: { description: "Too many authentication attempts" },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/auth/reset-password": {
      post: {
        tags: ["Auth"],
        summary: "Reset password with token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["token", "password"],
                properties: {
                  token: { type: "string", example: "0a0e3738898e..." },
                  password: { type: "string", minLength: 8, maxLength: 72, example: "NewPass@123" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Password reset successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Password reset successfully. Please log in again."
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          429: { description: "Too many authentication attempts" },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/users/me": {
      get: {
        tags: ["Users"],
        summary: "Get current user profile",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Profile fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Profile fetched successfully" },
                    data: {
                      type: "object",
                      properties: { user: { $ref: "#/components/schemas/User" } }
                    }
                  }
                }
              }
            }
          },
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          404: {
            description: "User not found",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      },
      patch: {
        tags: ["Users"],
        summary: "Update current user profile (name, phone, and/or profileImage)",
        description:
          "Updates name, phone, and/or profileImage (via Multer). At least one field or image must be provided. Email cannot be updated here.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", minLength: 2, maxLength: 100, example: "Rohit Jain" },
                  phone: { type: "string", minLength: 7, maxLength: 20, example: "+91 9876543210" },
                  profileImage: { type: "string", format: "binary" }
                }
              }
            },
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", minLength: 2, maxLength: 100, example: "Rohit Jain" },
                  phone: { type: "string", minLength: 7, maxLength: 20, example: "+91 9876543210" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Profile updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Profile updated successfully" },
                    data: {
                      type: "object",
                      properties: { user: { $ref: "#/components/schemas/User" } }
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          404: {
            description: "User not found",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/users/me/change-password": {
      patch: {
        tags: ["Users"],
        summary: "Change current user password",
        description:
          "Verifies currentPassword, updates password, revokes all active refresh tokens, and sends a notification email.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["currentPassword", "newPassword", "confirmPassword"],
                properties: {
                  currentPassword: { type: "string", example: "Password@123" },
                  newPassword: { type: "string", minLength: 8, maxLength: 72, example: "NewPass@123" },
                  confirmPassword: { type: "string", minLength: 8, maxLength: 72, example: "NewPass@123" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Password changed successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Password changed successfully. Please log in again."
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          404: {
            description: "User not found",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/users/me/profile-image": {
      delete: {
        tags: ["Users"],
        summary: "Remove current user profile image",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Profile image removed successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Profile image removed successfully" },
                    data: {
                      type: "object",
                      properties: { user: { $ref: "#/components/schemas/User" } }
                    }
                  }
                }
              }
            }
          },
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          404: {
            description: "User not found",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/tasks": {
      post: {
        tags: ["Tasks"],
        summary: "Create a new task",
        description:
          "Creates a task for the authenticated user. Enforces unique title per user (case-insensitive), rejects dueDate earlier than current time, and auto-assigns or clamps/shifts 1-based position within the status column.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title"],
                properties: {
                  title: { type: "string", minLength: 1, maxLength: 200, example: "Setup Swagger" },
                  description: { type: "string", maxLength: 5000, nullable: true, example: "Document all endpoints" },
                  status: { type: "string", enum: ["TODO", "IN_PROGRESS", "DONE"], default: "TODO" },
                  priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"], default: "MEDIUM" },
                  dueDate: {
                    type: "string",
                    format: "date-time",
                    nullable: true,
                    example: "2026-12-20T18:00:00.000Z"
                  },
                  position: { type: "integer", minimum: 1, example: 1 }
                }
              }
            }
          }
        },
        responses: {
          201: {
            description: "Task created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Task created successfully" },
                    data: {
                      type: "object",
                      properties: { task: { $ref: "#/components/schemas/Task" } }
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          409: {
            description: "A task with this title already exists",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      },
      get: {
        tags: ["Tasks"],
        summary: "List tasks with search, filtering, sorting, and pagination",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          {
            name: "status",
            in: "query",
            schema: { type: "string", enum: ["TODO", "IN_PROGRESS", "DONE"] }
          },
          {
            name: "priority",
            in: "query",
            schema: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"] }
          },
          {
            name: "sortBy",
            in: "query",
            schema: {
              type: "string",
              enum: ["createdAt", "updatedAt", "dueDate", "title", "priority"],
              default: "createdAt"
            }
          },
          {
            name: "order",
            in: "query",
            schema: { type: "string", enum: ["asc", "desc"], default: "desc" }
          },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", minimum: 1, maximum: 100, default: 10 }
          }
        ],
        responses: {
          200: {
            description: "Tasks fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Tasks fetched successfully" },
                    data: {
                      type: "object",
                      properties: {
                        tasks: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Task" }
                        },
                        pagination: {
                          type: "object",
                          properties: {
                            total: { type: "integer", example: 12 },
                            page: { type: "integer", example: 1 },
                            limit: { type: "integer", example: 10 },
                            totalPages: { type: "integer", example: 2 }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/tasks/{id}": {
      get: {
        tags: ["Tasks"],
        summary: "Get a single task by ID",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        responses: {
          200: {
            description: "Task fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Task fetched successfully" },
                    data: {
                      type: "object",
                      properties: { task: { $ref: "#/components/schemas/Task" } }
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          404: {
            description: "Task not found",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      },
      patch: {
        tags: ["Tasks"],
        summary: "Update a task (including status/position Kanban moves)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                minProperties: 1,
                properties: {
                  title: { type: "string", minLength: 1, maxLength: 200 },
                  description: { type: "string", maxLength: 5000, nullable: true },
                  status: { type: "string", enum: ["TODO", "IN_PROGRESS", "DONE"] },
                  priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"] },
                  dueDate: { type: "string", format: "date-time", nullable: true },
                  position: { type: "integer", minimum: 1 }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Task updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Task updated successfully" },
                    data: {
                      type: "object",
                      properties: { task: { $ref: "#/components/schemas/Task" } }
                    }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          404: {
            description: "Task not found",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          409: {
            description: "A task with this title already exists",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      },
      delete: {
        tags: ["Tasks"],
        summary: "Delete a task and compact remaining positions",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        responses: {
          200: {
            description: "Task deleted successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Task deleted successfully" }
                  }
                }
              }
            }
          },
          400: standardErrorResponses[400],
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          404: {
            description: "Task not found",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
            }
          },
          500: standardErrorResponses[500]
        }
      }
    },

    "/api/dashboard/stats": {
      get: {
        tags: ["Dashboard"],
        summary: "Get task statistics for the authenticated user",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Dashboard statistics fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Dashboard statistics fetched successfully"
                    },
                    data: {
                      type: "object",
                      properties: {
                        stats: {
                          type: "object",
                          properties: {
                            total: { type: "integer", example: 10 },
                            completed: { type: "integer", example: 4 },
                            pending: { type: "integer", example: 3 },
                            inProgress: { type: "integer", example: 3 },
                            overdue: { type: "integer", example: 1 }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          401: standardErrorResponses[401],
          403: standardErrorResponses[403],
          500: standardErrorResponses[500]
        }
      }
    }
  }
};

export default swaggerSpec;
