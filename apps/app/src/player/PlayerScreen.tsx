import { gatePlayback } from '@gg/rights';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import {
  BroadcastMotion,
  LowerThird,
  ScoreboardBanner,
  ScoreTicker,
  scoreFromItem,
  FullBoard,
} from '../broadcast/overlay';
import { tickerLines } from '@gg/catalog';
import { DemoPill, LogoPair } from '../components/ui';
import { Focusable } from '../focus/Focus';
import { useApp } from '../state/AppState';
import { colors, family, type } from '../theme';
import { HlsVideo } from './HlsVideo';

type Phase = 'intro' | 'live' | 'outro' | 'ended' | 'segment';

export function PlayerScreen({ id }: { id: string }) {
  const app = useApp();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const item = app.itemById(id);
  const pkg = item ? app.packageById(item.packageId) : undefined;
  const gate = item
    ? gatePlayback({ item: item.rights, packageGrant: pkg?.rights, request: app.requestFor() })
    : null;
  const [phase, setPhase] = useState<Phase>('intro');
  const [homeScore, setHomeScore] = useState(item?.score.home ?? 0);
  const [lower, setLower] = useState(true);
  const [board, setBoard] = useState(false);
  const finishIntro = useCallback(() => setPhase('live'), []);
  const finishOutro = useCallback(() => setPhase('ended'), []);
  const finishSegment = useCallback(() => setPhase('live'), []);

  if (!item || !gate) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Text style={{ color: colors.white, fontSize: type.title, fontWeight: '800' }}>Not in the demo slate</Text>
        <Focusable id="missing-back" row={1} col={0} label="Back" onPress={() => router.back()} style={navButton}>
          <Text style={navText}>Back</Text>
        </Focusable>
      </View>
    );
  }

  if (!gate.allowed) {
    return (
      <View testID="unavailable-screen" style={{ flex: 1, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 }}>
        <LogoPair size={120} />
        <DemoPill />
        <Text style={{ color: colors.white, fontSize: width < 700 ? 28 : 40, fontWeight: '800', textAlign: 'center', ...family('display') }}>
          {gate.title}
        </Text>
        <Text style={{ color: colors.goldBright, fontSize: type.title, fontWeight: '800' }}>{gate.detail}</Text>
        <Focusable id="blocked-back" row={2} col={0} label="Back" onPress={() => router.back()} style={navButton}>
          <Text style={navText}>Back</Text>
        </Focusable>
      </View>
    );
  }

  const score = scoreFromItem(item, { home: homeScore });
  const stageWidth = Math.min(width - 24, 1100);

  return (
    <View testID="player-screen" style={{ flex: 1, backgroundColor: colors.navyDeep, padding: 12, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Focusable id="player-back" row={0} col={0} label="Back" onPress={() => router.back()} style={navButton}>
          <Text style={navText}>Back</Text>
        </Focusable>
        <DemoPill />
        <Text style={{ color: colors.goldBright, fontSize: type.label, fontWeight: '800' }}>
          {item.league === 'hockey' ? 'GGHL' : 'GGBL'}
        </Text>
      </View>
      <View style={{ width: stageWidth, alignSelf: 'center', aspectRatio: 16 / 9, backgroundColor: '#000', borderWidth: 2, borderColor: colors.gold, borderRadius: 18, overflow: 'hidden' }}>
        {phase === 'live' || phase === 'segment' ? (
          item.manifestUrl ? <HlsVideo uri={item.manifestUrl} active={phase === 'live'} /> : null
        ) : null}
        {phase === 'intro' ? (
          <BroadcastMotion mode="intro" league={item.league} reduced={app.reducedMotion} onDone={finishIntro} />
        ) : null}
        {phase === 'outro' ? (
          <BroadcastMotion mode="outro" league={item.league} reduced={app.reducedMotion} onDone={finishOutro} />
        ) : null}
        {phase === 'segment' ? (
          <BroadcastMotion mode="segment" league={item.league} reduced={app.reducedMotion} onDone={finishSegment} />
        ) : null}
        {phase === 'live' ? (
          <View testID="broadcast-overlay" pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'space-between', padding: 12 }}>
            <View style={{ maxWidth: 460 }}>
              {board ? <FullBoard score={score} reduced={app.reducedMotion} /> : <ScoreboardBanner score={score} reduced={app.reducedMotion} />}
            </View>
            <View style={{ gap: 8 }}>
              <LowerThird item={item} visible={lower} />
              <ScoreTicker lines={tickerLines(app.catalog).slice(0, 6)} reduced={app.reducedMotion} />
            </View>
          </View>
        ) : null}
        {phase === 'ended' ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.navy }}>
            <LogoPair size={120} />
            <Text style={{ color: colors.white, fontSize: type.title, fontWeight: '800' }}>Broadcast closed</Text>
          </View>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        <Focusable id="player-end" row={3} col={0} label="End" onPress={() => setPhase('outro')} style={navButton}>
          <Text style={navText}>End</Text>
        </Focusable>
        <Focusable id="player-segment" row={3} col={1} label="Segment" onPress={() => setPhase('segment')} style={navButton}>
          <Text style={navText}>Segment</Text>
        </Focusable>
        <Focusable
          id="player-tick"
          row={3}
          col={2}
          label="Tick"
          onPress={() => setHomeScore((value) => value + 1)}
          style={navButton}
        >
          <Text style={navText}>Tick</Text>
        </Focusable>
        <Focusable id="player-lower" row={3} col={3} label="Lower third" onPress={() => setLower((value) => !value)} style={navButton}>
          <Text style={navText}>Lower third</Text>
        </Focusable>
        <Focusable id="player-board" row={3} col={4} label="Board" onPress={() => setBoard((value) => !value)} style={navButton}>
          <Text style={navText}>Board</Text>
        </Focusable>
      </View>
    </View>
  );
}

const navButton = {
  backgroundColor: colors.navyMid,
  borderColor: colors.goldDeep,
};

const navText = {
  color: colors.white,
  fontSize: type.label,
  fontWeight: '800' as const,
};
