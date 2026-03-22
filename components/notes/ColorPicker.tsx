// components/notes/ColorPicker.tsx
import { View, TouchableOpacity } from 'react-native';
import { NoteColor } from '../../lib/types';
import { NOTE_COLORS } from '../../constants/noteColors';

interface Props {
  selected: NoteColor;
  onSelect: (color: NoteColor) => void;
}

export function ColorPicker({ selected, onSelect }: Props) {
  return (
    <View className="flex-row flex-wrap gap-3 p-4 justify-center">
      {(Object.keys(NOTE_COLORS) as NoteColor[]).map((color) => (
        <TouchableOpacity
          key={color}
          style={{ backgroundColor: NOTE_COLORS[color].bg }}
          className={`w-9 h-9 rounded-full border-2 ${selected === color ? 'border-blue-500' : 'border-transparent'}`}
          onPress={() => onSelect(color)}
        />
      ))}
    </View>
  );
}
