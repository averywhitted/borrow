import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, JetBrainsMono_500Medium, JetBrainsMono_700Bold, JetBrainsMono_800ExtraBold } from '@expo-google-fonts/jetbrains-mono';
import { useBarStyle, usePalette } from '../store/theme';

SplashScreen.preventAutoHideAsync();

const MODALS = ['add-book', 'add-book-manual', 'scan-barcode', 'borrow-request/[lenderId]', 'thread/settings', 'profile-edit', 'report'];

export default function RootLayout() {
  const [loaded, error] = useFonts({ JetBrainsMono_500Medium, JetBrainsMono_700Bold, JetBrainsMono_800ExtraBold });
  const bar = useBarStyle();
  const { bg } = usePalette();
  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);
  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={bar} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: bg }, statusBarStyle: bar }}>
        {MODALS.map((name) => <Stack.Screen key={name} name={name} options={{ presentation: 'modal' }} />)}
      </Stack>
    </SafeAreaProvider>
  );
}
