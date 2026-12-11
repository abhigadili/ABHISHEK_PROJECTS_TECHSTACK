/** Error hierarchy. Anything thrown from a service is translated to an HTTP response by the central error handler. */
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
}
export class BadRequestError extends AppError {
  constructor(m = "Bad request", d) {
    super(400, "BAD_REQUEST", m, d);
  }
}
export class ValidationError extends AppError {
  constructor(details, m = "Validation failed") {
    super(400, "VALIDATION_ERROR", m, details);
  }
}
export class UnauthorizedError extends AppError {
  constructor(m = "Authentication required") {
    super(401, "UNAUTHORIZED", m);
  }
}
export class ForbiddenError extends AppError {
  constructor(m = "You do not have permission to perform this action") {
    super(403, "FORBIDDEN", m);
  }
}
export class NotFoundError extends AppError {
  constructor(m = "Resource not found") {
    super(404, "NOT_FOUND", m);
  }
}
export class ConflictError extends AppError {
  constructor(m = "Conflict", d) {
    super(409, "CONFLICT", m, d);
  }
}
export class BusinessRuleError extends AppError {
  constructor(m, d) {
    super(422, "BUSINESS_RULE_VIOLATION", m, d);
  }
}
export class TooManyRequestsError extends AppError {
  constructor(m = "Too many requests") {
    super(429, "TOO_MANY_REQUESTS", m);
  }
}
export class ServiceUnavailableError extends AppError {
  constructor(m = "Service temporarily unavailable") {
    super(503, "SERVICE_UNAVAILABLE", m);
  }
}
