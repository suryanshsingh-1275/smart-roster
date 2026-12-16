import { RosterModel } from '../models';
import { generateRoster } from '../engine';
import { suggest, applySuggestion } from '../suggest';
import { loadData, getRoster, saveRoster } from '../services/data.service';
import { buildPayload } from '../services/roster.service';
import { HttpError } from '../middleware/errorHandler';
import { ah } from '../utils/asyncHandler';

const STATUSES = ['W', 'WO', 'H', 'L', 'C'];

const rosterOf = async (month: string) => {
  const r = await getRoster(month);
  if (!r) throw new HttpError(404, 'Generate the roster first');
  return r;
};

export const generate = ah(async (req, res) => {
  const month = String(req.body.month || '');
  if (!/^\d{4}-\d{2}$/.test(month)) throw new HttpError(400, 'month must be YYYY-MM');
  await saveRoster(generateRoster(await loadData(), month));
  res.json(await buildPayload(month));
});

export const get = ah(async (req, res) => {
  res.json(await buildPayload(req.params.month));
});

export const setCell = ah(async (req, res) => {
  const { month } = req.params;
  await rosterOf(month);
  const { employeeId, date, status } = req.body;
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
  if (!/^[\w-]+$/.test(String(employeeId))) throw new HttpError(400, 'Invalid employeeId');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date)) || !String(date).startsWith(month)) throw new HttpError(400, 'Invalid date');
  await RosterModel.updateOne({ month }, { $set: { [`cells.${employeeId}.${date}`]: status } });
  res.json(await buildPayload(month));             // every manual edit is re-validated
});

export const getSuggestions = ah(async (req, res) => {
  const r = await getRoster(req.params.month);
  if (!r) return void res.json([]);
  res.json(suggest(await loadData(), r, String(req.query.processId), String(req.query.date)));
});

export const apply = ah(async (req, res) => {
  const { month } = req.params;
  const r = await rosterOf(month);
  await saveRoster(applySuggestion(await loadData(), r, req.body));
  res.json(await buildPayload(month));
});