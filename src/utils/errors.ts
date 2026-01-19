/**
 * Custom error types for better error handling and debugging
 */

export enum ErrorCode {
  // Network errors
  NETWORK_ERROR = "NETWORK_ERROR",
  TIMEOUT_ERROR = "TIMEOUT_ERROR",
  CONNECTION_REFUSED = "CONNECTION_REFUSED",

  // Server errors
  SERVER_ERROR = "SERVER_ERROR",
  SERVICE_UNAVAILABLE = "SERVICE_UNAVAILABLE",

  // Client errors
  VALIDATION_ERROR = "VALIDATION_ERROR",
  NOT_FOUND = "NOT_FOUND",
  ALREADY_EXISTS = "ALREADY_EXISTS",
  INVALID_INPUT = "INVALID_INPUT",

  // Authentication/Authorization errors
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",

  // gRPC specific errors
  GRPC_ERROR = "GRPC_ERROR",
  CANCELLED = "CANCELLED",
  UNKNOWN = "UNKNOWN",
  DEADLINE_EXCEEDED = "DEADLINE_EXCEEDED",
  RESOURCE_EXHAUSTED = "RESOURCE_EXHAUSTED",

  // Business logic errors
  BOOK_ALREADY_BORROWED = "BOOK_ALREADY_BORROWED",
  BOOK_NOT_BORROWED = "BOOK_NOT_BORROWED",
  MEMBER_NOT_FOUND = "MEMBER_NOT_FOUND",
}

/**
 * Base application error class with additional context
 */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode?: number;
  public readonly isOperational: boolean;
  public readonly context?: Record<string, any>;
  public readonly timestamp: Date;

  constructor(
    message: string,
    code: ErrorCode = ErrorCode.UNKNOWN,
    statusCode?: number,
    isOperational = true,
    context?: Record<string, any>
  ) {
    super(message);

    // Maintains proper stack trace for where our error was thrown
    Object.setPrototypeOf(this, AppError.prototype);

    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.context = context;
    this.timestamp = new Date();

    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      context: this.context,
      timestamp: this.timestamp.toISOString(),
      stack: this.stack,
    };
  }
}

/**
 * Network-related errors
 */
