import { Platform, StyleSheet } from 'react-native';

export const colors = {
  navy: '#001D42',
  navyMid: '#00285A',
  navyDeep: '#00102A',
  gold: '#C6A15A',
  goldBright: '#E8C872',
  goldDeep: '#8C6A2F',
  cream: '#CFC3AC',
  charcoal: '#46423D',
  paper: '#F4F0E6',
  white: '#FFFFFF',
  live: '#E8C872',
};

export const type = {
  label: 18,
  title: 28,
  display: 40,
  score: 42,
} as const;

export const font = {
  display: Platform.select({
    web: '"Barlow Condensed", "Avenir Next Condensed", Impact, sans-serif',
    default: undefined,
  }),
  body: Platform.select({
    web: 'Barlow, "Avenir Next", "Segoe UI", sans-serif',
    default: undefined,
  }),
};

export function family(kind: 'display' | 'body'): { fontFamily?: string } {
  const value = font[kind];
  return value ? { fontFamily: value } : {};
}

export const easeOut = 'cubic-bezier(0.16, 1, 0.3, 1)';

export const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.navy },
  row: { flexDirection: 'row', alignItems: 'center' },
  label: {
    color: colors.goldBright,
    fontSize: type.label,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  title: {
    color: colors.white,
    fontSize: type.title,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  inkLabel: {
    color: colors.navy,
    fontSize: type.label,
    fontWeight: '700',
  },
  hit: {
    minHeight: 48,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
