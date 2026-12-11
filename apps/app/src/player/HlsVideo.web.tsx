import Hls from 'hls.js';
import { createElement, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { colors, type } from '../theme';

export function HlsVideo({ uri, active }: { uri: string; active: boolean }) {
  const [node, setNode] = useState<HTMLVideoElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!node || !active) return;
    setFailed(false);
    node.muted = true;
    node.playsInline = true;
    if (node.canPlayType('application/vnd.apple.mpegurl')) {
      node.src = uri;
      void node.play().catch(() => setFailed(true));
      return;
    }
    if (!Hls.isSupported()) {
      setFailed(true);
      return;
    }
    const hls = new Hls();
    hls.loadSource(uri);
    hls.attachMedia(node);
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      void node.play().catch(() => setFailed(true));
    });
    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (data.fatal) setFailed(true);
    });
    return () => hls.destroy();
  }, [active, node, uri]);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {createElement('video', {
        ref: setNode,
        style: { width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000' },
        playsInline: true,
        muted: true,
      })}
      {failed ? (
        <View style={{ position: 'absolute', left: 16, bottom: 72 }}>
          <Text style={{ color: colors.goldBright, fontSize: type.label, fontWeight: '700' }}>Stream stub offline</Text>
        </View>
      ) : null}
    </View>
  );
}
