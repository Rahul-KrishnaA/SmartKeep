// app/(app)/reminders.tsx
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReminderWithNote } from '../../lib/types';
import { useReminders } from '../../hooks/useReminders';

export default function RemindersScreen() {
  const { todayReminders, snoozeReminder, deleteReminder } = useReminders();

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 py-3">
        <Text className="text-xl font-bold text-gray-900 dark:text-white">Reminders</Text>
      </View>
      {todayReminders.isLoading ? (
        <ActivityIndicator className="mt-8" />
      ) : (
        <FlatList
          data={todayReminders.data as ReminderWithNote[] | undefined}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <View className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
              <Text className="font-medium text-gray-900 dark:text-white mb-1">
                {item.note?.title || item.note?.content?.slice(0, 80)}
              </Text>
              <Text className="text-sm text-blue-600 mb-3">
                🔔 {new Date(item.due_at).toLocaleString()}
                {item.recurrence !== 'none' ? ` · ${item.recurrence}` : ''}
              </Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => snoozeReminder.mutate({ reminderId: item.id, minutes: 30 })}
                  className="bg-orange-100 px-3 py-1.5 rounded-lg"
                >
                  <Text className="text-orange-700 text-sm">Snooze 30m</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => deleteReminder.mutate(item.id)}
                  className="bg-red-100 px-3 py-1.5 rounded-lg"
                >
                  <Text className="text-red-700 text-sm">Dismiss</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
