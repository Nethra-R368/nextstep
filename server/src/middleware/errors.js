import mongoose from 'mongoose';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Express 5 sends errors from async handlers here, so controllers need no try/catch.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof mongoose.Error.ValidationError) {
    const fields = Object.fromEntries(
      Object.entries(err.errors).map(([name, error]) => [
        name,
        error.name === 'CastError' ? `${name} has the wrong type of value` : error.message,
      ])
    );
    return res.status(400).json({ message: 'Please fix the highlighted fields', fields });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: 'That id is not valid' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body is not valid JSON' });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
}
