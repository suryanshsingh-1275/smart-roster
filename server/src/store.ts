import fs from 'fs';
import path from 'path';
import { Data, Roster } from './types';
import { seedData } from './seed';

const FILE = path.join(process.cwd(), 'data', 'db.json');
export interface DB { data: Data; rosters: Record<string, Roster> }

function load(): DB {
  try { if (fs.existsSync(FILE)) return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { /* fall through to seed */ }
  return { data: seedData(), rosters: {} };
}

export const db: DB = load();

export function save() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(db));
}
export function reset() { db.data = seedData(); db.rosters = {}; save(); }
export const uid = () => Math.random().toString(36).slice(2, 10);