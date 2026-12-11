import { leagueMark, type DemoItem } from '@gg/catalog';
import { createElement, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Text, View, type ViewProps } from 'react-native';
import { LogoPair } from '../components/ui';
import { colors, family, type as typeScale } from '../theme';
import { LiveFrame } from './liveFrame';
import { useBoardScore } from './model';

/**
 * Props stay stable. On web the frame loads the live scoreboard package
 * (SCOREBOARD_BASE_URL, default the public site). Native and a failed load
 * use the views below, filled from the cached board list when it is present.
 */

export interface ScoreState {
  league: 'hockey' | 'basketball';
  homeLabel: string;
  awayLabel: string;
  homeScore: number;
  awayScore: number;
  clock: string;
  period: string;
}

type WebViewProps = ViewProps & { className?: string };

function WebBox({ className, ...props }: WebViewProps) {
  const extra = Platform.OS === 'web' && className ? ({ className } as object) : {};
  return <View {...props} {...extra} />;
}

function webNode(tag: 'div' | 'span', props: Record<string, unknown>, ...children: ReactNode[]) {
  return createElement(tag, props, ...children);
}

export function ScoreTicker({
  lines,
  reduced,
}: {
  lines: { id: string; text: string }[];
  reduced: boolean;
}) {
  const text = lines.map((line) => line.text).join('      ·      ');
  return (
    <LiveFrame
      kind="ticker"
      reduced={reduced}
      testID="score-ticker"
      fallback={
        <View style={{ backgroundColor: colors.navyDeep, borderTopWidth: 2, borderBottomWidth: 2, borderColor: colors.gold }}>
          {Platform.OS === 'web' ? <WebTicker text={text} reduced={reduced} /> : <NativeTicker text={text} reduced={reduced} />}
        </View>
      }
    />
  );
}

function WebTicker({ text, reduced }: { text: string; reduced: boolean }) {
  const trackClass = reduced ? 'gg-ticker-track' : 'gg-ticker-track gg-run';
  return webNode(
    'div',
    { className: 'gg-ticker-clip' },
    webNode(
      'div',
      { className: trackClass },
      webNode('span', { className: 'gg-ticker-text' }, text),
      webNode('span', { className: 'gg-ticker-text' }, text),
    ),
  );
}

function NativeTicker({ text, reduced }: { text: string; reduced: boolean }) {
  const shift = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (reduced || width <= 0) {
      shift.setValue(0);
      return;
    }
    const anim = Animated.loop(
      Animated.timing(shift, {
        toValue: -width,
        duration: Math.max(12000, width * 18),
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    anim.start();
    return () => anim.stop();
  }, [reduced, shift, width]);
  return (
    <View style={{ overflow: 'hidden' }}>
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: shift }] }}>
        <Text
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          style={tickerText}
        >
          {text}
        </Text>
        <Text style={tickerText}>{text}</Text>
      </Animated.View>
    </View>
  );
}

const tickerText = {
  color: colors.goldBright,
  fontSize: typeScale.label,
  fontWeight: '700' as const,
  paddingVertical: 12,
  paddingHorizontal: 28,
};

export function ScoreValue({ value, reduced }: { value: number; reduced: boolean }) {
  if (Platform.OS === 'web') {
    return (
      <WebBox key={value} className={reduced ? undefined : 'gg-score'}>
        <Text style={scoreNumber}>{value}</Text>
      </WebBox>
    );
  }
  return <NativeScore value={value} reduced={reduced} />;
}

function NativeScore({ value, reduced }: { value: number; reduced: boolean }) {
  const anim = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) {
      anim.setValue(1);
      return;
    }
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 500,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: true,
    }).start();
  }, [anim, reduced, value]);
  return (
    <Animated.Text
      style={[
        scoreNumber,
        { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] },
      ]}
    >
      {value}
    </Animated.Text>
  );
}

const scoreNumber = {
  color: colors.white,
  fontSize: typeScale.score,
  fontWeight: '800' as const,
  ...family('display'),
};

export function ScoreboardBanner({ score, reduced }: { score: ScoreState; reduced: boolean }) {
  const live = useBoardScore(score.league === 'hockey' ? 'gghl' : 'ggbl', score.league);
  const shown = live ?? score;
  return (
    <LiveFrame
      kind="strip"
      sport={score.league}
      reduced={reduced}
      fallback={<BannerFace score={shown} reduced={reduced} />}
    />
  );
}

