export type Service = {
  name: string;
  lastKm: number;
  intervalKm: number;
};

export type Expense = { month: number; grosze: number };
export type Dashboard = {
  vehicle: { model: string; year: number; engine: string; mileage: number };
  service: Service;
  reportYear: number;
  expenses: readonly Expense[];
};

export const periods = [3, 6, 12] as const;
export type Period = (typeof periods)[number];

export type ServiceStatus = 'scheduled' | 'upcoming' | 'due' | 'overdue';

export function serviceStatus(mileage: number, service: Service) {
  const { lastKm, intervalKm } = service;
  const due = lastKm + intervalKm;
  if (![mileage, lastKm, intervalKm, due].every(Number.isFinite)
    || lastKm < 0 || intervalKm <= 0 || mileage < lastKm) return null;
  const remaining = due - mileage;
  const progress = Math.min(1, (mileage - lastKm) / intervalKm);
  const status: ServiceStatus = remaining < 0 ? 'overdue' : remaining === 0 ? 'due'
    : progress >= 0.8 ? 'upcoming' : 'scheduled';
  return { due, remaining, progress, status };
}

export function summarize(expenses: readonly Expense[], period: Period) {
  const months = Array.from({ length: period }, (_, i) => {
    const month = 13 - period + i;
    const value = expenses.reduce((sum, item) =>
      item.month === month ? sum + item.grosze : sum, 0);
    return { month, value };
  });
  const total = months.reduce((sum, item) => sum + item.value, 0);
  return { months, total, average: Math.round(total / period),
    max: Math.max(1, ...months.map(item => item.value)) };
}

const currency = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });
export const money = (grosze: number) => currency.format(grosze / 100);
export const km = (distance: number) => distance.toLocaleString('pl-PL') + ' km';
