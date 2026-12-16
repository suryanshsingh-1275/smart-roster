import { loadData, resetAll } from '../services/data.service';
import { ah } from '../utils/asyncHandler';

export const getData = ah(async (_req, res) => { res.json(await loadData()); });
export const resetData = ah(async (_req, res) => { await resetAll(); res.json({ ok: true }); });