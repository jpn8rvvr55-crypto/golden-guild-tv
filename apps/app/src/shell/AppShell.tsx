import { type Href, usePathname, useRouter, useSegments } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DemoPill, LogoPair } from '../components/ui';
import { FocusProvider, Focusable } from '../focus/Focus';
import { useApp } from '../state/AppState';
import { colors, family, type } from '../theme';

const NAV: Array<{ id: string; href: string; label: string }> = [
  { id: 'home', href: '/', label: 'Home' },
  { id: 'live', href: '/live', label: 'Live' },
  { id: 'schedule', href: '/schedule', label: 'Schedule' },
  { id: 'replays', href: '/replays', label: 'Replays' },
  { id: 'hockey', href: '/leagues/hockey', label: 'Hockey' },
  { id: 'basketball', href: '/leagues/basketball', label: 'Basketball' },
  { id: 'search', href: '/search', label: 'Search' },
  { id: 'profile', href: '/profile', label: 'Profile' },
  { id: 'rights', href: '/admin', label: 'Rights' },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const segments = useSegments();
  const app = useApp();
  const wide = width >= 980;
  const root = segments[0];
  const bare = root === 'onboarding' || root === 'player';
  return (
    <FocusProvider enabled={app.controlMode === 'remote'}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.navy }}>
        {bare ? (
          <View style={{ flex: 1 }}>{children}</View>
        ) : wide ? (
          <View style={{ flex: 1, flexDirection: 'row' }}>
            <Rail />
            <View style={{ flex: 1 }}>{children}</View>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 8, gap: 8 }}>
              <LogoPair size={56} />
              <Text style={{ color: colors.white, fontSize: type.label, fontWeight: '800', ...family('display') }}>GOLDEN GUILD</Text>
              <DemoPill />
            </View>
            <View style={{ flex: 1, minHeight: 0 }}>{children}</View>
            <BottomNav />
          </View>
        )}
      </SafeAreaView>
    </FocusProvider>
  );
}

function Rail() {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <View style={{ width: 228, backgroundColor: colors.navyDeep, borderRightWidth: 2, borderRightColor: colors.goldDeep, padding: 12, gap: 12 }}>
      <LogoPair size={78} />
      <Text style={{ color: colors.goldBright, fontSize: type.label, fontWeight: '800', ...family('display') }}>GOLDEN GUILD</Text>
      <DemoPill />
      <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 24 }}>
        {NAV.map((item, index) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Focusable
              key={item.id}
              id={`nav-${item.id}`}
              row={index}
              col={0}
              label={item.label}
              onPress={() => router.push(item.href as Href)}
              style={{
                backgroundColor: active ? colors.gold : colors.navyMid,
                alignItems: 'flex-start',
                paddingHorizontal: 14,
              }}
            >
              <Text style={{ color: active ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>
                {item.label}
              </Text>
            </Focusable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ height: 72, flexGrow: 0, flexShrink: 0 }}
      contentContainerStyle={{ gap: 8, padding: 8, alignItems: 'center' }}
    >
      {NAV.map((item, index) => {
        const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
        return (
          <Focusable
            key={item.id}
            id={`tab-${item.id}`}
            row={20}
            col={index}
            label={item.label}
            onPress={() => router.push(item.href as Href)}
            style={{ backgroundColor: active ? colors.gold : colors.navyMid, paddingHorizontal: 14 }}
          >
            <Text style={{ color: active ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>{item.label}</Text>
          </Focusable>
        );
      })}
    </ScrollView>
  );
}
