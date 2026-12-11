/** One error type -> one problem-details JSON shape (same titles as the .NET backend so clients keep working). */
export class AppError extends Error {
  constructor(public status: number, public title: string, detail?: string, public extra?: Record<string, unknown>) { super(detail || title); }
}
export const badRequest = (d: string, errors?: Record<string, string[]>) => new AppError(400, 'Bad request', d, errors ? { errors } : undefined);
export const unauthorized = (d = 'Authentication required.') => new AppError(401, 'Unauthorized', d);
export const forbidden = (d = 'You do not have permission to perform this action.') => new AppError(403, 'Forbidden', d);
export const notFound = (d = 'The requested resource was not found.') => new AppError(404, 'Resource not found', d);
export const conflict = (d: string, title = 'Conflict') => new AppError(409, title, d);
export const business = (d: string) => new AppError(422, 'Business rule violated', d);
export const tooMany = (d = 'Too many requests.') => new AppError(429, 'Too many requests', d);
export const unavailable = (d: string) => new AppError(503, 'Service unavailable', d);
