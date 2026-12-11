import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../theme';
import { isTelevision } from '../tv/runtime';

interface NodePos {
  row: number;
  col: number;
}

interface FocusContextValue {
  enabled: boolean;
  focusedId: string | null;
  register: (id: string, row: number, col: number) => void;
  unregister: (id: string) => void;
  setPress: (id: string, press: () => void) => void;
}

const FocusContext = createContext<FocusContextValue | null>(null);

function nearest(current: string | null, dir: 'up' | 'down' | 'left' | 'right', nodes: Map<string, NodePos>) {
  const list = [...nodes.entries()];
  if (list.length === 0) return null;
  const origin = current ? nodes.get(current) : undefined;
  if (!origin) {
    const sorted = [...list].sort((a, b) => a[1].row - b[1].row || a[1].col - b[1].col);
    return sorted[0]?.[0] ?? null;
  }
  let best: { id: string; score: number } | null = null;
  for (const [id, pos] of list) {
    if (id === current) continue;
    const dRow = pos.row - origin.row;
    const dCol = pos.col - origin.col;
    if (dir === 'down' && dRow <= 0) continue;
    if (dir === 'up' && dRow >= 0) continue;
    if (dir === 'right' && dCol <= 0) continue;
    if (dir === 'left' && dCol >= 0) continue;
    const primary = dir === 'up' || dir === 'down' ? Math.abs(dRow) : Math.abs(dCol);
    const secondary = dir === 'up' || dir === 'down' ? Math.abs(dCol) : Math.abs(dRow);
    const score = primary * 100 + secondary;
    if (!best || score < best.score) best = { id, score };
  }
  return best?.id ?? null;
}

export function FocusProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const nodes = useRef(new Map<string, NodePos>());
  const presses = useRef(new Map<string, () => void>());
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const focusedRef = useRef<string | null>(null);
  const enabledRef = useRef(enabled);
  focusedRef.current = focusedId;
  enabledRef.current = enabled;

  const register = useCallback((id: string, row: number, col: number) => {
    nodes.current.set(id, { row, col });
    setFocusedId((current) => current ?? id);
  }, []);

  const unregister = useCallback((id: string) => {
    nodes.current.delete(id);
    presses.current.delete(id);
    setFocusedId((current) => {
      if (current !== id) return current;
      const next = nodes.current.keys().next().value;
      return next ?? null;
    });
  }, []);

  const setPress = useCallback((id: string, press: () => void) => {
    presses.current.set(id, press);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (event: KeyboardEvent) => {
      if (!enabledRef.current) return;
      const dir =
        event.key === 'ArrowUp'
          ? 'up'
          : event.key === 'ArrowDown'
            ? 'down'
            : event.key === 'ArrowLeft'
              ? 'left'
              : event.key === 'ArrowRight'
                ? 'right'
                : event.key === 'Enter'
                  ? 'select'
                  : null;
      if (!dir) return;
      event.preventDefault();
      if (dir === 'select') {
        const id = focusedRef.current;
        if (id) presses.current.get(id)?.();
        return;
      }
      const next = nearest(focusedRef.current, dir, nodes.current);
      if (next) setFocusedId(next);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo(
    () => ({ enabled: enabled || isTelevision, focusedId, register, unregister, setPress }),
    [enabled, focusedId, register, unregister, setPress],
  );
  return <FocusContext.Provider value={value}>{children}</FocusContext.Provider>;
}

export function Focusable({
  id,
  row,
  col,
  onPress,
  onLongPress,
  label,
  style,
  children,
  testID,
}: {
  id: string;
  row: number;
  col: number;
  onPress?: () => void;
  onLongPress?: () => void;
  label: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  testID?: string;
}) {
  const focus = useContext(FocusContext);
  const register = focus?.register;
  const unregister = focus?.unregister;
  const setPress = focus?.setPress;
  const [local, setLocal] = useState(false);
  const pressRef = useRef(onPress);
  pressRef.current = onPress;

  useEffect(() => {
    if (!register || !unregister) return;
    register(id, row, col);
    return () => unregister(id);
  }, [register, unregister, id, row, col]);

  useEffect(() => {
    if (!setPress) return;
    setPress(id, () => pressRef.current?.());
  }, [setPress, id]);

  const focused = Boolean(focus && ((focus.enabled && focus.focusedId === id) || (isTelevision && local)));
  const ring: ViewStyle = focused
    ? {
        borderColor: colors.goldBright,
        borderWidth: 4,
        transform: [{ scale: 1.04 }],
      }
    : { borderColor: 'transparent', borderWidth: 4, transform: [{ scale: 1 }] };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: focused }}
      focusable
      hasTVPreferredFocus={isTelevision && row === 0 && col === 0}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={480}
      onFocus={() => setLocal(true)}
      onBlur={() => setLocal(false)}
      style={[
        {
          minHeight: 48,
          minWidth: 48,
          borderRadius: 14,
        },
        style,
        ring,
        Platform.OS === 'web' && focused
          ? ({ outlineStyle: 'solid', outlineWidth: 4, outlineColor: colors.goldBright, outlineOffset: 4 } as object)
          : null,
      ]}
    >
      <View pointerEvents="none">{children}</View>
    </Pressable>
  );
}
