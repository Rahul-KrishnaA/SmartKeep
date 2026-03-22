// components/ui/ThemeProvider.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { useUIStore } from '../../store/uiStore';

type ColorScheme = 'light' | 'dark' | 'system';

const OPTIONS: { value: ColorScheme; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function ThemeToggleButton() {
  const [visible, setVisible] = useState(false);
  const { colorScheme, setColorScheme } = useUIStore();

  return (
    <>
      <TouchableOpacity onPress={() => setVisible(true)} className="p-2">
        <Text className="text-xl">⚙️</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity className="flex-1 bg-black/50 justify-center items-center" onPress={() => setVisible(false)} activeOpacity={1}>
          <View className="bg-white dark:bg-gray-900 rounded-2xl p-4 w-64">
            <Text className="font-semibold text-gray-900 dark:text-white mb-3">Theme</Text>
            {OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => { setColorScheme(opt.value); setVisible(false); }}
                className={`py-3 px-4 rounded-xl mb-1 ${colorScheme === opt.value ? 'bg-yellow-400' : 'bg-gray-100 dark:bg-gray-800'}`}
              >
                <Text className={`font-medium ${colorScheme === opt.value ? 'text-gray-900' : 'text-gray-700 dark:text-gray-300'}`}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
