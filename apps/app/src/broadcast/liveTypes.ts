import type { OverlayKind, SportId } from '@gg/scoreboards';
import type { ReactNode } from 'react';

export interface LiveFrameProps {
  kind: OverlayKind;
  sport?: SportId;
  boardId?: string;
  reduced: boolean;
  fallback: ReactNode;
  fill?: boolean;
  onDone?: () => void;
  testID?: string;
}
