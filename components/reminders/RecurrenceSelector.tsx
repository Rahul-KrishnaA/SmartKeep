// components/reminders/RecurrenceSelector.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { RecurrenceType } from '../../lib/types';

interface Props {
  value: RecurrenceType;
  onChange: (value: RecurrenceType) => void;
}

const OPTIONS: RecurrenceType[] = ['none', 'daily', 'weekly', 'monthly'];

export function RecurrenceSelector({ value, onChange }: Props) {
  return (
    <View className="flex-row gap-2 mt-2 flex-wrap">
      {OPTIONS.map((opt) => (
        <TouchableOpacity
          key={opt}
          onPress={() => onChange(opt)}
          className={`px-3 py-1.5 rounded-full border ${value === opt ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}
        >
          <Text className={`text-sm capitalize ${value === opt ? 'text-white' : 'text-gray-600'}`}>
            {opt === 'none' ? 'No repeat' : opt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
