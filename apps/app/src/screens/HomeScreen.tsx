import { scoreFromItem, MasterBoard, ScoreTicker } from '../broadcast/overlay';
import { tickerLines } from '@gg/catalog';
import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { DemoPill, ItemCard, LogoPair, Popup, SectionTitle } from '../components/ui';
import { Focusable } from '../focus/Focus';
import { useApp } from '../state/AppState';
import { colors, family, type } from '../theme';

const CHIPS: Array<{ id: string; label: string; href: string; excerpt: string }> = [
  { id: 'live', label: 'Live both leagues', href: '/live', excerpt: 'Hockey and basketball, side by side.' },
  { id: 'replays', label: 'Replays and clips', href: '/replays', excerpt: 'DEMO replays, highlights, and clips.' },
  { id: 'hockey', label: 'Hockey hub', href: '/leagues/hockey', excerpt: 'Golden Guild Hockey League.' },
  { id: 'basketball', label: 'Basketball hub', href: '/leagues/basketball', excerpt: 'Golden Guild Basketball League.' },
  { id: 'tv', label: 'Phone, tablet, TV', href: '/profile', excerpt: 'Touch targets here. Focus rings on TV.' },
  { id: 'rights', label: 'Rights on every item', href: '/admin', excerpt: 'Region, window, and platform checks.' },
  { id: 'youtube', label: 'YouTube distribution', href: '/admin', excerpt: 'Metadata stub. No YouTube TV app.' },
  { id: 'bug', label: 'Broadcast score bug', href: '/player/live-gghl', excerpt: 'Ticker, score bug, lower third.' },
];

export function HomeScreen() {
  const app = useApp();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const wide = width >= 800;
  const columns = width < 640 ? 2 : width >= height && width >= 900 ? 4 : 2;
  const [chip, setChip] = useState<(typeof CHIPS)[number] | null>(null);
  const hockey = app.itemById('live-gghl');
  const basketball = app.itemById('live-ggbl');
  const nextHockey = app.itemById('upcoming-gghl');
  const nextBasketball = app.itemById('upcoming-ggbl');
  if (!hockey || !basketball || !nextHockey || !nextBasketball) return null;

  return (
    <ScrollView testID="home-screen" style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}>
      <View
        style={{
          flexDirection: wide ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <LogoPair size={wide ? 150 : 112} />
        <View style={{ alignItems: wide ? 'flex-end' : 'center', gap: 8, flexShrink: 1 }}>
          <DemoPill />
          <Text style={{ color: colors.white, fontSize: wide ? 48 : 34, fontWeight: '800', ...family('display') }}>
            GOLDEN GUILD
          </Text>
          <Text style={{ color: colors.goldBright, fontSize: type.title, fontWeight: '700', ...family('display') }}>
            Built to move up
          </Text>
          <Text style={{ color: colors.cream, fontSize: type.label, fontWeight: '700' }}>Two leagues · one co-launch</Text>
        </View>
      </View>
      <ScoreTicker lines={tickerLines(app.catalog)} reduced={app.reducedMotion} />
      <SectionTitle>Live now</SectionTitle>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
        <ItemCard item={hockey} row={2} col={1} onOpen={() => router.push('/player/live-gghl' as Href)} />
        <ItemCard item={basketball} row={2} col={2} onOpen={() => router.push('/player/live-ggbl' as Href)} />
      </View>
      <MasterBoard
        hockey={scoreFromItem(hockey)}
        basketball={scoreFromItem(basketball)}
        reduced={app.reducedMotion}
      />
      <SectionTitle>Find a game</SectionTitle>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
        <ItemCard item={nextHockey} row={4} col={1} onOpen={() => router.push('/player/upcoming-gghl' as Href)} />
        <ItemCard item={nextBasketball} row={4} col={2} onOpen={() => router.push('/player/upcoming-ggbl' as Href)} />
      </View>
      <SectionTitle>The slate</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {CHIPS.map((entry, index) => (
          <Focusable
            key={entry.id}
            id={`chip-${entry.id}`}
            row={6}
            col={index}
            label={entry.label}
            onPress={() => router.push(entry.href as Href)}
            onLongPress={() => setChip(entry)}
            style={{
              backgroundColor: colors.navyMid,
              width: `${Math.floor(100 / columns) - 2}%`,
              flexGrow: 1,
              alignItems: 'flex-start',
              paddingHorizontal: 14,
            }}
          >
            <Text style={{ color: colors.white, fontSize: type.label, fontWeight: '800' }}>{entry.label}</Text>
          </Focusable>
        ))}
      </View>
      <View
        style={{
          backgroundColor: colors.navyDeep,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: colors.gold,
          padding: 16,
          gap: 12,
          alignItems: 'center',
        }}
      >
        <LogoPair size={72} />
        <Text style={{ color: colors.goldBright, fontSize: type.title, fontWeight: '800', ...family('display') }}>Watch live</Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Focusable id="close-live" row={8} col={1} label="Watch live" onPress={() => router.push('/live' as Href)} style={goldBtn}>
            <Text style={goldBtnText}>Watch live</Text>
          </Focusable>
          <Focusable id="close-schedule" row={8} col={2} label="Schedule" onPress={() => router.push('/schedule' as Href)} style={navyBtn}>
            <Text style={navyBtnText}>Schedule</Text>
          </Focusable>
        </View>
      </View>
      {chip ? (
        <Popup
          title={chip.label}
          excerpt={chip.excerpt}
          moreLabel="More"
          onMore={() => {
            const href = chip.href;
            setChip(null);
            router.push(href as Href);
          }}
          onClose={() => setChip(null)}
        />
      ) : null}
    </ScrollView>
  );
}

const goldBtn = { backgroundColor: colors.gold };
const goldBtnText = { color: colors.navy, fontSize: type.label, fontWeight: '800' as const };
const navyBtn = { backgroundColor: colors.navyMid, borderColor: colors.gold };
const navyBtnText = { color: colors.white, fontSize: type.label, fontWeight: '800' as const };
