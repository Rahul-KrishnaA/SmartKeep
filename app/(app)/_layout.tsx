// app/(app)/_layout.tsx
import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function AppLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { borderTopWidth: 0 } }}>
      <Tabs.Screen name="index" options={{ title: 'Notes', tabBarIcon: () => <Text>📝</Text> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: () => <Text>🔍</Text> }} />
      <Tabs.Screen name="reminders" options={{ title: 'Reminders', tabBarIcon: () => <Text>🔔</Text> }} />
      <Tabs.Screen name="archive" options={{ title: 'Archive', tabBarIcon: () => <Text>📦</Text> }} />
    </Tabs>
  );
}
