// app/(app)/archive.tsx
import { useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useArchivedNotes } from '../../hooks/useNotes';
import { NoteGrid } from '../../components/notes/NoteGrid';
import { NoteEditor } from '../../components/notes/NoteEditor';
import { Note } from '../../lib/types';

export default function ArchiveScreen() {
  const { data: notes, isLoading } = useArchivedNotes();
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 py-3">
        <Text className="text-xl font-bold text-gray-900 dark:text-white">Archive</Text>
      </View>
      {isLoading ? <ActivityIndicator className="mt-8" /> : (
        <NoteGrid notes={notes ?? []} onPress={setSelectedNote} onLongPress={setSelectedNote} />
      )}
      <NoteEditor visible={!!selectedNote} note={selectedNote} onClose={() => setSelectedNote(null)} />
    </SafeAreaView>
  );
}
