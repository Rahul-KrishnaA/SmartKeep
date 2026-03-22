// app/(app)/search.tsx
import { useState, useMemo, useEffect } from 'react';
import { View, TextInput, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotes } from '../../hooks/useNotes';
import { useSemanticSearch } from '../../hooks/useAI';
import { NoteCard } from '../../components/notes/NoteCard';
import { NoteEditor } from '../../components/notes/NoteEditor';
import { Note } from '../../lib/types';
import { useAuthStore } from '../../store/authStore';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [semanticMode, setSemanticMode] = useState(false);
  const [semanticResults, setSemanticResults] = useState<string[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const { data: allNotes } = useNotes();
  const semanticSearch = useSemanticSearch();
  const { user } = useAuthStore();

  const normalResults = useMemo(() => {
    if (!query || !allNotes) return [];
    const q = query.toLowerCase();
    return allNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.labels.some((l) => l.name.toLowerCase().includes(q))
    );
  }, [query, allNotes]);

  const handleSemanticSearch = async () => {
    if (!query || !user) return;
    try {
      const { rankedIds } = await semanticSearch.mutateAsync({ query, userId: user.id });
      setSemanticResults(rankedIds);
    } catch (err) {
      Alert.alert('Search failed', err instanceof Error ? err.message : 'AI search unavailable');
    }
  };

  // Trigger semantic search when mode becomes active with an existing query
  useEffect(() => {
    if (semanticMode && query) handleSemanticSearch();
  }, [semanticMode]);

  const displayedNotes = semanticMode
    ? (allNotes ?? []).filter((n) => semanticResults.includes(n.id))
      .sort((a, b) => semanticResults.indexOf(a.id) - semanticResults.indexOf(b.id))
    : normalResults;

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 pt-3 pb-2">
        <View className="flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3 gap-2">
          <Text>🔍</Text>
          <TextInput
            value={query}
            onChangeText={(t) => { setQuery(t); if (semanticMode) setSemanticResults([]); }}
            placeholder="Search notes..."
            placeholderTextColor="#9CA3AF"
            className="flex-1 text-gray-900 dark:text-white"
            returnKeyType="search"
            onSubmitEditing={semanticMode ? handleSemanticSearch : undefined}
          />
        </View>
        <View className="flex-row gap-2 mt-2">
          <TouchableOpacity
            onPress={() => { setSemanticMode(false); setSemanticResults([]); }}
            className={`px-3 py-1.5 rounded-full ${!semanticMode ? 'bg-gray-900 dark:bg-white' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            <Text className={`text-sm ${!semanticMode ? 'text-white dark:text-gray-900' : 'text-gray-600'}`}>Keyword</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSemanticMode(true)}
            className={`px-3 py-1.5 rounded-full ${semanticMode ? 'bg-gray-900 dark:bg-white' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            <Text className={`text-sm ${semanticMode ? 'text-white dark:text-gray-900' : 'text-gray-600'}`}>✨ AI Search</Text>
          </TouchableOpacity>
        </View>
      </View>

      {semanticSearch.isPending ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="text-gray-500 mt-2">Searching with AI...</Text>
        </View>
      ) : (
        <FlatList
          data={displayedNotes}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={{ padding: 8 }}
          renderItem={({ item, index }) => (
            <View style={{ width: '50%' }}>
              <NoteCard note={item} index={index} onPress={setSelectedNote} onLongPress={setSelectedNote} />
            </View>
          )}
          ListEmptyComponent={
            query ? <Text className="text-center text-gray-400 mt-8">No notes found</Text> : null
          }
        />
      )}

      <NoteEditor
        visible={!!selectedNote}
        note={selectedNote}
        onClose={() => setSelectedNote(null)}
      />
    </SafeAreaView>
  );
}
