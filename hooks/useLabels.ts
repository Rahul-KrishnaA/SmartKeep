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
