import { Model, Schema, model } from 'mongoose';

const opts = { minimize: false };                    // keep empty objects like minStaffByWeekday: {}
const id = { type: String, required: true, unique: true };
const key = { type: String, required: true, match: /^[\w-]+$/, index: true };  // safe to use inside Mongo update paths
const day = { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ };
const name = { type: String, required: true, trim: true };

const PodModel = model('Pod', new Schema({
  id, name, leadId: { type: String, default: null },
}, opts));

const EmployeeModel = model('Employee', new Schema({
  id, name,
  podId: { type: String, default: null, index: true },
  preferredOff: { type: [{ type: Number, min: 0, max: 6 }], default: [] },   // weekday numbers, 0 = Sunday
}, opts));

const BrandModel = model('Brand', new Schema({ id, name }, opts));

const ProcessModel = model('Process', new Schema({
  id,
  brandId: key,
  name,
  calendar: { type: String, required: true, enum: ['DAILY_365', 'NO_PUBLIC_HOLIDAYS', 'NO_SUN_NO_HOLIDAYS'] },
  minStaff: { type: Number, min: 0, default: 1 },
  minStaffByWeekday: { type: Schema.Types.Mixed, default: {} },              // e.g. { "0": 1 } = 1 person on Sundays
}, opts));

const assignmentSchema = new Schema({
  id,
  employeeId: key,
  processId: key,
  role: { type: String, enum: ['PRIMARY', 'BACKUP'], default: 'PRIMARY' },
}, opts);
assignmentSchema.index({ employeeId: 1, processId: 1 }, { unique: true });   // an employee is assigned to a process once
const AssignmentModel = model('Assignment', assignmentSchema);

const leaveSchema = new Schema({
  id,
  employeeId: key,
  date: day,
  type: { type: String, required: true, enum: ['LEAVE', 'COMP_OFF'] },
}, opts);
leaveSchema.index({ employeeId: 1, date: 1 }, { unique: true });             // one leave record per employee per day
const LeaveModel = model('Leave', leaveSchema);

const HolidayModel = model('Holiday', new Schema({ id, date: day, name }, opts));

const RosterModel = model('Roster', new Schema({
  month: { type: String, required: true, unique: true, match: /^\d{4}-\d{2}$/ },
  cells: { type: Schema.Types.Mixed, default: {} },                          // { employeeId: { 'YYYY-MM-DD': 'W'|'WO'|'H'|'L'|'C' } }
  overrides: {
    type: [new Schema({ employeeId: String, processId: String, date: String }, { _id: false })],
    default: [],
  },
  generatedAt: String,
}, opts));

/** collection name used in the REST URLs → Mongoose model */
export const models: Record<string, Model<any>> = {
  pods: PodModel, employees: EmployeeModel, brands: BrandModel, processes: ProcessModel,
  assignments: AssignmentModel, leaves: LeaveModel, holidays: HolidayModel,
};
export { RosterModel };