# SmartKeep Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build SmartKeep — a Google Keep clone with AI (Groq) and voice features using Expo React Native + Supabase.

**Architecture:** Expo Router (file-based nav) + NativeWind UI + Zustand state. All Groq calls proxied through Supabase Edge Functions. Supabase handles auth, notes DB, and edge function hosting.

**Tech Stack:** Expo SDK 51, React Native, Expo Router v3, NativeWind v4, Zustand, TanStack Query, Supabase JS, React Native Voice, Expo Notifications, Supabase Edge Functions (Deno), Groq Llama 3.1 70B

---

## File Structure

```
SmartKeep/
├── app/
│   ├── _layout.tsx                    # Root layout, ThemeProvider, QueryClient
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── signup.tsx
│   └── (app)/
│       ├── _layout.tsx                # Tab navigator
│       ├── index.tsx                  # Home: notes grid + today digest
│       ├── search.tsx                 # Search screen (normal + semantic)
│       ├── archive.tsx
│       ├── trash.tsx
│       └── reminders.tsx
├── components/
│   ├── notes/
│   │   ├── NoteCard.tsx               # Grid card with color, pin indicator
│   │   ├── NoteEditor.tsx             # Full-screen editor modal
│   │   ├── NoteGrid.tsx               # Masonry/grid layout
│   │   ├── ChecklistItem.tsx          # Individual checklist row
│   │   └── ColorPicker.tsx            # 8-color palette bottom sheet
│   ├── voice/
│   │   ├── VoiceButton.tsx            # FAB mic button, recording state
│   │   └── TranscriptionModal.tsx     # Shows transcript, confirm/edit
│   ├── ai/
│   │   ├── AIActionsSheet.tsx         # Bottom sheet: summarize/rewrite/actions
│   │   ├── LabelSuggestions.tsx       # Chip suggestions row in editor
│   │   └── SummaryView.tsx            # Expandable summary panel
│   ├── reminders/
│   │   ├── ReminderPicker.tsx         # DateTime picker + recurrence
│   │   ├── TodayDigest.tsx            # Card showing today's due notes
│   │   └── RecurrenceSelector.tsx     # Daily/weekly/monthly selector
│   └── ui/
│       ├── AnimatedCard.tsx           # Reanimated entry animation
│       └── FAB.tsx                    # Floating action button
├── hooks/
│   ├── useNotes.ts                    # TanStack Query CRUD hooks
│   ├── useLabels.ts                   # Labels CRUD
│   ├── useReminders.ts                # Reminder scheduling
│   ├── useVoice.ts                    # RN Voice recording abstraction
│   └── useAI.ts                      # Edge function call wrappers
├── store/
│   ├── authStore.ts                   # Zustand: session, user
│   └── uiStore.ts                     # Zustand: theme, view mode, filters
├── lib/
│   ├── supabase.ts                    # Supabase client singleton
│   ├── notifications.ts               # Expo Notifications registration + schedule
│   └── types.ts                       # All shared TypeScript types
├── constants/
│   └── noteColors.ts                  # 8 Keep-style note colors + color maps
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── functions/
│       ├── _shared/
│       │   └── groq.ts                # Shared Groq client for edge functions
│       ├── ai-clean-transcription/index.ts
│       ├── ai-detect-reminders/index.ts
│       ├── ai-label-suggest/index.ts
│       ├── ai-summarize/index.ts
│       ├── ai-action-items/index.ts
│       ├── ai-rewrite-tone/index.ts
│       └── ai-semantic-search/index.ts
├── tailwind.config.js
├── babel.config.js
├── app.json
└── package.json
```

---

## Phase 1: Foundation

### Task 1: Project Init & Dependencies

**Files:**
- Create: `package.json`, `app.json`, `babel.config.js`, `tailwind.config.js`

- [ ] **Step 1: Initialize Expo project**

```bash
npx create-expo-app SmartKeep --template blank-typescript
cd SmartKeep
```

- [ ] **Step 2: Install core dependencies**

```bash
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar
```

- [ ] **Step 3: Install UI and state deps**

```bash
npm install nativewind@^4.0.0 zustand @tanstack/react-query
npx expo install react-native-reanimated
npm install tailwindcss
```

- [ ] **Step 4: Install Supabase and feature deps**

```bash
npm install @supabase/supabase-js
npx expo install expo-notifications expo-device expo-av
npm install @react-native-voice/voice
npx expo install expo-speech
npm install @react-native-async-storage/async-storage
```

- [ ] **Step 5: Create global.css for NativeWind**

```css
/* global.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 6: Configure NativeWind v4 in babel.config.js**

```js
// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
```

- [ ] **Step 6b: Create metro.config.js with NativeWind wrapper**

```js
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css' });
```

- [ ] **Step 6c: Import global.css in app/_layout.tsx** (add this as the very first line after any shims)

```typescript
import '../global.css';
```

- [ ] **Step 7: Configure tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        'note-yellow': '#FFF176',
        'note-teal': '#CCFF90',
        'note-pink': '#F8BBD9',
        'note-purple': '#E1BEE7',
        'note-blue': '#BBDEFB',
        'note-red': '#FFCDD2',
        'note-orange': '#FFE0B2',
        'note-gray': '#CFD8DC',
      },
    },
  },
  darkMode: 'class',
};
```

- [ ] **Step 7: Configure app.json for Expo Router**

```json
{
  "expo": {
    "name": "SmartKeep",
    "slug": "smartkeep",
    "scheme": "smartkeep",
    "version": "1.0.0",
    "orientation": "portrait",
    "plugins": [
      "expo-router",
      ["expo-notifications", { "icon": "./assets/notification-icon.png" }]
    ],
    "ios": {
      "bundleIdentifier": "com.yourname.smartkeep",
      "supportsTablet": true,
      "infoPlist": {
        "NSMicrophoneUsageDescription": "SmartKeep needs microphone access for voice note recording."
      }
    },
    "android": {
      "package": "com.yourname.smartkeep",
      "permissions": ["RECORD_AUDIO", "RECEIVE_BOOT_COMPLETED", "VIBRATE"]
    }
  }
}
```

- [ ] **Step 8: Commit**

```bash
git init && git add .
git commit -m "feat: initial Expo project with all dependencies"
```

---

### Task 2: TypeScript Types & Supabase Schema

**Files:**
- Create: `lib/types.ts`
- Create: `supabase/migrations/001_initial_schema.sql`

- [ ] **Step 1: Write types**

```typescript
// lib/types.ts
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

export interface User {
  id: string;
  email: string;
}
```

- [ ] **Step 2: Write migration SQL**

```sql
-- supabase/migrations/001_initial_schema.sql
create extension if not exists "uuid-ossp";

create table labels (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  created_at timestamptz default now(),
  unique(user_id, name)
);

create table notes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null default '',
  content text not null default '',
  checklist jsonb,
  is_checklist boolean default false,
  color text default 'default',
  is_pinned boolean default false,
  is_archived boolean default false,
  is_trashed boolean default false,
  trashed_at timestamptz,
  ai_summary text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table note_labels (
  note_id uuid references notes(id) on delete cascade,
  label_id uuid references labels(id) on delete cascade,
  primary key (note_id, label_id)
);

create table reminders (
  id uuid primary key default uuid_generate_v4(),
  note_id uuid references notes(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  due_at timestamptz not null,
  recurrence text default 'none',
  snoozed_until timestamptz,
  notification_id text,
  created_at timestamptz default now()
);

-- RLS Policies
alter table notes enable row level security;
alter table labels enable row level security;
alter table note_labels enable row level security;
alter table reminders enable row level security;

create policy "Users own their notes" on notes for all using (auth.uid() = user_id);
create policy "Users own their labels" on labels for all using (auth.uid() = user_id);
create policy "Users own their note_labels" on note_labels for all
  using (exists (select 1 from notes where notes.id = note_id and notes.user_id = auth.uid()));
create policy "Users own their reminders" on reminders for all using (auth.uid() = user_id);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger notes_updated_at before update on notes
  for each row execute function update_updated_at();
```

- [ ] **Step 3: Apply migration** (requires Supabase CLI installed: `npm install -g supabase`)

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

