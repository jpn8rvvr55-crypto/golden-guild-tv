import { buildOverlaySrcdoc, publishedCache } from '@gg/scoreboards/src/document';
import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import type { LiveFrameProps } from './liveTypes';
import { useScoreboardTarget } from './model';

function minHeight(kind: LiveFrameProps['kind']): number {
  if (kind === 'board') return 520;
  if (kind === 'master') return 140;
  if (kind === 'lower') return 160;
  if (kind === 'intro' || kind === 'outro' || kind === 'opener') return 220;
  return 96;
}

export function LiveFrame({
  kind,
  sport,
  boardId,
  reduced,
  fallback,
  fill,
  onDone,
  testID,
}: LiveFrameProps) {
  const target = useScoreboardTarget();
  const id = useRef(`gg-${kind}-${sport ?? 'both'}-${Math.random().toString(36).slice(2, 8)}`).current;
  const [phase, setPhase] = useState<'live' | 'cache' | 'ready' | 'off'>('live');
  const [height, setHeight] = useState(minHeight(kind));
  const done = useRef(false);
  const scheduled = useRef(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const attempt = phase === 'cache' ? 'cache' : 'live';

  const srcDoc = useMemo(
    () =>
      buildOverlaySrcdoc({
        base: target.base,
        nc: target.nc,
        kind,
        sport,
        boardId,
        reduced,
        id,
        inline: attempt === 'cache' ? publishedCache() : null,
      }),
    [attempt, boardId, id, kind, reduced, sport, target.base, target.nc],
  );

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { source?: string; id?: string; ok?: boolean; height?: number; done?: boolean } | null;
      if (!data || data.source !== 'gg-scoreboard' || data.id !== id) return;
      if (data.ok) {
        if (data.height && data.height > 40) setHeight(data.height);
        setPhase((current) => (current === 'off' ? current : 'ready'));
        const motionWait = kind === 'intro' ? 3800 : kind === 'outro' ? 3400 : kind === 'opener' ? 2600 : 0;
        if (onDone && motionWait && !scheduled.current) {
          scheduled.current = true;
          window.setTimeout(() => {
            if (done.current) return;
            done.current = true;
            onDone();
          }, reduced ? 500 : motionWait);
        }
        if (data.done && onDone && !done.current) {
          done.current = true;
          onDone();
        }
        return;
      }
      setPhase((current) => (current === 'cache' || current === 'ready' ? 'off' : 'cache'));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [id, onDone]);

  useEffect(() => {
    if (phase !== 'live' && phase !== 'cache') return;
    const timer = window.setTimeout(() => {
      if (phaseRef.current === 'live') setPhase('cache');
      else if (phaseRef.current === 'cache') setPhase('off');
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'off') return <View testID={testID}>{fallback}</View>;

  const frame = createElement('iframe', {
    title: 'Golden Guild scoreboard',
    srcDoc,
    sandbox: 'allow-scripts',
    scrolling: 'no',
    style: {
      width: '100%',
      height: '100%',
      border: 0,
      background: 'transparent',
      display: 'block',
    },
  });

  return (
    <View
      testID={testID}
      style={
        fill
          ? { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }
          : { width: '100%', height, minHeight: minHeight(kind) }
      }
    >
      {frame}
    </View>
  );
}
