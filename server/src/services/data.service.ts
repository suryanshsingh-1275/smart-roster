import { Data, Roster } from '../types';
import { seedData } from '../seed';
import { models, RosterModel } from '../models';

const STRIP = '-_id -__v';

/** Reads all master data into the plain `Data` shape that engine/validate/suggest work with. */
export async function loadData(): Promise<Data> {
  const names = ['pods', 'employees', 'brands', 'processes', 'assignments', 'leaves', 'holidays'];
  const [pods, employees, brands, processes, assignments, leaves, holidays] = await Promise.all(
    names.map(c => models[c].find().sort({ _id: 1 }).select(STRIP).lean()),
  );
  return { pods, employees, brands, processes, assignments, leaves, holidays } as unknown as Data;
}

/** First run: fill the database with the 32-employee sample dataset. */
export async function seedIfEmpty() {
  if ((await models.employees.estimatedDocumentCount()) > 0) return;
  const seed = seedData() as any;
  await Promise.all(Object.keys(models).map(c => models[c].insertMany(seed[c])));
  console.log('Seeded sample data');
}

export async function resetAll() {
  await Promise.all([...Object.values(models), RosterModel].map(m => m.deleteMany({})));
  await seedIfEmpty();
}

export async function getRoster(month: string): Promise<Roster | null> {
  return (await RosterModel.findOne({ month }).select(STRIP).lean()) as unknown as Roster | null;
}

export async function saveRoster(roster: Roster) {
  await RosterModel.replaceOne({ month: roster.month }, roster, { upsert: true });
}