- [ ] **Step 4: Commit**

```bash
git add lib/types.ts supabase/
git commit -m "feat: TypeScript types and Supabase schema"
```

---

### Task 3: Supabase Client & Auth Store

**Files:**
- Create: `lib/supabase.ts`
- Create: `store/authStore.ts`

- [ ] **Step 1: Write Supabase client**

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

- [ ] **Step 2: Create .env file**

```bash
# .env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

Add `.env` to `.gitignore`.

- [ ] **Step 3: Write auth store**

```typescript
// store/authStore.ts
import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthState {
  session: Session | null;
  user: User | null;
  loading: boolean;
  setSession: (session: Session | null) => void;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  loading: true,
  setSession: (session) => set({ session, user: session?.user ?? null, loading: false }),
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null });
  },
}));
```

- [ ] **Step 4: Write root layout with auth listener**

```typescript
// app/_layout.tsx
import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { setSession, session } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';
    if (!session && !inAuthGroup) router.replace('/(auth)/login');
    else if (session && inAuthGroup) router.replace('/(app)');
  }, [session, segments]);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add lib/supabase.ts store/authStore.ts app/_layout.tsx .gitignore
git commit -m "feat: Supabase client, auth store, root layout with auth guard"
```

---

### Task 4: Auth Screens (Login & Signup)

**Files:**
- Create: `app/(auth)/_layout.tsx`
- Create: `app/(auth)/login.tsx`
- Create: `app/(auth)/signup.tsx`

- [ ] **Step 1: Auth layout**

```typescript
// app/(auth)/_layout.tsx
import { Stack } from 'expo-router';
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

- [ ] **Step 2: Login screen**

```typescript
// app/(auth)/login.tsx
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Link } from 'expo-router';
import { supabase } from '../../lib/supabase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert('Error', error.message);
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-white dark:bg-gray-900 justify-center px-6">
      <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-8">SmartKeep</Text>
      <TextInput
        className="border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 mb-4 text-gray-900 dark:text-white"
        placeholder="Email" placeholderTextColor="#9CA3AF"
        value={email} onChangeText={setEmail}
        autoCapitalize="none" keyboardType="email-address"
      />
      <TextInput
        className="border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 mb-6 text-gray-900 dark:text-white"
        placeholder="Password" placeholderTextColor="#9CA3AF"
        value={password} onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity
        className="bg-yellow-400 rounded-xl py-4 items-center mb-4"
        onPress={handleLogin} disabled={loading}
      >
        <Text className="font-semibold text-gray-900">{loading ? 'Signing in...' : 'Sign In'}</Text>
      </TouchableOpacity>
      <Link href="/(auth)/signup" className="text-center text-blue-500">
        Don't have an account? Sign up
      </Link>
    </View>
  );
}
```

- [ ] **Step 3: Signup screen** (same pattern as login, call `supabase.auth.signUp`)

```typescript
// app/(auth)/signup.tsx
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Link } from 'expo-router';
import { supabase } from '../../lib/supabase';

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) Alert.alert('Error', error.message);
    else Alert.alert('Check your email', 'Confirm your email to continue.');
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-white dark:bg-gray-900 justify-center px-6">
      <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Create Account</Text>
      <TextInput
        className="border border-gray-300 rounded-xl px-4 py-3 mb-4 text-gray-900 dark:text-white"
        placeholder="Email" placeholderTextColor="#9CA3AF"
        value={email} onChangeText={setEmail}
        autoCapitalize="none" keyboardType="email-address"
      />
      <TextInput
        className="border border-gray-300 rounded-xl px-4 py-3 mb-6 text-gray-900 dark:text-white"
        placeholder="Password" placeholderTextColor="#9CA3AF"
        value={password} onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity
        className="bg-yellow-400 rounded-xl py-4 items-center mb-4"
        onPress={handleSignup} disabled={loading}
      >
        <Text className="font-semibold text-gray-900">{loading ? 'Creating...' : 'Sign Up'}</Text>
      </TouchableOpacity>
      <Link href="/(auth)/login" className="text-center text-blue-500">
        Already have an account? Sign in
      </Link>
    </View>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add app/(auth)/
git commit -m "feat: login and signup screens with Supabase auth"
```

---

## Phase 2: Core Notes

### Task 5: Notes Hooks (CRUD with TanStack Query)

**Files:**
- Create: `hooks/useNotes.ts`
- Create: `hooks/useLabels.ts`

- [ ] **Step 1: Write useNotes hook**

```typescript
// hooks/useNotes.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Note, NoteColor } from '../lib/types';
import { useAuthStore } from '../store/authStore';

const NOTES_KEY = ['notes'];

async function fetchNotes(userId: string): Promise<Note[]> {
  const { data, error } = await supabase
    .from('notes')
    .select(`*, labels:note_labels(label:labels(*)), reminder:reminders(*)`)
    .eq('user_id', userId)
    .eq('is_trashed', false)
    .eq('is_archived', false)
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((n) => ({
    ...n,
    labels: n.labels?.map((l: any) => l.label) ?? [],
    reminder: n.reminder?.[0] ?? null,
  }));
}

export function useNotes() {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: NOTES_KEY,
    queryFn: () => fetchNotes(user!.id),
    enabled: !!user,
  });
}

export function useCreateNote() {
  const qc = useQueryClient();
  const { user } = useAuthStore();
  return useMutation({
    mutationFn: async (note: Partial<Note>) => {
      const { data, error } = await supabase
        .from('notes')
        .insert({ ...note, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTES_KEY }),
  });
}

export function useUpdateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Note> & { id: string }) => {
      const { error } = await supabase.from('notes').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTES_KEY }),
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('notes').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTES_KEY }),
  });
}

export function useTrashNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('notes')
        .update({ is_trashed: true, trashed_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTES_KEY }),
  });
}

export function useArchivedNotes() {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['notes', 'archived'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notes')
        .select(`*, labels:note_labels(label:labels(*)), reminder:reminders(*)`)
        .eq('user_id', user!.id)
        .eq('is_archived', true)
        .eq('is_trashed', false)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useTrashedNotes() {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['notes', 'trashed'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user!.id)
        .eq('is_trashed', true)
        .order('trashed_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}
```

- [ ] **Step 2: Write useLabels hook**

```typescript
// hooks/useLabels.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Label } from '../lib/types';
import { useAuthStore } from '../store/authStore';

export function useLabels() {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['labels'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('labels')
        .select('*')
        .eq('user_id', user!.id)
        .order('name');
      if (error) throw error;
      return (data ?? []) as Label[];
    },
    enabled: !!user,
  });
}

export function useCreateLabel() {
  const qc = useQueryClient();
  const { user } = useAuthStore();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase
        .from('labels')
        .insert({ name, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data as Label;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['labels'] }),
  });
}

export function useAddLabelToNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ noteId, labelId }: { noteId: string; labelId: string }) => {
      const { error } = await supabase
        .from('note_labels')
        .insert({ note_id: noteId, label_id: labelId });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  });
}

export function useRemoveLabelFromNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ noteId, labelId }: { noteId: string; labelId: string }) => {
      const { error } = await supabase
        .from('note_labels')
        .delete()
        .eq('note_id', noteId)
        .eq('label_id', labelId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  });
}
```

- [ ] **Step 3: Commit**

```bash
git add hooks/
git commit -m "feat: TanStack Query hooks for notes and labels CRUD"
```

---

### Task 6: NoteCard & NoteGrid Components

**Files:**
- Create: `components/notes/NoteCard.tsx`
- Create: `components/notes/NoteGrid.tsx`
- Create: `constants/noteColors.ts`

- [ ] **Step 1: Note color constants**

