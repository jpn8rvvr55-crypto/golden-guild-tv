import { useLocalSearchParams } from 'expo-router';
import { PlayerScreen } from '../../src/player/PlayerScreen';

export default function PlayerRoute() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  return <PlayerScreen id={id ?? ''} />;
}
