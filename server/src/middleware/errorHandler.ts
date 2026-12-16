import { ErrorRequestHandler, RequestHandler } from 'express';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const notFound: RequestHandler = (_req, res) => { res.status(404).send('Route not found'); };

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let status = 500;
  let message = err.message || 'Server error';
  if (err instanceof HttpError) status = err.status;
  else if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;   // Mongoose schema validation
  else if (err.code === 11000) { status = 409; message = 'Already exists (duplicate entry)'; } // unique index
  if (status === 500) console.error(err);
  res.status(status).send(message);
};