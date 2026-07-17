export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(code: string, statusCode: number, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;

    Object.setPrototypeOf(this, AppError.prototype);
  }

  static badRequest(message: string, details?: Record<string, unknown>) {
    return new AppError('VALIDATION_ERROR', 400, message, details);
  }

  static unauthorized(message = 'Authentication required') {
    return new AppError('UNAUTHORIZED', 401, message);
  }

  static forbidden(message = 'Insufficient permissions') {
    return new AppError('FORBIDDEN', 403, message);
  }

  static notFound(resource = 'Resource') {
    return new AppError('NOT_FOUND', 404, `${resource} not found`);
  }

  static conflict(message: string) {
    return new AppError('CONFLICT', 409, message);
  }

  static slotUnavailable() {
    return new AppError('SLOT_UNAVAILABLE', 409, 'The selected time slot is no longer available');
  }

  static holdExpired() {
    return new AppError('HOLD_EXPIRED', 410, 'The temporary hold has expired');
  }
}
