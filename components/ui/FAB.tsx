// components/ui/FAB.tsx
import { TouchableOpacity, Text } from 'react-native';

interface Props {
  onPress: () => void;
  icon?: string;
}

export function FAB({ onPress, icon = '+' }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="absolute bottom-6 right-6 bg-yellow-400 w-14 h-14 rounded-2xl items-center justify-center shadow-lg"
      activeOpacity={0.8}
    >
      <Text className="text-2xl font-light text-gray-900">{icon}</Text>
    </TouchableOpacity>
  );
}
