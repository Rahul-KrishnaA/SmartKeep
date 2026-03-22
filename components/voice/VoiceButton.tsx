// components/voice/VoiceButton.tsx  (STUB — replaced in Task 12)
import { Note } from '../../lib/types';
interface Props {
  onNoteCreated?: (note: Note) => void;
  onReminderDetected?: (noteId: string, reminders: Array<{ text: string; due_at: string }>) => void;
}
export function VoiceButton(_props: Props) { return null; }
