import type { Dashboard } from './dashboard';

const demo: Dashboard = {
  vehicle: { model: 'Porsche 911 Carrera S', year: 2023, engine: '3.0 Turbo', mileage: 42580 },
  service: { name: 'Wymiana oleju', lastKm: 30000, intervalKm: 15000 },
  reportYear: 2025,
  expenses: [
    { month: 1, grosze: 79200 },
    { month: 2, grosze: 56450 },
    { month: 3, grosze: 124000 },
    { month: 4, grosze: 85290 },
    { month: 5, grosze: 102000 },
    { month: 6, grosze: 63200 },
    { month: 7, grosze: 79800 },
    { month: 8, grosze: 148500 },
    { month: 9, grosze: 65200 },
    { month: 10, grosze: 91200 },
    { month: 11, grosze: 53800 },
    { month: 12, grosze: 72450 },
    { month: 12, grosze: 52400 },
  ],
};

export async function getDashboard(): Promise<Dashboard> {
  return demo;
}
