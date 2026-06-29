class AppError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

const badRequest = (message, details) => new AppError(400, message, details);
const unauthorized = (message) => new AppError(401, message);
const conflict = (message) => new AppError(409, message);
const notFound = (message) => new AppError(404, message);

module.exports = {
  AppError,
  badRequest,
  unauthorized,
  conflict,
  notFound,
};
