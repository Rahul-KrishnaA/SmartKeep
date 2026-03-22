// components/reminders/ReminderPicker.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { RecurrenceSelector } from './RecurrenceSelector';
import { RecurrenceType } from '../../lib/types';
import { useReminders } from '../../hooks/useReminders';

interface Props {
  noteId: string;
  noteContent: string;
  onDone: () => void;
}

export function ReminderPicker({ noteId, noteContent, onDone }: Props) {
  const [date, setDate] = useState(new Date(Date.now() + 3600000)); // 1h from now
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [showPicker, setShowPicker] = useState(false);
  const { scheduleReminder } = useReminders();

  const handleSave = async () => {
    try {
      await scheduleReminder({ noteId, due_at: date.toISOString(), text: noteContent.slice(0, 100), recurrence });
      onDone();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to set reminder');
    }
  };

  return (
    <View className="p-4">
      <Text className="font-semibold text-gray-900 dark:text-white mb-3">Set Reminder</Text>

      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        className="border border-gray-300 rounded-xl p-3 mb-3"
      >
        <Text className="text-gray-700">{date.toLocaleString()}</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={date}
          mode="datetime"
          minimumDate={new Date()}
          onChange={(_, selected) => { setShowPicker(false); if (selected) setDate(selected); }}
        />
      )}

      <RecurrenceSelector value={recurrence} onChange={setRecurrence} />

      <TouchableOpacity onPress={handleSave} className="mt-4 bg-blue-500 py-3 rounded-xl items-center">
        <Text className="text-white font-semibold">Save Reminder</Text>
      </TouchableOpacity>
    </View>
  );
}
