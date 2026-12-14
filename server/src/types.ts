export type CalendarType = 'DAILY_365' | 'NO_PUBLIC_HOLIDAYS' | 'NO_SUN_NO_HOLIDAYS';
// W working, WO weekly off, H closed/holiday, L leave, C comp-off
export type Status = 'W' | 'WO' | 'H' | 'L' | 'C';

export interface Pod { id: string; name: string; leadId: string | null }
export interface Employee { id: string; name: string; podId: string | null; preferredOff: number[] }
export interface Brand { id: string; name: string }
export interface Process {
  id: string; brandId: string; name: string;
  calendar: CalendarType;
  minStaff: number;
  minStaffByWeekday: Record<number, number>;
}
export interface Assignment { id: string; employeeId: string; processId: string; role: 'PRIMARY' | 'BACKUP' }
export interface Leave { id: string; employeeId: string; date: string; type: 'LEAVE' | 'COMP_OFF' }
export interface Holiday { id: string; date: string; name: string }

export interface Data {
  pods: Pod[]; employees: Employee[]; brands: Brand[]; processes: Process[];
  assignments: Assignment[]; leaves: Leave[]; holidays: Holiday[];
}

export type Cells = Record<string, Record<string, Status>>;
export interface CoverOverride { employeeId: string; processId: string; date: string }
export interface Roster { month: string; cells: Cells; overrides: CoverOverride[]; generatedAt: string }

export type Severity = 'ERROR' | 'WARNING';
export interface Issue {
  id: string; severity: Severity;
  type: 'COVERAGE_GAP' | 'UNASSIGNED_PROCESS' | 'MISSING_OFF' | 'PREFERENCE' | 'OVERLOAD';
  date?: string; processId?: string; brandId?: string; employeeId?: string;
  message: string;
}
export interface Suggestion {
  type: 'MOVE_OFF' | 'CALL_IN' | 'REASSIGN';
  employeeId: string; processId: string; date: string; text: string; score: number;
}
export type Coverage = Record<string, Record<string, { have: number; req: number }>>;