```typescript
// constants/noteColors.ts
import { NoteColor } from '../lib/types';

export const NOTE_COLORS: Record<NoteColor, { bg: string; darkBg: string; label: string }> = {
  default: { bg: '#FFFFFF', darkBg: '#1F2937', label: 'Default' },
  yellow:  { bg: '#FFF176', darkBg: '#7C6F00', label: 'Yellow' },
  teal:    { bg: '#CCFF90', darkBg: '#1B5E20', label: 'Green' },
  pink:    { bg: '#F8BBD9', darkBg: '#880E4F', label: 'Pink' },
  purple:  { bg: '#E1BEE7', darkBg: '#4A148C', label: 'Purple' },
  blue:    { bg: '#BBDEFB', darkBg: '#0D47A1', label: 'Blue' },
  red:     { bg: '#FFCDD2', darkBg: '#B71C1C', label: 'Red' },
  orange:  { bg: '#FFE0B2', darkBg: '#E65100', label: 'Orange' },
  gray:    { bg: '#CFD8DC', darkBg: '#37474F', label: 'Gray' },
};
```

- [ ] **Step 2: NoteCard component**

```typescript
// components/notes/NoteCard.tsx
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
  const colors = NOTE_COLORS[note.color];
  const bg = isDark ? colors.darkBg : colors.bg;

  const previewContent = note.is_checklist
    ? note.checklist?.slice(0, 3).map((i) => `${i.checked ? '✓' : '○'} ${i.text}`).join('\n')
    : note.content.slice(0, 200);

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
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
        {note.labels.length > 0 && (
          <View className="flex-row flex-wrap mt-2 gap-1">
            {note.labels.map((l) => (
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
```

- [ ] **Step 3: NoteGrid component**

```typescript
// components/notes/NoteGrid.tsx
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
```

- [ ] **Step 4: Commit**

```bash
git add components/notes/ constants/
git commit -m "feat: NoteCard and NoteGrid with color and animation support"
```

---

### Task 7: Note Editor

**Files:**
- Create: `components/notes/NoteEditor.tsx`
- Create: `components/notes/ChecklistItem.tsx`
- Create: `components/notes/ColorPicker.tsx`

- [ ] **Step 1: Install uuid**

```bash
npm install uuid @types/uuid react-native-get-random-values
```

- [ ] **Step 2: ChecklistItem component**

```typescript
// components/notes/ChecklistItem.tsx
import { View, TextInput, TouchableOpacity, Text } from 'react-native';
import { ChecklistItem as ChecklistItemType } from '../../lib/types';

interface Props {
  item: ChecklistItemType;
  onChange: (updated: ChecklistItemType) => void;
  onDelete: (id: string) => void;
}

export function ChecklistItem({ item, onChange, onDelete }: Props) {
  return (
    <View className="flex-row items-center py-1 gap-2">
      <TouchableOpacity onPress={() => onChange({ ...item, checked: !item.checked })}>
        <Text className="text-lg">{item.checked ? '☑' : '☐'}</Text>
      </TouchableOpacity>
      <TextInput
        value={item.text}
        onChangeText={(text) => onChange({ ...item, text })}
        className="flex-1 text-gray-900 dark:text-white"
        style={{ textDecorationLine: item.checked ? 'line-through' : 'none' }}
        placeholder="List item"
        placeholderTextColor="#9CA3AF"
      />
      <TouchableOpacity onPress={() => onDelete(item.id)}>
        <Text className="text-gray-400">✕</Text>
      </TouchableOpacity>
    </View>
  );
}
```

- [ ] **Step 3: ColorPicker component**

```typescript
// components/notes/ColorPicker.tsx
import { View, TouchableOpacity, Text } from 'react-native';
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
```

- [ ] **Step 4: NoteEditor (core)**

```typescript
// components/notes/NoteEditor.tsx
import { useState, useCallback } from 'react';
import {
  Modal, View, TextInput, TouchableOpacity, Text,
  ScrollView, KeyboardAvoidingView, Platform, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';
import { Note, ChecklistItem as ChecklistItemType, NoteColor } from '../../lib/types';
import { ChecklistItem } from './ChecklistItem';
import { ColorPicker } from './ColorPicker';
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

  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const trashNote = useTrashNote();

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
  }, [title, content, color, isChecklist, checklist, note]);

  const addChecklistItem = () => {
    setChecklist((prev) => [...prev, { id: uuid(), text: '', checked: false }]);
  };

  const updateChecklistItem = (updated: ChecklistItemType) => {
    setChecklist((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const deleteChecklistItem = (id: string) => {
    setChecklist((prev) => prev.filter((i) => i.id !== id));
  };

  const bgColor = NOTE_COLORS[color].bg;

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
            <TouchableOpacity onPress={() => note && updateNote.mutateAsync({ id: note.id, is_pinned: !note.is_pinned })} className="p-2">
              <Text className="text-xl">{note?.is_pinned ? '📌' : '📍'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowColorPicker((v) => !v)} className="p-2">
              <Text className="text-xl">🎨</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsChecklist((v) => !v)} className="p-2">
              <Text className="text-xl">☑</Text>
            </TouchableOpacity>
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
    </Modal>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add components/notes/
git commit -m "feat: full note editor with checklist, color picker, pin/trash"
```

---

### Task 8: Home Screen & Navigation

**Files:**
- Create: `app/(app)/_layout.tsx`
- Create: `app/(app)/index.tsx`
- Create: `app/(app)/archive.tsx`
- Create: `app/(app)/trash.tsx`
- Create: `components/ui/FAB.tsx`

- [ ] **Step 1: App tab layout**

```typescript
// app/(app)/_layout.tsx
import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function AppLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { borderTopWidth: 0 } }}>
      <Tabs.Screen name="index" options={{ title: 'Notes', tabBarIcon: () => <Text>📝</Text> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: () => <Text>🔍</Text> }} />
      <Tabs.Screen name="reminders" options={{ title: 'Reminders', tabBarIcon: () => <Text>🔔</Text> }} />
      <Tabs.Screen name="archive" options={{ title: 'Archive', tabBarIcon: () => <Text>📦</Text> }} />
    </Tabs>
  );
}
```

- [ ] **Step 2: FAB component**

```typescript
// components/ui/FAB.tsx
import { TouchableOpacity, Text } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface Props {
  onPress: () => void;
  icon?: string;
}

export function FAB({ onPress, icon = '+' }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="absolute bottom-6 right-6 bg-yellow-400 w-14 h-14 rounded-2xl items-center justify-center shadow-lg"
      activeOpacity={0.8}
    >
      <Text className="text-2xl font-light text-gray-900">{icon}</Text>
    </TouchableOpacity>
  );
}
```

- [ ] **Step 3: Create stub components** — `TodayDigest` and `VoiceButton` are built in Tasks 12 and 14. Create stubs now so the home screen compiles:

```typescript
// components/reminders/TodayDigest.tsx  (STUB — replaced in Task 14)
export function TodayDigest() { return null; }
```

```typescript
// components/voice/VoiceButton.tsx  (STUB — replaced in Task 12)
import { Note } from '../../lib/types';
interface Props { onNoteCreated?: (note: Note) => void; }
export function VoiceButton(_props: Props) { return null; }
```

- [ ] **Step 4: Home screen**

```typescript
// app/(app)/index.tsx
import { useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotes } from '../../hooks/useNotes';
import { NoteGrid } from '../../components/notes/NoteGrid';
import { NoteEditor } from '../../components/notes/NoteEditor';
import { FAB } from '../../components/ui/FAB';
import { TodayDigest } from '../../components/reminders/TodayDigest';
import { VoiceButton } from '../../components/voice/VoiceButton';
import { Note } from '../../lib/types';

export default function HomeScreen() {
  const { data: notes, isLoading } = useNotes();
  const [editorVisible, setEditorVisible] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const openNew = () => { setSelectedNote(null); setEditorVisible(true); };
  const openNote = (note: Note) => { setSelectedNote(note); setEditorVisible(true); };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 py-3 flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">SmartKeep</Text>
      </View>

      <TodayDigest />

      {isLoading ? (
        <ActivityIndicator className="mt-8" />
      ) : (
        <NoteGrid notes={notes ?? []} onPress={openNote} onLongPress={openNote} />
      )}

      <FAB onPress={openNew} />
      <VoiceButton onNoteCreated={openNote} />

      <NoteEditor
        visible={editorVisible}
        note={selectedNote}
        onClose={() => { setEditorVisible(false); setSelectedNote(null); }}
      />
    </SafeAreaView>
  );
}
```

- [ ] **Step 5: Archive screen**

```typescript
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
```

