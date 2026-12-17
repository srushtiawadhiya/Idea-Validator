export class AppError extends Error {
  constructor(message, statusCode = 400, code = 'BAD_REQUEST') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

/** Wraps an async route handler so thrown errors reach Express's error middleware
 *  instead of becoming unhandled promise rejections. */
export function asyncHandler(fn) {
  return (req, res, next) => fn(req, res, next).catch(next);
}
