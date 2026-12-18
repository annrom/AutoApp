export type Tip = {
  title: string;
  body: string;
  metric: string;
  values: readonly number[];
};

export const tips: readonly Tip[] = [
  {
    title: 'Porównuj podobne trasy',
    body: 'Zeruj licznik dzienny przed wyjazdem. Porównaj spalanie na tej samej trasie o różnych porach dnia i sprawdź, kiedy zużywasz mniej paliwa.',
    metric: 'Spalanie na trasie · l/100 km',
    values: [11.2, 10.1, 10.6, 9.4],
  },
  {
    title: 'Ile kosztuje dojazd?',
    body: 'Pomnóż liczbę zużytych litrów przez cenę paliwa. Zapisuj koszt każdego przejazdu, żeby porównać różne warianty dojazdu do pracy.',
    metric: 'Koszt paliwa · zł',
    values: [18, 23, 16, 20],
  },
  {
    title: 'Sprawdź czas przejazdu',
    body: 'Zapisz czas dojazdu od drzwi do drzwi. Sprawdź, czy przesunięcie wyjazdu o kwadrans skraca podróż w godzinach szczytu.',
    metric: 'Czas dojazdu · min',
    values: [38, 25, 32, 24],
  },
];

export function pickTip(previous?: Tip): Tip | null {
  if (!tips.length) return null;
  const choices = tips.filter(tip => tip !== previous);
  return choices[Math.floor(Math.random() * choices.length)] ?? tips[0];
}
