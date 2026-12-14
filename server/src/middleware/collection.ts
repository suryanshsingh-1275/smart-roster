import { RequestHandler } from 'express';
import { COLLECTIONS } from '../services/crud.service';

export const requireCollection: RequestHandler = (req, res, next) => {
  if (!COLLECTIONS.includes(req.params.collection)) return void res.status(404).send('Unknown collection');
  next();
};