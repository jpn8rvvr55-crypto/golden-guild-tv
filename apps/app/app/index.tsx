import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { HomeScreen } from '../src/screens/HomeScreen';
import { useApp } from '../src/state/AppState';
import { colors } from '../src/theme';

export default function Index() {
  const app = useApp();
  if (app.onboarded === null) return <View style={{ flex: 1, backgroundColor: colors.navy }} />;
  if (!app.onboarded) return <Redirect href="/onboarding" />;
  return <HomeScreen />;
}
