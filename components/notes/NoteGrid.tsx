import { FlatList, View, Dimensions } from 'react-native';
import { Note } from '../../lib/types';
import { NoteCard } from './NoteCard';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 24) / 2;

interface Props {
  notes: Note[];
  onPress: (note: Note) => void;
  onLongPress: (note: Note) => void;
}

export function NoteGrid({ notes, onPress, onLongPress }: Props) {
  const pinned = notes.filter((n) => n.is_pinned);
  const others = notes.filter((n) => !n.is_pinned);

  const renderItem = ({ item, index }: { item: Note; index: number }) => (
    <View style={{ width: COLUMN_WIDTH }}>
      <NoteCard note={item} index={index} onPress={onPress} onLongPress={onLongPress} />
    </View>
  );

  return (
    <FlatList
      data={[...pinned, ...others]}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={2}
      contentContainerStyle={{ padding: 8 }}
      showsVerticalScrollIndicator={false}
    />
  );
}
