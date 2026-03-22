export type NoteColor =
  | 'default' | 'yellow' | 'teal' | 'pink'
  | 'purple' | 'blue' | 'red' | 'orange' | 'gray';

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Label {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface Reminder {
  id: string;
  note_id: string;
  user_id: string;
  due_at: string;           // ISO timestamp
  recurrence: RecurrenceType;
  snoozed_until: string | null;
  notification_id: string | null;
  created_at: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  checklist: ChecklistItem[] | null;
  is_checklist: boolean;
  color: NoteColor;
  is_pinned: boolean;
  is_archived: boolean;
  is_trashed: boolean;
  trashed_at: string | null;
  labels: Label[];
  reminder: Reminder | null;
  ai_summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReminderWithNote extends Reminder {
  note?: { title: string; content: string } | null;
}

export interface User {
  id: string;
  email: string;
}
