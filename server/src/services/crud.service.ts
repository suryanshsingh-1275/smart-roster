import { models, RosterModel } from '../models';
import { HttpError } from '../middleware/errorHandler';
import { uid } from '../utils/uid';

export const COLLECTIONS = Object.keys(models);
const STRIP = '-_id -__v';

function normalize(c: string, input: any) {
  const { _id, __v, id, ...body } = input;
  if (c === 'processes' && 'minStaff' in body) body.minStaff = Number(body.minStaff) || 1;
  if (c === 'employees' && 'podId' in body) body.podId = body.podId || null;
  if (c === 'pods' && 'leadId' in body) body.leadId = body.leadId || null;
  return body;
}

/** A leave added/changed/removed after generation is reflected in that month's roster immediately. */
async function syncLeave(l: { employeeId: string; date: string; type: string }, removed = false) {
  const status = removed ? 'W' : l.type === 'LEAVE' ? 'L' : 'C';
  await RosterModel.updateOne({ month: l.date.slice(0, 7) }, { $set: { [`cells.${l.employeeId}.${l.date}`]: status } });
}

async function cascade(c: string, id: string) {
  if (c === 'employees') {
    await models.assignments.deleteMany({ employeeId: id });
    await models.leaves.deleteMany({ employeeId: id });
    await models.pods.updateMany({ leadId: id }, { leadId: null });
    await RosterModel.updateMany({}, { $unset: { [`cells.${id}`]: '' }, $pull: { overrides: { employeeId: id } } });
  }
  if (c === 'processes') {
    await models.assignments.deleteMany({ processId: id });
    await RosterModel.updateMany({}, { $pull: { overrides: { processId: id } } });
  }
  if (c === 'brands') {
    const procs = await models.processes.find({ brandId: id }).select('id').lean();
    for (const p of procs) await cascade('processes', (p as any).id);
    await models.processes.deleteMany({ brandId: id });
  }
  if (c === 'pods') await models.employees.updateMany({ podId: id }, { podId: null });
}

export async function createItem(c: string, body: any) {
  const Model = models[c];
  const doc = new Model({ ...normalize(c, body), id: uid() });
  await doc.validate();                                              // schema validation first (nothing is deleted if it fails)
  if (c === 'leaves') await Model.deleteMany({ employeeId: doc.employeeId, date: doc.date });  // one leave per day: replace
  await doc.save();
  const out: any = doc.toObject();
  delete out._id; delete out.__v;
  if (c === 'leaves') await syncLeave(out);
  return out;
}

export async function updateItem(c: string, id: string, body: any) {
  const doc: any = await models[c]
    .findOneAndUpdate({ id }, normalize(c, body), { new: true, runValidators: true })
    .select(STRIP).lean();
  if (!doc) throw new HttpError(404, 'Not found');
  if (c === 'leaves') await syncLeave(doc);
  return doc;
}

export async function removeItem(c: string, id: string) {
  const item: any = await models[c].findOne({ id }).lean();
  if (!item) throw new HttpError(404, 'Not found');
  await cascade(c, id);
  await models[c].deleteOne({ id });
  if (c === 'leaves') await syncLeave(item, true);
}