- [ ] **Step 6: Add a header menu to home screen for secondary navigation**

Trash and Settings are secondary screens — they should not be tabs. Add a header menu button that navigates to them:

```typescript
// In app/(app)/index.tsx header View, add:
import { useRouter } from 'expo-router';

const router = useRouter();

// In the header row:
<TouchableOpacity onPress={() => router.push('/(app)/trash')} className="p-2">
  <Text className="text-xl">🗑</Text>
</TouchableOpacity>
```

`app/(app)/trash.tsx` will be created in Task 17. For now this button will 404 — that is expected.

- [ ] **Step 7: Commit**

```bash
git add app/(app)/ components/ui/FAB.tsx components/reminders/TodayDigest.tsx components/voice/VoiceButton.tsx
git commit -m "feat: home, archive screens, tab navigation with stubs for TodayDigest and VoiceButton"
```

---

## Phase 3: Supabase Edge Functions

### Task 9: Edge Functions Infrastructure

**Files:**
- Create: `supabase/functions/_shared/groq.ts`
- Create: `hooks/useAI.ts`

- [ ] **Step 1: Shared Groq client for edge functions**

```typescript
// supabase/functions/_shared/groq.ts
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function callGroq(
  messages: Array<{ role: string; content: string }>,
  temperature = 0.3
): Promise<string> {
  const apiKey = Deno.env.get('GROQ_API_KEY');
  if (!apiKey) throw new Error('GROQ_API_KEY not set');

  const res = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama-3.1-70b-versatile',
      messages,
      temperature,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) throw new Error(`Groq error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.choices[0].message.content.trim();
}

export function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  };
}
```

- [ ] **Step 2: Set GROQ_API_KEY in Supabase**

```bash
supabase secrets set GROQ_API_KEY=your_groq_api_key_here
```

- [ ] **Step 3: useAI hook — client-side wrapper**

```typescript
// hooks/useAI.ts
import { useMutation } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

async function callEdgeFunction<T>(name: string, body: object): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) throw error;
  return data as T;
}

export function useLabelSuggest() {
  return useMutation({
    mutationFn: (content: string) =>
      callEdgeFunction<{ labels: string[] }>('ai-label-suggest', { content }),
  });
}

export function useSummarize() {
  return useMutation({
    mutationFn: (content: string) =>
      callEdgeFunction<{ summary: string }>('ai-summarize', { content }),
  });
}

export function useActionItems() {
  return useMutation({
    mutationFn: (content: string) =>
      callEdgeFunction<{ items: string[] }>('ai-action-items', { content }),
  });
}

export function useRewriteTone() {
  return useMutation({
    mutationFn: ({ content, tone }: { content: string; tone: string }) =>
      callEdgeFunction<{ rewritten: string }>('ai-rewrite-tone', { content, tone }),
  });
}

export function useCleanTranscription() {
  return useMutation({
    mutationFn: (transcript: string) =>
      callEdgeFunction<{ cleaned: string }>('ai-clean-transcription', { transcript }),
  });
}

export function useDetectReminders() {
  return useMutation({
    mutationFn: (content: string) =>
      callEdgeFunction<{ reminders: Array<{ text: string; due_at: string }> }>('ai-detect-reminders', { content }),
  });
}

