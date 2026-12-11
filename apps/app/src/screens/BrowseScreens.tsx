import type { DemoItem } from '@gg/catalog';
import { leagueMark } from '@gg/catalog';
import { type Href, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { FullBoard, scoreFromItem } from '../broadcast/overlay';
import { ItemCard, LogoBadge, LogoPair, SectionTitle } from '../components/ui';
import { Focusable } from '../focus/Focus';
import { useApp } from '../state/AppState';
import { colors, family, type } from '../theme';

function openItem(router: ReturnType<typeof useRouter>, id: string) {
  router.push(`/player/${id}` as Href);
}

function PairList({ items, startRow }: { items: DemoItem[]; startRow: number }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 800;
  const rows: DemoItem[][] = [];
  for (let index = 0; index < items.length; index += 2) rows.push(items.slice(index, index + 2));
  return (
    <View style={{ gap: 12 }}>
      {rows.map((row, rowIndex) => (
        <View key={row.map((item) => item.id).join('-')} style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
          {row.map((item, col) => (
            <ItemCard
              key={item.id}
              item={item}
              row={startRow + rowIndex}
              col={col + 1}
              onOpen={() => openItem(router, item.id)}
            />
          ))}
          {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

export function LiveScreen() {
  const app = useApp();
  const live = app.catalog.items.filter((item) => item.id === 'live-gghl' || item.id === 'live-ggbl');
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <SectionTitle>Live now</SectionTitle>
      <Text style={sub}>Both leagues. Equal billing.</Text>
      <PairList items={live} startRow={1} />
    </ScrollView>
  );
}

export function ScheduleScreen() {
  const app = useApp();
  const hockey = app.catalog.items.filter((item) => item.league === 'hockey' && (item.contentType === 'live' || item.id.startsWith('upcoming')));
  const basketball = app.catalog.items.filter((item) => item.league === 'basketball' && (item.contentType === 'live' || item.id.startsWith('upcoming')));
  const { width } = useWindowDimensions();
  const wide = width >= 800;
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <SectionTitle>Schedule</SectionTitle>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16 }}>
        <View style={{ flex: 1, gap: 12 }}>
          <Text style={sub}>GGHL</Text>
          <PairList items={hockey} startRow={2} />
        </View>
        <View style={{ flex: 1, gap: 12 }}>
          <Text style={sub}>GGBL</Text>
          <PairList items={basketball} startRow={8} />
        </View>
      </View>
    </ScrollView>
  );
}

export function ReplaysScreen() {
  const app = useApp();
  const items = app.catalog.items.filter((item) => item.contentType !== 'live');
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <SectionTitle>Replays</SectionTitle>
      <Text style={sub}>VOD, highlights, clips. DEMO only.</Text>
      <PairList items={items} startRow={1} />
    </ScrollView>
  );
}

export function LeagueScreen({ league }: { league: string }) {
  const app = useApp();
  const router = useRouter();
  const valid = league === 'hockey' || league === 'basketball';
  const items = app.catalog.items.filter((item) => item.league === league);
  const featured = items.find((item) => item.id.startsWith('live')) ?? items[0];
  if (!valid || !featured) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <LogoPair size={96} />
        <Text style={sub}>Pick a league</Text>
      </View>
    );
  }
  const leagueId = league as 'hockey' | 'basketball';
  const other = leagueId === 'hockey' ? 'basketball' : 'hockey';
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <LogoBadge league={leagueId} size={120} />
        <View style={{ alignItems: 'flex-end', gap: 6, flex: 1 }}>
          <Text style={{ color: colors.white, fontSize: type.display, fontWeight: '800', ...family('display') }}>
            {leagueMark(leagueId)}
          </Text>
          <Text style={sub}>{leagueId === 'hockey' ? 'Hockey league' : 'Basketball league'}</Text>
        </View>
        <LogoBadge league={other} size={120} />
      </View>
      <FullBoard score={scoreFromItem(featured)} reduced={app.reducedMotion} />
      <PairList items={items} startRow={2} />
      <Focusable
        id="other-league"
        row={12}
        col={1}
        label={other === 'hockey' ? 'Hockey' : 'Basketball'}
        onPress={() => router.push(`/leagues/${other}` as Href)}
        style={{ backgroundColor: colors.gold, alignSelf: 'flex-start' }}
      >
        <Text style={{ color: colors.navy, fontSize: type.label, fontWeight: '800' }}>
          {other === 'hockey' ? 'Hockey' : 'Basketball'}
        </Text>
      </Focusable>
    </ScrollView>
  );
}

export function SearchScreen() {
  const app = useApp();
  const [query, setQuery] = useState('');
  const [league, setLeague] = useState<'all' | 'hockey' | 'basketball'>('all');
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return app.catalog.items.filter((item) => {
      if (league !== 'all' && item.league !== league) return false;
      if (!needle) return true;
      const blob = `${item.title} ${item.league} ${item.contentType} ${item.venueLabel} ${item.homeLabel} ${item.awayLabel}`.toLowerCase();
      return blob.includes(needle);
    });
  }, [app.catalog.items, league, query]);
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <SectionTitle>Search</SectionTitle>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Home, replay, hockey"
        placeholderTextColor={colors.charcoal}
        accessibilityLabel="Search demo slate"
        style={input}
      />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {(['all', 'hockey', 'basketball'] as const).map((id, index) => (
          <Focusable
            key={id}
            id={`search-${id}`}
            row={1}
            col={index + 1}
            label={id}
            onPress={() => setLeague(id)}
            style={{ backgroundColor: league === id ? colors.gold : colors.navyMid }}
          >
            <Text style={{ color: league === id ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>
              {id === 'all' ? 'Both' : id === 'hockey' ? 'Hockey' : 'Basketball'}
            </Text>
          </Focusable>
        ))}
      </View>
      <PairList items={results} startRow={3} />
      {results.length === 0 ? <Text style={sub}>No demo titles</Text> : null}
    </ScrollView>
  );
}

const sub = { color: colors.cream, fontSize: type.label, fontWeight: '700' as const };
const input = {
  minHeight: 48,
  borderRadius: 12,
  borderWidth: 2,
  borderColor: colors.gold,
  backgroundColor: colors.paper,
  color: colors.navy,
  fontSize: type.label,
  paddingHorizontal: 14,
};
