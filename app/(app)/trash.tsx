import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTrashedNotes, useDeleteNote, useUpdateNote } from '../../hooks/useNotes';
import { NoteCard } from '../../components/notes/NoteCard';

export default function TrashScreen() {
  const router = useRouter();
  const { data: notes } = useTrashedNotes();
  const deleteNote = useDeleteNote();
  const updateNote = useUpdateNote();

  const handleRestore = (id: string) => {
    updateNote.mutate({ id, is_trashed: false, trashed_at: null as any });
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete permanently?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteNote.mutate(id) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 py-3 flex-row items-center gap-3">
        <TouchableOpacity onPress={() => router.back()}><Text className="text-xl">←</Text></TouchableOpacity>
        <View>
          <Text className="text-xl font-bold text-gray-900 dark:text-white">Trash</Text>
          <Text className="text-xs text-gray-500">Notes are permanently deleted after 7 days.</Text>
        </View>
      </View>
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 8 }}
        renderItem={({ item, index }) => (
          <View>
            <NoteCard note={item} index={index} onPress={() => {}} onLongPress={() => {}} />
            <View className="flex-row gap-2 px-2 mb-2">
              <TouchableOpacity onPress={() => handleRestore(item.id)} className="flex-1 bg-green-100 py-2 rounded-lg items-center">
                <Text className="text-green-700 text-sm">Restore</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)} className="flex-1 bg-red-100 py-2 rounded-lg items-center">
                <Text className="text-red-700 text-sm">Delete Forever</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-center text-gray-400 mt-16">Trash is empty</Text>
        }
      />
    </SafeAreaView>
  );
}
