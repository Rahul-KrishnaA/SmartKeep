// app/(app)/index.tsx
import { useState } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useNotes } from '../../hooks/useNotes';
import { useReminders } from '../../hooks/useReminders';
import { NoteGrid } from '../../components/notes/NoteGrid';
import { NoteEditor } from '../../components/notes/NoteEditor';
import { FAB } from '../../components/ui/FAB';
import { TodayDigest } from '../../components/reminders/TodayDigest';
import { VoiceButton } from '../../components/voice/VoiceButton';
import { ThemeToggleButton } from '../../components/ui/ThemeProvider';
import { Note } from '../../lib/types';

export default function HomeScreen() {
  const router = useRouter();
  const { data: notes, isLoading } = useNotes();
  const { scheduleReminder } = useReminders();
  const [editorVisible, setEditorVisible] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const openNew = () => { setSelectedNote(null); setEditorVisible(true); };
  const openNote = (note: Note) => { setSelectedNote(note); setEditorVisible(true); };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 py-3 flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">SmartKeep</Text>
        <View className="flex-row items-center">
          <ThemeToggleButton />
          <TouchableOpacity onPress={() => router.push('/(app)/trash')} className="p-2">
            <Text className="text-xl">🗑</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TodayDigest />

      {isLoading ? (
        <ActivityIndicator className="mt-8" />
      ) : (
        <NoteGrid notes={notes ?? []} onPress={openNote} onLongPress={openNote} />
      )}

      <FAB onPress={openNew} />
      <VoiceButton
        onNoteCreated={openNote}
        onReminderDetected={async (noteId, reminders) => {
          for (const r of reminders) {
            await scheduleReminder({ noteId, due_at: r.due_at, text: r.text });
          }
        }}
      />

      <NoteEditor
        visible={editorVisible}
        note={selectedNote}
        onClose={() => { setEditorVisible(false); setSelectedNote(null); }}
      />
    </SafeAreaView>
  );
}