function BannerFace({ score, reduced }: { score: ScoreState; reduced: boolean }) {
  return (
    <View
      style={{
        flex: 1,
        minHeight: 96,
        backgroundColor: colors.navy,
        borderWidth: 2,
        borderColor: colors.gold,
        borderRadius: 16,
        paddingVertical: 10,
        paddingHorizontal: 12,
        gap: 4,
      }}
    >
      <Text style={{ color: colors.gold, fontSize: typeScale.label, fontWeight: '800', ...family('display') }}>
        {leagueMark(score.league)} · DEMO
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <TeamScore label={score.homeLabel} value={score.homeScore} reduced={reduced} />
        <View style={{ alignItems: 'center', minWidth: 72 }}>
          <Text style={{ color: colors.goldBright, fontSize: typeScale.label, fontWeight: '800' }}>{score.clock}</Text>
          <Text style={{ color: colors.cream, fontSize: typeScale.label }}>{score.period}</Text>
        </View>
        <TeamScore label={score.awayLabel} value={score.awayScore} reduced={reduced} align="right" />
      </View>
    </View>
  );
}

function TeamScore({
  label,
  value,
  reduced,
  align = 'left',
}: {
  label: string;
  value: number;
  reduced: boolean;
  align?: 'left' | 'right';
}) {
  return (
    <View style={{ alignItems: align === 'right' ? 'flex-end' : 'flex-start', minWidth: 72 }}>
      <Text style={{ color: colors.cream, fontSize: typeScale.label, fontWeight: '700' }}>{label}</Text>
      <ScoreValue value={value} reduced={reduced} />
    </View>
  );
}

export function MasterBoard({
  hockey,
  basketball,
  reduced,
}: {
  hockey: ScoreState;
  basketball: ScoreState;
  reduced: boolean;
}) {
  const liveHockey = useBoardScore('master', 'hockey');
  const liveBasketball = useBoardScore('master', 'basketball');
  return (
    <LiveFrame
      kind="master"
      reduced={reduced}
      testID="master-board"
      fallback={
        <MasterFace
          hockey={liveHockey ?? hockey}
          basketball={liveBasketball ?? basketball}
          reduced={reduced}
        />
      }
    />
  );
}

function MasterFace({
  hockey,
  basketball,
  reduced,
}: {
  hockey: ScoreState;
  basketball: ScoreState;
  reduced: boolean;
}) {
  return (
    <View
      style={{
        backgroundColor: colors.navyDeep,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: colors.gold,
        padding: 12,
        gap: 10,
      }}
    >
      <Text style={{ color: colors.goldBright, fontSize: typeScale.label, fontWeight: '800', letterSpacing: 1.4, ...family('display') }}>
        GOLDEN GUILD
      </Text>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <ScoreboardBanner score={hockey} reduced={reduced} />
        <ScoreboardBanner score={basketball} reduced={reduced} />
      </View>
    </View>
  );
}

export function FullBoard({ score, reduced }: { score: ScoreState; reduced: boolean }) {
  const live = useBoardScore(score.league === 'hockey' ? 'gghl' : 'ggbl', score.league);
  const shown = live ?? score;
  return (
    <LiveFrame
      kind="board"
      sport={score.league}
      boardId={score.league === 'hockey' ? 'gghl' : 'ggbl'}
      reduced={reduced}
      testID="league-board"
      fallback={<FullFace score={shown} reduced={reduced} />}
    />
  );
}

function FullFace({ score, reduced }: { score: ScoreState; reduced: boolean }) {
  return (
    <View
      style={{
        backgroundColor: colors.navy,
        borderWidth: 3,
        borderColor: colors.gold,
        borderRadius: 24,
        padding: 20,
        gap: 8,
        minHeight: 220,
      }}
    >
      <Text style={{ color: colors.gold, fontSize: typeScale.label, fontWeight: '800', ...family('display') }}>
        {leagueMark(score.league)} FULL BOARD · DEMO
      </Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Text style={{ color: colors.white, fontSize: typeScale.title, fontWeight: '800' }}>{score.homeLabel}</Text>
        <ScoreValue value={score.homeScore} reduced={reduced} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Text style={{ color: colors.white, fontSize: typeScale.title, fontWeight: '800' }}>{score.awayLabel}</Text>
        <ScoreValue value={score.awayScore} reduced={reduced} />
      </View>
      <Text style={{ color: colors.goldBright, fontSize: typeScale.title, fontWeight: '800' }}>
        {score.period} · {score.clock}
      </Text>
    </View>
  );
}

