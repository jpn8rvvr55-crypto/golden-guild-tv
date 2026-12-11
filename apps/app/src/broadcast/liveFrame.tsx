import { View } from 'react-native';
import type { LiveFrameProps } from './liveTypes';

/** Native and TV keep the prop surface and paint the fallback with site scores when the model has loaded. */
export function LiveFrame({ fallback, testID }: LiveFrameProps) {
  return <View testID={testID}>{fallback}</View>;
}
