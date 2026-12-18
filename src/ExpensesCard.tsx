import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { money, periods, summarize, type Expense, type Period } from './dashboard';
import { color, radius, space, ui } from './theme';

const names = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

export function ExpensesCard({ expenses, year }: { expenses: readonly Expense[]; year: number }) {
  const [period, setPeriod] = useState<Period>(6);
  const { months, total, average, max } = summarize(expenses, period);

  return (
    <View style={ui.card}>
      <View style={ui.row}>
        <Text accessibilityRole="header" style={ui.heading}>Wydatki</Text>
        <Text style={ui.caption}>{names[12 - period]} – gru {year}</Text>
      </View>
      <View style={s.selector}>
        {periods.map(value => (
          <Pressable key={value} accessibilityRole="button"
            accessibilityState={{ selected: value === period }}
            accessibilityLabel={value === 3 ? '3 miesiące' : value + ' miesięcy'}
            onPress={() => setPeriod(value)}
            style={({ pressed }) => [s.option, value === period && s.selected, pressed && s.pressed]}>
            <Text style={[ui.caption, value === period && s.active]}>{value} mies.</Text>
          </Pressable>
        ))}
      </View>
      <View accessible accessibilityLiveRegion="polite">
        <Text style={ui.number}>{money(total)}</Text>
        <Text style={ui.caption}>Średnio {money(average)} miesięcznie</Text>
      </View>
      {total === 0 ? <Text style={ui.caption}>Brak wydatków w tym okresie.</Text> :
        <View style={s.chart}>
          {months.map(({ month, value }, i) => (
            <View key={month} style={s.column} accessible
              accessibilityLabel={names[month - 1] + ' ' + year + ', ' + money(value)}>
              <View style={[s.bar, { height: 92 * value / max },
                month === 12 && s.selected]} />
              <Text numberOfLines={1} adjustsFontSizeToFit style={s.tick}>
                {period === 12 && i % 2 === 0 ? ' ' : names[month - 1]}
              </Text>
            </View>
          ))}
        </View>}
    </View>
  );
}

const s = StyleSheet.create({
  selector: { flexDirection: 'row', flexWrap: 'wrap', padding: space.xs,
    backgroundColor: color.bg, borderRadius: radius.control },
  option: { flexGrow: 1, minHeight: 48, paddingHorizontal: space.sm,
    alignItems: 'center', justifyContent: 'center', borderRadius: radius.control - 3 },
  active: { color: color.bg, fontWeight: '700' },
  selected: { backgroundColor: color.lime },
  pressed: { opacity: 0.75 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', marginTop: space.sm },
  column: { flex: 1, alignItems: 'center', gap: space.sm },
  bar: { width: '66%', maxWidth: 42, borderRadius: 6, backgroundColor: color.bar },
  tick: { color: color.muted, fontSize: 12 },
});
