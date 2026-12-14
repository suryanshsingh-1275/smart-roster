import { RequestHandler } from 'express';
import { db, save } from '../store';
import { generateRoster } from '../engine';
import { suggest, applySuggestion } from '../suggest';
import { buildPayload } from '../services/roster.service';
import { HttpError } from '../middleware/errorHandler';
import { Status } from '../types';

const STATUSES: Status[] = ['W', 'WO', 'H', 'L', 'C'];

const rosterOf = (month: string) => {
  const r = db.rosters[month];
  if (!r) throw new HttpError(404, 'Generate the roster first');
  return r;
};

export const generate: RequestHandler = (req, res) => {
  const month = String(req.body.month || '');
  if (!/^\d{4}-\d{2}$/.test(month)) throw new HttpError(400, 'month must be YYYY-MM');
  db.rosters[month] = generateRoster(db.data, month);
  save();
  res.json(buildPayload(month));
};

export const get: RequestHandler = (req, res) => {
  res.json(buildPayload(req.params.month));
};

export const setCell: RequestHandler = (req, res) => {
  const r = rosterOf(req.params.month);
  const { employeeId, date, status } = req.body;
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
  (r.cells[employeeId] ??= {})[date] = status;
  save();
  res.json(buildPayload(req.params.month));        // every manual edit is re-validated
};

export const getSuggestions: RequestHandler = (req, res) => {
  const r = db.rosters[req.params.month];
  if (!r) return void res.json([]);
  res.json(suggest(db.data, r, String(req.query.processId), String(req.query.date)));
};

export const apply: RequestHandler = (req, res) => {
  const r = rosterOf(req.params.month);
  db.rosters[req.params.month] = applySuggestion(db.data, r, req.body);
  save();
  res.json(buildPayload(req.params.month));
};