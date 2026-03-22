import '../global.css';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { View, useColorScheme } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { registerForPushNotifications } from '../lib/notifications';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { setSession, session, loading } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();
  const systemScheme = useColorScheme();
  const { colorScheme, _hasHydrated } = useUIStore();
  // Fall back to system scheme while store hydrates from AsyncStorage to avoid flash-of-wrong-theme
  const effectiveScheme = _hasHydrated ? colorScheme : 'system';
  const isDark = effectiveScheme === 'dark' || (effectiveScheme === 'system' && systemScheme === 'dark');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) queryClient.clear();
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (!session && !inAuthGroup) router.replace('/(auth)/login');
    else if (session && inAuthGroup) router.replace('/(app)');
    if (session) { registerForPushNotifications(); }
  }, [session, segments, loading]);

  return (
    <View className={isDark ? 'dark flex-1' : 'flex-1'}>
      <QueryClientProvider client={queryClient}>
        <Stack screenOptions={{ headerShown: false }} />
      </QueryClientProvider>
      <Toast />
    </View>
  );
}