export function useSemanticSearch() {
  return useMutation({
    mutationFn: ({ query, userId }: { query: string; userId: string }) =>
      callEdgeFunction<{ rankedIds: string[] }>('ai-semantic-search', { query, userId }),
  });
}
```

- [ ] **Step 4: Commit**

```bash
git add supabase/functions/_shared/ hooks/useAI.ts
git commit -m "feat: Groq shared client and useAI hooks for edge functions"
```

---

### Task 10: Deploy All Edge Functions

**Files:**
- Create: `supabase/functions/ai-label-suggest/index.ts`
- Create: `supabase/functions/ai-summarize/index.ts`
- Create: `supabase/functions/ai-action-items/index.ts`
- Create: `supabase/functions/ai-rewrite-tone/index.ts`
- Create: `supabase/functions/ai-clean-transcription/index.ts`
- Create: `supabase/functions/ai-detect-reminders/index.ts`
- Create: `supabase/functions/ai-semantic-search/index.ts`

- [ ] **Step 1: ai-label-suggest**

```typescript
// supabase/functions/ai-label-suggest/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { content } = await req.json();
  const result = await callGroq([
    { role: 'system', content: 'You are a note labeling assistant. Return ONLY a JSON array of 1-4 short label strings (no explanation).' },
    { role: 'user', content: `Suggest labels for this note:\n\n${content}` },
  ]);

  let labels: string[] = [];
  try { labels = JSON.parse(result); } catch { labels = []; }

  return new Response(JSON.stringify({ labels }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
```

- [ ] **Step 2: ai-summarize**

```typescript
// supabase/functions/ai-summarize/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { content } = await req.json();
  const summary = await callGroq([
    { role: 'system', content: 'Summarize the given note into 3-5 bullet points. Use "• " for each bullet. Be concise.' },
    { role: 'user', content },
  ]);

  return new Response(JSON.stringify({ summary }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
```

- [ ] **Step 3: ai-action-items**

```typescript
// supabase/functions/ai-action-items/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { content } = await req.json();
  const result = await callGroq([
    { role: 'system', content: 'Extract action items from the note. Return ONLY a JSON array of strings. Empty array if none found.' },
    { role: 'user', content },
  ]);

  let items: string[] = [];
  try { items = JSON.parse(result); } catch { items = []; }

  return new Response(JSON.stringify({ items }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
```

- [ ] **Step 4: ai-rewrite-tone**

```typescript
// supabase/functions/ai-rewrite-tone/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { content, tone } = await req.json();
  const toneInstructions: Record<string, string> = {
    formal: 'Rewrite in a formal, professional tone.',
    casual: 'Rewrite in a casual, friendly tone.',
    shorter: 'Make this significantly shorter while keeping all key points.',
    bullets: 'Convert this into a clean bullet-point list.',
  };

  const instruction = toneInstructions[tone] ?? 'Rewrite this note.';
  const rewritten = await callGroq([
    { role: 'system', content: instruction + ' Return only the rewritten text, no preamble.' },
    { role: 'user', content },
  ]);

  return new Response(JSON.stringify({ rewritten }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
```

- [ ] **Step 5: ai-clean-transcription**

```typescript
// supabase/functions/ai-clean-transcription/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { transcript } = await req.json();
  const cleaned = await callGroq([
    { role: 'system', content: 'Clean up this voice transcription: remove filler words (um, uh, like, you know), fix punctuation, and fix obvious speech recognition errors. Return only the cleaned text.' },
    { role: 'user', content: transcript },
  ]);

  return new Response(JSON.stringify({ cleaned }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
```

- [ ] **Step 6: ai-detect-reminders**

```typescript
// supabase/functions/ai-detect-reminders/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { content } = await req.json();
  const today = new Date().toISOString().split('T')[0];

  const result = await callGroq([
    {
      role: 'system',
      content: `Today is ${today}. Extract any reminders or time-sensitive tasks from the text. Return ONLY a JSON array of objects with "text" (string) and "due_at" (ISO 8601 datetime string). Empty array if none found.`,
    },
    { role: 'user', content },
  ]);

  let reminders: Array<{ text: string; due_at: string }> = [];
  try { reminders = JSON.parse(result); } catch { reminders = []; }

  return new Response(JSON.stringify({ reminders }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
```

- [ ] **Step 7: ai-semantic-search**

```typescript
// supabase/functions/ai-semantic-search/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGroq, corsHeaders } from '../_shared/groq.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });

  const { query, userId } = await req.json();

  // Step 1: Use Groq to expand query into semantic keywords
  const expanded = await callGroq([
    {
      role: 'system',
      content: 'Generate 5 alternative phrasings and related keywords for this search query. Return ONLY a JSON array of strings.',
    },
    { role: 'user', content: query },
  ]);

  let keywords: string[] = [query];
  try { keywords = [query, ...JSON.parse(expanded)]; } catch {}

  // Step 2: Full-text search Supabase with expanded terms
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  const searchPattern = keywords.slice(0, 3).join(' | ');
  const { data: notes } = await supabase
    .from('notes')
    .select('id, title, content')
    .eq('user_id', userId)
    .eq('is_trashed', false)
    .textSearch('content', searchPattern, { type: 'websearch' });

  const rankedIds = (notes ?? []).map((n: any) => n.id);

  return new Response(JSON.stringify({ rankedIds }), {
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
});
```

- [ ] **Step 8: Deploy all functions**

```bash
supabase functions deploy ai-label-suggest
supabase functions deploy ai-summarize
supabase functions deploy ai-action-items
supabase functions deploy ai-rewrite-tone
supabase functions deploy ai-clean-transcription
supabase functions deploy ai-detect-reminders
supabase functions deploy ai-semantic-search
```

- [ ] **Step 9: Commit**

```bash
git add supabase/functions/
git commit -m "feat: deploy 7 Groq-powered Supabase edge functions"
```

---

## Phase 4: AI UI Features

### Task 11: AI Actions Bottom Sheet

**Files:**
- Create: `components/ai/AIActionsSheet.tsx`
- Create: `components/ai/SummaryView.tsx`
- Create: `components/ai/LabelSuggestions.tsx`

- [ ] **Step 1: AIActionsSheet component**

AIActionsSheet is a Modal-based bottom sheet (avoids needing a separate library).

```typescript
// components/ai/AIActionsSheet.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Note, ChecklistItem } from '../../lib/types';
import { useSummarize, useActionItems, useRewriteTone } from '../../hooks/useAI';
import { useUpdateNote } from '../../hooks/useNotes';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';

interface Props {
  visible: boolean;
  note: Note;
  onClose: () => void;
  onSummaryGenerated: (summary: string) => void;
}

type ToneOption = 'formal' | 'casual' | 'shorter' | 'bullets';

export function AIActionsSheet({ visible, note, onClose, onSummaryGenerated }: Props) {
  const summarize = useSummarize();
  const actionItems = useActionItems();
  const rewriteTone = useRewriteTone();
  const updateNote = useUpdateNote();
  const [activeTone, setActiveTone] = useState<ToneOption | null>(null);

  const handleSummarize = async () => {
    const { summary } = await summarize.mutateAsync(note.content);
    await updateNote.mutateAsync({ id: note.id, ai_summary: summary });
    onSummaryGenerated(summary);
  };

  const handleActionItems = async () => {
    const { items } = await actionItems.mutateAsync(note.content);
    if (items.length === 0) { Alert.alert('No action items found'); return; }
    Alert.alert(
      `Found ${items.length} action items`,
      items.join('\n'),
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Convert to Checklist',
          onPress: async () => {
            const checklist: ChecklistItem[] = items.map((text) => ({ id: uuid(), text, checked: false }));
            await updateNote.mutateAsync({ id: note.id, is_checklist: true, checklist });
          },
        },
      ]
    );
  };

  const handleRewrite = async (tone: ToneOption) => {
    setActiveTone(tone);
    const { rewritten } = await rewriteTone.mutateAsync({ content: note.content, tone });
    await updateNote.mutateAsync({ id: note.id, content: rewritten });
    setActiveTone(null);
  };

  const isLoading = summarize.isPending || actionItems.isPending || rewriteTone.isPending;
  const tones: ToneOption[] = ['formal', 'casual', 'shorter', 'bullets'];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <SafeAreaView className="bg-white dark:bg-gray-900 rounded-t-3xl p-4 gap-3">
          <View className="flex-row justify-between items-center mb-1">
            <Text className="font-semibold text-gray-700 dark:text-gray-300">AI Actions</Text>
            <TouchableOpacity onPress={onClose}><Text className="text-gray-400 text-lg">✕</Text></TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleSummarize}
            disabled={isLoading}
            className="flex-row items-center gap-2 bg-blue-50 dark:bg-blue-900/30 p-3 rounded-xl"
          >
            {summarize.isPending ? <ActivityIndicator size="small" /> : <Text>📋</Text>}
            <Text className="text-blue-700 dark:text-blue-300 font-medium">Summarize</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleActionItems}
            disabled={isLoading}
            className="flex-row items-center gap-2 bg-green-50 dark:bg-green-900/30 p-3 rounded-xl"
          >
            {actionItems.isPending ? <ActivityIndicator size="small" /> : <Text>✅</Text>}
            <Text className="text-green-700 dark:text-green-300 font-medium">Detect Action Items</Text>
          </TouchableOpacity>

          <Text className="text-xs text-gray-500 mt-1">Rewrite tone:</Text>
          <View className="flex-row flex-wrap gap-2">
            {tones.map((tone) => (
              <TouchableOpacity
                key={tone}
                onPress={() => handleRewrite(tone)}
                disabled={isLoading}
                className="bg-purple-100 dark:bg-purple-900/30 px-3 py-2 rounded-lg"
              >
                {activeTone === tone ? (
                  <ActivityIndicator size="small" />
                ) : (
                  <Text className="text-purple-700 dark:text-purple-300 capitalize">{tone}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
```

- [ ] **Step 2: LabelSuggestions component**

```typescript
// components/ai/LabelSuggestions.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLabelSuggest } from '../../hooks/useAI';
import { useCreateLabel, useAddLabelToNote } from '../../hooks/useLabels';

interface Props {
  noteId: string;
  content: string;
}

export function LabelSuggestions({ noteId, content }: Props) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const labelSuggest = useLabelSuggest();
  const createLabel = useCreateLabel();
  const addLabel = useAddLabelToNote();

  const handleSuggest = async () => {
    const { labels } = await labelSuggest.mutateAsync(content);
    setSuggestions(labels);
  };

  const handleApply = async (name: string) => {
    const label = await createLabel.mutateAsync(name);
    await addLabel.mutateAsync({ noteId, labelId: label.id });
    setSuggestions((prev) => prev.filter((s) => s !== name));
  };

  return (
    <View className="mt-2">
      <TouchableOpacity onPress={handleSuggest} disabled={labelSuggest.isPending} className="flex-row items-center gap-1">
        {labelSuggest.isPending ? <ActivityIndicator size="small" /> : <Text>🏷</Text>}
        <Text className="text-blue-500 text-sm">Suggest labels</Text>
      </TouchableOpacity>
      {suggestions.length > 0 && (
        <View className="flex-row flex-wrap gap-2 mt-2">
          {suggestions.map((s) => (
            <TouchableOpacity key={s} onPress={() => handleApply(s)} className="bg-yellow-100 border border-yellow-400 px-2 py-1 rounded-full">
              <Text className="text-xs text-yellow-800">+ {s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}
```

- [ ] **Step 3: Wire AIActionsSheet and LabelSuggestions into NoteEditor**

Modify `components/notes/NoteEditor.tsx`:

1. Add state: `const [showAI, setShowAI] = useState(false);`
2. Add "AI" button to the header toolbar:
```typescript
<TouchableOpacity onPress={() => setShowAI(true)} className="p-2">
  <Text className="text-xl">✨</Text>
</TouchableOpacity>
```
3. Add imports and render at bottom of the `<KeyboardAvoidingView>`:
```typescript
import { AIActionsSheet } from '../ai/AIActionsSheet';
import { LabelSuggestions } from '../ai/LabelSuggestions';

// Inside ScrollView, after content TextInput:
{note && <LabelSuggestions noteId={note.id} content={content} />}

// After </KeyboardAvoidingView>:
{note && (
  <AIActionsSheet
    visible={showAI}
    note={{ ...note, content }}
    onClose={() => setShowAI(false)}
    onSummaryGenerated={(summary) => { /* summary stored in DB via mutation */ }}
  />
)}
```

- [ ] **Step 4: Commit**

```bash
git add components/ai/ components/notes/NoteEditor.tsx
git commit -m "feat: AI actions sheet (summarize, action items, rewrite), label suggestions"
```

---

## Phase 5: Voice Input

### Task 12: Voice Recording & Transcription

**Files:**
- Create: `hooks/useVoice.ts`
- Create: `components/voice/VoiceButton.tsx`
- Create: `components/voice/TranscriptionModal.tsx`

- [ ] **Step 1: useVoice hook**

```typescript
// hooks/useVoice.ts
import { useState, useEffect, useCallback } from 'react';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';

interface VoiceState {
  isListening: boolean;
  transcript: string;
  error: string | null;
}

export function useVoice() {
  const [state, setState] = useState<VoiceState>({ isListening: false, transcript: '', error: null });

  useEffect(() => {
    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      const transcript = e.value?.[0] ?? '';
      setState((prev) => ({ ...prev, transcript }));
    };
    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      setState((prev) => ({ ...prev, error: e.error?.message ?? 'Unknown error', isListening: false }));
    };
    Voice.onSpeechEnd = () => setState((prev) => ({ ...prev, isListening: false }));

    return () => { Voice.destroy().then(Voice.removeAllListeners); };
  }, []);

  const startListening = useCallback(async () => {
    setState({ isListening: true, transcript: '', error: null });
    await Voice.start('en-US');
  }, []);

  const stopListening = useCallback(async () => {
    await Voice.stop();
    setState((prev) => ({ ...prev, isListening: false }));
  }, []);

  return { ...state, startListening, stopListening };
}
```

- [ ] **Step 2: TranscriptionModal**

```typescript
// components/voice/TranscriptionModal.tsx
import { Modal, View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Props {
  visible: boolean;
  isListening: boolean;
  transcript: string;
  isCleaning: boolean;
  onConfirm: (text: string) => void;
  onCancel: () => void;
}

export function TranscriptionModal({ visible, isListening, transcript, isCleaning, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 justify-end bg-black/50">
        <SafeAreaView className="bg-white dark:bg-gray-900 rounded-t-3xl p-6">
          <View className="flex-row items-center mb-4 gap-2">
            {isListening && <View className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />}
            <Text className="text-lg font-semibold text-gray-900 dark:text-white">
              {isListening ? 'Listening...' : isCleaning ? 'Cleaning up...' : 'Transcription'}
            </Text>
          </View>

          {isCleaning ? (
            <ActivityIndicator size="large" className="my-8" />
          ) : (
            <Text className="text-gray-700 dark:text-gray-300 min-h-20 mb-6">
              {transcript || 'Start speaking...'}
            </Text>
          )}

          <View className="flex-row gap-3">
            <TouchableOpacity onPress={onCancel} className="flex-1 py-3 border border-gray-300 rounded-xl items-center">
              <Text className="text-gray-600">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onConfirm(transcript)}
              disabled={!transcript || isCleaning}
              className="flex-1 py-3 bg-yellow-400 rounded-xl items-center"
            >
              <Text className="font-semibold text-gray-900">Create Note</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
```

- [ ] **Step 3: VoiceButton with full flow**

> **Dependency note:** `useReminders` is defined in Task 13. This step replaces the stub from Task 8.
> The `onReminderDetected` prop keeps this component decoupled from the reminders hook — the parent (HomeScreen) will wire up reminder scheduling in Task 14.

```typescript
// components/voice/VoiceButton.tsx  (replaces stub from Task 8)
import { useState, useEffect } from 'react';
import { TouchableOpacity, Text } from 'react-native';
import Animated, { useAnimatedStyle, withRepeat, withTiming, useSharedValue, withSequence } from 'react-native-reanimated';
import { useVoice } from '../../hooks/useVoice';
import { useCleanTranscription, useDetectReminders } from '../../hooks/useAI';
import { useCreateNote } from '../../hooks/useNotes';
import { TranscriptionModal } from './TranscriptionModal';
import { Note } from '../../lib/types';

interface DetectedReminder { text: string; due_at: string; }

interface Props {
  onNoteCreated?: (note: Note) => void;
  onReminderDetected?: (noteId: string, reminders: DetectedReminder[]) => void;
}

export function VoiceButton({ onNoteCreated, onReminderDetected }: Props) {
  const [modalVisible, setModalVisible] = useState(false);
  const { isListening, transcript, startListening, stopListening } = useVoice();
  const cleanTranscription = useCleanTranscription();
  const detectReminders = useDetectReminders();
  const createNote = useCreateNote();

  const scale = useSharedValue(1);
  useEffect(() => {
    if (isListening) {
      scale.value = withRepeat(withSequence(withTiming(1.2, { duration: 600 }), withTiming(1, { duration: 600 })), -1);
    } else {
      scale.value = withTiming(1);
    }
  }, [isListening]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = async () => {
    if (isListening) await stopListening();
    else { setModalVisible(true); await startListening(); }
  };

  const handleConfirm = async (rawText: string) => {
    let content = rawText;
    try {
      const { cleaned } = await cleanTranscription.mutateAsync(rawText);
      content = cleaned;
    } catch {}

    const note = await createNote.mutateAsync({ title: '', content });

    if (onReminderDetected) {
      try {
        const { reminders } = await detectReminders.mutateAsync(content);
        if (reminders.length > 0) onReminderDetected(note.id, reminders);
      } catch {}
    }

    setModalVisible(false);
    onNoteCreated?.(note as Note);
  };

  return (
    <>
      <Animated.View style={[animatedStyle, { position: 'absolute', bottom: 88, right: 6 }]}>
        <TouchableOpacity
          onPress={handlePress}
          className="bg-red-500 w-12 h-12 rounded-xl items-center justify-center shadow-md"
          activeOpacity={0.8}
        >
          <Text className="text-white text-xl">{isListening ? '⏹' : '🎤'}</Text>
        </TouchableOpacity>
      </Animated.View>

      <TranscriptionModal
        visible={modalVisible}
        isListening={isListening}
        transcript={transcript}
        isCleaning={cleanTranscription.isPending}
        onConfirm={handleConfirm}
        onCancel={() => { stopListening(); setModalVisible(false); }}
      />
    </>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add hooks/useVoice.ts components/voice/
git commit -m "feat: voice recording, transcription modal, AI cleanup + reminder detection"
```

---

## Phase 6: Reminders

### Task 13: Notifications Setup & Reminders Hook

**Files:**
- Create: `lib/notifications.ts`
- Create: `hooks/useReminders.ts`

- [ ] **Step 1: Notification registration**

```typescript
// lib/notifications.ts
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  return 'granted';
}

export async function scheduleLocalNotification(
  title: string,
  body: string,
  triggerDate: Date,
  identifier?: string
): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body, sound: true, data: {} },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
      channelId: 'reminders',
    },
  });
}

export async function cancelNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}
```

- [ ] **Step 2: useReminders hook**

```typescript
// hooks/useReminders.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Reminder, RecurrenceType } from '../lib/types';
import { useAuthStore } from '../store/authStore';
import { scheduleLocalNotification, cancelNotification } from '../lib/notifications';

interface ScheduleInput {
  noteId: string;
  due_at: string;
  text: string;
  recurrence?: RecurrenceType;
}

export function useReminders() {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const todayReminders = useQuery({
    queryKey: ['reminders', 'today'],
    queryFn: async () => {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const end = new Date(); end.setHours(23, 59, 59, 999);
      const { data, error } = await supabase
        .from('reminders')
        .select('*, note:notes(title, content)')
        .eq('user_id', user!.id)
        .gte('due_at', start.toISOString())
        .lte('due_at', end.toISOString())
        .is('snoozed_until', null);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });

  const scheduleReminder = async ({ noteId, due_at, text, recurrence = 'none' }: ScheduleInput) => {
    const notifId = await scheduleLocalNotification('SmartKeep Reminder', text, new Date(due_at));
    const { error } = await supabase.from('reminders').insert({
      note_id: noteId,
      user_id: user!.id,
      due_at,
      recurrence,
      notification_id: notifId,
    });
    if (error) throw error;
    qc.invalidateQueries({ queryKey: ['reminders'] });
    qc.invalidateQueries({ queryKey: ['notes'] });
  };

  const snoozeReminder = useMutation({
    mutationFn: async ({ reminderId, minutes }: { reminderId: string; minutes: number }) => {
      const snoozedUntil = new Date(Date.now() + minutes * 60000).toISOString();
      const { error } = await supabase
        .from('reminders')
        .update({ snoozed_until: snoozedUntil })
        .eq('id', reminderId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const deleteReminder = useMutation({
    mutationFn: async (reminderId: string) => {
      const { data } = await supabase.from('reminders').select('notification_id').eq('id', reminderId).single();
      if (data?.notification_id) await cancelNotification(data.notification_id);
      const { error } = await supabase.from('reminders').delete().eq('id', reminderId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  });

  return { todayReminders, scheduleReminder, snoozeReminder, deleteReminder };
}
```

- [ ] **Step 3: Register notifications in root layout**

In `app/_layout.tsx`, add:

```typescript
import { registerForPushNotifications } from '../lib/notifications';
// Inside useEffect after session check:
registerForPushNotifications();
```

- [ ] **Step 4: Commit**

```bash
git add lib/notifications.ts hooks/useReminders.ts
git commit -m "feat: Expo Notifications setup and reminders hook with snooze/delete"
```

---

### Task 14: Reminder Picker & Today Digest

**Files:**
- Create: `components/reminders/ReminderPicker.tsx`
- Create: `components/reminders/TodayDigest.tsx`
- Create: `components/reminders/RecurrenceSelector.tsx`
- Create: `app/(app)/reminders.tsx`

- [ ] **Step 1: Install date picker**

```bash
npx expo install @react-native-community/datetimepicker
```

- [ ] **Step 2: RecurrenceSelector**

```typescript
// components/reminders/RecurrenceSelector.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { RecurrenceType } from '../../lib/types';

interface Props {
  value: RecurrenceType;
  onChange: (value: RecurrenceType) => void;
}

const OPTIONS: RecurrenceType[] = ['none', 'daily', 'weekly', 'monthly'];

export function RecurrenceSelector({ value, onChange }: Props) {
  return (
    <View className="flex-row gap-2 mt-2 flex-wrap">
      {OPTIONS.map((opt) => (
        <TouchableOpacity
          key={opt}
          onPress={() => onChange(opt)}
          className={`px-3 py-1.5 rounded-full border ${value === opt ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}
        >
          <Text className={`text-sm capitalize ${value === opt ? 'text-white' : 'text-gray-600'}`}>
            {opt === 'none' ? 'No repeat' : opt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
```

- [ ] **Step 3: ReminderPicker**

```typescript
// components/reminders/ReminderPicker.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { RecurrenceSelector } from './RecurrenceSelector';
import { RecurrenceType } from '../../lib/types';
import { useReminders } from '../../hooks/useReminders';

interface Props {
  noteId: string;
  noteContent: string;
  onDone: () => void;
}

export function ReminderPicker({ noteId, noteContent, onDone }: Props) {
  const [date, setDate] = useState(new Date(Date.now() + 3600000)); // 1h from now
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [showPicker, setShowPicker] = useState(false);
  const { scheduleReminder } = useReminders();

  const handleSave = async () => {
    await scheduleReminder({ noteId, due_at: date.toISOString(), text: noteContent.slice(0, 100), recurrence });
    onDone();
  };

  return (
    <View className="p-4">
      <Text className="font-semibold text-gray-900 dark:text-white mb-3">Set Reminder</Text>

      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        className="border border-gray-300 rounded-xl p-3 mb-3"
      >
        <Text className="text-gray-700">{date.toLocaleString()}</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={date}
          mode="datetime"
          minimumDate={new Date()}
          onChange={(_, selected) => { setShowPicker(false); if (selected) setDate(selected); }}
        />
      )}

      <RecurrenceSelector value={recurrence} onChange={setRecurrence} />

      <TouchableOpacity onPress={handleSave} className="mt-4 bg-blue-500 py-3 rounded-xl items-center">
        <Text className="text-white font-semibold">Save Reminder</Text>
      </TouchableOpacity>
    </View>
  );
}
```

- [ ] **Step 4: TodayDigest**

```typescript
// components/reminders/TodayDigest.tsx
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useReminders } from '../../hooks/useReminders';

export function TodayDigest() {
  const { todayReminders, snoozeReminder } = useReminders();
  const reminders = todayReminders.data;

  if (!reminders || reminders.length === 0) return null;

  return (
    <View className="mx-4 mb-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl p-3">
      <Text className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
        Today's Reminders ({reminders.length})
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {reminders.map((r: any) => (
          <View key={r.id} className="mr-3 bg-white dark:bg-gray-800 rounded-xl p-3 w-48 shadow-sm">
            <Text className="text-sm text-gray-800 dark:text-gray-200 mb-1" numberOfLines={2}>
              {r.note?.title || r.note?.content?.slice(0, 60) || 'Reminder'}
            </Text>
            <Text className="text-xs text-blue-600">
              {new Date(r.due_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            <TouchableOpacity
              onPress={() => snoozeReminder.mutate({ reminderId: r.id, minutes: 30 })}
              className="mt-2"
            >
              <Text className="text-xs text-gray-500">Snooze 30m</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 5: Reminders screen**

```typescript
// app/(app)/reminders.tsx
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReminders } from '../../hooks/useReminders';

export default function RemindersScreen() {
  const { todayReminders, snoozeReminder, deleteReminder } = useReminders();

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 py-3">
        <Text className="text-xl font-bold text-gray-900 dark:text-white">Reminders</Text>
      </View>
      {todayReminders.isLoading ? (
        <ActivityIndicator className="mt-8" />
      ) : (
        <FlatList
          data={todayReminders.data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <View className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
              <Text className="font-medium text-gray-900 dark:text-white mb-1">
                {item.note?.title || item.note?.content?.slice(0, 80)}
              </Text>
              <Text className="text-sm text-blue-600 mb-3">
                🔔 {new Date(item.due_at).toLocaleString()}
                {item.recurrence !== 'none' ? ` · ${item.recurrence}` : ''}
              </Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => snoozeReminder.mutate({ reminderId: item.id, minutes: 30 })}
                  className="bg-orange-100 px-3 py-1.5 rounded-lg"
                >
                  <Text className="text-orange-700 text-sm">Snooze 30m</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => deleteReminder.mutate(item.id)}
                  className="bg-red-100 px-3 py-1.5 rounded-lg"
                >
                  <Text className="text-red-700 text-sm">Dismiss</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
```

- [ ] **Step 6: Wire ReminderPicker into NoteEditor**

Also wire VoiceButton's `onReminderDetected` in HomeScreen now that `useReminders` exists.

Modify `components/notes/NoteEditor.tsx`:

1. Add state: `const [showReminder, setShowReminder] = useState(false);`
2. Add "🔔" button to header toolbar:
```typescript
<TouchableOpacity onPress={() => note && setShowReminder(true)} className="p-2">
  <Text className="text-xl">{note?.reminder ? '🔔' : '🔕'}</Text>
</TouchableOpacity>
```
3. Add import and modal at end of component:
```typescript
import { ReminderPicker } from '../reminders/ReminderPicker';

// After AIActionsSheet:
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
```

Modify `app/(app)/index.tsx` — wire reminder detection from VoiceButton.

> **Note:** `TodayDigest` already calls `useReminders()` internally. Calling it again here means two `useReminders()` hook instances exist on the home screen. This is intentional and safe — TanStack Query deduplicates the underlying network request via the shared query key `['reminders', 'today']`, so no double fetch occurs.

```typescript
import { useReminders } from '../../hooks/useReminders';

// Inside HomeScreen:
const { scheduleReminder } = useReminders();

// Replace <VoiceButton> with:
<VoiceButton
  onNoteCreated={openNote}
  onReminderDetected={async (noteId, reminders) => {
    for (const r of reminders) {
      await scheduleReminder({ noteId, due_at: r.due_at, text: r.text });
    }
  }}
/>
```

- [ ] **Step 7: Commit**

```bash
git add components/reminders/ app/(app)/reminders.tsx
git commit -m "feat: reminder picker, today digest, reminders screen with snooze/dismiss"
```

---

## Phase 7: Search

### Task 15: Search Screen (Normal + Semantic)

**Files:**
- Create: `app/(app)/search.tsx`

- [ ] **Step 1: Search screen**

```typescript
// app/(app)/search.tsx
import { useState, useMemo } from 'react';
import { View, TextInput, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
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
    const { rankedIds } = await semanticSearch.mutateAsync({ query, userId: user.id });
    setSemanticResults(rankedIds);
  };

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
            onPress={() => setSemanticMode(false)}
            className={`px-3 py-1.5 rounded-full ${!semanticMode ? 'bg-gray-900 dark:bg-white' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            <Text className={`text-sm ${!semanticMode ? 'text-white dark:text-gray-900' : 'text-gray-600'}`}>Keyword</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { setSemanticMode(true); if (query) handleSemanticSearch(); }}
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
```

- [ ] **Step 2: Commit**

```bash
git add app/(app)/search.tsx
git commit -m "feat: search screen with keyword and AI semantic search modes"
```

---

## Phase 8: Dark Mode & Polish

### Task 16: Theme System

**Files:**
- Create: `store/uiStore.ts`
- Create: `components/ui/ThemeProvider.tsx`

- [ ] **Step 1: UI store**

```typescript
// store/uiStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ColorScheme = 'light' | 'dark' | 'system';

interface UIState {
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      colorScheme: 'system',
      setColorScheme: (colorScheme) => set({ colorScheme }),
    }),
    { name: 'ui-store', storage: createJSONStorage(() => AsyncStorage) }
  )
);
```

- [ ] **Step 2: Add theme toggle to settings/profile**

Add a settings icon to the home screen header. On tap, show a modal with light/dark/system options using `useUIStore`.

- [ ] **Step 2b: Fix NoteEditor state reset on note prop change**

In `components/notes/NoteEditor.tsx`, add a `useEffect` to sync state when `note` changes (e.g. user opens a different note):

```typescript
import { useEffect } from 'react';

useEffect(() => {
  setTitle(note?.title ?? '');
  setContent(note?.content ?? '');
  setColor(note?.color ?? 'default');
  setIsChecklist(note?.is_checklist ?? false);
  setChecklist(note?.checklist ?? []);
  setShowColorPicker(false);
}, [note?.id]);
```

- [ ] **Step 3: Apply dark class to root view**

In `app/_layout.tsx`, wrap the root with a View that applies `className="dark"` when dark mode is active:

```typescript
import { useColorScheme } from 'react-native';
import { useUIStore } from '../store/uiStore';

// Inside component:
const systemScheme = useColorScheme();
const { colorScheme } = useUIStore();
const isDark = colorScheme === 'dark' || (colorScheme === 'system' && systemScheme === 'dark');

return (
  <View className={isDark ? 'dark flex-1' : 'flex-1'}>
    ...
  </View>
);
```

- [ ] **Step 4: Commit**

```bash
git add store/uiStore.ts
git commit -m "feat: dark/light/system theme toggle with Zustand persistence"
```

---

### Task 17: Trash Screen & Auto-Delete

**Files:**
- Create: `app/(app)/trash.tsx` (add as drawer item from settings)

- [ ] **Step 1: Trash screen** — this is a non-tab route. `app/(app)/trash.tsx` is reachable via `router.push('/(app)/trash')` from the home screen header button added in Task 8 Step 6.

```typescript
// app/(app)/trash.tsx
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
      />
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Auto-delete Supabase cron** — run in Supabase SQL editor (Dashboard → SQL Editor). `pg_cron` must be enabled first via Supabase Dashboard → Database → Extensions → enable `pg_cron`.

```sql
-- Enable pg_cron (if not done via dashboard)
create extension if not exists pg_cron;

-- Auto-delete notes trashed more than 7 days ago
select cron.schedule(
  'delete-old-trash',
  '0 3 * * *',  -- daily at 3am UTC
  $$delete from notes where is_trashed = true and trashed_at < now() - interval '7 days'$$
);
```

- [ ] **Step 3: Commit**

```bash
git add app/(app)/trash.tsx
git commit -m "feat: trash screen with restore/delete-forever, auto-delete SQL cron"
```

---

### Task 18: Final Polish & Error Handling

**Files:**
- Modify: `app/_layout.tsx`
- Modify: `hooks/useNotes.ts`

- [ ] **Step 1: Add global error boundary**

```typescript
// In app/_layout.tsx, wrap with ErrorBoundary from expo-router:
import { ErrorBoundary } from 'expo-router';
// Expo Router provides this automatically via file-based error.tsx
```

Create `app/+error.tsx`:

```typescript
// app/+error.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function ErrorPage({ error }: { error: Error }) {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center p-8">
      <Text className="text-xl font-bold text-red-500 mb-2">Something went wrong</Text>
      <Text className="text-gray-600 text-center mb-6">{error.message}</Text>
      <TouchableOpacity onPress={() => router.replace('/')} className="bg-yellow-400 px-6 py-3 rounded-xl">
        <Text className="font-semibold">Go Home</Text>
      </TouchableOpacity>
    </View>
  );
}
```

- [ ] **Step 2: Add offline banner**

```typescript
// Add to app/(app)/_layout.tsx using NetInfo:
npx expo install @react-native-community/netinfo
```

```typescript
import NetInfo from '@react-native-community/netinfo';
import { useState, useEffect } from 'react';

// Inside layout component:
const [offline, setOffline] = useState(false);
useEffect(() => NetInfo.addEventListener((s) => setOffline(!s.isConnected)), []);

// In return:
{offline && (
  <View className="bg-orange-400 px-4 py-1 items-center">
    <Text className="text-white text-xs font-medium">No internet connection</Text>
  </View>
)}
```

- [ ] **Step 3: Add TanStack Query retry & toast notifications**

```bash
npm install react-native-toast-message
```

In `app/_layout.tsx`, add `<Toast />` at the root. In `useNotes.ts` mutations, add `onError` callbacks:

```typescript
onError: (error) => {
  Toast.show({ type: 'error', text1: 'Error', text2: error.message });
}
```

- [ ] **Step 4: Final commit**

```bash
git add .
git commit -m "feat: error boundary, offline banner, toast notifications"
```

---

## Phase 9: Testing

### Task 19: Core Logic Tests

**Files:**
- Create: `__tests__/noteColors.test.ts`
- Create: `__tests__/notifications.test.ts`

- [ ] **Step 1: Setup Jest**

```bash
npx expo install jest-expo @testing-library/react-native @testing-library/jest-native
```

In `package.json`:

```json
{
  "jest": {
    "preset": "jest-expo",
    "setupFilesAfterFramework": ["@testing-library/jest-native/extend-expect"]
  }
}
```

- [ ] **Step 2: Test noteColors constants**

```typescript
// __tests__/noteColors.test.ts
import { NOTE_COLORS } from '../constants/noteColors';
import { NoteColor } from '../lib/types';

describe('NOTE_COLORS', () => {
  const requiredColors: NoteColor[] = ['default', 'yellow', 'teal', 'pink', 'purple', 'blue', 'red', 'orange', 'gray'];

  test('contains all 9 colors', () => {
    expect(Object.keys(NOTE_COLORS)).toHaveLength(9);
  });

  test.each(requiredColors)('color %s has bg and darkBg', (color) => {
    expect(NOTE_COLORS[color].bg).toMatch(/^#/);
    expect(NOTE_COLORS[color].darkBg).toMatch(/^#/);
  });
});
```

- [ ] **Step 3: Run tests**

```bash
npx jest --watchAll=false
```

Expected: All tests pass.

- [ ] **Step 4: Commit**

```bash
git add __tests__/ package.json
git commit -m "test: Jest setup and noteColors unit tests"
```

---

## Launch Checklist

- [ ] All environment variables set in `.env` and Supabase secrets
- [ ] All 7 edge functions deployed and tested
- [ ] Push notification permissions working on physical device
- [ ] React Native Voice permissions (microphone) configured in `app.json`
- [ ] Supabase RLS policies verified in dashboard
- [ ] `supabase db push` applied all migrations
- [ ] Test on both iOS simulator and Android emulator
- [ ] Build with `eas build --platform all` when ready for production

---

## Environment Variables Reference

| Variable | Where | Description |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `.env` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `.env` | Supabase anon/public key |
| `GROQ_API_KEY` | Supabase secrets | Groq API key (never in client) |
| `SUPABASE_SERVICE_ROLE_KEY` | Auto-injected | Available in edge functions only |
