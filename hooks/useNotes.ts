import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Note } from '../lib/types';
import { useAuthStore } from '../store/authStore';
import Toast from 'react-native-toast-message';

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
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error instanceof Error ? error.message : 'An error occurred' });
    },
  });
}

export function useUpdateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Omit<Partial<Note>, 'labels' | 'reminder'> & { id: string }) => {
      const { error } = await supabase.from('notes').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTES_KEY }),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error instanceof Error ? error.message : 'An error occurred' });
    },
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
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error instanceof Error ? error.message : 'An error occurred' });
    },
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
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error instanceof Error ? error.message : 'An error occurred' });
    },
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
      return (data ?? []).map((n) => ({
        ...n,
        labels: n.labels?.map((l: any) => l.label) ?? [],
        reminder: n.reminder?.[0] ?? null,
      }));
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
        .select(`*, labels:note_labels(label:labels(*)), reminder:reminders(*)`)
        .eq('user_id', user!.id)
        .eq('is_trashed', true)
        .order('trashed_at', { ascending: false });
      if (error) throw error;
      return (data ?? []).map((n) => ({
        ...n,
        labels: n.labels?.map((l: any) => l.label) ?? [],
        reminder: n.reminder?.[0] ?? null,
      }));
    },
    enabled: !!user,
  });
}
