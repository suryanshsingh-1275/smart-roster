import { RequestHandler } from 'express';
import { createItem, updateItem, removeItem } from '../services/crud.service';

export const create: RequestHandler = (req, res) => { res.json(createItem(req.params.collection, req.body)); };
export const update: RequestHandler = (req, res) => { res.json(updateItem(req.params.collection, req.params.id, req.body)); };
export const remove: RequestHandler = (req, res) => { removeItem(req.params.collection, req.params.id); res.json({ ok: true }); };