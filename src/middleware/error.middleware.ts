import type { NextFunction, Request, Response } from "express";

export const globalErrorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  let statusCode: number = err?.statusCode || 500;
  let message: string = err?.message || "Internal server error";

  // PostgreSQL unique violation (e.g. duplicate email)
  if (err?.code === "23505") {
    statusCode = 409;
    message = "Duplicate record already exists";
  }

  // PostgreSQL invalid syntax (e.g. invalid integer/uuid/timestamp)
  if (err?.code === "22P02") {
    statusCode = 400;
    message = "Invalid input syntax";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};