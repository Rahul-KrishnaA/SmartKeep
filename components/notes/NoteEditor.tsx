// components/notes/NoteEditor.tsx
import { useState, useCallback, useEffect } from 'react';
import {
  Modal, View, TextInput, TouchableOpacity, Text,
  ScrollView, KeyboardAvoidingView, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';
import { Note, ChecklistItem as ChecklistItemType, NoteColor } from '../../lib/types';
import { ChecklistItem } from './ChecklistItem';
import { ColorPicker } from './ColorPicker';
import { AIActionsSheet } from '../ai/AIActionsSheet';
import { LabelSuggestions } from '../ai/LabelSuggestions';
import { ReminderPicker } from '../reminders/ReminderPicker';
import { useCreateNote, useUpdateNote, useTrashNote } from '../../hooks/useNotes';
import { NOTE_COLORS } from '../../constants/noteColors';

interface Props {
  visible: boolean;
  note?: Note | null;
  onClose: () => void;
}

export function NoteEditor({ visible, note, onClose }: Props) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [color, setColor] = useState<NoteColor>(note?.color ?? 'default');
  const [isChecklist, setIsChecklist] = useState(note?.is_checklist ?? false);
  const [checklist, setChecklist] = useState<ChecklistItemType[]>(note?.checklist ?? []);
  const [showColorPicker, setShowColorPicker] = useState(false);
  // showAI: forward-scaffolding for Task 11 (AI Actions Sheet)
  const [showAI, setShowAI] = useState(false);
  const [showReminder, setShowReminder] = useState(false);

  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const trashNote = useTrashNote();

  // Reset state when note prop changes
  useEffect(() => {
    setTitle(note?.title ?? '');
    setContent(note?.content ?? '');
    setColor(note?.color ?? 'default');
    setIsChecklist(note?.is_checklist ?? false);
    setChecklist(note?.checklist ?? []);
    setShowColorPicker(false);
    setShowAI(false);
    setShowReminder(false);
  }, [note?.id, visible]);

  const handleSave = useCallback(async () => {
    const isEmpty = !title.trim() && !content.trim() && checklist.length === 0;
    if (isEmpty) { onClose(); return; }

    const payload = { title, content, color, is_checklist: isChecklist, checklist: isChecklist ? checklist : null };
    if (note) {
      await updateNote.mutateAsync({ id: note.id, ...payload });
    } else {
      await createNote.mutateAsync(payload);
    }
    onClose();
  }, [title, content, color, isChecklist, checklist, note, onClose]);

  const addChecklistItem = () => {
    setChecklist((prev) => [...prev, { id: uuid(), text: '', checked: false }]);
  };

  const updateChecklistItem = (updated: ChecklistItemType) => {
    setChecklist((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const deleteChecklistItem = (id: string) => {
    setChecklist((prev) => prev.filter((i) => i.id !== id));
  };

  const bgColor = (NOTE_COLORS[color] ?? NOTE_COLORS['default']).bg;

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* Header */}
          <View className="flex-row items-center px-2 py-2 gap-2">
            <TouchableOpacity onPress={handleSave} className="p-2">
              <Text className="text-2xl">←</Text>
            </TouchableOpacity>
            <View className="flex-1" />
            {note && (
              <TouchableOpacity
                onPress={() => updateNote.mutateAsync({ id: note.id, is_pinned: !note.is_pinned })}
                className="p-2"
              >
                <Text className="text-xl">{note.is_pinned ? '📌' : '📍'}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setShowColorPicker((v) => !v)} className="p-2">
              <Text className="text-xl">🎨</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsChecklist((v) => !v)} className="p-2">
              <Text className="text-xl">☑</Text>
            </TouchableOpacity>
            {note && (
              <TouchableOpacity onPress={() => setShowAI(true)} className="p-2">
                <Text className="text-xl">✨</Text>
              </TouchableOpacity>
            )}
            {note && (
              <TouchableOpacity onPress={() => setShowReminder(true)} className="p-2">
                <Text className="text-xl">{note.reminder ? '🔔' : '🔕'}</Text>
              </TouchableOpacity>
            )}
          </View>

          {showColorPicker && (
            <ColorPicker selected={color} onSelect={(c) => { setColor(c); setShowColorPicker(false); }} />
          )}

          <ScrollView className="flex-1 px-4">
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title"
              placeholderTextColor="#9CA3AF"
              className="text-xl font-semibold text-gray-900 mb-2"
              multiline
            />
            {isChecklist ? (
              <View>
                {checklist.map((item) => (
                  <ChecklistItem
                    key={item.id}
                    item={item}
                    onChange={updateChecklistItem}
                    onDelete={deleteChecklistItem}
                  />
                ))}
                <TouchableOpacity onPress={addChecklistItem} className="py-2">
                  <Text className="text-gray-500">+ List item</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Note"
                placeholderTextColor="#9CA3AF"
                className="text-base text-gray-800"
                multiline
                textAlignVertical="top"
                style={{ minHeight: 200 }}
              />
            )}
            {note && <LabelSuggestions noteId={note.id} content={content} />}
          </ScrollView>

          {/* Footer */}
          <View className="flex-row justify-between px-4 py-2 border-t border-black/10">
            {note && (
              <TouchableOpacity onPress={() => { trashNote.mutate(note.id); onClose(); }}>
                <Text className="text-red-500">🗑 Delete</Text>
              </TouchableOpacity>
            )}
            <Text className="text-xs text-gray-400">
              {note ? `Edited ${new Date(note.updated_at).toLocaleDateString()}` : 'New note'}
            </Text>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {note && (
        <AIActionsSheet
          visible={showAI}
          note={{ ...note, content }}
          onClose={() => setShowAI(false)}
          onSummaryGenerated={(summary) => { /* summary stored in DB via mutation */ }}
        />
      )}
      {note && showReminder && (
        <Modal visible animationType="slide" transparent>
          <View className="flex-1 justify-end bg-black/50">
            <SafeAreaView className="bg-white dark:bg-gray-900 rounded-t-3xl">
              <ReminderPicker
                noteId={note.id}
                noteContent={content}
                onDone={() => setShowReminder(false)}
              />
            </SafeAreaView>
          </View>
        </Modal>
      )}
    </Modal>
  );
}
