import { createItem, updateItem, removeItem } from '../services/crud.service';
import { ah } from '../utils/asyncHandler';

export const create = ah(async (req, res) => { res.json(await createItem(req.params.collection, req.body)); });
export const update = ah(async (req, res) => { res.json(await updateItem(req.params.collection, req.params.id, req.body)); });
export const remove = ah(async (req, res) => { await removeItem(req.params.collection, req.params.id); res.json({ ok: true }); });