export function LowerThird({
  item,
  visible,
}: {
  item: Pick<DemoItem, 'homeLabel' | 'awayLabel' | 'venueLabel' | 'league'>;
  visible: boolean;
}) {
  if (!visible) return null;
  return (
    <LiveFrame
      kind="lower"
      sport={item.league}
      reduced={false}
      fallback={<LowerFace item={item} />}
    />
  );
}

function LowerFace({
  item,
}: {
  item: Pick<DemoItem, 'homeLabel' | 'awayLabel' | 'venueLabel' | 'league'>;
}) {
  return (
    <WebBox
      className="gg-rise"
      style={{
        alignSelf: 'flex-start',
        backgroundColor: colors.navy,
        borderLeftWidth: 6,
        borderLeftColor: colors.gold,
        paddingVertical: 10,
        paddingHorizontal: 16,
        maxWidth: '86%',
      }}
    >
      <Text style={{ color: colors.white, fontSize: typeScale.title, fontWeight: '800', ...family('display') }}>
        {item.homeLabel} vs {item.awayLabel}
      </Text>
      <Text style={{ color: colors.goldBright, fontSize: typeScale.label, fontWeight: '700' }}>
        {leagueMark(item.league)} · {item.venueLabel} · DEMO
      </Text>
    </WebBox>
  );
}

export function BroadcastMotion({
  mode,
  league,
  reduced,
  onDone,
}: {
  mode: 'intro' | 'outro' | 'segment';
  league: 'hockey' | 'basketball';
  reduced: boolean;
  onDone: () => void;
}) {
  if (Platform.OS === 'web') {
    return (
      <LiveFrame
        kind={mode === 'segment' ? 'opener' : mode}
        sport={league}
        reduced={reduced}
        fill
        onDone={onDone}
        fallback={<MotionFace mode={mode} league={league} reduced={reduced} onDone={onDone} />}
      />
    );
  }
  return <MotionFace mode={mode} league={league} reduced={reduced} onDone={onDone} />;
}

function MotionFace({
  mode,
  league,
  reduced,
  onDone,
}: {
  mode: 'intro' | 'outro' | 'segment';
  league: 'hockey' | 'basketball';
  reduced: boolean;
  onDone: () => void;
}) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    setLeaving(false);
    const hold = reduced ? 180 : mode === 'segment' ? 900 : 2000;
    const exit = reduced ? 120 : 500;
    const startExit = setTimeout(() => setLeaving(true), hold);
    const finish = setTimeout(onDone, hold + exit);
    return () => {
      clearTimeout(startExit);
      clearTimeout(finish);
    };
  }, [mode, onDone, reduced]);

  const holdClass = leaving ? 'gg-hold gg-leaving' : 'gg-hold';
  return (
    <WebBox
      className={holdClass}
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: colors.navy,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        padding: 24,
        zIndex: 5,
      }}
    >
      {mode === 'segment' ? (
        <WebBox className={reduced ? undefined : 'gg-wipe'} style={{ width: '80%', height: 18, backgroundColor: colors.gold }} />
      ) : (
        <WebBox className={reduced ? undefined : 'gg-push'} style={{ alignItems: 'center', gap: 12 }}>
          <LogoPair size={148} />
        </WebBox>
      )}
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        <Text style={league === 'hockey' ? activeLeague : quietLeague}>GGHL</Text>
        <Text style={league === 'basketball' ? activeLeague : quietLeague}>GGBL</Text>
      </View>
      <WebBox className={reduced ? undefined : 'gg-bar'} style={{ width: 220, height: 4, backgroundColor: colors.gold }} />
      <Text style={{ color: colors.white, fontSize: typeScale.title, fontWeight: '800', ...family('display') }}>
        {mode === 'outro' ? 'Broadcast closed' : mode === 'segment' ? 'Segment' : 'Built to move up'}
      </Text>
      <Text style={{ color: colors.cream, fontSize: typeScale.label }}>DEMO</Text>
    </WebBox>
  );
}

const activeLeague = {
  color: colors.goldBright,
  fontSize: typeScale.title,
  fontWeight: '800' as const,
  ...family('display'),
};

const quietLeague = {
  color: colors.cream,
  fontSize: typeScale.title,
  fontWeight: '700' as const,
  ...family('display'),
};

export function scoreFromItem(item: DemoItem, patch?: { home?: number; away?: number }): ScoreState {
  return {
    league: item.league,
    homeLabel: item.homeLabel,
    awayLabel: item.awayLabel,
    homeScore: patch?.home ?? item.score.home,
    awayScore: patch?.away ?? item.score.away,
    clock: item.score.clock,
    period: item.score.period,
  };
}
