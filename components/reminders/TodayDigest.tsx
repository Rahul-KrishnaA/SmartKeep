// components/reminders/TodayDigest.tsx
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { ReminderWithNote } from '../../lib/types';
import { useReminders } from '../../hooks/useReminders';

export function TodayDigest() {
  const { todayReminders, snoozeReminder } = useReminders();
  const reminders = todayReminders.data;

  if (!reminders || reminders.length === 0) return null;

  return (
    <View className="mx-4 mb-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl p-3">
      <Text className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
        Today's Reminders ({reminders.length})
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {(reminders as ReminderWithNote[]).map((r) => (
          <View key={r.id} className="mr-3 bg-white dark:bg-gray-800 rounded-xl p-3 w-48 shadow-sm">
            <Text className="text-sm text-gray-800 dark:text-gray-200 mb-1" numberOfLines={2}>
              {r.note?.title || r.note?.content?.slice(0, 60) || 'Reminder'}
            </Text>
            <Text className="text-xs text-blue-600">
              {new Date(r.due_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            <TouchableOpacity
              onPress={() => snoozeReminder.mutate({ reminderId: r.id, minutes: 30 })}
              className="mt-2"
            >
              <Text className="text-xs text-gray-500">Snooze 30m</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
