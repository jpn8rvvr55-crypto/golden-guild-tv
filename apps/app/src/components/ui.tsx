import type { ReactNode } from 'react';
import { useState } from 'react';
import { Image, Modal, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { leagueMark, type DemoItem } from '@gg/catalog';
import { availabilityLabel, gatePlayback, type GateResult } from '@gg/rights';
import { Focusable } from '../focus/Focus';
import { useApp } from '../state/AppState';
import { colors, family, type } from '../theme';
import { marks } from './marks';

export function LogoBadge({
  league,
  size = 96,
}: {
  league: 'hockey' | 'basketball';
  size?: number;
}) {
  const source = league === 'hockey' ? marks.hockey : marks.basketball;
  const label = league === 'hockey' ? 'Golden Guild Hockey League' : 'Golden Guild Basketball League';
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.18),
        backgroundColor: colors.white,
        borderWidth: 2,
        borderColor: colors.gold,
        overflow: 'hidden',
      }}
    >
      <Image source={source} accessibilityLabel={label} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
    </View>
  );
}

export function LogoPair({ size = 96 }: { size?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <LogoBadge league="hockey" size={size} />
      <LogoBadge league="basketball" size={size} />
    </View>
  );
}

export function DemoPill() {
  return (
    <View
      style={{
        minHeight: 36,
        paddingHorizontal: 12,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.gold,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: colors.goldBright, fontSize: type.label, fontWeight: '700', ...family('display') }}>DEMO</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text style={{ color: colors.goldBright, fontSize: type.title, fontWeight: '700', ...family('display') }}>
      {children}
    </Text>
  );
}

export function Popup({
  title,
  excerpt,
  moreLabel,
  onMore,
  onClose,
}: {
  title: string;
  excerpt: string;
  moreLabel: string;
  onMore: () => void;
  onClose: () => void;
}) {
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
    <View
      style={{
        flex: 1,
        backgroundColor: 'rgba(0, 16, 42, 0.72)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Pressable
        accessibilityLabel="Dismiss"
        onPress={onClose}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      />
      <View
        style={{
          width: '100%',
          maxWidth: 480,
          backgroundColor: colors.paper,
          borderRadius: 20,
          borderWidth: 3,
          borderColor: colors.gold,
          padding: 20,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <Text style={{ color: colors.navy, fontSize: type.title, fontWeight: '700', flex: 1, ...family('display') }}>
            {title}
          </Text>
          <Focusable id="popup-close" row={0} col={9} label="Close" onPress={onClose} style={closeStyle}>
            <Text style={{ color: colors.navy, fontSize: 28, fontWeight: '700' }}>×</Text>
          </Focusable>
        </View>
        <Text style={{ color: colors.navy, fontSize: type.label, fontWeight: '600' }}>{excerpt}</Text>
        <Focusable id="popup-more" row={1} col={9} label={moreLabel} onPress={onMore} style={goldButton}>
          <Text style={{ color: colors.navy, fontSize: type.label, fontWeight: '800' }}>{moreLabel}</Text>
        </Focusable>
      </View>
    </View>
    </Modal>
  );
}

const closeStyle = {
  backgroundColor: colors.cream,
  width: 48,
  height: 48,
} satisfies StyleProp<ViewStyle>;

const goldButton = {
  backgroundColor: colors.gold,
  alignSelf: 'flex-start' as const,
  paddingHorizontal: 18,
};

export function ChoiceRow({
  label,
  options,
  value,
  onChange,
  row,
}: {
  label: string;
  options: readonly { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  row: number;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: colors.goldBright, fontSize: type.label, fontWeight: '700' }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((option, index) => {
          const selected = option.id === value;
          return (
            <Focusable
              key={option.id}
              id={`${label}-${option.id}`}
              row={row}
              col={index}
              label={option.label}
              onPress={() => onChange(option.id)}
              style={{
                backgroundColor: selected ? colors.gold : colors.navyMid,
                paddingHorizontal: 14,
              }}
            >
              <Text
                style={{
                  color: selected ? colors.navy : colors.white,
                  fontSize: type.label,
                  fontWeight: '700',
                }}
              >
                {option.label}
              </Text>
            </Focusable>
          );
        })}
      </View>
    </View>
  );
}

export function StatusChip({ result }: { result: GateResult }) {
  const open = result.allowed;
  return (
    <View
      style={{
        minHeight: 36,
        paddingHorizontal: 12,
        borderRadius: 999,
        backgroundColor: open ? colors.gold : colors.navyDeep,
        borderWidth: 1,
        borderColor: colors.gold,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: open ? colors.navy : colors.goldBright, fontSize: type.label, fontWeight: '800' }}>
        {open ? 'Open' : availabilityLabel(result)}
      </Text>
    </View>
  );
}

export function ItemCard({
  item,
  row,
  col,
  onOpen,
}: {
  item: DemoItem;
  row: number;
  col: number;
  onOpen: () => void;
}) {
  const app = useApp();
  const [open, setOpen] = useState(false);
  const pkg = app.packageById(item.packageId);
  const result = gatePlayback({
    item: item.rights,
    packageGrant: pkg?.rights,
    request: app.requestFor(),
  });
  return (
    <View style={{ flex: 1, minWidth: 240 }}>
      <Focusable
        id={`card-${item.id}`}
        row={row}
        col={col}
        label={`${leagueMark(item.league)} ${item.homeLabel} vs ${item.awayLabel}`}
        onPress={onOpen}
        onLongPress={() => setOpen(true)}
        style={cardStyle}
      >
        <View style={{ gap: 8, padding: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <LogoBadge league={item.league} size={64} />
            <StatusChip result={result} />
          </View>
          <Text style={{ color: colors.goldBright, fontSize: type.label, fontWeight: '800', ...family('display') }}>
            {leagueMark(item.league)} · {item.contentType.toUpperCase()}
          </Text>
          <Text style={{ color: colors.white, fontSize: type.title, fontWeight: '800', ...family('display') }}>
            {item.homeLabel} vs {item.awayLabel}
          </Text>
          <Text style={{ color: colors.cream, fontSize: type.label }}>{item.venueLabel}</Text>
          <Text style={{ color: colors.gold, fontSize: type.label, fontWeight: '700' }}>
            {item.score.home} – {item.score.away} · {item.score.period}
          </Text>
        </View>
      </Focusable>
      {open ? (
        <Popup
          title={`${leagueMark(item.league)} DEMO`}
          excerpt={`${item.homeLabel} vs ${item.awayLabel} · ${item.venueLabel}`}
          moreLabel="Watch"
          onMore={() => {
            setOpen(false);
            onOpen();
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </View>
  );
}

const cardStyle = {
  backgroundColor: colors.navyMid,
  borderColor: colors.goldDeep,
  alignItems: 'stretch' as const,
  justifyContent: 'flex-start' as const,
  padding: 8,
};

export function PaperPanel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.paper,
          borderRadius: 18,
          padding: 16,
          gap: 12,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function FieldLabel({ children, ink = false }: { children: ReactNode; ink?: boolean }) {
  return (
    <Text style={{ color: ink ? colors.navy : colors.goldBright, fontSize: type.label, fontWeight: '700' }}>
      {children}
    </Text>
  );
}
