import { View, Text, TouchableOpacity, useColorScheme } from 'react-native';
import { Note } from '../../lib/types';
import { NOTE_COLORS } from '../../constants/noteColors';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface Props {
  note: Note;
  index: number;
  onPress: (note: Note) => void;
  onLongPress: (note: Note) => void;
}

export function NoteCard({ note, index, onPress, onLongPress }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = NOTE_COLORS[note.color] ?? NOTE_COLORS['default'];
  const bg = isDark ? colors.darkBg : colors.bg;

  const previewContent = note.is_checklist
    ? (note.checklist ?? []).slice(0, 3).map((i) => `${i.checked ? '✓' : '○'} ${i.text}`).join('\n') || 'Empty checklist'
    : note.content.slice(0, 200);

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 50).duration(300)}>
      <TouchableOpacity
        style={{ backgroundColor: bg }}
        className="rounded-2xl p-3 m-1 border border-black/5"
        onPress={() => onPress(note)}
        onLongPress={() => onLongPress(note)}
        activeOpacity={0.8}
      >
        {note.is_pinned && (
          <Text className="text-xs text-gray-500 mb-1">📌 Pinned</Text>
        )}
        {note.title ? (
          <Text className="font-semibold text-gray-900 dark:text-white mb-1" numberOfLines={2}>
            {note.title}
          </Text>
        ) : null}
        {previewContent ? (
          <Text className="text-sm text-gray-700 dark:text-gray-300" numberOfLines={6}>
            {previewContent}
          </Text>
        ) : null}
        {(note.labels ?? []).length > 0 && (
          <View className="flex-row flex-wrap mt-2 gap-1">
            {(note.labels ?? []).map((l) => (
              <View key={l.id} className="bg-black/10 rounded-full px-2 py-0.5">
                <Text className="text-xs text-gray-700">{l.name}</Text>
              </View>
            ))}
          </View>
        )}
        {note.reminder && (
          <Text className="text-xs text-blue-600 mt-2">
            🔔 {new Date(note.reminder.due_at).toLocaleDateString()}
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}
