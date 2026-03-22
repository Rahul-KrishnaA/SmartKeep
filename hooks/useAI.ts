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