export class NetworkError extends AppError {
  constructor(message: string, context?: Record<string, any>) {
    super(message, ErrorCode.NETWORK_ERROR, undefined, true, context);
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

/**
 * Validation errors for user input
 */
export class ValidationError extends AppError {
  constructor(message: string, context?: Record<string, any>) {
    super(message, ErrorCode.VALIDATION_ERROR, 400, true, context);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Resource not found errors
 */
export class NotFoundError extends AppError {
  constructor(resource: string, identifier?: string) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;

    super(message, ErrorCode.NOT_FOUND, 404, true, { resource, identifier });
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Server errors
 */
export class ServerError extends AppError {
  constructor(message: string, context?: Record<string, any>) {
    super(message, ErrorCode.SERVER_ERROR, 500, true, context);
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}

/**
 * gRPC specific errors
 */
export class GrpcError extends AppError {
  public readonly grpcCode?: number;

  constructor(
    message: string,
    grpcCode?: number,
    context?: Record<string, any>
  ) {
    const code = GrpcError.mapGrpcCodeToErrorCode(grpcCode);
    super(message, code, undefined, true, { ...context, grpcCode });

    this.grpcCode = grpcCode;
    Object.setPrototypeOf(this, GrpcError.prototype);
  }

  private static mapGrpcCodeToErrorCode(grpcCode?: number): ErrorCode {
    switch (grpcCode) {
      case 1:
        return ErrorCode.CANCELLED;
      case 2:
        return ErrorCode.UNKNOWN;
      case 3:
        return ErrorCode.INVALID_INPUT;
      case 4:
        return ErrorCode.DEADLINE_EXCEEDED;
      case 5:
        return ErrorCode.NOT_FOUND;
      case 6:
        return ErrorCode.ALREADY_EXISTS;
      case 7:
        return ErrorCode.FORBIDDEN;
      case 8:
        return ErrorCode.RESOURCE_EXHAUSTED;
      case 14:
        return ErrorCode.SERVICE_UNAVAILABLE;
      case 16:
        return ErrorCode.UNAUTHORIZED;
      default:
        return ErrorCode.GRPC_ERROR;
    }
  }
}

/**
 * Parse gRPC errors and convert them to AppError instances
 */
export function parseGrpcError(error: any, operation: string): AppError {
  // If already an AppError, return it
  if (error instanceof AppError) {
    return error;
  }

  const context = { operation };

  // Extract gRPC error details
  if (error?.code !== undefined) {
    const grpcCode = error.code;
    const message = error.message || "gRPC request failed";

    return new GrpcError(message, grpcCode, context);
  }

  // Check for network errors
  if (
    error?.message?.includes("net::") ||
    error?.message?.includes("NetworkError") ||
    error?.message?.includes("Failed to fetch")
  ) {
    return new NetworkError(
      "Network error occurred. Please check your connection.",
      context
    );
  }

  // Check for timeout
  if (
    error?.message?.includes("timeout") ||
    error?.message?.includes("ETIMEDOUT")
  ) {
    return new AppError(
      "Request timed out. Please try again.",
      ErrorCode.TIMEOUT_ERROR,
      undefined,
      true,
      context
    );
  }

  // Default to server error
  return new ServerError(
    error?.message || "An unexpected error occurred",
    context
  );
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyMessage(error: AppError): string {
  const baseMessages: Record<ErrorCode, string> = {
    [ErrorCode.NETWORK_ERROR]:
      "Network connection issue. Please check your internet connection and try again.",
    [ErrorCode.TIMEOUT_ERROR]: "Request timed out. Please try again.",
    [ErrorCode.CONNECTION_REFUSED]:
      "Unable to connect to the server. Please try again later.",
    [ErrorCode.SERVER_ERROR]: "Server error occurred. Please try again later.",
    [ErrorCode.SERVICE_UNAVAILABLE]:
      "Service is temporarily unavailable. Please try again later.",
    [ErrorCode.VALIDATION_ERROR]:
      "Invalid input. Please check your data and try again.",
    [ErrorCode.NOT_FOUND]: "The requested resource was not found.",
    [ErrorCode.ALREADY_EXISTS]: "This resource already exists.",
    [ErrorCode.INVALID_INPUT]: "Invalid input provided.",
    [ErrorCode.UNAUTHORIZED]: "You are not authorized to perform this action.",
    [ErrorCode.FORBIDDEN]:
      "Access denied. You don't have permission to perform this action.",
    [ErrorCode.GRPC_ERROR]: "Communication error with the server.",
    [ErrorCode.CANCELLED]: "Operation was cancelled.",
    [ErrorCode.UNKNOWN]: "An unexpected error occurred.",
    [ErrorCode.DEADLINE_EXCEEDED]: "Operation took too long. Please try again.",
    [ErrorCode.RESOURCE_EXHAUSTED]:
      "Too many requests. Please wait a moment and try again.",
    [ErrorCode.BOOK_ALREADY_BORROWED]: "This book is already borrowed.",
    [ErrorCode.BOOK_NOT_BORROWED]: "This book is not currently borrowed.",
    [ErrorCode.MEMBER_NOT_FOUND]: "Member not found.",
  };

  return (
    error.message || baseMessages[error.code] || "An unexpected error occurred."
  );
}

/**
 * Log error with proper context
 */
export function logError(
  error: AppError,
  additionalContext?: Record<string, any>
): void {
  const logData = {
    ...error.toJSON(),
    ...additionalContext,
  };

  // In production, you might want to send this to a logging service
  if (process.env.NODE_ENV === "development") {
    console.error("[Error]", logData);
  } else {
    // Send to logging service (e.g., Sentry, DataDog)
    console.error("[Error]", {
      message: error.message,
      code: error.code,
      timestamp: error.timestamp.toISOString(),
    });
  }
}

/**
 * Determine if an error should be retried
 */
export function isRetryableError(error: AppError): boolean {
  const retryableCodes = new Set([
    ErrorCode.NETWORK_ERROR,
    ErrorCode.TIMEOUT_ERROR,
    ErrorCode.SERVICE_UNAVAILABLE,
    ErrorCode.DEADLINE_EXCEEDED,
    ErrorCode.RESOURCE_EXHAUSTED,
  ]);

  return retryableCodes.has(error.code);
}
