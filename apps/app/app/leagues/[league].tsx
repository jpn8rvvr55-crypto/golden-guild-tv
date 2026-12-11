import { useLocalSearchParams } from 'expo-router';
import { LeagueScreen } from '../../src/screens/BrowseScreens';

export default function LeagueRoute() {
  const params = useLocalSearchParams<{ league: string }>();
  const league = Array.isArray(params.league) ? params.league[0] : params.league;
  return <LeagueScreen league={league ?? ''} />;
}
