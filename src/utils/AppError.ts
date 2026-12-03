export interface ErrorDetail {
  field: string;
  message: string;
}

class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: ErrorDetail[];
  public readonly isOperational: boolean;

  constructor(statusCode: number, message: string, errors?: ErrorDetail[]) {
    super(message);
    this.statusCode = statusCode;
    if (errors) {
      this.errors = errors;
    }
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;