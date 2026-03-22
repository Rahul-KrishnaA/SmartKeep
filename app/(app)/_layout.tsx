// app/(app)/_layout.tsx
import { Tabs } from 'expo-router';
import { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

export default function AppLayout() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((s) => setOffline(s.isConnected === false));
    return unsubscribe;
  }, []);

  return (
    <>
      {offline && (
        <View className="bg-orange-400 px-4 py-1 items-center">
          <Text className="text-white text-xs font-medium">No internet connection</Text>
        </View>
      )}
      <Tabs screenOptions={{ headerShown: false, tabBarStyle: { borderTopWidth: 0 } }}>
        <Tabs.Screen name="index" options={{ title: 'Notes', tabBarIcon: () => <Text>📝</Text> }} />
        <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: () => <Text>🔍</Text> }} />
        <Tabs.Screen name="reminders" options={{ title: 'Reminders', tabBarIcon: () => <Text>🔔</Text> }} />
        <Tabs.Screen name="archive" options={{ title: 'Archive', tabBarIcon: () => <Text>📦</Text> }} />
        <Tabs.Screen name="trash" options={{ href: null }} />
      </Tabs>
    </>
  );
}
