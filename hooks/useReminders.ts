import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { RecurrenceType } from '../lib/types';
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
    queryKey: ['reminders', 'today', new Date().toDateString()],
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
    if (!user) throw new Error('Not authenticated');
    const notifId = await scheduleLocalNotification('SmartKeep Reminder', text, new Date(due_at));
    try {
      const { error } = await supabase.from('reminders').insert({
        note_id: noteId,
        user_id: user.id,
        due_at,
        recurrence,
        notification_id: notifId,
      });
      if (error) throw error;
    } catch (err) {
      await cancelNotification(notifId).catch(() => {});
      throw err;
    }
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
      if (data?.notification_id) {
        await cancelNotification(data.notification_id).catch(() => {});
      }
      const { error } = await supabase.from('reminders').delete().eq('id', reminderId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  });

  return { todayReminders, scheduleReminder, snoozeReminder, deleteReminder };
}
