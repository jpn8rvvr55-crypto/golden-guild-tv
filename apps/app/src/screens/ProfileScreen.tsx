import { gateItem } from '@gg/catalog';
import { type Href, useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { ChoiceRow, SectionTitle, StatusChip } from '../components/ui';
import { Focusable } from '../focus/Focus';
import { useApp } from '../state/AppState';
import { colors, type } from '../theme';

export function ProfileScreen() {
  const app = useApp();
  const router = useRouter();
  const upcoming = app.itemById('upcoming-gghl');
  const upcomingStart = upcoming?.rights.windows[0]?.start;
  const hockey = gateItem(app.catalog, 'live-gghl', app.requestFor());
  const basketball = gateItem(app.catalog, 'live-ggbl', app.requestFor());

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 40 }}>
      <SectionTitle>Profile</SectionTitle>
      <Text style={sub}>Viewer · DEMO slate</Text>
      <ChoiceRow
        label="Region"
        row={1}
        value={app.territory}
        onChange={app.setTerritory}
        options={[
          { id: 'US', label: 'US' },
          { id: 'CA', label: 'CA' },
          { id: 'GB', label: 'GB' },
          { id: 'MX', label: 'MX' },
        ]}
      />
      <View style={{ gap: 8 }}>
        <Text style={sub}>Clock {app.nowIso.slice(0, 16)}Z</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Focusable id="clock-now" row={2} col={1} label="Now" onPress={() => { app.setClockOverride(''); app.refreshClock(); }} style={btn}>
            <Text style={btnText}>Now</Text>
          </Focusable>
          <Focusable
            id="clock-upcoming"
            row={2}
            col={2}
            label="Upcoming slot"
            onPress={() => upcomingStart && app.setClockOverride(upcomingStart)}
            style={btn}
          >
            <Text style={btnText}>Upcoming slot</Text>
          </Focusable>
          <Focusable id="clock-old" row={2} col={3} label="Old clock" onPress={() => app.setClockOverride('2020-01-01T00:00:00.000Z')} style={btn}>
            <Text style={btnText}>Old clock</Text>
          </Focusable>
        </View>
      </View>
      <ChoiceRow
        label="Motion"
        row={3}
        value={app.reducedMotion ? 'reduce' : 'full'}
        onChange={(id) => app.setReducedMotion(id === 'reduce' ? true : null)}
        options={[
          { id: 'full', label: 'Full motion' },
          { id: 'reduce', label: 'Reduce motion' },
        ]}
      />
      <ChoiceRow
        label="Control"
        row={4}
        value={app.controlMode}
        onChange={(id) => app.setControlMode(id === 'remote' ? 'remote' : 'touch')}
        options={[
          { id: 'touch', label: 'Touch' },
          { id: 'remote', label: 'Remote' },
        ]}
      />
      {app.controlMode === 'remote' ? <Text style={sub}>Arrows move. Enter selects. Gold focus ring.</Text> : null}
      <ChoiceRow
        label="Platform check"
        row={5}
        value={app.platformOverride}
        onChange={(id) => app.setPlatformOverride(id as typeof app.platformOverride)}
        options={[
          { id: 'auto', label: 'Auto' },
          { id: 'mobile', label: 'Mobile' },
          { id: 'ctv', label: 'CTV' },
          { id: 'youtube', label: 'YouTube' },
          { id: 'partner', label: 'Partner' },
        ]}
      />
      <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={sub}>GGHL</Text>
          <StatusChip result={hockey} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={sub}>GGBL</Text>
          <StatusChip result={basketball} />
        </View>
      </View>
      <Focusable id="replay-tour" row={7} col={1} label="Replay tour" onPress={() => { app.resetOnboarding(); router.push('/onboarding' as Href); }} style={gold}>
        <Text style={{ color: colors.navy, fontSize: type.label, fontWeight: '800' }}>Replay tour</Text>
      </Focusable>
    </ScrollView>
  );
}

const sub = { color: colors.cream, fontSize: type.label, fontWeight: '700' as const };
const btn = { backgroundColor: colors.navyMid };
const btnText = { color: colors.white, fontSize: type.label, fontWeight: '800' as const };
const gold = { backgroundColor: colors.gold, alignSelf: 'flex-start' as const };
