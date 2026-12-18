import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Image, Modal, PanResponder, Pressable, ScrollView,
  StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { pickTip, tips, type Tip } from './tips';
import { color, radius, space, ui } from './theme';

function pulse() {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
    // Haptyka jest opcjonalna na urządzeniach bez wibracji.
  });
}

export function Assistant() {
  const previous = useRef<Tip | undefined>(undefined);
  const [tip, setTip] = useState<Tip | null>(null);

  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(() => {});
    return () => subscription.remove();
  }, []);

  if (!tips.length) return null;

  function open() {
    if (tip) return;
    const next = pickTip(previous.current);
    if (!next) return;
    previous.current = next;
    setTip(next);
  }

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel="Asystent AI, otwórz wskazówkę"
        style={({ pressed }) => [ui.card, s.launch, pressed && s.pressed]} onPress={open}>
        <View style={s.title}>
          <Text style={ui.label}>✦  ASYSTENT AI</Text>
          <Text style={ui.body}>Zobacz wskazówkę</Text>
        </View>
        <Text style={s.arrow}>↗</Text>
      </Pressable>
      {tip && <TipSheet tip={tip} reduced={reduced} onClosed={() => setTip(null)} />}
    </>
  );
}

function TipSheet({ tip, reduced, onClosed }: { tip: Tip; reduced: boolean; onClosed: () => void }) {
  const { height } = useWindowDimensions();
  const { bottom, top } = useSafeAreaInsets();
  const [offset] = useState(() => new Animated.Value(height));
  const [growth] = useState(() => new Animated.Value(0));
  const [motion] = useState(() => createMotion(offset, growth, height, onClosed, reduced));
  useEffect(() => motion.setReduced(reduced), [motion, reduced]);
  const maxValue = Math.max(1, ...tip.values);
  const { show, close, drag } = motion;
  const opacity = offset.interpolate({ inputRange: [0, height], outputRange: [0.72, 0] });
  return (
    <Modal transparent visible onShow={show} onRequestClose={close}
      statusBarTranslucent navigationBarTranslucent>
      <View style={s.overlay}>
        <Animated.View style={[StyleSheet.absoluteFill, s.backdrop, { opacity }]}>
          <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={close} />
        </Animated.View>
        <Animated.View accessibilityViewIsModal onAccessibilityEscape={close}
          style={[s.sheet, { maxHeight: height - top - 40, paddingBottom: bottom + space.lg,
            transform: [{ translateY: offset }] }]}>
          <View {...drag.panHandlers} style={s.header}>
            <View style={s.handle} />
            <View style={ui.row}>
              <Text style={ui.label}>✦  ASYSTENT AI</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Zamknij wskazówkę"
                onPress={close} style={s.close}>
                <Text style={ui.number}>×</Text>
              </Pressable>
            </View>
          </View>
          <ScrollView contentContainerStyle={s.content} bounces={false}>
            <Text accessibilityRole="header" style={ui.heading}>{tip.title}</Text>
            <View style={s.image}>
              <Image source={require('../assets/cockpit.png')} resizeMode="contain"
                style={{ width: '100%', height: '100%' }}
                accessibilityLabel="Widok z kokpitu na drogę o zmierzchu" accessible />
            </View>
            <Text style={ui.body}>{tip.body}</Text>
            <View style={[ui.card, s.chart]}>
              <Text style={ui.body}>{tip.metric}</Text>
              <View style={s.columns}>
                {tip.values.map((value, i) => (
                  <View key={i} style={s.column} accessible
                    accessibilityLabel={`Przejazd ${i + 1}, ${value.toLocaleString('pl-PL')}`}>
                    <Text style={ui.caption}>{value.toLocaleString('pl-PL')}</Text>
                    <Animated.View style={[s.bar, { height: value * 80 / maxValue,
                      transform: [{ scaleY: growth }] }]} />
                    <Text style={ui.caption}>{i + 1}</Text>
                  </View>
                ))}
              </View>
              <Text style={ui.caption}>Kolejne przejazdy · dane przykładowe</Text>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

function createMotion(offset: Animated.Value, growth: Animated.Value, height: number, onClosed: () => void, reduced: boolean) {
  let phase: 'initial' | 'open' | 'closing' = 'initial';

  function slide(toValue: number, duration: number) {
    return Animated.timing(offset, {
      toValue, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true,
    });
  }

  function show() {
    if (phase !== 'initial') return;
    phase = 'open';
    pulse();
    if (reduced) {
      offset.setValue(0);
      growth.setValue(1);
      return;
    }
    slide(0, 320).start();
    Animated.timing(growth, {
      toValue: 1, duration: 480, delay: 200, useNativeDriver: true,
    }).start();
  }

  function close() {
    if (phase === 'closing') return;
    phase = 'closing';
    pulse();
    if (reduced) return onClosed();
    // Zamknięcie pozostaje wiążące również po przerwaniu animacji.
    slide(height, 260).start(onClosed);
  }

  function restore() {
    if (phase !== 'open') return;
    if (reduced) offset.setValue(0);
    else slide(0, 180).start();
  }

  const drag = PanResponder.create({
    onStartShouldSetPanResponder: () => phase === 'open',
    onPanResponderMove: (_, { dy }) => {
      if (phase === 'open') offset.setValue(Math.max(0, dy));
    },
    onPanResponderRelease: (_, { dy, vy }) => {
      if (dy > 90 || (dy > 20 && vy > 0.8)) close();
      else restore();
    },
    onPanResponderTerminate: restore,
  });

  function setReduced(enabled: boolean) {
    reduced = enabled;
  }

  return { show, close, drag, setReduced };
}

const s = StyleSheet.create({
  launch: { flexDirection: 'row', alignItems: 'center', backgroundColor: color.tint,
    borderColor: '#303D22', paddingVertical: space.md },
  title: { flex: 1, gap: space.xs },
  arrow: { fontSize: 24, fontWeight: '700', color: color.bg, backgroundColor: color.lime,
    width: 40, lineHeight: 40, textAlign: 'center', borderRadius: radius.pill },
  pressed: { opacity: 0.8 },
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: '#000' },
  sheet: { backgroundColor: color.card, width: '100%', maxWidth: 620, alignSelf: 'center',
    borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card },
  header: { paddingHorizontal: space.xl, paddingVertical: space.md },
  handle: { width: 44, height: 5, borderRadius: radius.pill, backgroundColor: color.bar,
    alignSelf: 'center', marginBottom: space.xs },
  close: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.pill, backgroundColor: color.line },
  content: { paddingHorizontal: space.xl, gap: space.lg },
  image: { width: '100%', aspectRatio: 3, overflow: 'hidden', borderRadius: radius.control },
  chart: { backgroundColor: color.bg },
  columns: { flexDirection: 'row', alignItems: 'flex-end' },
  column: { flex: 1, alignItems: 'center', gap: space.xs },
  bar: { width: '56%', maxWidth: 48, borderRadius: 6, backgroundColor: color.lime,
    transformOrigin: 'bottom' },
});
