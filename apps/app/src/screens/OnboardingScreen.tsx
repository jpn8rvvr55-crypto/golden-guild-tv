import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { MasterBoard, scoreFromItem } from '../broadcast/overlay';
import { LogoPair } from '../components/ui';
import { Focusable } from '../focus/Focus';
import { useApp } from '../state/AppState';
import { colors, family, type } from '../theme';

const STEPS = ['hook', 'connect', 'discover', 'present', 'prove', 'reassure', 'close'] as const;
const CUES = [
  'Next: two leagues',
  'Next: find a game',
  'Next: the slate',
  'Next: the broadcast',
  'Next: the checks',
  'Next: watch live',
  'Watch live',
];

const CHIPS = ['Two leagues, one app', 'Live and replays', 'Phone and tablet', 'Apple TV, Google TV', 'Broadcast score bug', 'Region and window', 'YouTube distribution', 'Rights on file'];

export function OnboardingScreen() {
  const app = useApp();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [excerpt, setExcerpt] = useState<string | null>(null);
  const hockey = app.itemById('live-gghl');
  const basketball = app.itemById('live-ggbl');
  const wide = width >= 800;

  const finish = () => {
    app.completeOnboarding();
    router.replace('/' as Href);
  };
  const next = () => {
    if (step >= STEPS.length - 1) finish();
    else setStep((value) => value + 1);
  };

  return (
    <View style={{ flex: 1, backgroundColor: step === 2 || step === 4 || step === 5 ? colors.paper : colors.navy, padding: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: step === 2 || step === 4 || step === 5 ? colors.navy : colors.goldBright, fontSize: type.label, fontWeight: '800' }}>
          {step + 1} / 7
        </Text>
        <Focusable id="skip-tour" row={0} col={6} label="Skip" onPress={finish} style={ghost(step)}>
          <Text style={{ color: ink(step) ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>Skip</Text>
        </Focusable>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        {step === 0 ? (
          <View style={{ alignItems: 'center', gap: 16 }}>
            <LogoPair size={wide ? 180 : 128} />
            <Text style={hero(false)}>Built to move up</Text>
            <Text style={sub(false)}>GOLDEN GUILD</Text>
          </View>
        ) : null}
        {step === 1 ? (
          <View style={{ alignItems: 'center', gap: 16, width: '100%' }}>
            <Text style={hero(false)}>Two leagues</Text>
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12, width: '100%' }}>
              <Panel label="Hockey" />
              <Panel label="Basketball" />
            </View>
            <Text style={sub(false)}>One co-launch</Text>
          </View>
        ) : null}
        {step === 2 ? (
          <View style={{ alignItems: 'center', gap: 16, width: '100%' }}>
            <Text style={hero(true)}>Find a game</Text>
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12, width: '100%' }}>
              <Panel label="GGHL · Home vs Away" ink />
              <Panel label="GGBL · Home vs Away" ink />
            </View>
          </View>
        ) : null}
        {step === 3 ? (
          <View style={{ width: '100%', gap: 12, alignItems: 'center' }}>
            <Text style={hero(false)}>The slate</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {CHIPS.map((label, index) => (
                <Focusable
                  key={label}
                  id={`tour-chip-${index}`}
                  row={2}
                  col={index}
                  label={label}
                  onLongPress={() => setExcerpt(label)}
                  onPress={() => setExcerpt(label)}
                  style={{ backgroundColor: colors.navyMid, paddingHorizontal: 12 }}
                >
                  <Text style={{ color: colors.white, fontSize: type.label, fontWeight: '800' }}>{label}</Text>
                </Focusable>
              ))}
            </View>
            {excerpt ? <Text style={sub(false)}>{excerpt}</Text> : null}
          </View>
        ) : null}
        {step === 4 && hockey && basketball ? (
          <View style={{ width: '100%', gap: 12 }}>
            <Text style={hero(true)}>Broadcast look</Text>
            <LogoPair size={88} />
            <MasterBoard hockey={scoreFromItem(hockey)} basketball={scoreFromItem(basketball)} reduced={app.reducedMotion} />
          </View>
        ) : null}
        {step === 5 ? (
          <View style={{ width: '100%', maxWidth: 640, gap: 12 }}>
            <Text style={hero(true)}>Clear checks</Text>
            {['Region', 'Window', 'Clearance', 'Contract'].map((label) => (
              <View key={label} style={{ backgroundColor: colors.white, borderRadius: 14, borderWidth: 2, borderColor: colors.gold, minHeight: 56, paddingHorizontal: 16, justifyContent: 'center' }}>
                <Text style={{ color: colors.navy, fontSize: type.label, fontWeight: '800' }}>{label}</Text>
              </View>
            ))}
          </View>
        ) : null}
        {step === 6 ? (
          <View style={{ alignItems: 'center', gap: 16 }}>
            <LogoPair size={120} />
            <Text style={hero(false)}>Watch live</Text>
          </View>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Focusable id="tour-back" row={9} col={0} label="Back" onPress={() => setStep((value) => Math.max(0, value - 1))} style={ghost(step)}>
          <Text style={{ color: ink(step) ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>Back</Text>
        </Focusable>
        <Text style={{ color: ink(step) ? colors.navy : colors.goldBright, fontSize: type.label, fontWeight: '700', flex: 1, textAlign: 'center' }}>
          {CUES[step]}
        </Text>
        <Focusable id="tour-next" row={9} col={2} label={step === 6 ? 'Watch live' : 'Next'} onPress={next} style={{ backgroundColor: colors.gold }}>
          <Text style={{ color: colors.navy, fontSize: type.label, fontWeight: '800' }}>{step === 6 ? 'Watch live' : 'Next'}</Text>
        </Focusable>
      </View>
    </View>
  );
}

function Panel({ label, ink = false }: { label: string; ink?: boolean }) {
  return (
    <View style={{ flex: 1, minHeight: 96, borderRadius: 16, borderWidth: 2, borderColor: colors.gold, backgroundColor: ink ? colors.white : colors.navyMid, alignItems: 'center', justifyContent: 'center', padding: 12 }}>
      <Text style={{ color: ink ? colors.navy : colors.white, fontSize: type.title, fontWeight: '800', textAlign: 'center', ...family('display') }}>{label}</Text>
    </View>
  );
}

function ink(step: number) {
  return step === 2 || step === 4 || step === 5;
}

function ghost(step: number) {
  return { backgroundColor: ink(step) ? colors.cream : colors.navyMid };
}

function hero(onPaper: boolean) {
  return {
    color: onPaper ? colors.navy : colors.white,
    fontSize: type.display,
    fontWeight: '800' as const,
    textAlign: 'center' as const,
    ...family('display'),
  };
}

function sub(onPaper: boolean) {
  return {
    color: onPaper ? colors.navy : colors.goldBright,
    fontSize: type.label,
    fontWeight: '700' as const,
  };
}
