import { StyleSheet } from 'react-native';

export const color = {
  bg: '#090A0B', card: '#151719', line: '#2B2F32', ink: '#F6F7F8',
  muted: '#AFB5BB', lime: '#C2FA45', amber: '#FFBF66', red: '#FF8484',
  bar: '#60686D', tint: '#1A2115',
};
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };
export const radius = { card: 22, control: 14, pill: 99 };
export const ui = StyleSheet.create({
  card: { backgroundColor: color.card, borderRadius: radius.card, padding: space.lg,
    gap: space.md, borderWidth: 1, borderColor: color.line },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
    alignItems: 'center', gap: space.sm },
  heading: { color: color.ink, fontWeight: '700', fontSize: 20, letterSpacing: -0.5 },
  number: { color: color.ink, fontWeight: '700', fontSize: 30, letterSpacing: -0.8,
    fontVariant: ['tabular-nums'] },
  body: { color: color.ink, fontSize: 16, lineHeight: 23 },
  caption: { color: color.muted, fontSize: 14 },
  label: { color: color.lime, fontWeight: '700', fontSize: 12, letterSpacing: 1.6 },
});
