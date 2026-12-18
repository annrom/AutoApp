import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { getDashboard } from './src/data';
import { km, serviceStatus, type Dashboard, type ServiceStatus } from './src/dashboard';
import { ExpensesCard } from './src/ExpensesCard';
import { color, radius, space, ui } from './src/theme';
import { Assistant } from './src/Assistant';

const serviceDisplay: Record<ServiceStatus, { label: string; accent: string }> = {
  scheduled: { label: 'W planie', accent: color.lime },
  upcoming: { label: 'Wkrótce', accent: color.amber },
  due: { label: 'Serwis teraz', accent: color.red },
  overdue: { label: 'Po terminie', accent: color.red },
};

function ServiceCard({ vehicle, service }: Pick<Dashboard, 'vehicle' | 'service'>) {
  const result = serviceStatus(vehicle.mileage, service);
  if (!result) return <Text style={ui.caption}>Brak poprawnego interwału serwisowego.</Text>;
  const { progress, remaining, status, due } = result;
  const { accent, label } = serviceDisplay[status];

  return (
    <View style={[ui.card, { gap: space.sm }]}>
      <View style={ui.row}>
        <Text style={ui.label}>PLAN SERWISOWY</Text>
        <Text style={[ui.caption, { color: accent }]}>●  {label}</Text>
      </View>
      <Text accessibilityRole="header" style={ui.heading}>{service.name}</Text>
      <View style={s.track} accessibilityRole="progressbar" accessible
        accessibilityLabel="Wykorzystany interwał serwisowy"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
        <View style={[s.fill, { width: `${progress * 100}%`, backgroundColor: accent }]} />
      </View>
      <View style={ui.row}>
        <Text style={ui.body}>
          {remaining < 0 ? 'Przekroczono o ' + km(-remaining) : 'Pozostało ' + km(remaining)}
        </Text>
        <Text style={ui.caption}>Przy {km(due)}</Text>
      </View>
    </View>
  );
}

function Home({ data }: { data: Dashboard }) {
  const { vehicle, service, expenses, reportYear } = data;
  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={ui.row}>
        <Text style={s.logo}>AUTO<Text style={s.brand}>APP</Text></Text>
        <Text style={ui.caption}>Dane przykładowe</Text>
      </View>
      <View style={s.hero}>
        <Text accessibilityRole="header" style={ui.number}>{vehicle.model}</Text>
        <Text style={ui.caption}>{vehicle.year}   /   {vehicle.engine}</Text>
        <View style={s.photo}>
          <Image source={require('./assets/garage.png')} resizeMode="contain" style={s.car}
            accessibilityLabel="Wizualizacja srebrnego Porsche 911 Carrera S" accessible />
          <LinearGradient colors={[color.bg, 'transparent', 'transparent', color.bg]}
            locations={[0, 0.13, 0.85, 1]} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={[color.bg, 'transparent', 'transparent', color.bg]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            locations={[0, 0.06, 0.94, 1]} style={StyleSheet.absoluteFill} />
        </View>
        <View style={ui.row}>
          <Text style={ui.label}>PRZEBIEG</Text>
          <Text style={ui.heading}>{km(vehicle.mileage)}</Text>
        </View>
      </View>
      <ServiceCard vehicle={vehicle} service={service} />
      <Assistant />
      <ExpensesCard expenses={expenses} year={reportYear} />
      <Text style={ui.caption}>Wizualizacja modelu wygenerowana przez AI</Text>
    </ScrollView>
  );
}

export default function App() {
  const [data, setData] = useState<Dashboard | null>();
  useEffect(() => {
    getDashboard().then(setData).catch(() => setData(null));
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.screen}>
        <StatusBar style="light" />
        {data ? <Home data={data} /> : data === null
          ? <Text style={ui.body}>Nie udało się wczytać danych pojazdu.</Text>
          : <ActivityIndicator color={color.lime} accessibilityLabel="Wczytywanie danych" />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg, justifyContent: 'center' },
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', padding: space.lg,
    paddingBottom: space.xl, gap: space.md },
  logo: { color: color.ink, fontSize: 18, fontWeight: '900', fontStyle: 'italic', letterSpacing: 1 },
  brand: { color: color.lime },
  hero: { gap: space.xs },
  photo: { width: '100%', aspectRatio: 2.4 },
  car: { width: '100%', height: '100%' },
  track: { height: 7, borderRadius: radius.pill, backgroundColor: color.line },
  fill: { height: '100%', borderRadius: radius.pill },
});
