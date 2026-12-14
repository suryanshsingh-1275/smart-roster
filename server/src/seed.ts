import { Assignment, Data, Process, CalendarType } from './types';

const NAMES = [
  'Neha Kapoor', 'Rohan Desai', 'Ananya Iyer', 'Vikram Rao',            // pod leads
  'Aarav Mehta', 'Diya Shah', 'Kabir Singh', 'Isha Nair', 'Arjun Patel', 'Meera Joshi',
  'Rahul Verma', 'Sana Khan', 'Yash Gupta', 'Pooja Menon', 'Nikhil Jain', 'Tara Bose',
  'Aditya Rao', 'Riya Malhotra', 'Karan Bhatia', 'Simran Kaur', 'Dev Sharma', 'Lata Pillai',
  'Manav Arora', 'Zoya Ali', 'Harsh Vora', 'Esha Dutta', 'Omkar Kulkarni', 'Priya Nambiar',
  'Sahil Chopra', 'Bhavna Reddy', 'Tanvi Saxena', 'Imran Qureshi',      // last two = bench backups
];

const SINGLE = ['ShoeKart', 'GlowSkin', 'UrbanThread', 'NutriBox', 'PetPals', 'GadgetHub', 'HomeNest', 'BookBarn',
  'FitFuel', 'TeaTrunk', 'LuxeLoom', 'ToyTown', 'GreenGrocer', 'CraftCove', 'AquaWear', 'SnackSquad'];
const MULTI = ['VelvetCart', 'MetroMart', 'BloomBeauty', 'DashDrive'];

export function seedData(): Data {
  const pods = ['Alpha', 'Beta', 'Gamma', 'Delta'].map((n, i) => ({ id: `pod${i + 1}`, name: `Pod ${n}`, leadId: `e${i + 1}` }));
  const employees = NAMES.map((name, i) => ({
    id: `e${i + 1}`, name,
    podId: `pod${(i < 4 ? i : (i - 4) % 4) + 1}`,
    preferredOff: i % 6 === 0 ? [0] : i % 7 === 0 ? [6] : [],
  }));
  const brands = [...SINGLE, ...MULTI].map((name, i) => ({ id: `b${i + 1}`, name }));

  const processes: Process[] = [];
  const assignments: Assignment[] = [];
  let pn = 0;
  const addP = (b: number, name: string, calendar: CalendarType, minStaff = 1, byDay: Record<number, number> = {}) => {
    const id = `p${++pn}`;
    processes.push({ id, brandId: `b${b + 1}`, name, calendar, minStaff, minStaffByWeekday: byDay });
    return id;
  };
  const assign = (e: number, processId: string, role: 'PRIMARY' | 'BACKUP' = 'PRIMARY') =>
    assignments.push({ id: `a${assignments.length + 1}`, employeeId: `e${e + 1}`, processId, role });

  // 16 single-resource brands (80%): one dedicated employee handles every process of the brand
  SINGLE.forEach((_, j) => {
    const t = j % 4;
    const ps = t === 0 ? [addP(j, 'CS', 'DAILY_365'), addP(j, 'ACC', 'NO_PUBLIC_HOLIDAYS')]
      : t === 1 ? [addP(j, 'CS', 'NO_PUBLIC_HOLIDAYS'), addP(j, 'NDR', 'NO_SUN_NO_HOLIDAYS')]
      : t === 2 ? [addP(j, 'CS', 'DAILY_365')]
      : [addP(j, 'CS', 'NO_SUN_NO_HOLIDAYS'), addP(j, 'Retention', 'NO_SUN_NO_HOLIDAYS')];
    ps.forEach(p => assign(4 + j, p));
  });

  // Bench backups for 365-day single-employee brands (they cannot work 7 days a week)
  const csOf = (j: number) => processes.find(p => p.brandId === `b${j + 1}` && p.name === 'CS')!.id;
  [0, 4, 8, 12].forEach(j => assign(30, csOf(j), 'BACKUP'));
  [2, 6, 10, 14].forEach(j => assign(31, csOf(j), 'BACKUP'));

  // 4 multi-employee brands
  const vcCS = addP(16, 'CS', 'DAILY_365'), vcACC = addP(16, 'ACC', 'NO_PUBLIC_HOLIDAYS'), vcNDR = addP(16, 'NDR', 'NO_SUN_NO_HOLIDAYS');
  assign(20, vcCS); assign(21, vcACC); assign(22, vcNDR);                          // separate processes
  const mmCS = addP(17, 'CS', 'DAILY_365', 2, { 0: 1 }), mmRet = addP(17, 'Retention', 'NO_PUBLIC_HOLIDAYS');
  assign(23, mmCS); assign(24, mmCS); assign(25, mmRet); assign(24, mmRet);         // 2 on CS, overlap on Retention
  const bbCS = addP(18, 'CS', 'NO_PUBLIC_HOLIDAYS'), bbRet = addP(18, 'Retention', 'NO_SUN_NO_HOLIDAYS');
  assign(26, bbCS); assign(27, bbRet);
  const ddCS = addP(19, 'CS', 'DAILY_365'), ddACC = addP(19, 'ACC', 'NO_PUBLIC_HOLIDAYS');
  assign(28, ddCS); assign(29, ddCS); assign(29, ddACC);

  const holidays = [
    { id: 'h1', date: '2026-12-25', name: 'Christmas' },
    { id: 'h2', date: '2027-01-01', name: "New Year's Day" },
    { id: 'h3', date: '2027-01-26', name: 'Republic Day' },
    { id: 'h4', date: '2027-08-15', name: 'Independence Day' },
  ];
  // One leave that IS covered by a backup, to show coverage working
  const leaves = [{ id: 'l1', employeeId: 'e5', date: '2026-12-23', type: 'LEAVE' as const }];

  return { pods, employees, brands, processes, assignments, leaves, holidays };
}