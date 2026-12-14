import { RequestHandler } from 'express';
import { db, reset } from '../store';

export const getData: RequestHandler = (_req, res) => { res.json(db.data); };
export const resetData: RequestHandler = (_req, res) => { reset(); res.json({ ok: true }); };